import Order from '../models/Order.js';
import Contact from '../models/Contact.js';
import CateringInquiry from '../models/CateringInquiry.js';
import Subscriber from '../models/Subscriber.js';
import { isDBConnected } from '../config/db.js';
import { getAuthoritativeMenuCatalog } from './menuController.js';
import { findOrderByIdRaw, getInMemoryOrders } from './orderController.js';
import { getInMemoryContacts } from './contactController.js';
import { getInMemoryCateringInquiries } from './cateringController.js';
import { getInMemorySubscribers } from './subscriberController.js';
import {
  addAdminClient,
  addOrderClient,
  clearAllNotifications,
  getUnreadNotificationCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  registerCountsResolver,
  removeAdminClient,
  removeOrderClient,
  writeSse,
} from '../utils/notificationHub.js';

const ACTIVE_ORDER_STATUSES = [
  'received',
  'preparing',
  'driver_assigned',
  'on_the_way',
  'ready_for_pickup',
];

export async function computeLiveAdminCounts() {
  const unreadNotifications = await getUnreadNotificationCount();
  const catalog = await getAuthoritativeMenuCatalog();
  const soldOutItems = catalog.filter((item) => item.available === false).length;

  if (!isDBConnected()) {
    const orders = getInMemoryOrders();
    const contacts = getInMemoryContacts();
    const inquiries = getInMemoryCateringInquiries();
    const subscribers = getInMemorySubscribers();

    return {
      unreadNotifications,
      pendingOrders: orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
      newMessages: contacts.filter((c) => c.status === 'new').length,
      newCatering: inquiries.filter((i) => i.status === 'new').length,
      totalSubscribers: subscribers.length,
      soldOutItems,
    };
  }

  const [pendingOrders, newMessages, newCatering, totalSubscribers] = await Promise.all([
    Order.countDocuments({ status: { $in: ACTIVE_ORDER_STATUSES } }),
    Contact.countDocuments({ status: 'new' }),
    CateringInquiry.countDocuments({ status: 'new' }),
    Subscriber.countDocuments(),
  ]);

  return {
    unreadNotifications,
    pendingOrders,
    newMessages,
    newCatering,
    totalSubscribers,
    soldOutItems,
  };
}

// Register live counts resolver so real-time notifications always emit up-to-date counts
registerCountsResolver(computeLiveAdminCounts);

function initSseHeaders(res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }
}

// GET /api/notifications/admin/stream — Real-time SSE stream for authenticated admins
export const streamAdminNotifications = async (req, res) => {
  initSseHeaders(res);
  addAdminClient(res);

  try {
    const [notifications, counts] = await Promise.all([
      listNotifications(40),
      computeLiveAdminCounts(),
    ]);
    writeSse(res, 'init', { notifications, counts });
  } catch {
    writeSse(res, 'init', {
      notifications: [],
      counts: {
        unreadNotifications: 0,
        pendingOrders: 0,
        newMessages: 0,
        newCatering: 0,
        totalSubscribers: 0,
        soldOutItems: 0,
      },
    });
  }

  const heartbeat = setInterval(() => {
    try {
      res.write(': keep-alive\n\n');
    } catch {
      clearInterval(heartbeat);
      removeAdminClient(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    removeAdminClient(res);
  });
};

// GET /api/notifications/admin — Initial notifications + badge counts
export const getAdminNotifications = async (req, res) => {
  try {
    const [notifications, counts] = await Promise.all([
      listNotifications(40),
      computeLiveAdminCounts(),
    ]);
    return res.status(200).json({
      success: true,
      notifications,
      counts,
    });
  } catch (error) {
    console.error('Get admin notifications error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
    });
  }
};

// PUT /api/notifications/admin/read-all
export const readAllAdminNotifications = async (req, res) => {
  try {
    await markAllNotificationsRead();
    const counts = await computeLiveAdminCounts();
    return res.status(200).json({ success: true, counts });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark notifications read',
    });
  }
};

// PUT /api/notifications/admin/:id/read
export const readSingleAdminNotification = async (req, res) => {
  try {
    const updated = await markNotificationRead(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    const counts = await computeLiveAdminCounts();
    return res.status(200).json({ success: true, notification: updated, counts });
  } catch (error) {
    console.error('Read single notification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update notification',
    });
  }
};

// DELETE /api/notifications/admin/clear
export const clearAdminNotifications = async (req, res) => {
  try {
    await clearAllNotifications();
    const counts = await computeLiveAdminCounts();
    return res.status(200).json({ success: true, counts });
  } catch (error) {
    console.error('Clear notifications error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to clear notifications',
    });
  }
};

// GET /api/notifications/orders/:id/stream — Live SSE stream for customer order status updates
export const streamOrderUpdates = async (req, res) => {
  const { id } = req.params;
  try {
    const order = await findOrderByIdRaw(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    initSseHeaders(res);
    addOrderClient(id, res);
    writeSse(res, 'init', { order });

    const heartbeat = setInterval(() => {
      try {
        res.write(': keep-alive\n\n');
      } catch {
        clearInterval(heartbeat);
        removeOrderClient(id, res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      removeOrderClient(id, res);
    });
  } catch (error) {
    console.error('Stream order updates error:', error);
    return res.status(500).json({ message: 'Stream unavailable' });
  }
};
