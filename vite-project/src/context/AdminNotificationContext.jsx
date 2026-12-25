import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import { API_BASE_URL } from "../api/axiosConfig";
import {
  getDesktopNotificationPermission,
  playNotificationChime,
  requestDesktopNotificationPermission,
  showDesktopNotification,
} from "../utils/NotificationSound";

const AdminNotificationContext = createContext(null);

const DEFAULT_COUNTS = {
  unreadNotifications: 0,
  pendingOrders: 0,
  newMessages: 0,
  newCatering: 0,
  totalSubscribers: 0,
  soldOutItems: 0,
};

const SOUND_STORAGE_KEY = "cnc_admin_sound_enabled";

export function AdminNotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [counts, setCounts] = useState(DEFAULT_COUNTS);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const [desktopPermission, setDesktopPermission] = useState(() =>
    getDesktopNotificationPermission()
  );

  const listenersRef = useRef(new Set());
  const seenNotificationIdsRef = useRef(new Set());
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled]);

  const emitToSubscribers = useCallback((eventName, payload) => {
    for (const listener of listenersRef.current) {
      try {
        listener(eventName, payload);
      } catch {
        // Ignore subscriber error
      }
    }
  }, []);

  const subscribeAdminEvents = useCallback((handler) => {
    listenersRef.current.add(handler);
    return () => {
      listenersRef.current.delete(handler);
    };
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/admin`, {
        credentials: "include",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.notifications)) {
        for (const n of data.notifications) {
          if (n?._id) seenNotificationIdsRef.current.add(n._id);
        }
        setNotifications(data.notifications);
      }
      if (data?.counts) {
        setCounts({ ...DEFAULT_COUNTS, ...data.counts });
      }
    } catch {
      // Non-fatal fallback
    }
  }, []);

  useEffect(() => {
    refreshNotifications();

    const eventSource = new EventSource(
      `${API_BASE_URL}/notifications/admin/stream`,
      { withCredentials: true }
    );

    eventSource.addEventListener("init", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data?.notifications)) {
          for (const n of data.notifications) {
            if (n?._id) seenNotificationIdsRef.current.add(n._id);
          }
          setNotifications(data.notifications);
        }
        if (data?.counts) {
          setCounts({ ...DEFAULT_COUNTS, ...data.counts });
        }
      } catch {
        // Ignore malformed frame
      }
    });

    eventSource.addEventListener("notification:new", (event) => {
      try {
        const data = JSON.parse(event.data);
        const notif = data?.notification;
        if (data?.counts) {
          setCounts({ ...DEFAULT_COUNTS, ...data.counts });
        }
        if (!notif || !notif._id) return;

        // Idempotent guard against reconnect duplicates
        if (seenNotificationIdsRef.current.has(notif._id)) return;
        seenNotificationIdsRef.current.add(notif._id);

        setNotifications((prev) => [notif, ...prev].slice(0, 40));

        if (soundEnabledRef.current) {
          playNotificationChime();
        }

        toast(notif.title, {
          icon: "🔔",
          duration: 4000,
        });

        if (typeof document !== "undefined" && document.hidden) {
          showDesktopNotification(notif.title, notif.message);
        }

        emitToSubscribers("notification:new", notif);
      } catch {
        // Ignore malformed frame
      }
    });

    eventSource.addEventListener("counts:updated", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.counts) {
          setCounts({ ...DEFAULT_COUNTS, ...data.counts });
        }
        emitToSubscribers("counts:updated", data?.counts);
      } catch {
        // Ignore
      }
    });

    const passthroughEvents = [
      "order:created",
      "order:updated",
      "contact:created",
      "catering:created",
      "subscriber:created",
    ];

    for (const evtName of passthroughEvents) {
      eventSource.addEventListener(evtName, (event) => {
        try {
          const payload = JSON.parse(event.data);
          emitToSubscribers(evtName, payload);
        } catch {
          // Ignore
        }
      });
    }

    return () => {
      eventSource.close();
    };
  }, [emitToSubscribers, refreshNotifications]);

  const markAsRead = useCallback(async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/admin/${id}/read`, {
        method: "PUT",
        credentials: "include",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.counts) {
          setCounts({ ...DEFAULT_COUNTS, ...data.counts });
        }
      }
    } catch {
      // Keep optimistic state
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setCounts((prev) => ({ ...prev, unreadNotifications: 0 }));
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/admin/read-all`, {
        method: "PUT",
        credentials: "include",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.counts) {
          setCounts({ ...DEFAULT_COUNTS, ...data.counts });
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  const clearAll = useCallback(async () => {
    setNotifications([]);
    setCounts((prev) => ({ ...prev, unreadNotifications: 0 }));
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/admin/clear`, {
        method: "DELETE",
        credentials: "include",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.counts) {
          setCounts({ ...DEFAULT_COUNTS, ...data.counts });
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playNotificationChime();
      }
      return next;
    });
  }, []);

  const enableDesktopNotifications = useCallback(async () => {
    const result = await requestDesktopNotificationPermission();
    setDesktopPermission(result);
    if (result === "granted") {
      toast.success("Desktop alerts enabled!");
    } else if (result === "denied") {
      toast.error("Browser notifications are blocked in site settings.");
    }
  }, []);

  return (
    <AdminNotificationContext.Provider
      value={{
        notifications,
        counts,
        soundEnabled,
        desktopPermission,
        toggleSound,
        enableDesktopNotifications,
        markAsRead,
        markAllRead,
        clearAll,
        refreshNotifications,
        subscribeAdminEvents,
      }}
    >
      {children}
    </AdminNotificationContext.Provider>
  );
}

export function useAdminNotifications() {
  return useContext(AdminNotificationContext);
}
