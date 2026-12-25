import crypto from 'crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import { isDBConnected } from '../config/db.js';
import { getAuthoritativeMenuCatalog } from './menuController.js';
import {
  broadcastAdminEvent,
  broadcastCountsUpdate,
  broadcastOrderUpdate,
  recordAdminNotification,
} from '../utils/notificationHub.js';

const inMemoryOrders = [];
export const getInMemoryOrders = () => inMemoryOrders;

export const findOrderByIdRaw = async (id) => {
  if (!isDBConnected()) {
    return inMemoryOrders.find((o) => o._id === id) || null;
  }
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return Order.findById(id).lean();
};
const VALID_STATUSES = [
  'received',
  'preparing',
  'driver_assigned',
  'on_the_way',
  'delivered',
  'ready_for_pickup',
  'collected',
  'cancelled',
];

// GET /api/orders — Get all orders (admin)
export const getAllOrders = async (req, res) => {
  if (!isDBConnected()) {
    return res.status(200).json([...inMemoryOrders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  }
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Failed to load orders' });
  }
};

const VALID_FULFILLMENT_METHODS = ['delivery', 'pickup'];
const VALID_PAYMENT_METHODS = ['cash_on_delivery', 'pay_on_collection'];

// POST /api/orders — Create a new order
export const createOrder = async (req, res) => {
  try {
    const {
      customerInfo,
      fulfillmentMethod = 'delivery',
      deliveryNotes = '',
      paymentMethod,
      items,
    } = req.body || {};

    if (typeof fulfillmentMethod !== 'string' || !VALID_FULFILLMENT_METHODS.includes(fulfillmentMethod)) {
      return res.status(400).json({ message: 'Invalid fulfillment method' });
    }

    const isDelivery = fulfillmentMethod === 'delivery';

    if (
      !customerInfo ||
      typeof customerInfo !== 'object' ||
      typeof customerInfo.name !== 'string' ||
      typeof customerInfo.email !== 'string' ||
      typeof customerInfo.phone !== 'string' ||
      !customerInfo.name.trim() ||
      !customerInfo.email.trim() ||
      !customerInfo.phone.trim() ||
      (isDelivery && (typeof customerInfo.address !== 'string' || !customerInfo.address.trim())) ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({ message: 'Please provide valid customer info and items' });
    }

    const trimmedPhone = customerInfo.phone.trim();
    const strippedPhoneDigits = trimmedPhone.replace(/[\s\-().+]/g, '');
    if (
      !/^\+?[\d\s\-().]+$/.test(trimmedPhone) ||
      strippedPhoneDigits.length < 9 ||
      strippedPhoneDigits.length > 15
    ) {
      return res.status(400).json({ message: 'Please provide a valid phone number' });
    }

    const resolvedPaymentMethod =
      typeof paymentMethod === 'string' && VALID_PAYMENT_METHODS.includes(paymentMethod)
        ? paymentMethod
        : isDelivery
          ? 'cash_on_delivery'
          : 'pay_on_collection';

    const sanitizedCustomer = {
      name: customerInfo.name.trim(),
      email: customerInfo.email.trim().toLowerCase(),
      phone: trimmedPhone,
      address: isDelivery && typeof customerInfo.address === 'string' ? customerInfo.address.trim() : '',
    };

    const sanitizedDeliveryNotes =
      isDelivery && typeof deliveryNotes === 'string' ? deliveryNotes.trim().slice(0, 500) : '';

    const catalog = await getAuthoritativeMenuCatalog();
    const catalogById = new Map();
    const catalogByName = new Map();
    for (const menuItem of catalog) {
      if (menuItem._id !== undefined && menuItem._id !== null) {
        catalogById.set(String(menuItem._id), menuItem);
      }
      if (typeof menuItem.name === 'string') {
        catalogByName.set(menuItem.name.trim().toLowerCase(), menuItem);
      }
    }

    const sanitizedItems = [];
    let verifiedSubtotalCents = 0;

    for (const item of items) {
      if (
        !item ||
        typeof item.quantity !== 'number' ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 100
      ) {
        return res.status(400).json({ message: 'Invalid order item quantity' });
      }

      const idKey = item._id !== undefined && item._id !== null ? String(item._id) : '';
      const nameKey = typeof item.name === 'string' ? item.name.trim().toLowerCase() : '';
      const catalogItem =
        (idKey && catalogById.get(idKey)) ||
        (nameKey && catalogByName.get(nameKey)) ||
        null;

      if (!catalogItem) {
        return res.status(400).json({
          message: `Unknown or unavailable menu item: ${typeof item.name === 'string' && item.name.trim() ? item.name.trim() : 'item'}`,
        });
      }

      if (catalogItem.available === false) {
        return res.status(400).json({
          message: `"${catalogItem.name}" is currently sold out. Please remove it from your bag to continue.`,
        });
      }

      const authoritativePrice = Number(catalogItem.price);
      if (!Number.isFinite(authoritativePrice) || authoritativePrice < 0) {
        return res.status(500).json({ message: 'Menu item pricing error' });
      }

      verifiedSubtotalCents += Math.round(authoritativePrice * 100) * item.quantity;

      sanitizedItems.push({
        name: catalogItem.name,
        price: authoritativePrice,
        quantity: item.quantity,
        image: typeof catalogItem.image === 'string' ? catalogItem.image : '',
      });
    }

    const verifiedSubtotal = verifiedSubtotalCents / 100;
    const verifiedTax = 0;
    const verifiedTotal = verifiedSubtotal;

    if (!isDBConnected()) {
      const order = {
        _id: crypto.randomBytes(12).toString('hex'),
        customerInfo: sanitizedCustomer,
        fulfillmentMethod,
        deliveryNotes: sanitizedDeliveryNotes,
        paymentMethod: resolvedPaymentMethod,
        items: sanitizedItems,
        subtotal: verifiedSubtotal,
        tax: verifiedTax,
        total: verifiedTotal,
        status: 'received',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryOrders.push(order);

      const itemCount = sanitizedItems.reduce((sum, i) => sum + i.quantity, 0);
      await recordAdminNotification({
        type: 'order_created',
        title: `New ${isDelivery ? 'Delivery' : 'Pickup'} Order #${String(order._id).slice(-6)}`,
        message: `${sanitizedCustomer.name} ordered ${itemCount} ${itemCount === 1 ? 'item' : 'items'} · R${verifiedTotal.toFixed(2)}`,
        link: '/admin/orders',
        entityId: order._id,
      });
      broadcastAdminEvent('order:created', { order });

      return res.status(201).json(order);
    }

    const order = await Order.create({
      customerInfo: sanitizedCustomer,
      fulfillmentMethod,
      deliveryNotes: sanitizedDeliveryNotes,
      paymentMethod: resolvedPaymentMethod,
      items: sanitizedItems,
      subtotal: verifiedSubtotal,
      tax: verifiedTax,
      total: verifiedTotal,
    });

    const orderObj = order.toObject ? order.toObject() : order;
    const itemCount = sanitizedItems.reduce((sum, i) => sum + i.quantity, 0);
    await recordAdminNotification({
      type: 'order_created',
      title: `New ${isDelivery ? 'Delivery' : 'Pickup'} Order #${String(orderObj._id).slice(-6)}`,
      message: `${sanitizedCustomer.name} ordered ${itemCount} ${itemCount === 1 ? 'item' : 'items'} · R${verifiedTotal.toFixed(2)}`,
      link: '/admin/orders',
      entityId: orderObj._id,
    });
    broadcastAdminEvent('order:created', { order: orderObj });

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Unable to process order right now' });
  }
};

// GET /api/orders/:id — Get a single order by ID
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  if (!isDBConnected()) {
    const order = inMemoryOrders.find((o) => o._id === id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return res.status(200).json(order);
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: 'Order not found' });
  }
  try {
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({ message: 'Failed to load order details' });
  }
};

// PUT /api/orders/:id — Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    const { id } = req.params;

    if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    if (!isDBConnected()) {
      const order = inMemoryOrders.find((o) => o._id === id);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }
      order.status = status;
      order.updatedAt = new Date().toISOString();
      broadcastAdminEvent('order:updated', { order });
      await broadcastCountsUpdate();
      broadcastOrderUpdate(order);
      return res.status(200).json(order);
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const orderObj = order.toObject ? order.toObject() : order;
    broadcastAdminEvent('order:updated', { order: orderObj });
    await broadcastCountsUpdate();
    broadcastOrderUpdate(orderObj);

    res.status(200).json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Failed to update order status' });
  }
};