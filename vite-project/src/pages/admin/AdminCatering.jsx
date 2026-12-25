import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCalendarAlt,
  FaConciergeBell,
  FaEnvelope,
  FaExclamationCircle,
  FaPhone,
  FaSearch,
  FaStickyNote,
  FaSyncAlt,
  FaTimes,
  FaTrash,
  FaUsers,
} from "react-icons/fa";
import api from "../../api/axiosConfig";
import toast from "react-hot-toast";
import { useAdminNotifications } from "../../context/AdminNotificationContext";

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "reviewed", label: "Reviewed" },
  { value: "quoted", label: "Quoted" },
  { value: "confirmed", label: "Confirmed" },
  { value: "archived", label: "Archived" },
];

const STATUS_COLORS = {
  new: "bg-yellow-100 text-yellow-800",
  reviewed: "bg-blue-100 text-blue-700",
  quoted: "bg-purple-100 text-purple-700",
  confirmed: "bg-green-100 text-green-700",
  archived: "bg-gray-100 text-gray-700",
};

function AdminCatering() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [noteModalInquiry, setNoteModalInquiry] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const notificationCtx = useAdminNotifications();
  const subscribeAdminEvents = notificationCtx?.subscribeAdminEvents;

  const handleUnauthorized = useCallback(() => {
    toast.error("Session expired. Please sign in again.");
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const fetchInquiries = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const { data } = await api.get("/catering");
        setInquiries(Array.isArray(data?.data) ? data.data : []);
        setError(null);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          handleUnauthorized();
          return;
        }
        setError("Could not load catering inquiries.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    fetchInquiries(false);
  }, [fetchInquiries]);

  useEffect(() => {
    if (!subscribeAdminEvents) return undefined;
    return subscribeAdminEvents((eventName, payload) => {
      if (eventName === "catering:created" && payload?.inquiry?._id) {
        setInquiries((prev) => {
          if (prev.some((i) => i._id === payload.inquiry._id)) return prev;
          return [payload.inquiry, ...prev];
        });
      }
    });
  }, [subscribeAdminEvents]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const { data } = await api.put(`/catering/${id}`, { status: newStatus });
      if (data?.data) {
        setInquiries((prev) =>
          prev.map((inq) => (inq._id === id ? data.data : inq))
        );
      }
      toast.success("Inquiry status updated");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      toast.error("Failed to update inquiry status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteModalInquiry) return;
    setSavingNote(true);
    try {
      const { data } = await api.put(`/catering/${noteModalInquiry._id}`, {
        adminNote: noteDraft.trim(),
      });
      if (data?.data) {
        setInquiries((prev) =>
          prev.map((inq) =>
            inq._id === noteModalInquiry._id ? data.data : inq
          )
        );
      }
      toast.success("Note saved");
      setNoteModalInquiry(null);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      toast.error("Failed to save note");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/catering/${deleteTarget._id}`);
      setInquiries((prev) => prev.filter((inq) => inq._id !== deleteTarget._id));
      toast.success("Inquiry deleted");
      setDeleteTarget(null);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      toast.error("Failed to delete inquiry");
    } finally {
      setDeleting(false);
    }
  };

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== "all" && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.name?.toLowerCase().includes(q) ||
        inq.email?.toLowerCase().includes(q) ||
        inq.eventType?.toLowerCase().includes(q) ||
        inq.selectedPackage?.toLowerCase().includes(q) ||
        inq.message?.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading catering inquiries"
        className="max-w-7xl mx-auto px-6 py-10 animate-pulse"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-black uppercase">Admin — Catering</h1>
            <div className="h-4 w-48 bg-gray-200 rounded" />
          </div>
          <div className="h-10 w-28 bg-gray-200 rounded-xl" />
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 h-16" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-sm p-6 space-y-3"
            >
              <div className="h-5 w-48 bg-gray-200 rounded" />
              <div className="h-4 w-72 bg-gray-100 rounded" />
              <div className="h-4 w-full bg-gray-100 rounded" />
            </div>
          ))}
        </div>
        <span className="sr-only">Loading catering inquiries...</span>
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
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase flex items-center gap-3">
            <FaConciergeBell className="text-red-600" />
            Admin — Catering
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {inquiries.length} catering inquir
            {inquiries.length === 1 ? "y" : "ies"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchInquiries(true)}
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

      {/* Search & Status Filters */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-colors cursor-pointer ${
              statusFilter === "all"
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All ({inquiries.length})
          </button>
          {STATUS_OPTIONS.map((opt) => {
            const count = inquiries.filter((i) => i.status === opt.value).length;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-colors cursor-pointer ${
                  statusFilter === opt.value
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <FaSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={13}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, package, event..."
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

      {/* Inquiries List */}
      {filteredInquiries.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100">
          <FaConciergeBell className="mx-auto text-gray-300 mb-3" size={40} />
          <p className="text-gray-500 text-lg font-bold uppercase">
            {inquiries.length === 0
              ? "No catering inquiries yet"
              : "No inquiries match your filters"}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Inquiries submitted from the Catering page will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inq) => (
            <div
              key={inq._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col lg:flex-row justify-between gap-6"
            >
              <div className="flex-1 space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-black text-lg text-gray-900">
                    {inq.name}
                  </h3>
                  {inq.selectedPackage && (
                    <span className="bg-red-50 text-red-700 border border-red-200 text-xs font-bold uppercase px-2.5 py-0.5 rounded-full">
                      {inq.selectedPackage}
                    </span>
                  )}
                  <span className="bg-gray-100 text-gray-700 text-xs font-bold uppercase px-2.5 py-0.5 rounded-full">
                    {inq.eventType}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-600">
                  <a
                    href={`mailto:${inq.email}`}
                    className="inline-flex items-center gap-1.5 text-blue-600 hover:underline font-medium"
                  >
                    <FaEnvelope size={12} /> {inq.email}
                  </a>
                  {inq.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <FaPhone size={11} className="text-gray-400" /> {inq.phone}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                    <FaCalendarAlt size={12} className="text-red-600" /> Event:{" "}
                    {inq.eventDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-gray-800">
                    <FaUsers size={13} className="text-gray-500" />{" "}
                    {inq.guestCount} guests
                  </span>
                </div>

                {inq.message && (
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 border border-gray-100 whitespace-pre-wrap">
                    {inq.message}
                  </p>
                )}

                {inq.adminNote && (
                  <div className="text-xs bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900">
                    <span className="font-bold uppercase">Team Note:</span>{" "}
                    {inq.adminNote}
                  </div>
                )}

                <p className="text-xs text-gray-400">
                  Submitted{" "}
                  {new Date(inq.createdAt).toLocaleString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              <div className="flex flex-wrap lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0">
                <select
                  value={inq.status}
                  onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                  disabled={updatingId === inq._id}
                  aria-label="Update inquiry status"
                  className={`text-xs font-bold uppercase px-3 py-2 rounded-full cursor-pointer border-0 focus:outline-none focus:ring-2 focus:ring-black ${
                    STATUS_COLORS[inq.status] || "bg-gray-100 text-gray-700"
                  } ${updatingId === inq._id ? "opacity-50" : ""}`}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNoteModalInquiry(inq);
                      setNoteDraft(inq.adminNote || "");
                    }}
                    className="inline-flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:border-black hover:text-black px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    <FaStickyNote size={11} />
                    {inq.adminNote ? "Edit Note" : "Add Note"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(inq)}
                    className="inline-flex items-center gap-1.5 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    <FaTrash size={11} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Note Modal */}
      {noteModalInquiry && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setNoteModalInquiry(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
          >
            <h3 className="text-lg font-black uppercase mb-1">
              Team Note — {noteModalInquiry.name}
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              {noteModalInquiry.eventType} on {noteModalInquiry.eventDate}
            </p>
            <form onSubmit={handleSaveNote} className="space-y-4">
              <textarea
                rows={4}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Quote sent, dietary notes, deposit status..."
                maxLength={1000}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setNoteModalInquiry(null)}
                  className="flex-1 border border-gray-300 text-gray-700 font-bold uppercase text-xs py-3 rounded-xl hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNote}
                  className="flex-1 bg-black text-white font-bold uppercase text-xs py-3 rounded-xl hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {savingNote ? "Saving..." : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              Delete Inquiry?
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Remove the catering inquiry from{" "}
              <span className="font-bold text-black">{deleteTarget.name}</span>?
              This cannot be undone.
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
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCatering;
