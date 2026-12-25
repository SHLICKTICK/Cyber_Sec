import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaExclamationCircle,
  FaSearch,
  FaStore,
  FaTruck,
} from "react-icons/fa";
import api from "../api/axiosConfig";
import {
  getRecentOrders,
  saveRecentOrder,
  subscribeRecentOrders,
} from "../utils/RecentOrders";

const STATUS_BADGES = {
  received: {
    label: "Order Received",
    classes: "bg-blue-100 text-blue-700",
  },
  preparing: {
    label: "Preparing",
    classes: "bg-amber-100 text-amber-800",
  },
  driver_assigned: {
    label: "Driver Assigned",
    classes: "bg-purple-100 text-purple-700",
  },
  on_the_way: {
    label: "On the Way",
    classes: "bg-orange-100 text-orange-700",
  },
  ready_for_pickup: {
    label: "Ready for Pickup",
    classes: "bg-purple-100 text-purple-700",
  },
  delivered: {
    label: "Delivered",
    classes: "bg-green-100 text-green-700",
  },
  collected: {
    label: "Collected",
    classes: "bg-green-100 text-green-700",
  },
  cancelled: {
    label: "Cancelled",
    classes: "bg-red-100 text-red-700",
  },
};

function TrackOrder() {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [recentOrders, setRecentOrders] = useState(() => getRecentOrders());

  const navigate = useNavigate();

  useEffect(() => {
    const sync = () => setRecentOrders(getRecentOrders());
    return subscribeRecentOrders(sync);
  }, []);

  const handleLookup = async (e) => {
    e.preventDefault();
    const cleanedId = orderIdInput.trim().replace(/^#/, "");
    if (!cleanedId) {
      setLookupError("Please enter your Order ID.");
      return;
    }

    setLookupError("");
    setSearching(true);
    try {
      const { data } = await api.get(`/orders/${encodeURIComponent(cleanedId)}`);
      saveRecentOrder(data);
      navigate(`/order-confirmation/${data._id}`, {
        state: { order: data },
      });
    } catch (err) {
      if (err.response?.status === 404) {
        setLookupError(
          "No order matched that ID. Please double-check your receipt or confirmation link."
        );
      } else {
        setLookupError(
          "Could not look up that order right now. Please try again shortly."
        );
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Intro */}
      <div className="flex flex-col items-center text-center mb-10">
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          Live Order Status
        </p>
        <h1
          className="text-5xl md:text-7xl font-black uppercase leading-none"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          Track Your Order
        </h1>
        <p className="text-gray-500 text-sm mt-3 max-w-md">
          Enter the Order ID from your confirmation page or PDF receipt to check
          real-time preparation, pickup, or delivery progress.
        </p>
      </div>

      {/* Lookup Card */}
      <form
        onSubmit={handleLookup}
        className="bg-white rounded-2xl shadow-md p-6 md:p-8 mb-8"
      >
        <label
          htmlFor="order-id-input"
          className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2"
        >
          Order ID
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FaSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={14}
            />
            <input
              id="order-id-input"
              type="text"
              value={orderIdInput}
              onChange={(e) => {
                setOrderIdInput(e.target.value);
                if (lookupError) setLookupError("");
              }}
              placeholder="Paste your Order ID here"
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="bg-black text-white font-black uppercase text-xs tracking-wide px-7 py-3.5 rounded-xl hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
          >
            {searching ? "Checking..." : "Find Order"}
            {!searching && <FaArrowRight size={12} />}
          </button>
        </div>

        {lookupError && (
          <div className="mt-4 flex items-center gap-2 text-red-600 text-sm font-medium bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            <FaExclamationCircle className="shrink-0" size={15} />
            <span>{lookupError}</span>
          </div>
        )}
      </form>

      {/* Recent Orders on This Device */}
      {recentOrders.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
          <h2 className="text-lg font-black uppercase mb-4">
            Recent Orders on This Device
          </h2>
          <div className="divide-y divide-gray-100">
            {recentOrders.map((item) => {
              const badge = STATUS_BADGES[item.status] || {
                label: "In Progress",
                classes: "bg-gray-100 text-gray-700",
              };
              const isPickup = item.fulfillmentMethod === "pickup";

              return (
                <div
                  key={item._id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700 shrink-0">
                      {isPickup ? <FaStore size={15} /> : <FaTruck size={15} />}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-900">
                          #{item._id.slice(-8)}
                        </span>
                        <span
                          className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {isPickup ? "Store Pickup" : "Delivery"}
                        {item.itemCount
                          ? ` · ${item.itemCount} ${item.itemCount === 1 ? "item" : "items"}`
                          : ""}
                        {item.total ? ` · R${Number(item.total).toFixed(2)}` : ""}
                        {item.createdAt
                          ? ` · ${new Date(item.createdAt).toLocaleString([], {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/order-confirmation/${item._id}`}
                    className="border border-gray-200 hover:border-black text-gray-800 hover:text-black px-4 py-2 rounded-xl text-xs font-bold uppercase inline-flex items-center gap-1.5 transition-colors"
                  >
                    View Order <FaArrowRight size={10} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default TrackOrder;
