import crypto from 'crypto';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import { isDBConnected } from '../config/db.js';

const MAX_IN_MEMORY_NOTIFICATIONS = 100;
const inMemoryNotifications = [];

const adminClients = new Set();
const orderClients = new Map(); // orderId -> Set<res>
let countsResolver = null;

export function registerCountsResolver(fn) {
  countsResolver = fn;
}

export async function getResolvedCounts() {
  if (typeof countsResolver === 'function') {
    try {
      return await countsResolver();
    } catch {
      // Fallback below
    }
  }
  const unreadNotifications = await getUnreadNotificationCount();
  return {
    unreadNotifications,
    pendingOrders: 0,
    newMessages: 0,
    newCatering: 0,
    totalSubscribers: 0,
    soldOutItems: 0,
  };
}

function formatSseMessage(event, data) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export function writeSse(res, event, data) {
  try {
    res.write(formatSseMessage(event, data));
  } catch {
    adminClients.delete(res);
  }
}

export function addAdminClient(res) {
  adminClients.add(res);
}

export function removeAdminClient(res) {
  adminClients.delete(res);
}

export function addOrderClient(orderId, res) {
  const key = String(orderId);
  if (!orderClients.has(key)) {
    orderClients.set(key, new Set());
  }
  orderClients.get(key).add(res);
}

export function removeOrderClient(orderId, res) {
  const key = String(orderId);
  const clients = orderClients.get(key);
  if (!clients) return;
  clients.delete(res);
  if (clients.size === 0) {
    orderClients.delete(key);
  }
}

export function broadcastAdminEvent(event, payload) {
  if (adminClients.size === 0) return;
  const serialized = formatSseMessage(event, payload);
  for (const client of adminClients) {
    try {
      client.write(serialized);
    } catch {
      adminClients.delete(client);
    }
  }
}

export async function broadcastCountsUpdate() {
  if (adminClients.size === 0) return;
  const counts = await getResolvedCounts();
  broadcastAdminEvent('counts:updated', { counts });
}

export function broadcastOrderUpdate(order) {
  if (!order || !order._id) return;
  const key = String(order._id);
  const clients = orderClients.get(key);
  if (clients && clients.size > 0) {
    const serialized = formatSseMessage('order:updated', { order });
    for (const client of clients) {
      try {
        client.write(serialized);
      } catch {
        clients.delete(client);
      }
    }
    if (clients.size === 0) {
      orderClients.delete(key);
    }
  }
}

export async function listNotifications(limit = 40) {
  if (!isDBConnected()) {
    return inMemoryNotifications.slice(0, limit);
  }
  try {
    return await Notification.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  } catch {
    return inMemoryNotifications.slice(0, limit);
  }
}

export async function getUnreadNotificationCount() {
  if (!isDBConnected()) {
    return inMemoryNotifications.filter((n) => !n.read).length;
  }
  try {
    return await Notification.countDocuments({ read: false });
  } catch {
    return inMemoryNotifications.filter((n) => !n.read).length;
  }
}

export async function markNotificationRead(id) {
  if (!isDBConnected()) {
    const item = inMemoryNotifications.find((n) => n._id === id);
    if (!item) return null;
    item.read = true;
    await broadcastCountsUpdate();
    return item;
  }
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  const updated = await Notification.findByIdAndUpdate(
    id,
    { read: true },
    { new: true }
  ).lean();
  if (updated) {
    await broadcastCountsUpdate();
  }
  return updated;
}

export async function markAllNotificationsRead() {
  if (!isDBConnected()) {
    for (const item of inMemoryNotifications) {
      item.read = true;
    }
    await broadcastCountsUpdate();
    return;
  }
  await Notification.updateMany({ read: false }, { read: true });
  await broadcastCountsUpdate();
}

export async function clearAllNotifications() {
  if (!isDBConnected()) {
    inMemoryNotifications.length = 0;
    await broadcastCountsUpdate();
    return;
  }
  await Notification.deleteMany({});
  await broadcastCountsUpdate();
}

export async function recordAdminNotification({
  type,
  title,
  message,
  link = '/admin/orders',
  entityId = '',
}) {
  let saved = null;

  if (!isDBConnected()) {
    saved = {
      _id: crypto.randomBytes(12).toString('hex'),
      type,
      title,
      message,
      link,
      entityId: String(entityId || ''),
      read: false,
      createdAt: new Date().toISOString(),
    };
    inMemoryNotifications.unshift(saved);
    if (inMemoryNotifications.length > MAX_IN_MEMORY_NOTIFICATIONS) {
      inMemoryNotifications.length = MAX_IN_MEMORY_NOTIFICATIONS;
    }
  } else {
    try {
      const doc = await Notification.create({
        type,
        title,
        message,
        link,
        entityId: String(entityId || ''),
      });
      saved = doc.toObject();
    } catch {
      saved = {
        _id: crypto.randomBytes(12).toString('hex'),
        type,
        title,
        message,
        link,
        entityId: String(entityId || ''),
        read: false,
        createdAt: new Date().toISOString(),
      };
    }
  }

  const counts = await getResolvedCounts();
  broadcastAdminEvent('notification:new', { notification: saved, counts });
  return saved;
}
