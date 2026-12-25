const RECENT_ORDERS_KEY = "recentOrders";
const DISMISSED_BANNERS_KEY = "dismissedOrderBannerIds";
const RECENT_ORDERS_EVENT = "recent-orders-updated";
const MAX_STORED_ORDERS = 5;
const ACTIVE_WINDOW_MS = 4 * 60 * 60 * 1000; // 4 hours

export const TERMINAL_ORDER_STATUSES = new Set([
  "delivered",
  "collected",
  "cancelled",
]);

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(RECENT_ORDERS_EVENT));
  }
}

export function getRecentOrders() {
  try {
    const raw = localStorage.getItem(RECENT_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentOrder(order) {
  if (!order?._id) return;
  const itemCount = Array.isArray(order.items)
    ? order.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
    : order.itemCount || 0;

  const entry = {
    _id: order._id,
    status: order.status || "received",
    fulfillmentMethod:
      order.fulfillmentMethod === "pickup" ? "pickup" : "delivery",
    total: Number(order.total) || 0,
    itemCount,
    createdAt: order.createdAt || new Date().toISOString(),
    updatedAt: order.updatedAt || new Date().toISOString(),
  };

  try {
    const existing = getRecentOrders().filter((o) => o._id !== order._id);
    const next = [entry, ...existing].slice(0, MAX_STORED_ORDERS);
    localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(next));
    notifyChange();
  } catch {
    // Ignore storage quota errors
  }
}

export function removeRecentOrder(orderId) {
  if (!orderId) return;
  try {
    const next = getRecentOrders().filter((o) => o._id !== orderId);
    localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(next));
    notifyChange();
  } catch {
    // Ignore storage errors
  }
}

function getDismissedBannerIds() {
  try {
    const raw = sessionStorage.getItem(DISMISSED_BANNERS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function dismissOrderBanner(orderId) {
  if (!orderId) return;
  try {
    const dismissed = getDismissedBannerIds();
    dismissed.add(orderId);
    sessionStorage.setItem(
      DISMISSED_BANNERS_KEY,
      JSON.stringify([...dismissed])
    );
    notifyChange();
  } catch {
    // Ignore storage errors
  }
}

export function getLatestActiveOrder() {
  const now = Date.now();
  const dismissed = getDismissedBannerIds();
  const orders = getRecentOrders();

  return (
    orders.find((order) => {
      if (!order?._id || dismissed.has(order._id)) return false;
      if (TERMINAL_ORDER_STATUSES.has(order.status)) return false;
      const createdTime = new Date(order.createdAt).getTime();
      if (!Number.isFinite(createdTime)) return false;
      return now - createdTime <= ACTIVE_WINDOW_MS;
    }) || null
  );
}

export function subscribeRecentOrders(callback) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e) => {
    if (!e.key || e.key === RECENT_ORDERS_KEY) {
      callback();
    }
  };
  window.addEventListener(RECENT_ORDERS_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(RECENT_ORDERS_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}
