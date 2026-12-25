import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaArchive,
  FaBell,
  FaCalendarAlt,
  FaChartBar,
  FaCheck,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaEye,
  FaGlobe,
  FaInbox,
  FaReply,
  FaStickyNote,
  FaTrash,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../api/axiosConfig';
import { useAdminNotifications } from '../../context/AdminNotificationContext';

function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [responseNote, setResponseNote] = useState('');
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const navigate = useNavigate();
  const notificationCtx = useAdminNotifications();
  const subscribeAdminEvents = notificationCtx?.subscribeAdminEvents;

  const handleUnauthorized = useCallback(() => {
    toast.error('Session expired. Please sign in again.');
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/contact/stats`, {
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, [handleUnauthorized]);

  const fetchMessages = useCallback(async () => {
    try {
      setLoading(true);
      const url = filter === 'all'
        ? `${API_BASE_URL}/contact`
        : `${API_BASE_URL}/contact?status=${encodeURIComponent(filter)}`;
      const res = await fetch(url, {
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (data.success) setMessages(data.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [filter, handleUnauthorized]);

  useEffect(() => {
    fetchStats();
    fetchMessages();
  }, [fetchStats, fetchMessages]);

  useEffect(() => {
    if (!subscribeAdminEvents) return undefined;
    return subscribeAdminEvents((eventName) => {
      if (eventName === 'contact:created') {
        fetchStats();
        fetchMessages();
      }
    });
  }, [subscribeAdminEvents, fetchStats, fetchMessages]);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        toast.success('Status updated');
        fetchMessages();
        fetchStats();
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleReply = async (id) => {
    if (!responseNote.trim()) {
      toast.error('Please add a response note');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          status: 'replied',
          responseNote: responseNote.trim(),
        }),
      });
      if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        setShowResponseModal(false);
        setResponseNote('');
        fetchMessages();
        fetchStats();
        toast.success('Message marked as replied!');
      } else {
        toast.error('Failed to update message');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const confirmDeleteMessage = async () => {
    if (!deleteTargetId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/contact/${deleteTargetId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      if (res.status === 401 || res.status === 403) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        setDeleteTargetId(null);
        fetchMessages();
        fetchStats();
        toast.success('Message deleted successfully');
      } else {
        toast.error('Failed to delete message');
      }
    } catch (error) {
      console.error('Error deleting:', error);
      toast.error('Failed to delete message');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      read: 'bg-blue-100 text-blue-800 border-blue-300',
      replied: 'bg-green-100 text-green-800 border-green-300',
      archived: 'bg-gray-100 text-gray-800 border-gray-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      new: <FaBell size={11} />,
      read: <FaEye size={11} />,
      replied: <FaCheckCircle size={11} />,
      archived: <FaArchive size={11} />
    };
    return icons[status] || <FaEnvelope size={11} />;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFilterCount = (status) => {
    if (status === 'all') return messages.length;
    return messages.filter((m) => m.status === status).length;
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading messages"
        className="min-h-screen bg-gray-50 p-4 md:p-8 animate-pulse"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div className="space-y-2">
              <div className="h-9 w-48 bg-gray-200 rounded-lg" />
              <div className="h-4 w-64 bg-gray-200 rounded" />
            </div>
            <div className="h-10 w-24 bg-gray-200 rounded-lg" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 space-y-2"
              >
                <div className="h-4 w-16 bg-gray-100 rounded" />
                <div className="h-7 w-12 bg-gray-200 rounded" />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-9 w-24 bg-gray-200 rounded-lg" />
            ))}
          </div>

          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-5 w-36 bg-gray-200 rounded" />
                    <div className="h-4 w-44 bg-gray-100 rounded" />
                    <div className="h-6 w-20 bg-gray-100 rounded-full" />
                  </div>
                  <div className="h-4 w-full bg-gray-100 rounded" />
                  <div className="h-4 w-4/5 bg-gray-100 rounded" />
                  <div className="h-3 w-36 bg-gray-100 rounded" />
                </div>
                <div className="flex flex-wrap gap-2 md:flex-col md:min-w-[120px]">
                  <div className="h-9 w-28 md:w-full bg-gray-200 rounded-lg" />
                  <div className="h-9 w-28 md:w-full bg-gray-100 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <span className="sr-only">Loading messages...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black uppercase flex items-center gap-3">
              <FaInbox className="text-red-600" />
              Messages
            </h1>
            <p className="text-gray-500 text-sm mt-1">Manage customer inquiries and feedback</p>
          </div>
          <button
            onClick={() => {
              fetchMessages();
              fetchStats();
            }}
            className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-semibold cursor-pointer"
          >
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 font-medium">Total</div>
                <FaInbox className="text-gray-400" />
              </div>
              <div className="text-2xl font-bold mt-1">{stats.total}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-yellow-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-yellow-600 font-medium">New</div>
                <FaBell className="text-yellow-500" />
              </div>
              <div className="text-2xl font-bold mt-1 text-yellow-600">{stats.new}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-blue-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-blue-600 font-medium">Read</div>
                <FaEye className="text-blue-500" />
              </div>
              <div className="text-2xl font-bold mt-1 text-blue-600">{stats.total - stats.new - stats.replied - stats.archived}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-green-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-green-600 font-medium">Replied</div>
                <FaReply className="text-green-500" />
              </div>
              <div className="text-2xl font-bold mt-1 text-green-600">{stats.replied}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 font-medium">This Week</div>
                <FaChartBar className="text-gray-400" />
              </div>
              <div className="text-2xl font-bold mt-1">{stats.weekly}</div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'new', 'read', 'replied', 'archived'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all cursor-pointer ${
                filter === status
                  ? 'bg-black text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {status === 'all' ? 'All' : status}
              {status !== 'all' && (
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                  filter === status ? 'bg-white text-black' : 'bg-gray-200 text-gray-700'
                }`}>
                  {getFilterCount(status)}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Messages List */}
        {messages.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100">
            <FaInbox className="mx-auto text-gray-300 mb-4" size={44} />
            <p className="text-gray-500 text-lg font-medium">No messages found</p>
            <p className="text-gray-400 text-sm mt-1">Messages will appear here when customers contact you</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  {/* Message Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg truncate">{msg.name}</h3>
                      <span className="text-gray-400">•</span>
                      <a href={`mailto:${msg.email}`} className="text-blue-600 hover:underline text-sm truncate">
                        {msg.email}
                      </a>
                      <span className={`ml-auto md:ml-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize border ${getStatusColor(msg.status)}`}>
                        {getStatusIcon(msg.status)} {msg.status}
                      </span>
                    </div>
                    <p className="text-gray-700 mt-2 break-words">{msg.message}</p>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-400">
                      <span className="inline-flex items-center gap-1.5"><FaCalendarAlt /> {formatDate(msg.createdAt)}</span>
                      {msg.ip && <span className="inline-flex items-center gap-1.5"><FaGlobe /> {msg.ip}</span>}
                      {msg.respondedAt && (
                        <span className="text-green-600 inline-flex items-center gap-1.5"><FaCheckCircle /> Responded: {formatDate(msg.respondedAt)}</span>
                      )}
                    </div>
                    {msg.responseNote && (
                      <div className="mt-3 text-sm bg-green-50 border border-green-200 p-3 rounded-lg flex items-start gap-2">
                        <FaStickyNote className="text-green-600 mt-0.5 shrink-0" />
                        <div>
                          <strong className="text-green-700">Response Note:</strong>
                          <span className="text-gray-700 ml-2">{msg.responseNote}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 md:flex-col md:min-w-[120px]">
                    {msg.status === 'new' && (
                      <button
                        onClick={() => updateStatus(msg._id, 'read')}
                        className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <FaCheck size={14} /> Mark Read
                      </button>
                    )}
                    {msg.status !== 'replied' && (
                      <button
                        onClick={() => {
                          setSelectedMessage(msg);
                          setResponseNote('');
                          setShowResponseModal(true);
                        }}
                        className="px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <FaReply size={14} /> Reply
                      </button>
                    )}
                    {msg.status === 'replied' && (
                      <button
                        onClick={() => updateStatus(msg._id, 'archived')}
                        className="px-4 py-2 text-sm bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <FaClock size={14} /> Archive
                      </button>
                    )}
                    <button
                      onClick={() => setDeleteTargetId(msg._id)}
                      className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FaTrash size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedMessage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold">Reply to Message</h3>
                <p className="text-sm text-gray-500 mt-1">
                  From: {selectedMessage.name} ({selectedMessage.email})
                </p>
              </div>
              <button
                onClick={() => setShowResponseModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Original Message</label>
              <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-700 max-h-32 overflow-y-auto">
                {selectedMessage.message}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Response Note (for your records)</label>
              <textarea
                value={responseNote}
                onChange={(e) => setResponseNote(e.target.value)}
                placeholder="Enter notes about your response..."
                rows={4}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">
                This note will be saved with the message for future reference
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleReply(selectedMessage._id)}
                className="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold cursor-pointer"
              >
                Mark as Replied
              </button>
              <button
                onClick={() => setShowResponseModal(false)}
                className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6">
            <h3 className="text-lg font-black uppercase mb-2">Delete Message?</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete this message? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmDeleteMessage}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-bold text-sm cursor-pointer"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-bold text-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMessages;