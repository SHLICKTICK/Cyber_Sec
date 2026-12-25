import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCopy,
  FaDownload,
  FaEnvelope,
  FaExclamationCircle,
  FaSearch,
  FaSyncAlt,
  FaTimes,
  FaTrash,
  FaUsers,
} from "react-icons/fa";
import api from "../../api/axiosConfig";
import toast from "react-hot-toast";
import { useAdminNotifications } from "../../context/AdminNotificationContext";

function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const notificationCtx = useAdminNotifications();
  const subscribeAdminEvents = notificationCtx?.subscribeAdminEvents;

  const handleUnauthorized = useCallback(() => {
    toast.error("Session expired. Please sign in again.");
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const fetchSubscribers = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const { data } = await api.get("/subscribers");
        setSubscribers(Array.isArray(data?.data) ? data.data : []);
        setError(null);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          handleUnauthorized();
          return;
        }
        setError("Could not load crew subscribers.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    fetchSubscribers(false);
  }, [fetchSubscribers]);

  useEffect(() => {
    if (!subscribeAdminEvents) return undefined;
    return subscribeAdminEvents((eventName, payload) => {
      if (eventName === "subscriber:created" && payload?.subscriber?._id) {
        setSubscribers((prev) => {
          if (prev.some((s) => s._id === payload.subscriber._id)) return prev;
          return [payload.subscriber, ...prev];
        });
      }
    });
  }, [subscribeAdminEvents]);

  const filteredSubscribers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((sub) => sub.email?.toLowerCase().includes(q));
  }, [subscribers, searchQuery]);

  const handleCopyEmail = (email) => {
    navigator.clipboard.writeText(email);
    toast.success("Email copied");
  };

  const handleExportCsv = () => {
    if (filteredSubscribers.length === 0) {
      toast.error("No subscribers to export");
      return;
    }
    const toSafeCsvCell = (value) => {
      const raw = String(value ?? "");
      const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${neutralized.replace(/"/g, '""')}"`;
    };
    const header = "email,joined_at";
    const rows = filteredSubscribers.map((sub) => {
      const safeEmail = toSafeCsvCell(sub.email || "");
      const joinedAt = toSafeCsvCell(new Date(sub.createdAt).toISOString());
      return `${safeEmail},${joinedAt}`;
    });
    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `crisp-n-crunch-crew-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Subscriber list exported");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/subscribers/${deleteTarget._id}`);
      setSubscribers((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success("Subscriber removed");
      setDeleteTarget(null);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      toast.error("Failed to remove subscriber");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading subscribers"
        className="max-w-5xl mx-auto px-6 py-10 animate-pulse"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-black uppercase">
              Admin — Crew Emails
            </h1>
            <div className="h-4 w-44 bg-gray-200 rounded" />
          </div>
          <div className="flex gap-2">
            <div className="h-10 w-32 bg-gray-200 rounded-xl" />
            <div className="h-10 w-28 bg-gray-200 rounded-xl" />
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 h-16" />
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-100">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="px-6 py-4 flex items-center justify-between gap-4"
            >
              <div className="h-4 w-60 bg-gray-200 rounded" />
              <div className="h-4 w-32 bg-gray-100 rounded" />
              <div className="h-8 w-20 bg-gray-100 rounded-lg" />
            </div>
          ))}
        </div>
        <span className="sr-only">Loading subscribers...</span>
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
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase flex items-center gap-3">
            <FaUsers className="text-red-600" />
            Admin — Crew Emails
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {subscribers.length} saved email
            {subscribers.length === 1 ? "" : "s"} from Join the Crew
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredSubscribers.length === 0}
            className="bg-black text-white hover:bg-red-600 px-4 py-2.5 rounded-xl font-bold uppercase text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FaDownload size={12} />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => fetchSubscribers(true)}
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
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
        <div className="relative">
          <FaSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={13}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved emails..."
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
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {filteredSubscribers.length === 0 ? (
          <div className="text-center py-16 px-6 text-gray-400">
            <FaEnvelope className="mx-auto text-gray-300 mb-3" size={36} />
            <p className="font-bold uppercase text-gray-500">
              {subscribers.length === 0
                ? "No crew signups yet"
                : "No emails match your search"}
            </p>
            <p className="text-xs mt-1">
              Emails entered in the footer's Join the Crew form will be stored
              here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-6 py-4 font-bold uppercase text-xs text-gray-500">
                    Email Address
                  </th>
                  <th className="text-left px-6 py-4 font-bold uppercase text-xs text-gray-500">
                    Date Joined
                  </th>
                  <th className="text-right px-6 py-4 font-bold uppercase text-xs text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSubscribers.map((sub) => (
                  <tr
                    key={sub._id}
                    className="hover:bg-gray-50/70 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {sub.email}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(sub.createdAt).toLocaleString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(sub.email)}
                          className="inline-flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:border-black hover:text-black px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          <FaCopy size={11} /> Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sub)}
                          className="inline-flex items-center gap-1.5 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          <FaTrash size={11} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6"
          >
            <h3 className="text-lg font-black uppercase mb-2">
              Remove Subscriber?
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Remove{" "}
              <span className="font-bold text-black">{deleteTarget.email}</span>{" "}
              from your Crew list?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 border border-gray-300 text-gray-700 font-bold uppercase text-xs py-3 rounded-xl hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 bg-red-600 text-white font-bold uppercase text-xs py-3 rounded-xl hover:bg-red-700 cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Removing..." : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSubscribers;
