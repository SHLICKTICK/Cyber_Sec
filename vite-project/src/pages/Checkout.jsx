import { useState, useEffect, useRef } from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import {
  FaTrash,
  FaLock,
  FaStore,
  FaClock,
  FaMapMarkerAlt,
  FaMoneyBillWave,
} from "react-icons/fa";
import { GiChicken } from "react-icons/gi";
import { FaLeaf } from "react-icons/fa";
import { MdDeliveryDining } from "react-icons/md";
import { BsShieldCheck } from "react-icons/bs";
import api from "../api/axiosConfig";
import toast from "react-hot-toast";
import useMenu from "../hooks/useMenu";
import { saveRecentOrder } from "../utils/RecentOrders";

const CHECKOUT_FORM_STORAGE_KEY = "checkoutFormData";

const DEFAULT_FORM_STATE = {
  name: "",
  email: "",
  phone: "",
  fulfillmentMethod: "delivery",
  address: "",
  deliveryNotes: "",
};

const STORE_PICKUP_INFO = {
  name: "Crisp N Crunch",
  address: "123 Lekele Str, Ikageng Gate, Potchefstroom",
  pickupHours: "Monday – Sunday: 08:00 AM – 10:00 PM",
  storeHours:
    "Mon–Thu 08:00 AM – 10:00 PM · Fri–Sat 08:00 AM – 11:00 PM · Sun 10:00 AM – 10:00 PM",
};

const validatePhone = (value) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Phone number is required";
  }
  if (!/^\+?[\d\s\-().]+$/.test(trimmed)) {
    return "Please enter a valid phone number (digits, spaces, hyphens, or leading +)";
  }
  const digitsOnly = trimmed.replace(/[\s\-().+]/g, "");
  const minDigits = trimmed.startsWith("+") ? 9 : 10;
  if (digitsOnly.length < minDigits) {
    return "Please enter a valid phone number (e.g. 082 123 4567 or +27 82 123 4567)";
  }
  if (digitsOnly.length > 15) {
    return "Phone number cannot exceed 15 digits";
  }
  return "";
};

const validateField = (fieldName, value, fulfillmentMethod) => {
  switch (fieldName) {
    case "name":
      return !value.trim() ? "Full name is required" : "";
    case "email":
      if (!value.trim()) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return "Please enter a valid email address";
      }
      return "";
    case "phone":
      return validatePhone(value);
    case "address":
      if (fulfillmentMethod === "delivery" && !value.trim()) {
        return "Delivery address is required";
      }
      return "";
    default:
      return "";
  }
};

const suggestions = [
  { name: "Loaded Fries", price: 59.99, image: "/src/assets/LoadedFries.png" },
  {
    name: "Garlic Parmesan Fries",
    price: 29.99,
    image: "/src/assets/GarlicParmesanFries.png",
  },
  {
    name: "Spicy Tenders",
    price: 34.99,
    image: "/src/assets/SpicyTenders.png",
  },
  { name: "BBQ Bowl", price: 34.99, image: "/src/assets/BBQBowl.png" },
];

const Checkout = () => {
  const {
    cartItems,
    removeFromCart,
    increaseQty,
    decreaseQty,
    clearCart,
    total,
    addToCart,
  } = useCart();
  const { menu } = useMenu();
  const navigate = useNavigate();
  const tax = 0;
  const estimatedTotal = total;

  const safeMenu = Array.isArray(menu) ? menu : [];

  const isInCart = (candidate) =>
    cartItems.some(
      (cartItem) =>
        (candidate._id && cartItem._id === candidate._id) ||
        cartItem.name.trim().toLowerCase() === candidate.name.trim().toLowerCase()
    );

  const resolvedSuggestions = suggestions.map((s) => {
    const match = safeMenu.find(
      (m) => m.name?.trim().toLowerCase() === s.name.trim().toLowerCase()
    );
    return match || { ...s, _id: s.name };
  });

  const extraPool = safeMenu.filter(
    (m) =>
      !resolvedSuggestions.some(
        (s) => s.name.trim().toLowerCase() === m.name?.trim().toLowerCase()
      )
  );

  const availableSuggestions = [...resolvedSuggestions, ...extraPool]
    .filter((item) => item.available !== false && !isInCart(item))
    .slice(0, 4);

  const soldOutCartIds = new Set(
    cartItems
      .filter((cartItem) => {
        const liveMatch = safeMenu.find(
          (m) =>
            (cartItem._id && m._id === cartItem._id) ||
            m.name?.trim().toLowerCase() === cartItem.name?.trim().toLowerCase()
        );
        return liveMatch?.available === false;
      })
      .map((i) => i._id)
  );
  const hasSoldOutItems = soldOutCartIds.size > 0;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const hasSubmittedRef = useRef(false);

  const goToStep = (nextStep) => {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [customerInfo, setCustomerInfo] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKOUT_FORM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_FORM_STATE,
          ...parsed,
          fulfillmentMethod:
            parsed.fulfillmentMethod === "pickup" ? "pickup" : "delivery",
        };
      }
    } catch {
      // Ignore malformed storage
    }
    return DEFAULT_FORM_STATE;
  });

  useEffect(() => {
    if (hasSubmittedRef.current) return;
    try {
      localStorage.setItem(
        CHECKOUT_FORM_STORAGE_KEY,
        JSON.stringify(customerInfo)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customerInfo]);

  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));

    if (formErrors[name]) {
      const fieldError = validateField(
        name,
        value,
        customerInfo.fulfillmentMethod
      );
      setFormErrors((prev) => {
        if (!fieldError) {
          const next = { ...prev };
          delete next[name];
          return next;
        }
        return { ...prev, [name]: fieldError };
      });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const fieldError = validateField(
      name,
      value,
      customerInfo.fulfillmentMethod
    );
    setFormErrors((prev) => {
      if (!fieldError) {
        const next = { ...prev };
        delete next[name];
        return next;
      }
      return { ...prev, [name]: fieldError };
    });
  };

  const handleFulfillmentChange = (method) => {
    setCustomerInfo((prev) => ({ ...prev, fulfillmentMethod: method }));
    if (method === "pickup") {
      setFormErrors((prev) => {
        if (!prev.address) return prev;
        const next = { ...prev };
        delete next.address;
        return next;
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    const fieldsToValidate = ["name", "email", "phone"];
    if (customerInfo.fulfillmentMethod === "delivery") {
      fieldsToValidate.push("address");
    }

    for (const field of fieldsToValidate) {
      const err = validateField(
        field,
        customerInfo[field],
        customerInfo.fulfillmentMethod
      );
      if (err) {
        errors[field] = err;
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;
    setLoading(true);
    setError(null);
    const isDelivery = customerInfo.fulfillmentMethod === "delivery";
    const paymentMethod = isDelivery
      ? "cash_on_delivery"
      : "pay_on_collection";

    try {
      const [{ data }] = await Promise.all([
        api.post("/orders", {
          customerInfo: {
            name: customerInfo.name.trim(),
            email: customerInfo.email.trim(),
            phone: customerInfo.phone.trim(),
            address: isDelivery ? customerInfo.address.trim() : "",
          },
          fulfillmentMethod: customerInfo.fulfillmentMethod,
          deliveryNotes: isDelivery ? customerInfo.deliveryNotes.trim() : "",
          paymentMethod,
          items: cartItems.map((item) => ({
            _id: item._id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
          subtotal: total,
          tax,
          total: estimatedTotal,
        }),
        new Promise((resolve) => setTimeout(resolve, 1500)), // minimum 1.5s delay
      ]);

      hasSubmittedRef.current = true;
      localStorage.removeItem(CHECKOUT_FORM_STORAGE_KEY);
      saveRecentOrder(data);

      clearCart({ silent: true });
      toast.success("Order placed successfully!");
      navigate(`/order-confirmation/${data._id}`, {
        replace: true,
        state: { order: data },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    customerInfo.name.trim() &&
    customerInfo.email.trim() &&
    customerInfo.phone.trim() &&
    (customerInfo.fulfillmentMethod === "pickup" ||
      customerInfo.address.trim());

  return (
    <div className={step === 1 && cartItems.length > 0 ? "pb-24 lg:pb-0" : ""}>
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center py-10 px-4 relative overflow-hidden">
        <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-5 text-[200px] pointer-events-none">
          <GiChicken />
        </div>
        <div className="flex items-center gap-4">
          <span className="text-3xl text-black">≡</span>
          <h1
            className="text-6xl md:text-7xl font-black uppercase tracking-tight"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            {step === 1 ? "Your Bag" : "Your Details"}
          </h1>
          <span className="text-3xl text-black">≡</span>
        </div>
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mt-2">
          Made Fresh. Made Right.
        </p>
        <span className="text-red-600 text-lg mt-1">★</span>

        {/* Step Indicators */}
        <div className="flex items-center gap-4 mt-6">
          {["Bag", "Details", "Confirmed"].map((label, index) => {
            const canGoBackToBag = index === 0 && step === 2;
            return (
              <div key={label} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canGoBackToBag}
                  onClick={() => canGoBackToBag && goToStep(1)}
                  className={`flex items-center gap-2 ${
                    canGoBackToBag ? "cursor-pointer hover:opacity-80" : "cursor-default"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm
                    ${
                      step === index + 1
                        ? "bg-black text-white"
                        : step > index + 1
                          ? "bg-red-600 text-white"
                          : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    {step > index + 1 ? "✓" : index + 1}
                  </div>
                  <span
                    className={`text-sm font-bold uppercase ${step === index + 1 ? "text-black" : "text-gray-400"}`}
                  >
                    {label}
                  </span>
                </button>
                {index < 2 && <span className="text-gray-300 font-bold">—</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== STEP 1 — BAG ===== */}
      {step === 1 && (
        <div className="flex flex-col lg:flex-row gap-8 px-6 md:px-16 py-6 max-w-7xl mx-auto">
          {/* Left — Cart Items */}
          <div className="flex-1">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <p className="text-2xl font-black uppercase text-gray-400">
                  Your bag is empty
                </p>
                <Link
                  to="/menu"
                  className="bg-black text-white px-8 py-3 rounded-full font-bold uppercase hover:bg-red-600 transition-colors"
                >
                  Browse Menu
                </Link>
              </div>
            ) : (
              <>
                <p className="text-red-600 font-black uppercase mb-6">
                  {cartItems.length} {cartItems.length === 1 ? "Item" : "Items"}
                </p>
                {hasSoldOutItems && (
                  <div
                    role="alert"
                    className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-xs font-bold"
                  >
                    Some items in your bag are currently sold out. Please remove them before proceeding to checkout.
                  </div>
                )}
                <div className="flex flex-col gap-6 max-h-[420px] overflow-y-auto overscroll-y-contain pr-3">
                  {cartItems.map((item) => {
                    const itemSoldOut = soldOutCartIds.has(item._id);
                    return (
                    <div
                      key={item._id}
                      className="flex gap-4 pb-6 border-b border-gray-200 last:border-b-0 last:pb-0"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-28 h-28 object-cover rounded-xl shrink-0 ${
                          itemSoldOut ? "opacity-50 grayscale" : ""
                        }`}
                      />
                      <div className="flex-1 flex flex-col gap-1">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-black uppercase text-lg">
                              {item.name}
                            </h3>
                            {itemSoldOut && (
                              <span className="bg-red-100 text-red-700 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full">
                                Sold Out
                              </span>
                            )}
                          </div>
                          <p className="font-black text-lg">
                            R{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                        <p className="text-gray-500 text-sm">
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => decreaseQty(item._id)}
                              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 cursor-pointer font-bold"
                            >
                              −
                            </button>
                            <span className="font-bold w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => increaseQty(item._id)}
                              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 cursor-pointer font-bold"
                            >
                              +
                            </button>
                            <button
                              onClick={() => removeFromCart(item._id)}
                              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-red-100 hover:text-red-600 cursor-pointer ml-2"
                            >
                              <FaTrash size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                  })}
                </div>
                <div className="flex justify-between items-center mt-6">
                  <Link
                    to="/menu"
                    className="text-black font-bold flex items-center gap-2 hover:text-red-600 transition-colors"
                  >
                    ← Continue Shopping
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowClearModal(true)}
                    className="flex items-center gap-2 border border-red-600 text-red-600 px-4 py-2 rounded-full font-bold hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                  >
                    <FaTrash size={14} /> Clear Bag
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Right — Order Summary */}
          {cartItems.length > 0 && (
            <div className="w-full lg:w-[380px] shrink-0">
              <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col gap-4">
                <h3 className="text-2xl font-black uppercase">Order Summary</h3>
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-bold">R{total.toFixed(2)}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between">
                  <span className="font-black text-red-600 text-lg">
                    Estimated Total
                  </span>
                  <span className="font-black text-red-600 text-lg">
                    R{estimatedTotal.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={hasSoldOutItems}
                  onClick={() => goToStep(2)}
                  className={`font-black uppercase py-4 rounded-xl flex items-center justify-center gap-2 transition-colors ${
                    hasSoldOutItems
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-black text-white hover:bg-red-600 cursor-pointer"
                  }`}
                >
                  <FaLock size={16} /> Proceed to Details
                </button>
                <p className="text-center text-gray-400 text-xs flex items-center justify-center gap-1">
                  <FaLock size={10} /> Secure checkout. Your data is safe with
                  us.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== STEP 2 — CUSTOMER DETAILS ===== */}
      {step === 2 && (
        <div className="flex flex-col lg:flex-row gap-8 px-6 md:px-16 py-6 max-w-7xl mx-auto">
          {/* Left — Form */}
          <div className="flex-1 bg-white rounded-2xl shadow-md p-8">
            <h3 className="text-2xl font-black uppercase mb-6">Your Details</h3>

            {/* Fulfillment Method Segmented Toggle */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">
                How would you like to get your order?
              </label>
              <div
                role="radiogroup"
                aria-label="Fulfillment Method"
                className="grid grid-cols-2 gap-2 p-1.5 bg-gray-100 rounded-xl"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={customerInfo.fulfillmentMethod === "delivery"}
                  onClick={() => handleFulfillmentChange("delivery")}
                  className={`py-3 px-4 rounded-lg font-black uppercase text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    customerInfo.fulfillmentMethod === "delivery"
                      ? "bg-black text-white shadow-sm"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <MdDeliveryDining size={20} />
                  Delivery
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={customerInfo.fulfillmentMethod === "pickup"}
                  onClick={() => handleFulfillmentChange("pickup")}
                  className={`py-3 px-4 rounded-lg font-black uppercase text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    customerInfo.fulfillmentMethod === "pickup"
                      ? "bg-black text-white shadow-sm"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  <FaStore size={16} />
                  Pickup
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={customerInfo.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Your full name"
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                    formErrors.name ? "border-red-500" : "border-gray-200"
                  }`}
                />
                {formErrors.name && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={customerInfo.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Your email address"
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                    formErrors.email ? "border-red-500" : "border-gray-200"
                  }`}
                />
                {formErrors.email && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={customerInfo.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="e.g. 082 123 4567 or +27 82 123 4567"
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                    formErrors.phone ? "border-red-500" : "border-gray-200"
                  }`}
                />
                {formErrors.phone && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.phone}
                  </p>
                )}
              </div>

              {/* Conditional Fulfillment Fields */}
              {customerInfo.fulfillmentMethod === "delivery" ? (
                <>
                  {/* Address */}
                  <div>
                    <label className="block text-sm font-semibold mb-1">
                      Delivery Address
                    </label>
                    <textarea
                      name="address"
                      value={customerInfo.address}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Your full street delivery address"
                      rows={3}
                      className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none ${
                        formErrors.address
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                    />
                    {formErrors.address && (
                      <p className="text-red-500 text-xs mt-1">
                        {formErrors.address}
                      </p>
                    )}
                  </div>

                  {/* Delivery Instructions / Gate Code */}
                  <div>
                    <label className="block text-sm font-semibold mb-1">
                      Delivery Instructions / Gate Code{" "}
                      <span className="text-gray-400 font-normal">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      name="deliveryNotes"
                      value={customerInfo.deliveryNotes}
                      onChange={handleChange}
                      placeholder="Gate code, unit number, or drop-off notes for the driver"
                      rows={2}
                      maxLength={500}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
                    />
                  </div>
                </>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <FaMapMarkerAlt
                      className="text-red-600 mt-0.5 shrink-0"
                      size={18}
                    />
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider text-red-600 mb-0.5">
                        Store Pickup Address
                      </p>
                      <p className="font-bold text-sm text-gray-900">
                        {STORE_PICKUP_INFO.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {STORE_PICKUP_INFO.address}
                      </p>
                    </div>
                  </div>
                  <hr className="border-gray-200" />
                  <div className="flex items-start gap-3">
                    <FaClock
                      className="text-gray-700 mt-0.5 shrink-0"
                      size={16}
                    />
                    <div className="text-sm">
                      <p className="font-bold text-gray-900">
                        Pickup Hours: {STORE_PICKUP_INFO.pickupHours}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Store Hours: {STORE_PICKUP_INFO.storeHours}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method Display */}
              <div className="mt-2 pt-4 border-t border-gray-100">
                <label className="block text-sm font-semibold mb-2">
                  Payment Method
                </label>
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-start gap-3">
                  <div className="bg-green-100 text-green-700 p-2.5 rounded-lg shrink-0">
                    <FaMoneyBillWave size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-black uppercase text-sm text-gray-900">
                        {customerInfo.fulfillmentMethod === "delivery"
                          ? "Cash on Delivery"
                          : "Pay on Collection"}
                      </p>
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {customerInfo.fulfillmentMethod === "delivery"
                          ? "Pay Driver"
                          : "Pay In-Store"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      {customerInfo.fulfillmentMethod === "delivery"
                        ? "Pay with cash directly to your driver when your order arrives. No online payment required now — please have the exact amount ready if possible."
                        : "Pay at the counter (cash or card) when you arrive to collect your order."}
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-red-600 text-sm font-bold">{error}</p>
              )}

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="flex-1 border border-black text-black font-black uppercase py-4 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={!isFormValid || loading}
                  className={`flex-1 font-black uppercase py-4 rounded-xl flex items-center justify-center gap-2 transition-colors ${
                    isFormValid && !loading
                      ? "bg-black text-white hover:bg-red-600 cursor-pointer"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <FaLock size={16} /> Place Order
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right — Order Summary */}
          <div className="w-full lg:w-[380px] shrink-0">
            <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col gap-4">
              <h3 className="text-2xl font-black uppercase">Order Summary</h3>
              <div className="flex flex-col gap-3 max-h-[260px] overflow-y-auto overscroll-y-contain pr-2">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex justify-between text-sm gap-3">
                    <span className="text-gray-600">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="font-bold shrink-0">
                      R{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between text-sm text-gray-600">
                <span>Fulfillment</span>
                <span className="font-bold capitalize text-black">
                  {customerInfo.fulfillmentMethod === "pickup"
                    ? "Store Pickup"
                    : "Delivery"}
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Payment</span>
                <span className="font-bold text-black">
                  {customerInfo.fulfillmentMethod === "pickup"
                    ? "Pay on Collection"
                    : "Cash on Delivery"}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold">R{total.toFixed(2)}</span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between">
                <span className="font-black text-red-600 text-lg">Total</span>
                <span className="font-black text-red-600 text-lg">
                  R{estimatedTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* You Might Also Love — only on step 1 */}
      {step === 1 && cartItems.length > 0 && availableSuggestions.length > 0 && (
        <div className="px-6 md:px-16 py-14 max-w-7xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-10">
            <span className="text-red-600">≡</span>
            <h2 className="text-2xl font-black uppercase tracking-wide">
              You Might Also Love
            </h2>
            <span className="text-red-600">≡</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {availableSuggestions.map((item) => (
              <div
                key={item._id || item.name}
                className="bg-white rounded-2xl shadow-md overflow-hidden"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-black uppercase text-sm">{item.name}</p>
                    <p className="text-gray-500 text-sm">
                      R{Number(item.price || 0).toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    className="border border-red-600 text-red-600 px-3 py-1 rounded-full text-sm font-bold hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trust Badges — only on step 1 */}
      {step === 1 && (
        <div className="px-6 md:px-16 py-10 max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                icon: <GiChicken size={36} />,
                title: "100% Real Chicken",
                desc: "No fillers. No shortcuts. Just real, premium chicken.",
              },
              {
                icon: <FaLeaf size={36} />,
                title: "Fresh Ingredients",
                desc: "Sourced daily. Made fresh. Packed with flavor.",
              },
              {
                icon: <MdDeliveryDining size={36} />,
                title: "Fast Delivery",
                desc: "Hot, crispy, and delivered right to your door.",
              },
              {
                icon: <BsShieldCheck size={36} />,
                title: "Satisfaction Guaranteed",
                desc: "Love it or let us know. We'll make it right.",
              },
            ].map(({ icon, title, desc }) => (
              <div
                key={title}
                className="flex flex-col items-center text-center gap-2"
              >
                <div className="text-black">{icon}</div>
                <h3 className="font-black uppercase text-sm">{title}</h3>
                <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Mobile Sticky Checkout CTA — Step 1 */}
      {step === 1 && cartItems.length > 0 && (
        <div className="lg:hidden fixed bottom-4 left-0 right-0 z-40 px-4 pointer-events-none">
          <div className="max-w-xl mx-auto bg-black text-white rounded-full shadow-2xl px-5 py-3 flex items-center justify-between gap-4 pointer-events-auto border border-white/10">
            <div>
              <p className="text-[11px] text-gray-300 font-bold uppercase tracking-wider">
                Estimated Total
              </p>
              <p className="text-base font-black">
                R{estimatedTotal.toFixed(2)}
              </p>
            </div>
            <button
              type="button"
              disabled={hasSoldOutItems}
              onClick={() => goToStep(2)}
              className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wide flex items-center gap-1.5 shrink-0 transition-colors ${
                hasSoldOutItems
                  ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              }`}
            >
              <FaLock size={11} /> Proceed →
            </button>
          </div>
        </div>
      )}

      {/* Clear Bag Confirmation Modal */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 flex flex-col gap-4">
            <h3 className="text-xl font-black uppercase">Clear Your Bag?</h3>
            <p className="text-sm text-gray-600">
              This will remove all {cartItems.length}{" "}
              {cartItems.length === 1 ? "item" : "items"} from your bag.
            </p>
            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="flex-1 border border-gray-300 text-gray-800 font-bold uppercase text-xs py-3 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setShowClearModal(false);
                }}
                className="flex-1 bg-red-600 text-white font-bold uppercase text-xs py-3 rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
              >
                Yes, Clear Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
