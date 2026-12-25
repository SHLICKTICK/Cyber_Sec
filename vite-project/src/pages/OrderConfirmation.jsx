import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import api, { API_BASE_URL } from "../api/axiosConfig";
import {
  FaCheck,
  FaSyncAlt,
  FaBoxOpen,
  FaHeadset,
  FaPhone,
  FaEnvelope,
  FaCommentDots,
  FaCopy,
  FaUser,
  FaStore,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaUtensils,
  FaBell,
  FaExclamationCircle,
} from "react-icons/fa";
import { MdDeliveryDining } from "react-icons/md";
import { TbReceipt, TbShoppingBag } from "react-icons/tb";
import toast from "react-hot-toast";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { removeRecentOrder, saveRecentOrder } from "../utils/RecentOrders";
import {
  getDesktopNotificationPermission,
  playNotificationChime,
  requestDesktopNotificationPermission,
  showDesktopNotification,
} from "../utils/NotificationSound";

const deliverySteps = [
  { key: "received", label: "Order Received" },
  { key: "preparing", label: "Preparing" },
  { key: "driver_assigned", label: "Driver Assigned" },
  { key: "on_the_way", label: "On the Way" },
  { key: "delivered", label: "Delivered" },
];

const pickupSteps = [
  { key: "received", label: "Order Received" },
  { key: "preparing", label: "Preparing" },
  { key: "ready_for_pickup", label: "Ready for Pickup" },
  { key: "collected", label: "Collected" },
];

const TERMINAL_STATUSES = new Set(["delivered", "collected", "cancelled"]);

const STATUS_LABELS = {
  received: "Order Received",
  preparing: "Preparing Your Food",
  driver_assigned: "Driver Assigned",
  on_the_way: "On the Way",
  ready_for_pickup: "Ready for Pickup",
  delivered: "Delivered",
  collected: "Collected",
  cancelled: "Cancelled",
};

function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const preloadedOrder =
    location.state?.order && location.state.order._id === id
      ? location.state.order
      : null;

  const [order, setOrder] = useState(preloadedOrder);
  const [loading, setLoading] = useState(!preloadedOrder);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() =>
    preloadedOrder ? new Date() : null
  );
  const [error, setError] = useState(null);
  const [alertPermission, setAlertPermission] = useState(() =>
    getDesktopNotificationPermission()
  );
  const lastStatusRef = useRef(preloadedOrder?.status || null);

  const fetchOrder = useCallback(
    async ({ manual = false, isCancelled = () => false } = {}) => {
      if (manual) setRefreshing(true);
      try {
        const { data } = await api.get(`/orders/${id}`);
        if (!isCancelled()) {
          lastStatusRef.current = data.status;
          setOrder(data);
          saveRecentOrder(data);
          setLastUpdated(new Date());
          if (manual) {
            toast.success("Order status updated");
          }
        }
      } catch (err) {
        if (!isCancelled()) {
          if (err.response?.status === 404) {
            removeRecentOrder(id);
          }
          if (manual) {
            toast.error("Unable to refresh order status right now.");
          } else if (!preloadedOrder) {
            setError("Could not load your order. Please contact support.");
          }
        }
      } finally {
        if (!isCancelled()) {
          setLoading(false);
          if (manual) setRefreshing(false);
        }
      }
    },
    [id, preloadedOrder]
  );

  useEffect(() => {
    let cancelled = false;
    fetchOrder({ isCancelled: () => cancelled });
    return () => {
      cancelled = true;
    };
  }, [fetchOrder]);

  useEffect(() => {
    if (!order?.status || TERMINAL_STATUSES.has(order.status)) {
      return;
    }

    let cancelled = false;
    const eventSource = new EventSource(
      `${API_BASE_URL}/notifications/orders/${encodeURIComponent(id)}/stream`
    );

    const handleIncomingOrder = (incoming) => {
      if (cancelled || !incoming || !incoming._id) return;
      const prevStatus = lastStatusRef.current;
      lastStatusRef.current = incoming.status;
      setOrder(incoming);
      saveRecentOrder(incoming);
      setLastUpdated(new Date());

      if (prevStatus && prevStatus !== incoming.status) {
        const label = STATUS_LABELS[incoming.status] || incoming.status;
        playNotificationChime();
        toast.success(`Order Update: ${label}`, { duration: 5000 });
        if (typeof document !== "undefined" && document.hidden) {
          showDesktopNotification(
            `Crisp N Crunch — Order #${String(incoming._id).slice(-6)}`,
            `Status updated to: ${label}`
          );
        }
      }
    };

    eventSource.addEventListener("init", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.order) handleIncomingOrder(data.order);
      } catch {
        // Ignore
      }
    });

    eventSource.addEventListener("order:updated", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data?.order) handleIncomingOrder(data.order);
      } catch {
        // Ignore
      }
    });

    const handleVisibilitySync = () => {
      if (document.visibilityState === "visible") {
        fetchOrder({ isCancelled: () => cancelled });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilitySync);

    return () => {
      cancelled = true;
      eventSource.close();
      document.removeEventListener("visibilitychange", handleVisibilitySync);
    };
  }, [id, order?.status, fetchOrder]);

  const handleEnableAlerts = async () => {
    const result = await requestDesktopNotificationPermission();
    setAlertPermission(result);
    if (result === "granted") {
      playNotificationChime();
      toast.success("Status alerts enabled for this order!");
    } else if (result === "denied") {
      toast.error("Browser notifications are blocked in your settings.");
    }
  };

  const copyOrderId = () => {
    navigator.clipboard.writeText(order._id);
    toast.success("Order ID copied!");
  };

  const downloadReceipt = async () => {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const pageWidth = 400;
    const pageHeight = 600;
    const marginX = 50;
    const bottomMargin = 50;

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - 50;

    const sanitizePdfText = (value) =>
      String(value ?? "").replace(
        /[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D]/g,
        ""
      );

    const wrapText = (text, activeFont, size, maxWidth) => {
      const clean = sanitizePdfText(text).trim();
      if (!clean) return [""];

      const lines = [];
      for (const paragraph of clean.split(/\r?\n/)) {
        const words = paragraph.split(/\s+/).filter(Boolean);
        if (words.length === 0) {
          lines.push("");
          continue;
        }
        let currentLine = "";
        for (const word of words) {
          const candidate = currentLine ? `${currentLine} ${word}` : word;
          if (activeFont.widthOfTextAtSize(candidate, size) <= maxWidth) {
            currentLine = candidate;
          } else {
            if (currentLine) lines.push(currentLine);
            if (activeFont.widthOfTextAtSize(word, size) <= maxWidth) {
              currentLine = word;
            } else {
              let chunk = "";
              for (const ch of word) {
                if (activeFont.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
                  chunk += ch;
                } else {
                  if (chunk) lines.push(chunk);
                  chunk = ch;
                }
              }
              currentLine = chunk;
            }
          }
        }
        if (currentLine) lines.push(currentLine);
      }
      return lines.length ? lines : [""];
    };

    const ensureSpace = (neededHeight) => {
      if (y - neededHeight < bottomMargin) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        y = pageHeight - 50;
      }
    };

    const drawField = (label, value, size = 10, maxWidth = 220) => {
      const lines = wrapText(value, font, size, maxWidth);
      const lineHeight = size + 4;
      ensureSpace(lines.length * lineHeight + 6);
      page.drawText(label, { x: marginX, y, size, font: boldFont });
      lines.forEach((line, idx) => {
        page.drawText(line, {
          x: 130,
          y: y - idx * lineHeight,
          size,
          font,
        });
      });
      y -= Math.max(18, lines.length * lineHeight + 4);
    };

    // Header
    page.drawText("Crisp N Crunch", { x: marginX, y, size: 18, font: boldFont });
    y -= 20;
    page.drawText("Order Receipt", { x: marginX, y, size: 12, font, color: rgb(0.5, 0.5, 0.5) });
    y -= 30;

    page.drawLine({
      start: { x: marginX, y },
      end: { x: pageWidth - marginX, y },
      thickness: 1,
      color: rgb(0.85, 0.85, 0.85),
    });
    y -= 25;

    const isPickupOrder = order?.fulfillmentMethod === "pickup";

    drawField("Order ID:", order._id, 9);
    drawField("Fulfillment:", isPickupOrder ? "Store Pickup" : "Delivery", 10);
    drawField("Payment:", isPickupOrder ? "Pay on Collection" : "Cash on Delivery", 10);
    drawField("Name:", order.customerInfo.name, 10);
    drawField("Email:", order.customerInfo.email, 10);
    drawField("Phone:", order.customerInfo.phone, 10);

    if (isPickupOrder) {
      drawField("Pickup At:", "123 Lekele Str, Ikageng Gate, Potchefstroom", 10);
    } else {
      drawField("Address:", order.customerInfo.address || "N/A", 10);
      if (order.deliveryNotes) {
        drawField("Notes:", order.deliveryNotes, 9);
      }
    }

    y -= 6;
    ensureSpace(50);
    page.drawLine({
      start: { x: marginX, y },
      end: { x: pageWidth - marginX, y },
      thickness: 1,
      color: rgb(0.85, 0.85, 0.85),
    });
    y -= 25;

    // Items header
    page.drawText("Item", { x: marginX, y, size: 10, font: boldFont });
    page.drawText("Qty", { x: 250, y, size: 10, font: boldFont });
    page.drawText("Price", { x: 300, y, size: 10, font: boldFont });
    y -= 18;

    // Items (wrapped and paginated)
    order.items.forEach((item) => {
      const nameLines = wrapText(item.name, font, 10, 185);
      const rowHeight = Math.max(18, nameLines.length * 14 + 4);
      ensureSpace(rowHeight);

      nameLines.forEach((line, idx) => {
        page.drawText(line, { x: marginX, y: y - idx * 14, size: 10, font });
      });
      page.drawText(String(item.quantity), { x: 250, y, size: 10, font });
      page.drawText(`R${(item.price * item.quantity).toFixed(2)}`, {
        x: 300,
        y,
        size: 10,
        font,
      });
      y -= rowHeight;
    });

    y -= 8;
    ensureSpace(110);
    page.drawLine({
      start: { x: marginX, y },
      end: { x: pageWidth - marginX, y },
      thickness: 1,
      color: rgb(0.85, 0.85, 0.85),
    });
    y -= 25;

    // Totals (tax is shown only on the receipt as included VAT)
    const includedTax = order.tax > 0 ? order.tax : order.total - order.total / 1.15;
    page.drawText("Subtotal:", { x: 210, y, size: 10, font });
    page.drawText(`R${order.subtotal.toFixed(2)}`, { x: 305, y, size: 10, font });
    y -= 18;

    page.drawText("Incl. VAT (15%):", { x: 210, y, size: 10, font, color: rgb(0.45, 0.45, 0.45) });
    page.drawText(`R${includedTax.toFixed(2)}`, { x: 305, y, size: 10, font, color: rgb(0.45, 0.45, 0.45) });
    y -= 20;

    page.drawText("Total Paid:", { x: 210, y, size: 12, font: boldFont, color: rgb(0.8, 0, 0) });
    page.drawText(`R${order.total.toFixed(2)}`, { x: 305, y, size: 12, font: boldFont, color: rgb(0.8, 0, 0) });
    y -= 36;

    page.drawText("Thank you for your order!", { x: marginX, y, size: 10, font, color: rgb(0.5, 0.5, 0.5) });

    // Save and trigger download
    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `receipt-${order._id}.pdf`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success("Receipt downloaded!");
  };



  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading your order"
        className="max-w-6xl mx-auto px-6 py-10 animate-pulse"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-8 flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gray-200 shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-8 w-52 bg-gray-200 rounded-lg" />
              <div className="h-4 w-3/4 bg-gray-100 rounded" />
              <div className="h-4 w-2/3 bg-gray-100 rounded" />
              <div className="h-9 w-56 bg-gray-100 rounded-lg mt-3" />
            </div>
          </div>
          <div className="bg-gray-50 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="h-4 w-32 bg-gray-200 rounded" />
              <div className="h-10 w-24 bg-gray-200 rounded-lg" />
              <div className="h-4 w-20 bg-gray-100 rounded" />
            </div>
            <div className="flex justify-end">
              <div className="w-12 h-12 rounded-xl bg-gray-200" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          <div className="flex items-center justify-between gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                <div className="w-9 h-9 rounded-full bg-gray-200" />
                <div className="h-3 w-20 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div className="h-6 w-36 bg-gray-200 rounded" />
              <div className="h-4 w-16 bg-gray-100 rounded" />
            </div>
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0"
              >
                <div className="w-14 h-14 rounded-xl bg-gray-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-44 bg-gray-200 rounded" />
                  <div className="h-3 w-16 bg-gray-100 rounded" />
                </div>
                <div className="h-4 w-16 bg-gray-200 rounded" />
              </div>
            ))}
            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between">
                <div className="h-4 w-20 bg-gray-100 rounded" />
                <div className="h-4 w-16 bg-gray-100 rounded" />
              </div>
              <div className="flex justify-between">
                <div className="h-6 w-28 bg-gray-200 rounded" />
                <div className="h-6 w-20 bg-gray-200 rounded" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
              <div className="h-6 w-36 bg-gray-200 rounded" />
              <div className="h-4 w-40 bg-gray-100 rounded" />
              <div className="h-4 w-32 bg-gray-100 rounded" />
              <div className="h-4 w-48 bg-gray-100 rounded" />
              <div className="h-4 w-full bg-gray-100 rounded" />
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
              <div className="h-6 w-44 bg-gray-200 rounded" />
              <div className="h-5 w-32 bg-gray-100 rounded" />
            </div>
          </div>
        </div>
        <span className="sr-only">Loading your order...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-center px-6">
        <FaExclamationCircle className="text-red-500" size={48} />
        <h2 className="text-2xl font-black uppercase">Something went wrong</h2>
        <p className="text-gray-500">{error}</p>
        <Link
          to="/menu"
          className="bg-black text-white px-8 py-3 rounded-full font-bold uppercase hover:bg-red-600 transition-colors"
        >
          Back to Menu
        </Link>
      </div>
    );
  }

  const isPickup = order.fulfillmentMethod === "pickup";
  const activeSteps = isPickup ? pickupSteps : deliverySteps;
  const isCancelled = order.status === "cancelled";

  const normalizedStatus = isPickup
    ? order.status === "delivered"
      ? "collected"
      : order.status === "driver_assigned" || order.status === "on_the_way"
        ? "ready_for_pickup"
        : order.status
    : order.status === "collected"
      ? "delivered"
      : order.status === "ready_for_pickup"
        ? "preparing"
        : order.status;

  const rawStepIndex = activeSteps.findIndex((s) => s.key === normalizedStatus);
  const currentStepIndex = rawStepIndex >= 0 ? rawStepIndex : 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Top Row — Success + Delivery Estimate */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Success Card */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-8 flex items-center gap-6 relative overflow-hidden">
          <div className="relative shrink-0">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-sm">
                <FaCheck className="text-white text-2xl" />
              </div>
            </div>
          </div>

          <div className="flex-1">
            <h1 className="text-3xl font-black">
              Order Confirmed!
            </h1>
            <p className="text-gray-500 mt-1">
              Thanks, {order.customerInfo.name.split(" ")[0]}! Your order has
              been received.
              <br />
              {isPickup
                ? "We're preparing your food fresh and it'll be ready for collection soon."
                : "We're preparing your food with care and it'll be on its way soon."}
            </p>

            <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mt-4 mb-1">
              Order ID
            </p>
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2 w-fit">
              <span className="font-mono text-sm font-semibold">
                {order._id}
              </span>
              <button
                onClick={copyOrderId}
                className="text-gray-500 hover:text-black cursor-pointer"
              >
                <FaCopy size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Estimated Delivery / Pickup Card */}
        <div className="bg-gray-50 rounded-2xl shadow-sm p-6 flex flex-col justify-between relative overflow-hidden">
          <p className="text-gray-500 text-sm mb-1">
            {isPickup ? "Estimated Pickup" : "Estimated Delivery"}
          </p>
          <p className="text-4xl font-black leading-none">
            {isPickup ? "15–20" : "25–30"}
          </p>
          <p className="text-gray-700 font-semibold mb-4">Minutes</p>
          <div className="flex justify-end text-black">
            {isPickup ? (
              <FaStore size={42} />
            ) : (
              <MdDeliveryDining size={50} />
            )}
          </div>
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="font-black uppercase text-sm tracking-wide text-gray-900">
              Order Status
            </h2>
            {!TERMINAL_STATUSES.has(order.status) && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                Live updates
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!TERMINAL_STATUSES.has(order.status) &&
              alertPermission !== "unsupported" &&
              alertPermission !== "granted" && (
                <button
                  type="button"
                  onClick={handleEnableAlerts}
                  className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
                >
                  <FaBell size={11} />
                  Enable Alerts
                </button>
              )}
            {lastUpdated && (
              <span className="text-xs text-gray-400">
                Updated{" "}
                {lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchOrder({ manual: true })}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 border border-gray-200 hover:border-black text-gray-700 hover:text-black px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer disabled:opacity-50"
            >
              <FaSyncAlt
                size={11}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {isCancelled ? (
          <div className="flex items-center justify-center gap-3 text-red-600 py-2">
            <FaExclamationCircle size={20} />
            <p className="font-black uppercase tracking-wide text-sm">
              This order has been cancelled
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between relative">
            {/* Connecting line */}
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-0" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-green-500 -z-0 transition-all duration-500"
              style={{
                width: `${(currentStepIndex / (activeSteps.length - 1)) * 100}%`,
              }}
            />

            {activeSteps.map((step, index) => {
              const isComplete = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              const isActive = isComplete || isCurrent;

              return (
                <div
                  key={step.key}
                  className="flex flex-col items-center gap-2 relative z-10 flex-1"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition-colors
                      ${isActive ? "bg-green-500 text-white" : "bg-gray-200 text-gray-400"}`}
                  >
                    {isComplete ? (
                      <FaCheck size={14} />
                    ) : isCurrent ? (
                      isPickup && step.key === "ready_for_pickup" ? (
                        <FaStore size={14} />
                      ) : (
                        <FaBoxOpen size={14} />
                      )
                    ) : (
                      <TbShoppingBag size={14} />
                    )}
                  </div>
                  <p
                    className={`text-xs font-bold text-center ${isActive ? "text-green-600" : "text-gray-400"}`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Grid — Order Summary + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Order Summary */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black uppercase text-lg">Order Summary</h3>
            <span className="text-xs font-bold uppercase text-red-600">
              {order.items.length} {order.items.length === 1 ? "Item" : "Items"}
            </span>
          </div>
          <div className="flex flex-col max-h-[420px] overflow-y-auto overscroll-y-contain pr-3">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 object-cover rounded-xl shrink-0"
                  onError={(e) => (e.target.style.display = "none")}
                />
                <div className="flex-1">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-gray-400 text-sm">Qty: {item.quantity}</p>
                </div>
                <p className="font-bold">
                  R{(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 mt-2 pt-4 flex flex-col gap-2">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>R{order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-black mt-2">
              <span>Total Paid</span>
              <span className="text-red-600">R{order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          {/* Delivery / Pickup Details */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4 gap-2">
              <h3 className="font-black uppercase text-lg">
                {isPickup ? "Pickup Details" : "Delivery Details"}
              </h3>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                  isPickup
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {isPickup ? "Store Pickup" : "Delivery"}
              </span>
            </div>
            <div className="flex flex-col gap-3 text-sm">
              <p className="flex items-center gap-3">
                <FaUser className="text-gray-400 shrink-0" size={14} />{" "}
                {order.customerInfo.name}
              </p>
              <p className="flex items-center gap-3">
                <FaPhone className="text-gray-400 shrink-0" size={14} />{" "}
                {order.customerInfo.phone}
              </p>
              <p className="flex items-center gap-3">
                <FaEnvelope className="text-gray-400 shrink-0" size={14} />{" "}
                {order.customerInfo.email}
              </p>
              {isPickup ? (
                <div className="flex items-start gap-3">
                  <FaStore className="text-gray-400 mt-0.5 shrink-0" size={14} />
                  <div>
                    <p className="font-semibold text-gray-800">
                      Crisp N Crunch — 123 Lekele Str, Ikageng Gate, Potchefstroom
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Pickup Hours: Mon–Sun, 08:00 AM – 10:00 PM
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <p className="flex items-start gap-3">
                    <FaMapMarkerAlt className="text-gray-400 mt-0.5 shrink-0" size={14} />{" "}
                    <span>{order.customerInfo.address}</span>
                  </p>
                  {order.deliveryNotes && (
                    <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3 mt-1">
                      <FaCommentDots
                        className="text-gray-400 mt-0.5 shrink-0"
                        size={14}
                      />
                      <div>
                        <p className="text-xs font-bold uppercase text-gray-500">
                          Delivery Instructions / Gate Code
                        </p>
                        <p className="text-gray-700 text-sm">
                          {order.deliveryNotes}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4 gap-2">
              <h3 className="font-black uppercase text-lg">
                Payment Information
              </h3>
              <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                {isPickup ? "Pay on Collection" : "Cash on Delivery"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold">
                  {isPickup ? "Pay on Collection" : "Pay on Delivery"}
                </p>
                <p className="text-gray-400 text-xs">
                  {isPickup
                    ? "Pay with cash or card at the counter"
                    : "Have the exact amount ready"}
                </p>
              </div>
              <p className="font-black text-lg">R{order.total.toFixed(2)}</p>
            </div>
          </div>

          {/* What Happens Next */}
          <div className="bg-amber-50 rounded-2xl p-6">
            <h3 className="font-black uppercase text-sm mb-4">
              What Happens Next?
            </h3>
            <div className="flex flex-col gap-3 text-sm">
              <p className="flex items-center gap-2.5">
                <FaCheckCircle className="text-green-500 shrink-0" size={15} />{" "}
                Your order has been received.
              </p>
              <p className="flex items-center gap-2.5">
                <FaUtensils className="text-amber-600 shrink-0" size={14} />{" "}
                Our kitchen is preparing your food.
              </p>
              <p className="flex items-center gap-2.5">
                <FaBell className="text-gray-500 shrink-0" size={14} />{" "}
                You'll receive updates as your order progresses.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Need Help Strip */}
      <div className="bg-green-50 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-white p-3 rounded-full">
            <FaHeadset className="text-green-600" size={20} />
          </div>
          <div>
            <p className="font-bold">Need Help?</p>
            <p className="text-gray-500 text-sm">We're here for you.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-8 text-sm">
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase mb-1">
              Call Us
            </p>
            <p className="font-semibold">014 465 4667</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase mb-1">
              Email Us
            </p>
            <p className="font-semibold">queries@crispandcrunch.com</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase mb-1">
              Support
            </p>
            <Link
              to="/contact"
              className="font-semibold text-red-600 hover:underline"
            >
              Send Us a Message →
            </Link>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={downloadReceipt}
          className="bg-black text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 hover:bg-red-600 transition-colors cursor-pointer"
        >
          <TbReceipt size={18} /> Download Receipt
        </button>
        <Link
          to="/menu"
          className="border border-gray-300 rounded-xl py-4 font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors text-center"
        >
          <TbShoppingBag size={18} /> Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmation;
