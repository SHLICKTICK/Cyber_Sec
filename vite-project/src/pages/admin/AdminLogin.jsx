import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaLock, FaUserShield } from "react-icons/fa";
import toast from "react-hot-toast";
import { API_BASE_URL } from "../../api/axiosConfig";

function AdminLogin() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/admin/overview";

  useEffect(() => {
    let cancelled = false;

    async function checkInitialState() {
      try {
        const sessionRes = await fetch(`${API_BASE_URL}/admin/session`, {
          credentials: "include",
          headers: { "X-Requested-With": "XMLHttpRequest" },
        });
        const sessionContentType = sessionRes.headers.get("content-type") || "";
        if (sessionRes.ok && sessionContentType.includes("application/json")) {
          const sessionData = await sessionRes.json().catch(() => null);
          if (sessionData?.authenticated === true) {
            if (!cancelled) navigate(redirectTo, { replace: true });
            return;
          }
        }

        const statusRes = await fetch(`${API_BASE_URL}/admin/status`, {
          credentials: "include",
        });
        const statusContentType = statusRes.headers.get("content-type") || "";
        if (!statusContentType.includes("application/json")) {
          if (!cancelled) {
            setError(
              "Could not reach the backend API. Make sure the server is running on port 3000."
            );
          }
          return;
        }

        const statusData = await statusRes.json().catch(() => null);
        if (!cancelled && statusData?.setupRequired) {
          setSetupRequired(true);
        }
      } catch {
        // Fallback to standard login form
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    }

    checkInitialState();
    return () => {
      cancelled = true;
    };
  }, [navigate, redirectTo]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (setupRequired) {
      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const endpoint = setupRequired ? "/admin/setup" : "/admin/login";
      const payload = setupRequired
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          "Could not reach the backend API. Make sure the server is running on port 3000."
        );
      }

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || `Request failed with status ${response.status}`
        );
      }

      toast.success(
        setupRequired ? "Admin account created!" : "Welcome back!"
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log in");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-black border-t-red-600 rounded-full animate-spin" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">
          Loading admin portal...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8 border border-gray-100">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 bg-black text-white rounded-2xl flex items-center justify-center mb-4">
            {setupRequired ? <FaUserShield size={24} /> : <FaLock size={22} />}
          </div>
          <p className="text-red-600 font-bold tracking-[0.25em] text-xs uppercase mb-1">
            Admin Portal
          </p>
          <h1
            className="text-4xl font-black uppercase tracking-tight"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            {setupRequired ? "Set Up Admin Account" : "Admin Sign In"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {setupRequired
              ? "Create the initial administrator credentials to secure your dashboard."
              : "Sign in to manage orders and customer messages."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {setupRequired && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Admin Name"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              autoComplete="email"
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={setupRequired ? "At least 8 characters" : "Enter password"}
                autoComplete={setupRequired ? "new-password" : "current-password"}
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer p-1"
              >
                {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>

          {setupRequired && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-700 mb-1.5">
                Confirm Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 bg-black text-white font-black uppercase py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? setupRequired
                ? "Creating Account..."
                : "Signing in..."
              : setupRequired
                ? "Create Admin Account"
                : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-100 text-center">
          <Link
            to="/"
            className="text-xs font-bold uppercase tracking-wide text-gray-500 hover:text-red-600 transition-colors"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
