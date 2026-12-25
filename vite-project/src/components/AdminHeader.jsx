import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaBell,
  FaBoxOpen,
  FaChartLine,
  FaCheckDouble,
  FaConciergeBell,
  FaDesktop,
  FaEnvelope,
  FaInbox,
  FaSignOutAlt,
  FaStore,
  FaTrash,
  FaUsers,
  FaUtensils,
  FaVolumeMute,
  FaVolumeUp,
} from "react-icons/fa";
import toast from "react-hot-toast";
import { API_BASE_URL } from "../api/axiosConfig";
import { useAdminNotifications } from "../context/AdminNotificationContext";

function formatRelativeTime(iso) {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString();
}

function getNotificationIcon(type) {
  switch (type) {
    case "order_created":
      return <FaBoxOpen className="text-red-600" size={14} />;
    case "contact_created":
      return <FaEnvelope className="text-blue-600" size={14} />;
    case "catering_created":
      return <FaConciergeBell className="text-amber-600" size={14} />;
    case "subscriber_created":
      return <FaUsers className="text-green-600" size={14} />;
    default:
      return <FaBell className="text-gray-600" size={14} />;
  }
}

function AdminHeader({ admin }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const notificationCtx = useAdminNotifications();
  const {
    notifications = [],
    counts = {},
    soundEnabled = true,
    desktopPermission = "default",
    toggleSound,
    enableDesktopNotifications,
    markAsRead,
    markAllRead,
    clearAll,
  } = notificationCtx || {};

  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [dropdownOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch(`${API_BASE_URL}/admin/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
        },
      });
      toast.success("Logged out");
      navigate("/admin/login", { replace: true });
    } catch {
      toast.error("Unable to log out right now");
    } finally {
      setLoggingOut(false);
    }
  };

  const navLinkClass = (path) =>
    `flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold uppercase tracking-wide transition-colors ${
      location.pathname === path
        ? "bg-red-600 text-white"
        : "text-gray-700 hover:bg-gray-100"
    }`;

  const renderBadge = (value, isActive) => {
    if (!value || value <= 0) return null;
    return (
      <span
        className={`text-[10px] font-black px-1.5 py-0.5 rounded-full leading-none ${
          isActive ? "bg-white text-red-600" : "bg-red-600 text-white"
        }`}
      >
        {value > 99 ? "99+" : value}
      </span>
    );
  };

  const unreadCount = counts.unreadNotifications || 0;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/admin/overview" className="flex items-center gap-2 mr-1">
            <img
              src="/src/assets/logo.png"
              alt="Admin Portal"
              className="h-9 w-auto object-contain"
            />
            <span className="bg-black text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
              Admin
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1.5">
            <Link
              to="/admin/overview"
              className={navLinkClass("/admin/overview")}
            >
              <FaChartLine size={13} />
              Overview
            </Link>
            <Link to="/admin/orders" className={navLinkClass("/admin/orders")}>
              <FaBoxOpen size={13} />
              Orders
              {renderBadge(
                counts.pendingOrders,
                location.pathname === "/admin/orders"
              )}
            </Link>
            <Link to="/admin/menu" className={navLinkClass("/admin/menu")}>
              <FaUtensils size={13} />
              Menu
            </Link>
            <Link
              to="/admin/messages"
              className={navLinkClass("/admin/messages")}
            >
              <FaInbox size={13} />
              Messages
              {renderBadge(
                counts.newMessages,
                location.pathname === "/admin/messages"
              )}
            </Link>
            <Link
              to="/admin/catering"
              className={navLinkClass("/admin/catering")}
            >
              <FaConciergeBell size={13} />
              Catering
              {renderBadge(
                counts.newCatering,
                location.pathname === "/admin/catering"
              )}
            </Link>
            <Link
              to="/admin/subscribers"
              className={navLinkClass("/admin/subscribers")}
            >
              <FaUsers size={13} />
              Crew
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Live Notification Bell */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-label="Notifications"
              aria-expanded={dropdownOpen}
              className="relative p-2.5 rounded-full border border-gray-200 hover:border-black text-gray-700 hover:text-black transition-colors cursor-pointer bg-white"
            >
              <FaBell size={14} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center leading-none">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-2 bg-gray-50">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-gray-900">
                      Live Alerts
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {unreadCount} unread notification
                      {unreadCount === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {toggleSound && (
                      <button
                        type="button"
                        onClick={toggleSound}
                        title={
                          soundEnabled
                            ? "Mute alert chime"
                            : "Enable alert chime"
                        }
                        aria-label={
                          soundEnabled
                            ? "Mute alert chime"
                            : "Enable alert chime"
                        }
                        className={`p-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                          soundEnabled
                            ? "border-gray-200 bg-white text-black hover:border-black"
                            : "border-gray-200 bg-gray-100 text-gray-400"
                        }`}
                      >
                        {soundEnabled ? (
                          <FaVolumeUp size={12} />
                        ) : (
                          <FaVolumeMute size={12} />
                        )}
                      </button>
                    )}

                    {desktopPermission !== "unsupported" &&
                      desktopPermission !== "granted" &&
                      enableDesktopNotifications && (
                        <button
                          type="button"
                          onClick={enableDesktopNotifications}
                          title="Enable browser desktop alerts"
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-bold uppercase border border-gray-200 bg-white text-gray-700 hover:border-black cursor-pointer"
                        >
                          <FaDesktop size={10} /> Alerts
                        </button>
                      )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {notifications.length === 0 ? (
                    <div className="py-10 px-4 text-center text-gray-400">
                      <FaBell
                        className="mx-auto mb-2 text-gray-300"
                        size={24}
                      />
                      <p className="text-xs font-bold uppercase text-gray-500">
                        No notifications yet
                      </p>
                      <p className="text-[11px] mt-0.5">
                        New orders, messages, and catering alerts appear here
                        live.
                      </p>
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => {
                          if (!item.read && markAsRead) {
                            markAsRead(item._id);
                          }
                          setDropdownOpen(false);
                          if (item.link) navigate(item.link);
                        }}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors cursor-pointer ${
                          item.read ? "bg-white" : "bg-red-50/40"
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                          {getNotificationIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-gray-900 truncate">
                              {item.title}
                            </p>
                            {!item.read && (
                              <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-gray-600 line-clamp-2 mt-0.5">
                            {item.message}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            {formatRelativeTime(item.createdAt)}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => markAllRead && markAllRead()}
                      disabled={unreadCount === 0}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase text-gray-700 hover:text-black cursor-pointer disabled:opacity-40"
                    >
                      <FaCheckDouble size={11} /> Mark all read
                    </button>
                    <button
                      type="button"
                      onClick={() => clearAll && clearAll()}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase text-red-600 hover:underline cursor-pointer"
                    >
                      <FaTrash size={10} /> Clear
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {admin?.email && (
            <span className="hidden lg:inline-block text-xs text-gray-500 font-medium">
              {admin.email}
            </span>
          )}

          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs font-bold uppercase text-gray-600 hover:text-black px-3 py-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <FaStore size={12} />
            Storefront
          </Link>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 bg-black text-white text-xs font-bold uppercase px-4 py-2 rounded-full hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50"
          >
            <FaSignOutAlt size={12} />
            {loggingOut ? "Signing out..." : "Log Out"}
          </button>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
