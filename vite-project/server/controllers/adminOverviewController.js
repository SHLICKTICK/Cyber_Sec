import Order from '../models/Order.js';
import Contact from '../models/Contact.js';
import CateringInquiry from '../models/CateringInquiry.js';
import Subscriber from '../models/Subscriber.js';
import { isDBConnected } from '../config/db.js';
import { getAuthoritativeMenuCatalog } from './menuController.js';
import { getInMemoryOrders } from './orderController.js';
import { getInMemoryContacts } from './contactController.js';
import { getInMemoryCateringInquiries } from './cateringController.js';
import { getInMemorySubscribers } from './subscriberController.js';

const ACTIVE_STATUSES = new Set([
  'received',
  'preparing',
  'driver_assigned',
  'on_the_way',
  'ready_for_pickup',
]);

const COMPLETED_STATUSES = new Set(['delivered', 'collected']);

function buildLocalDayKey(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const getAdminOverview = async (req, res) => {
  try {
    let orders = [];
    let contacts = [];
    let inquiries = [];
    let subscriberCount = 0;

    if (!isDBConnected()) {
      orders = [...getInMemoryOrders()].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      contacts = [...getInMemoryContacts()].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      inquiries = [...getInMemoryCateringInquiries()].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      subscriberCount = getInMemorySubscribers().length;
    } else {
      const [dbOrders, dbContacts, dbInquiries, dbSubs] = await Promise.all([
        Order.find().sort({ createdAt: -1 }).lean(),
        Contact.find().sort({ createdAt: -1 }).lean(),
        CateringInquiry.find().sort({ createdAt: -1 }).lean(),
        Subscriber.countDocuments(),
      ]);
      orders = dbOrders;
      contacts = dbContacts;
      inquiries = dbInquiries;
      subscriberCount = dbSubs;
    }

    const menuItems = await getAuthoritativeMenuCatalog();
    const todayKey = buildLocalDayKey(new Date());

    // Build 7-day timeline map (oldest -> today)
    const dailyMap = new Map();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const key = buildLocalDayKey(d);
      dailyMap.set(key, {
        date: key,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        orders: 0,
        revenue: 0,
      });
    }

    let totalRevenueCents = 0;
    let todayRevenueCents = 0;
    let todayOrders = 0;
    let activeOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;
    let deliveryCount = 0;
    let pickupCount = 0;
    let nonCancelledCount = 0;

    const statusBreakdown = {
      received: 0,
      preparing: 0,
      driver_assigned: 0,
      on_the_way: 0,
      ready_for_pickup: 0,
      delivered: 0,
      collected: 0,
      cancelled: 0,
    };

    const itemStats = new Map();

    for (const order of orders) {
      const status = order.status || 'received';
      if (status in statusBreakdown) {
        statusBreakdown[status] += 1;
      }

      if (order.fulfillmentMethod === 'pickup') {
        pickupCount += 1;
      } else {
        deliveryCount += 1;
      }

      if (ACTIVE_STATUSES.has(status)) activeOrders += 1;
      if (COMPLETED_STATUSES.has(status)) completedOrders += 1;
      if (status === 'cancelled') cancelledOrders += 1;

      const dayKey = buildLocalDayKey(order.createdAt);
      const isToday = dayKey === todayKey;
      if (isToday) todayOrders += 1;

      if (status !== 'cancelled') {
        nonCancelledCount += 1;
        const orderTotalCents = Math.round(Number(order.total || 0) * 100);
        totalRevenueCents += orderTotalCents;
        if (isToday) {
          todayRevenueCents += orderTotalCents;
        }

        if (dailyMap.has(dayKey)) {
          const entry = dailyMap.get(dayKey);
          entry.orders += 1;
          entry.revenue = Math.round(entry.revenue * 100 + orderTotalCents) / 100;
        }

        for (const item of order.items || []) {
          const itemName = item.name || 'Item';
          const qty = Number(item.quantity || 0);
          const lineCents = Math.round(Number(item.price || 0) * 100) * qty;
          const prev = itemStats.get(itemName) || { name: itemName, quantity: 0, revenueCents: 0 };
          prev.quantity += qty;
          prev.revenueCents += lineCents;
          itemStats.set(itemName, prev);
        }
      }
    }

    const totalRevenue = totalRevenueCents / 100;
    const todayRevenue = todayRevenueCents / 100;
    const averageOrderValue =
      nonCancelledCount > 0 ? Math.round(totalRevenueCents / nonCancelledCount) / 100 : 0;

    const topItems = Array.from(itemStats.values())
      .sort((a, b) => b.quantity - a.quantity || b.revenueCents - a.revenueCents)
      .slice(0, 5)
      .map((item) => ({
        name: item.name,
        quantity: item.quantity,
        revenue: item.revenueCents / 100,
      }));

    const newMessages = contacts.filter((c) => c.status === 'new').length;
    const newCatering = inquiries.filter((i) => i.status === 'new').length;
    const soldOutItems = menuItems.filter((m) => m.available === false).length;

    const recentInquiries = [
      ...contacts.slice(0, 5).map((c) => ({
        _id: c._id,
        kind: 'message',
        name: c.name,
        subtitle: c.message,
        status: c.status,
        createdAt: c.createdAt,
        link: '/admin/messages',
      })),
      ...inquiries.slice(0, 5).map((inq) => ({
        _id: inq._id,
        kind: 'catering',
        name: inq.name,
        subtitle: `${inq.eventType} · ${inq.guestCount} guests (${inq.eventDate})`,
        status: inq.status,
        createdAt: inq.createdAt,
        link: '/admin/catering',
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);

    return res.status(200).json({
      success: true,
      summary: {
        totalRevenue,
        todayRevenue,
        totalOrders: orders.length,
        todayOrders,
        activeOrders,
        completedOrders,
        cancelledOrders,
        averageOrderValue,
        deliveryCount,
        pickupCount,
        totalMenuItems: menuItems.length,
        soldOutItems,
        newMessages,
        totalMessages: contacts.length,
        newCatering,
        totalCatering: inquiries.length,
        totalSubscribers: subscriberCount,
      },
      statusBreakdown,
      dailyStats: Array.from(dailyMap.values()),
      topItems,
      recentOrders: orders.slice(0, 6),
      recentInquiries,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to compute admin overview',
    });
  }
};
