import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import { AdminNotificationProvider } from "../context/AdminNotificationContext";
import { API_BASE_URL } from "../api/axiosConfig";

function ProtectedAdminRoute({ children }) {
  const [status, setStatus] = useState("loading");
  const [admin, setAdmin] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const response = await fetch(`${API_BASE_URL}/admin/session`, {
          credentials: "include",
          headers: {
            "X-Requested-With": "XMLHttpRequest",
          },
        });

        const contentType = response.headers.get("content-type") || "";
        if (!response.ok || !contentType.includes("application/json")) {
          if (!cancelled) setStatus("unauthenticated");
          return;
        }

        const data = await response.json().catch(() => null);
        if (!data || data.authenticated !== true) {
          if (!cancelled) setStatus("unauthenticated");
          return;
        }

        if (!cancelled) {
          setAdmin(data.admin || null);
          setStatus("authenticated");
        }
      } catch {
        if (!cancelled) setStatus("unauthenticated");
      }
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-4">
        <div className="w-12 h-12 border-4 border-black border-t-red-600 rounded-full animate-spin" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">
          Verifying session...
        </p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return (
    <AdminNotificationProvider>
      <div className="min-h-screen bg-gray-50">
        <AdminHeader admin={admin} />
        {children}
      </div>
    </AdminNotificationProvider>
  );
}

export default ProtectedAdminRoute;