import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaArrowRight, FaStore, FaTimes } from "react-icons/fa";
import { MdDeliveryDining } from "react-icons/md";
import toast from "react-hot-toast";
import api, { API_BASE_URL } from "../api/axiosConfig";
import {
  dismissOrderBanner,
  getLatestActiveOrder,
  removeRecentOrder,
  saveRecentOrder,
  subscribeRecentOrders,
  TERMINAL_ORDER_STATUSES,
} from "../utils/RecentOrders";
import { playNotificationChime } from "../utils/NotificationSound";

const STATUS_LABELS = {
  received: "Order Received",
  preparing: "Preparing",
  driver_assigned: "Driver Assigned",
  on_the_way: "On the Way",
  ready_for_pickup: "Ready for Pickup",
  delivered: "Delivered",
  collected: "Collected",
  cancelled: "Cancelled",
};

function ActiveOrderBanner() {
  const location = useLocation();
  const [activeOrder, setActiveOrder] = useState(() => getLatestActiveOrder());
  const lastStatusRef = useRef(activeOrder?.status || null);

  const isOnOrderPage =
    location.pathname.startsWith("/order-confirmation/") ||
    location.pathname === "/track-order";

  useEffect(() => {
    const sync = () => {
      const latest = getLatestActiveOrder();
      lastStatusRef.current = latest?.status || null;
      setActiveOrder(latest);
    };
    sync();
    return subscribeRecentOrders(sync);
  }, []);

  useEffect(() => {
    if (!activeOrder?._id || isOnOrderPage) return;

    let cancelled = false;

    const applyOrderUpdate = (data) => {
      if (cancelled || !data || !data._id) return;
      const prevStatus = lastStatusRef.current;
      lastStatusRef.current = data.status;
      saveRecentOrder(data);

      if (prevStatus && prevStatus !== data.status) {
        const label = STATUS_LABELS[data.status] || data.status;
        playNotificationChime();
        toast.success(`Order #${String(data._id).slice(-6)}: ${label}`, {
          duration: 5000,
        });
      }

      if (TERMINAL_ORDER_STATUSES.has(data.status)) {
        setActiveOrder(null);
      } else {
        setActiveOrder((prev) =>
          prev && prev._id === data._id
            ? {
                ...prev,
                status: data.status,
                fulfillmentMethod: data.fulfillmentMethod,
                total: data.total,
              }
            : prev
        );
      }
    };

    const refreshStatus = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const { data } = await api.get(`/orders/${activeOrder._id}`);
        applyOrderUpdate(data);
      } catch (err) {
        if (!cancelled && err.response?.status === 404) {
          removeRecentOrder(activeOrder._id);
          setActiveOrder(null);
        }
      }
    };

    refreshStatus();

    const eventSource = new EventSource(
      `${API_BASE_URL}/notifications/orders/${encodeURIComponent(activeOrder._id)}/stream`
    );

    eventSource.addEventListener("order:updated", (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.order) applyOrderUpdate(payload.order);
      } catch {
        // Ignore
      }
    });

    document.addEventListener("visibilitychange", refreshStatus);

    return () => {
      cancelled = true;
      eventSource.close();
      document.removeEventListener("visibilitychange", refreshStatus);
    };
  }, [activeOrder?._id, isOnOrderPage]);

  if (!activeOrder || isOnOrderPage) {
    return null;
  }

  const isPickup = activeOrder.fulfillmentMethod === "pickup";
  const statusLabel = STATUS_LABELS[activeOrder.status] || "In Progress";

  return (
    <div className="bg-black text-white border-b border-white/10 px-4 md:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
          <div className="hidden sm:flex items-center justify-center text-red-500 shrink-0">
            {isPickup ? <FaStore size={15} /> : <MdDeliveryDining size={19} />}
          </div>
          <p className="text-xs md:text-sm font-medium truncate">
            <span className="font-black uppercase tracking-wide">
              Active {isPickup ? "Pickup" : "Delivery"} Order
            </span>
            <span className="text-gray-400 mx-2">·</span>
            <span className="font-mono text-xs text-gray-300">
              #{activeOrder._id.slice(-6)}
            </span>
            <span className="text-gray-400 mx-2">·</span>
            <span className="inline-block bg-white/10 text-green-300 font-bold uppercase text-[11px] px-2 py-0.5 rounded-full">
              {statusLabel}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/order-confirmation/${activeOrder._id}`}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wide px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 transition-colors"
          >
            Track Order <FaArrowRight size={10} />
          </Link>
          <button
            type="button"
            onClick={() => dismissOrderBanner(activeOrder._id)}
            aria-label="Dismiss active order banner"
            className="text-gray-400 hover:text-white p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <FaTimes size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ActiveOrderBanner;
