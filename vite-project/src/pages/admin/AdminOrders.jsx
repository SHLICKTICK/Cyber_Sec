import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaChevronDown,
  FaChevronUp,
  FaCommentDots,
  FaEnvelope,
  FaExclamationCircle,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaPhone,
  FaSearch,
  FaStore,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";
import api from "../../api/axiosConfig";
import toast from "react-hot-toast";
import { useAdminNotifications } from "../../context/AdminNotificationContext";

const deliveryStatusOptions = [
  { value: "received", label: "Order Received" },
  { value: "preparing", label: "Preparing" },
  { value: "driver_assigned", label: "Driver Assigned" },
  { value: "on_the_way", label: "On the Way" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const pickupStatusOptions = [
  { value: "received", label: "Order Received" },
  { value: "preparing", label: "Preparing" },
  { value: "ready_for_pickup", label: "Ready for Pickup" },
  { value: "collected", label: "Collected" },
  { value: "cancelled", label: "Cancelled" },
];

const allStatusFilterOptions = [
  { value: "all", label: "All Statuses" },
  { value: "received", label: "Order Received" },
  { value: "preparing", label: "Preparing" },
  { value: "driver_assigned", label: "Driver Assigned" },
  { value: "on_the_way", label: "On the Way" },
  { value: "ready_for_pickup", label: "Ready for Pickup" },
  { value: "delivered", label: "Delivered" },
  { value: "collected", label: "Collected" },
  { value: "cancelled", label: "Cancelled" },
];

const statusColors = {
  received: "bg-blue-100 text-blue-700",
  preparing: "bg-amber-100 text-amber-700",
  driver_assigned: "bg-purple-100 text-purple-700",
  on_the_way: "bg-orange-100 text-orange-700",
  delivered: "bg-green-100 text-green-700",
  ready_for_pickup: "bg-purple-100 text-purple-700",
  collected: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("all");
  const [expandedOrderIds, setExpandedOrderIds] = useState(() => new Set());
  const [highlightedOrderId, setHighlightedOrderId] = useState(null);

  const navigate = useNavigate();
  const notificationCtx = useAdminNotifications();
  const subscribeAdminEvents = notificationCtx?.subscribeAdminEvents;

  const fetchOrders = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) setRefreshing(true);
      try {
        const { data } = await api.get("/orders");
        setOrders(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          toast.error("Please sign in to view orders.");
          navigate("/admin/login", { replace: true });
          return;
        }
        setError("Could not load orders.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    fetchOrders(false);
  }, [fetchOrders]);

  useEffect(() => {
    if (!subscribeAdminEvents) return undefined;
    let highlightTimer = null;

    const unsubscribe = subscribeAdminEvents((eventName, payload) => {
      const incoming = payload?.order;
      if (!incoming || !incoming._id) return;

      if (eventName === "order:created") {
        setOrders((prev) => {
          if (prev.some((o) => o._id === incoming._id)) return prev;
          return [incoming, ...prev];
        });
        setHighlightedOrderId(incoming._id);
        clearTimeout(highlightTimer);
        highlightTimer = setTimeout(() => setHighlightedOrderId(null), 5000);
      } else if (eventName === "order:updated") {
        setOrders((prev) =>
          prev.map((o) => (o._id === incoming._id ? incoming : o))
        );
      }
    });

    return () => {
      clearTimeout(highlightTimer);
      unsubscribe();
    };
  }, [subscribeAdminEvents]);

  const toggleExpand = (orderId) => {
    setExpandedOrderIds((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}`, { status: newStatus });

      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? data : order))
      );

      toast.success("Order status updated!");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        toast.error("Session expired. Please sign in again.");
        navigate("/admin/login", { replace: true });
        return;
      }
      toast.error("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      const orderFulfillment =
        order.fulfillmentMethod === "pickup" ? "pickup" : "delivery";
      if (
        fulfillmentFilter !== "all" &&
        orderFulfillment !== fulfillmentFilter
      ) {
        return false;
      }
      if (!q) return true;

      const customer = order.customerInfo || {};
      const itemMatch = (order.items || []).some((item) =>
        item.name?.toLowerCase().includes(q)
      );
      return (
        order._id?.toLowerCase().includes(q) ||
        customer.name?.toLowerCase().includes(q) ||
        customer.phone?.toLowerCase().includes(q) ||
        customer.email?.toLowerCase().includes(q) ||
        customer.address?.toLowerCase().includes(q) ||
        order.deliveryNotes?.toLowerCase().includes(q) ||
        itemMatch
      );
    });
  }, [orders, searchQuery, statusFilter, fulfillmentFilter]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "all" ||
    fulfillmentFilter !== "all";

  const queueCounts = useMemo(
    () => ({
      received: orders.filter((o) => o.status === "received").length,
      preparing: orders.filter((o) => o.status === "preparing").length,
      inTransit: orders.filter((o) =>
        ["driver_assigned", "on_the_way", "ready_for_pickup"].includes(o.status)
      ).length,
      completed: orders.filter((o) =>
        ["delivered", "collected"].includes(o.status)
      ).length,
    }),
    [orders]
  );

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading orders"
        className="max-w-7xl mx-auto px-6 py-10 animate-pulse"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-black uppercase">Admin — Orders</h1>
            <div className="h-4 w-40 bg-gray-200 rounded" />
          </div>
          <div className="h-10 w-28 bg-gray-200 rounded-xl" />
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="h-10 flex-1 bg-gray-100 rounded-xl" />
          <div className="flex items-center gap-3">
            <div className="h-10 w-36 bg-gray-100 rounded-xl" />
            <div className="h-10 w-44 bg-gray-100 rounded-xl" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="px-6 py-4 flex items-center gap-6">
                <div className="w-5 h-5 bg-gray-200 rounded" />
                <div className="h-4 w-16 bg-gray-200 rounded" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-32 bg-gray-200 rounded" />
                  <div className="h-3 w-24 bg-gray-100 rounded" />
                </div>
                <div className="h-6 w-20 bg-gray-100 rounded-full" />
                <div className="h-4 w-14 bg-gray-100 rounded" />
                <div className="h-4 w-16 bg-gray-200 rounded" />
                <div className="h-8 w-32 bg-gray-100 rounded-full" />
                <div className="h-4 w-20 bg-gray-100 rounded hidden md:block" />
              </div>
            ))}
          </div>
        </div>
        <span className="sr-only">Loading orders...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4 text-center px-6">
        <FaExclamationCircle className="text-red-500" size={44} />
        <p className="text-gray-600 font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase">Admin — Orders</h1>
          <p className="text-gray-500 text-sm">
            Showing {filteredOrders.length} of {orders.length} order
            {orders.length === 1 ? "" : "s"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(true)}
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

      {/* Kitchen Queue Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <button
          type="button"
          onClick={() =>
            setStatusFilter((prev) => (prev === "received" ? "all" : "received"))
          }
          className={`text-left rounded-2xl p-4 border transition-colors cursor-pointer ${
            statusFilter === "received"
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white border-gray-100 hover:border-blue-300"
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-75">
            New Orders
          </p>
          <p className="text-2xl font-black mt-1">{queueCounts.received}</p>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter((prev) =>
              prev === "preparing" ? "all" : "preparing"
            )
          }
          className={`text-left rounded-2xl p-4 border transition-colors cursor-pointer ${
            statusFilter === "preparing"
              ? "bg-amber-600 text-white border-amber-600"
              : "bg-white border-gray-100 hover:border-amber-300"
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider opacity-75">
            Preparing
          </p>
          <p className="text-2xl font-black mt-1">{queueCounts.preparing}</p>
        </button>

        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Ready / En Route
          </p>
          <p className="text-2xl font-black mt-1 text-purple-700">
            {queueCounts.inTransit}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Completed
          </p>
          <p className="text-2xl font-black mt-1 text-green-700">
            {queueCounts.completed}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <FaSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={13}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID, customer, phone, address, or dish..."
            className="w-full border border-gray-200 rounded-xl pl-9 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by order status"
            className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
          >
            {allStatusFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {[
              { value: "all", label: "All" },
              { value: "delivery", label: "Delivery" },
              { value: "pickup", label: "Pickup" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFulfillmentFilter(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer ${
                  fulfillmentFilter === opt.value
                    ? "bg-black text-white"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setFulfillmentFilter("all");
              }}
              className="text-xs font-bold uppercase text-red-600 hover:underline px-2 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="w-10 px-4 py-4" />
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Order ID
                </th>
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Customer
                </th>
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Fulfillment
                </th>
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Items
                </th>
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Total
                </th>
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Status
                </th>
                <th className="text-left px-4 py-4 font-bold uppercase text-xs text-gray-500">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderIds.has(order._id);
                const isPickup = order.fulfillmentMethod === "pickup";
                const totalUnits = (order.items || []).reduce(
                  (sum, item) => sum + (item.quantity || 0),
                  0
                );

                return (
                  <Fragment key={order._id}>
                    <tr
                      onClick={() => toggleExpand(order._id)}
                      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${
                        highlightedOrderId === order._id
                          ? "bg-amber-50"
                          : isExpanded
                            ? "bg-gray-50/70"
                            : ""
                      }`}
                    >
                      <td className="px-4 py-4 text-gray-400">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(order._id);
                          }}
                          aria-label={
                            isExpanded
                              ? "Collapse order details"
                              : "Expand order details"
                          }
                          className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-600 cursor-pointer"
                        >
                          {isExpanded ? (
                            <FaChevronUp size={12} />
                          ) : (
                            <FaChevronDown size={12} />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-gray-600">
                        {order._id.slice(-8)}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-bold">{order.customerInfo.name}</p>
                        <p className="text-gray-400 text-xs">
                          {order.customerInfo.phone}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                            isPickup
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {isPickup ? "Pickup" : "Delivery"}
                        </span>
                        {!isPickup && order.deliveryNotes && (
                          <p
                            className="text-xs text-gray-500 mt-1 max-w-[180px] truncate"
                            title={order.deliveryNotes}
                          >
                            Note: {order.deliveryNotes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-gray-600">
                        <span className="font-semibold text-gray-900">
                          {totalUnits}
                        </span>{" "}
                        {totalUnits === 1 ? "item" : "items"}
                      </td>
                      <td className="px-4 py-4 font-bold">
                        R{order.total.toFixed(2)}
                      </td>
                      <td
                        className="px-4 py-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          disabled={updatingId === order._id}
                          className={`text-xs font-bold px-3 py-2 rounded-full capitalize cursor-pointer border-0 focus:outline-none focus:ring-2 focus:ring-black
                            ${statusColors[order.status] || "bg-gray-100 text-gray-600"}
                            ${updatingId === order._id ? "opacity-50 cursor-wait" : ""}`}
                        >
                          {(isPickup
                            ? pickupStatusOptions
                            : deliveryStatusOptions
                          ).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-4 text-gray-500 text-xs whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString()} <br />
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </td>
                    </tr>

                    {/* Expanded Order Detail Panel */}
                    {isExpanded && (
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <td colSpan={8} className="px-6 py-6">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Ordered Items */}
                            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
                              <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-4">
                                Ordered Items ({order.items.length} line
                                {order.items.length === 1 ? "" : "s"})
                              </h4>
                              <div className="divide-y divide-gray-100">
                                {order.items.map((item, idx) => (
                                  <div
                                    key={`${order._id}-item-${idx}`}
                                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      {item.image && (
                                        <img
                                          src={item.image}
                                          alt={item.name}
                                          className="w-11 h-11 rounded-lg object-contain bg-gray-100 p-1 shrink-0"
                                          onError={(e) => {
                                            e.currentTarget.style.display =
                                              "none";
                                          }}
                                        />
                                      )}
                                      <div className="min-w-0">
                                        <p className="font-bold text-gray-900 truncate">
                                          {item.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          R{Number(item.price).toFixed(2)} ×{" "}
                                          {item.quantity}
                                        </p>
                                      </div>
                                    </div>
                                    <p className="font-bold text-gray-900 shrink-0">
                                      R
                                      {(item.price * item.quantity).toFixed(2)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              <div className="border-t border-gray-100 mt-4 pt-3 flex justify-between items-center text-sm">
                                <span className="text-gray-500 font-semibold">
                                  Order Total
                                </span>
                                <span className="font-black text-base text-red-600">
                                  R{order.total.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            {/* Customer & Delivery Details */}
                            <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3 text-sm">
                              <h4 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1">
                                Customer & Fulfillment
                              </h4>

                              <div>
                                <p className="text-[11px] font-bold uppercase text-gray-400">
                                  Full Order ID
                                </p>
                                <p className="font-mono text-xs text-gray-700 break-all">
                                  {order._id}
                                </p>
                              </div>

                              <div className="flex items-center gap-2.5 text-gray-700">
                                <FaPhone
                                  className="text-gray-400 shrink-0"
                                  size={13}
                                />
                                <span>{order.customerInfo.phone}</span>
                              </div>

                              <div className="flex items-center gap-2.5 text-gray-700 break-all">
                                <FaEnvelope
                                  className="text-gray-400 shrink-0"
                                  size={13}
                                />
                                <span>{order.customerInfo.email}</span>
                              </div>

                              <div className="flex items-center gap-2.5 text-gray-700">
                                <FaMoneyBillWave
                                  className="text-gray-400 shrink-0"
                                  size={13}
                                />
                                <span>
                                  {isPickup
                                    ? "Pay on Collection"
                                    : "Cash on Delivery"}
                                </span>
                              </div>

                              <hr className="border-gray-100 my-1" />

                              {isPickup ? (
                                <div className="flex items-start gap-2.5">
                                  <FaStore
                                    className="text-amber-600 mt-0.5 shrink-0"
                                    size={14}
                                  />
                                  <div>
                                    <p className="text-xs font-bold uppercase text-gray-500">
                                      Store Pickup
                                    </p>
                                    <p className="text-gray-700 text-xs mt-0.5">
                                      123 Lekele Str, Ikageng Gate, Potchefstroom
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-start gap-2.5">
                                    <FaMapMarkerAlt
                                      className="text-red-600 mt-0.5 shrink-0"
                                      size={14}
                                    />
                                    <div>
                                      <p className="text-xs font-bold uppercase text-gray-500">
                                        Delivery Address
                                      </p>
                                      <p className="text-gray-800 mt-0.5 whitespace-pre-wrap">
                                        {order.customerInfo.address ||
                                          "No address provided"}
                                      </p>
                                    </div>
                                  </div>

                                  {order.deliveryNotes && (
                                    <div className="flex items-start gap-2.5 bg-gray-50 rounded-lg p-3 mt-1">
                                      <FaCommentDots
                                        className="text-gray-400 mt-0.5 shrink-0"
                                        size={13}
                                      />
                                      <div>
                                        <p className="text-[11px] font-bold uppercase text-gray-500">
                                          Delivery Instructions / Gate Code
                                        </p>
                                        <p className="text-gray-700 text-xs mt-0.5 whitespace-pre-wrap">
                                          {order.deliveryNotes}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p>
              {orders.length === 0
                ? "No orders yet."
                : "No orders match your current filters."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setFulfillmentFilter("all");
                }}
                className="mt-3 text-xs font-bold uppercase text-red-600 hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;