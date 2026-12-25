import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaBoxOpen,
  FaChartBar,
  FaConciergeBell,
  FaEnvelope,
  FaExclamationCircle,
  FaFire,
  FaMoneyBillWave,
  FaStore,
  FaSyncAlt,
  FaTruck,
  FaUsers,
  FaUtensils,
} from "react-icons/fa";
import api from "../../api/axiosConfig";
import toast from "react-hot-toast";
import { useAdminNotifications } from "../../context/AdminNotificationContext";

const STATUS_BADGE = {
  received: { label: "Received", classes: "bg-blue-100 text-blue-700" },
  preparing: { label: "Preparing", classes: "bg-amber-100 text-amber-800" },
  driver_assigned: {
    label: "Driver Assigned",
    classes: "bg-purple-100 text-purple-700",
  },
  on_the_way: { label: "On the Way", classes: "bg-orange-100 text-orange-700" },
  ready_for_pickup: {
    label: "Ready Pickup",
    classes: "bg-purple-100 text-purple-700",
  },
  delivered: { label: "Delivered", classes: "bg-green-100 text-green-700" },
  collected: { label: "Collected", classes: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", classes: "bg-red-100 text-red-700" },
};

function getNextStatusAction(order) {
  const isPickup = order.fulfillmentMethod === "pickup";
  switch (order.status) {
    case "received":
      return { nextStatus: "preparing", label: "Start Preparing" };
    case "preparing":
      return isPickup
        ? { nextStatus: "ready_for_pickup", label: "Ready for Pickup" }
        : { nextStatus: "driver_assigned", label: "Assign Driver" };
    case "driver_assigned":
      return { nextStatus: "on_the_way", label: "Out for Delivery" };
    case "on_the_way":
      return { nextStatus: "delivered", label: "Mark Delivered" };
    case "ready_for_pickup":
      return { nextStatus: "collected", label: "Mark Collected" };
    default:
      return null;
  }
}

function AdminOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [advancingId, setAdvancingId] = useState(null);

  const navigate = useNavigate();
  const notificationCtx = useAdminNotifications();
  const subscribeAdminEvents = notificationCtx?.subscribeAdminEvents;

  const fetchOverview = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const { data } = await api.get("/admin/overview");
        if (!data || typeof data !== "object" || !data.summary) {
          setOverview(null);
          setError("Could not load admin overview (unexpected server response).");
          return;
        }
        setOverview(data);
        setError(null);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          toast.error("Please sign in to view the dashboard.");
          navigate("/admin/login", { replace: true });
          return;
        }
        setError("Could not load admin overview.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    fetchOverview(false);
  }, [fetchOverview]);

  useEffect(() => {
    if (!subscribeAdminEvents) return undefined;
    return subscribeAdminEvents((eventName) => {
      if (
        eventName === "order:created" ||
        eventName === "order:updated" ||
        eventName === "contact:created" ||
        eventName === "catering:created" ||
        eventName === "subscriber:created" ||
        eventName === "counts:updated"
      ) {
        fetchOverview(false);
      }
    });
  }, [subscribeAdminEvents, fetchOverview]);

  const handleQuickAdvance = async (order) => {
    const action = getNextStatusAction(order);
    if (!action) return;
    setAdvancingId(order._id);
    try {
      await api.put(`/orders/${order._id}`, { status: action.nextStatus });
      toast.success(`Order #${order._id.slice(-6)} updated`);
      fetchOverview(false);
    } catch {
      toast.error("Could not update order status");
    } finally {
      setAdvancingId(null);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading admin overview"
        className="max-w-7xl mx-auto px-6 py-10 animate-pulse"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-black uppercase">Admin — Overview</h1>
            <div className="h-4 w-52 bg-gray-200 rounded" />
          </div>
          <div className="h-10 w-28 bg-gray-200 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm h-72" />
          <div className="bg-white rounded-2xl p-6 shadow-sm h-72" />
        </div>
        <span className="sr-only">Loading admin overview...</span>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4 text-center px-6">
        <FaExclamationCircle className="text-red-500" size={44} />
        <p className="text-gray-600 font-medium">
          {error || "Unable to load dashboard"}
        </p>
      </div>
    );
  }

  const {
    summary,
    dailyStats = [],
    topItems = [],
    recentOrders = [],
    recentInquiries = [],
  } = overview;

  const maxDailyRevenue = Math.max(
    ...dailyStats.map((d) => d.revenue || 0),
    1
  );
  const totalFulfillment =
    (summary.deliveryCount || 0) + (summary.pickupCount || 0);
  const deliveryPct =
    totalFulfillment > 0
      ? Math.round((summary.deliveryCount / totalFulfillment) * 100)
      : 0;
  const pickupPct = totalFulfillment > 0 ? 100 - deliveryPct : 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase">Admin — Overview</h1>
          <p className="text-gray-500 text-sm">
            Real-time snapshot of revenue, kitchen queue, and customer activity
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOverview(true)}
          disabled={refreshing}
          className="border border-gray-200 bg-white text-gray-800 hover:border-black px-4 py-2.5 rounded-xl font-bold uppercase text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <FaSyncAlt
            size={12}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              Today&apos;s Revenue
            </span>
            <FaMoneyBillWave className="text-green-600" size={16} />
          </div>
          <p className="text-3xl font-black text-gray-900">
            R{Number(summary.todayRevenue || 0).toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1.5">
            {summary.todayOrders} order{summary.todayOrders === 1 ? "" : "s"}{" "}
            today · All-time R{Number(summary.totalRevenue || 0).toFixed(2)}
          </p>
        </div>

        <Link
          to="/admin/orders"
          className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:border-black transition-colors group"
        >
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              Active Orders
            </span>
            <FaBoxOpen className="text-red-600" size={16} />
          </div>
          <div className="flex items-baseline gap-3">
            <p className="text-3xl font-black text-gray-900">
              {summary.activeOrders}
            </p>
            {summary.activeOrders > 0 && (
              <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                In Kitchen
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1 group-hover:text-red-600">
            {summary.completedOrders} completed · {summary.totalOrders} total{" "}
            <FaArrowRight size={10} />
          </p>
        </Link>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              Avg Order Value
            </span>
            <FaChartBar className="text-blue-600" size={16} />
          </div>
          <p className="text-3xl font-black text-gray-900">
            R{Number(summary.averageOrderValue || 0).toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1.5">
            {summary.deliveryCount} delivery · {summary.pickupCount} pickup
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">
              Inbox &amp; Store Status
            </span>
            <FaUtensils className="text-amber-600" size={15} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/messages"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100"
            >
              <FaEnvelope size={11} /> {summary.newMessages} new msg
            </Link>
            <Link
              to="/admin/catering"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100"
            >
              <FaConciergeBell size={11} /> {summary.newCatering} catering
            </Link>
          </div>
          <p className="text-xs text-gray-500 mt-2.5 flex items-center justify-between">
            <span>
              <Link to="/admin/subscribers" className="hover:underline">
                <FaUsers className="inline mr-1 text-gray-400" size={11} />
                {summary.totalSubscribers} crew
              </Link>
            </span>
            <Link
              to="/admin/menu"
              className={
                summary.soldOutItems > 0
                  ? "text-red-600 font-bold hover:underline"
                  : "hover:underline"
              }
            >
              {summary.soldOutItems} sold out
            </Link>
          </p>
        </div>
      </div>

      {/* 7-Day Revenue + Fulfillment / Top Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-lg font-black uppercase">7-Day Revenue</h2>
              <p className="text-xs text-gray-500">
                Daily completed and active order totals (excluding cancelled)
              </p>
            </div>
            <span className="text-xs font-bold uppercase text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              Last 7 Days
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4">
            {dailyStats.map((day) => {
              const heightPct =
                day.revenue > 0
                  ? Math.max(8, Math.round((day.revenue / maxDailyRevenue) * 100))
                  : 4;

              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center h-full justify-end gap-2 group"
                >
                  <span className="text-[11px] font-bold text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    R{day.revenue.toFixed(0)}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      title={`${day.label}: R${day.revenue.toFixed(2)} (${day.orders} orders)`}
                      className={`w-full max-w-[40px] rounded-t-xl transition-all ${
                        day.revenue > 0
                          ? "bg-black group-hover:bg-red-600"
                          : "bg-gray-100"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-gray-700">
                      {day.label}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {day.orders} ord
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fulfillment Split & Top Dishes */}
        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-sm font-black uppercase tracking-wider text-gray-700 mb-4">
              Fulfillment Split
            </h2>
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="inline-flex items-center gap-1.5 text-blue-700">
                <FaTruck size={12} /> Delivery ({deliveryPct}%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-700">
                <FaStore size={12} /> Pickup ({pickupPct}%)
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden flex">
              <div
                className="bg-blue-600 h-full transition-all"
                style={{ width: `${deliveryPct}%` }}
              />
              <div
                className="bg-amber-500 h-full transition-all"
                style={{ width: `${pickupPct}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-black uppercase tracking-wider text-gray-700 flex items-center gap-2">
                <FaFire className="text-red-600" size={13} /> Top Dishes
              </h2>
              <Link
                to="/admin/menu"
                className="text-xs font-bold uppercase text-red-600 hover:underline"
              >
                Menu →
              </Link>
            </div>

            {topItems.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">
                Top-selling dishes will appear after orders arrive.
              </p>
            ) : (
              <div className="space-y-3">
                {topItems.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-gray-100 text-xs font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-gray-900 truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-black text-gray-900">
                        {item.quantity} sold
                      </p>
                      <p className="text-[11px] text-gray-400">
                        R{item.revenue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Kitchen Queue & Recent Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders with Quick Advance */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black uppercase">Latest Orders</h2>
            <Link
              to="/admin/orders"
              className="text-xs font-bold uppercase text-red-600 hover:underline"
            >
              Manage All →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">
              No orders placed yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentOrders.map((order) => {
                const badge = STATUS_BADGE[order.status] || {
                  label: order.status,
                  classes: "bg-gray-100 text-gray-700",
                };
                const nextAction = getNextStatusAction(order);

                return (
                  <div
                    key={order._id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-900">
                          #{order._id.slice(-6)}
                        </span>
                        <span className="font-bold text-sm text-gray-900 truncate">
                          {order.customerInfo?.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {order.fulfillmentMethod === "pickup"
                          ? "Pickup"
                          : "Delivery"}{" "}
                        · R{Number(order.total || 0).toFixed(2)} ·{" "}
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    {nextAction && (
                      <button
                        type="button"
                        onClick={() => handleQuickAdvance(order)}
                        disabled={advancingId === order._id}
                        className="bg-black text-white hover:bg-red-600 text-[11px] font-bold uppercase px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {advancingId === order._id
                          ? "Updating..."
                          : nextAction.label}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Messages & Catering Inquiries */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black uppercase">
              Recent Messages &amp; Catering
            </h2>
            <div className="flex gap-3 text-xs font-bold uppercase">
              <Link
                to="/admin/messages"
                className="text-red-600 hover:underline"
              >
                Messages
              </Link>
              <Link
                to="/admin/catering"
                className="text-red-600 hover:underline"
              >
                Catering
              </Link>
            </div>
          </div>

          {recentInquiries.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">
              No customer messages or catering requests yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentInquiries.map((item) => (
                <Link
                  key={`${item.kind}-${item._id}`}
                  to={item.link}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                      {item.kind === "catering" ? (
                        <FaConciergeBell
                          className="text-amber-600"
                          size={13}
                        />
                      ) : (
                        <FaEnvelope className="text-blue-600" size={13} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-gray-900 truncate">
                          {item.name}
                        </p>
                        {item.status === "new" && (
                          <span className="bg-yellow-100 text-yellow-800 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                            New
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-gray-400 shrink-0">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminOverview;
