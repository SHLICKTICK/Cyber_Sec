import { useEffect, useState } from "react";
import { IoSend, IoPeople } from "react-icons/io5";
import { MdOutlineBusinessCenter } from "react-icons/md";
import {
  FaUtensils,
  FaGraduationCap,
  FaCrown,
  FaStar,
  FaCheckCircle,
  FaUsers,
  FaTimes,
} from "react-icons/fa";
import { GiChicken } from "react-icons/gi";
import api from "../api/axiosConfig";

const packages = [
  {
    icon: <IoPeople size={20} />,
    name: "LUNCH BOX",
    tag: "PERFECT FOR SMALL GROUPS",
    serves: "Serves 5–10 people",
    items: ["5 Chicken Sandwiches", "5 Regular Fries", "5 Cookies"],
    price: "R209.99",
    image: "/src/assets/Catering/LunchBox.png",
  },
  {
    icon: <IoPeople size={20} />,
    name: "THE CLASSIC",
    tag: "GREAT FOR TEAMS & PARTIES",
    serves: "Serves 10–20 people",
    items: ["10 Chicken Sandwiches", "2 Large Fries", "10 Cookies"],
    price: "R299.99",
    image: "/src/assets/Catering/TheClassic.png",
  },
  {
    icon: <FaCrown size={20} />,
    name: "THE FAVORITE",
    tag: "IDEAL FOR LARGE GROUPS",
    serves: "Serves 20–30 people",
    items: [
      "20 Chicken Sandwiches",
      "2 Large Fries",
      "1 Large Mac & Cheese",
      "20 Cookies",
    ],
    price: "R599.99",
    image: "/src/assets/Catering/TheFavourate.png",
  },
  {
    icon: <FaStar size={20} />,
    name: "THE ULTIMATE",
    tag: "MADE FOR BIG EVENTS",
    serves: "Serves 30–50 people",
    items: [
      "30 Chicken Sandwiches",
      "3 Large Fries",
      "2 Large Sides (Mac & Cheese or Coleslaw)",
      "30 Cookies",
    ],
    price: "R949.99",
    image: "/src/assets/Catering/TheUltimate.png",
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  selectedPackage: "",
  eventType: "",
  eventDate: "",
  guestCount: "",
  message: "",
};

function Catering() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmationModal, setConfirmationModal] = useState(null);

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!confirmationModal) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setConfirmationModal(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmationModal]);

  const handleSelectPackage = (pkgName) => {
    setFormData((prev) => ({ ...prev, selectedPackage: pkgName }));
    const inquiryEl = document.getElementById("inquiry");
    if (inquiryEl) {
      inquiryEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = "Full name is required.";
    }
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!formData.eventType) {
      errors.eventType = "Please select an event type.";
    }
    if (!formData.eventDate) {
      errors.eventDate = "Please select an event date.";
    }
    const guests = Number(formData.guestCount);
    if (!formData.guestCount || !Number.isInteger(guests) || guests < 1) {
      errors.guestCount = "Please enter an estimated guest count (1 or more).";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        selectedPackage: formData.selectedPackage,
        eventType: formData.eventType,
        eventDate: formData.eventDate,
        guestCount: Number(formData.guestCount),
        message: formData.message.trim(),
      };
      const { data } = await api.post("/catering", payload);
      setConfirmationModal({
        inquiry: data?.data || payload,
        message:
          data?.message ||
          "Catering inquiry received! We'll get back to you with tailored options soon.",
      });
      setFormData(INITIAL_FORM);
      setFormErrors({});
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Could not submit your inquiry right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row items-center justify-between px-6 md:px-16 py-10 max-w-7xl mx-auto gap-8">
        {/* Left — Text */}
        <div className="flex-1 flex flex-col gap-4">
          <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase">
            Made Fresh. Made Right.
          </p>

          <h1
            className="text-6xl md:text-8xl font-black uppercase leading-none"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            Catering <br /> Made Easy.
          </h1>

          <div className="flex items-center gap-2">
            <span className="text-red-600">★</span>
            <p className="text-black font-bold tracking-[0.2em] text-sm uppercase">
              Crispy. Juicy. Unforgettable.
            </p>
            <span className="text-red-600">★</span>
          </div>

          <p className="text-gray-700 leading-relaxed max-w-sm">
            From office lunches to big events, we'll bring the bold flavor and
            made-fresh quality your guests will love.
          </p>

          <a
            href="#inquiry"
            className="flex items-center justify-between bg-black text-white font-bold uppercase px-8 py-4 rounded-full w-fit gap-6 hover:bg-red-600 transition-colors mt-2"
          >
            Plan Your Event <span>→</span>
          </a>
        </div>

        {/* Right — Image */}
        <div className="flex-1">
          <img
            src="/src/assets/Catering/CateringHero.png"
            alt="Catering spread"
            className="w-full h-full object-cover rounded-2xl"
            onError={(e) => {
              e.target.src =
                "https://images.unsplash.com/photo-1555244162-803834f70033?w=800";
            }}
          />
        </div>
      </div>

      {/* Catering Packages Section */}
      <div className="px-6 md:px-16 py-14 max-w-7xl mx-auto">
        {/* Heading */}
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-red-600">★</span>
            <h2 className="text-3xl font-black uppercase tracking-wide">
              Catering Packages
            </h2>
            <span className="text-red-600">★</span>
          </div>
          <p className="text-gray-500 text-sm">
            Delicious options for any size crowd.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {packages.map(({ icon, name, tag, serves, items, price, image }) => {
            const isSelected = formData.selectedPackage === name;
            return (
              <div
                key={name}
                className={`bg-white rounded-2xl shadow-md overflow-hidden flex flex-col border-2 transition-colors ${
                  isSelected ? "border-red-600" : "border-transparent"
                }`}
              >
                {/* Image */}
                <img
                  src={image}
                  alt={name}
                  className="w-full h-[180px] object-cover"
                />

                {/* Content */}
                <div className="p-5 flex flex-col flex-1 gap-2">
                  {/* Icon + Name */}
                  <div className="flex items-center gap-3">
                    <div className="bg-black text-white p-2 rounded-full shrink-0">
                      {icon}
                    </div>
                    <h3 className="font-black uppercase text-lg">{name}</h3>
                  </div>

                  {/* Tag */}
                  <p className="text-red-600 font-bold text-xs uppercase tracking-wide">
                    {tag}
                  </p>

                  {/* Serves */}
                  <p className="text-gray-500 text-sm">{serves}</p>

                  {/* Items */}
                  <ul className="flex flex-col gap-1 mt-1">
                    {items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-gray-700"
                      >
                        <FaCheckCircle
                          className="text-red-600 mt-0.5 shrink-0"
                          size={14}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>

                  {/* Price */}
                  <p className="text-3xl font-black mt-auto pt-4">{price}</p>

                  {/* Button */}
                  <button
                    type="button"
                    onClick={() => handleSelectPackage(name)}
                    className={`font-bold uppercase py-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                      isSelected
                        ? "bg-red-600 text-white"
                        : "bg-black text-white hover:bg-red-600"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <FaCheckCircle size={14} /> Selected
                      </>
                    ) : (
                      "Select Package"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inquiry Section */}
      <div
        id="inquiry"
        className="scroll-mt-24 px-6 md:px-16 py-14 max-w-7xl mx-auto"
      >
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left — Let Us Cater */}
          <div className="flex-1 bg-white rounded-2xl shadow-md p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
            {/* Watermark chicken icon */}
            <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-5 text-[200px] pointer-events-none">
              <GiChicken />
            </div>

            <div>
              <h2 className="text-4xl font-black uppercase leading-tight mb-3">
                Let Us Cater <br /> Your Next Event!
              </h2>
              <div className="w-10 h-1 bg-red-600 mb-6" />
              <p className="text-gray-600 leading-relaxed max-w-sm">
                Tell us about your event and we'll take care of the rest. Our
                team will get back to you with menu options and pricing
                tailored to your needs.
              </p>
            </div>

            {/* Event Types */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
              {[
                {
                  icon: <MdOutlineBusinessCenter size={32} />,
                  label: "CORPORATE\nEVENTS",
                },
                {
                  icon: <FaUtensils size={32} />,
                  label: "OFFICE\nLUNCHES",
                },
                { icon: <FaUsers size={32} />, label: "PARTIES" },
                {
                  icon: <FaGraduationCap size={32} />,
                  label: "SCHOOL\nEVENTS",
                },
              ].map(({ icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <div className="text-black">{icon}</div>
                  <p className="text-xs font-black uppercase whitespace-pre-line">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex-1 bg-white rounded-2xl shadow-md p-8"
          >
            <h3 className="text-2xl font-black uppercase mb-6">
              Catering Inquiry Form
            </h3>

            <div className="flex flex-col gap-4">
              {/* Name + Email */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                      formErrors.name ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.name}
                    </p>
                  )}
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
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
              </div>

              {/* Phone + Package */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold mb-1">
                    Phone Number{" "}
                    <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 082 123 4567"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold mb-1">
                    Package{" "}
                    <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <select
                    name="selectedPackage"
                    value={formData.selectedPackage}
                    onChange={handleChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-800"
                  >
                    <option value="">Custom / Not sure yet</option>
                    {packages.map((pkg) => (
                      <option key={pkg.name} value={pkg.name}>
                        {pkg.name} ({pkg.price})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Event Type */}
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Event Type *
                </label>
                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleChange}
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white ${
                    formData.eventType ? "text-gray-900" : "text-gray-500"
                  } ${formErrors.eventType ? "border-red-500" : "border-gray-200"}`}
                >
                  <option value="">Select event type</option>
                  <option value="Corporate Event">Corporate Event</option>
                  <option value="Office Lunch">Office Lunch</option>
                  <option value="Party">Party</option>
                  <option value="School Event">School Event</option>
                  <option value="Other">Other</option>
                </select>
                {formErrors.eventType && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.eventType}
                  </p>
                )}
              </div>

              {/* Date + Guest Count */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    name="eventDate"
                    min={todayStr}
                    value={formData.eventDate}
                    onChange={handleChange}
                    className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                      formData.eventDate ? "text-gray-900" : "text-gray-500"
                    } ${formErrors.eventDate ? "border-red-500" : "border-gray-200"}`}
                  />
                  {formErrors.eventDate && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.eventDate}
                    </p>
                  )}
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold mb-1">
                    Estimated Guest Count *
                  </label>
                  <input
                    type="number"
                    name="guestCount"
                    min="1"
                    max="10000"
                    value={formData.guestCount}
                    onChange={handleChange}
                    placeholder="Number of guests"
                    className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                      formErrors.guestCount
                        ? "border-red-500"
                        : "border-gray-200"
                    }`}
                  />
                  {formErrors.guestCount && (
                    <p className="text-red-500 text-xs mt-1">
                      {formErrors.guestCount}
                    </p>
                  )}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-semibold mb-1">
                  Message / Additional Details
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your event, location, menu preferences, or any special requests."
                  rows={4}
                  maxLength={2000}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
                />
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl px-4 py-3 text-xs font-bold bg-red-50 border border-red-200 text-red-700"
                >
                  {submitError}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="bg-black text-white font-bold uppercase py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? "Submitting..." : "Submit Inquiry"}{" "}
                <IoSend size={18} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Inquiry Confirmation Modal */}
      {confirmationModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="catering-modal-title"
          onClick={() => setConfirmationModal(null)}
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 relative text-center flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setConfirmationModal(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-black p-1 cursor-pointer"
            >
              <FaTimes size={16} />
            </button>
            <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mt-1">
              <FaCheckCircle className="text-green-600" size={28} />
            </div>
            <h3
              id="catering-modal-title"
              className="text-xl font-black uppercase text-gray-900"
            >
              Inquiry Received!
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {confirmationModal.message}
            </p>
            <div className="w-full bg-gray-50 border border-gray-100 rounded-xl p-4 text-left text-xs text-gray-700 space-y-1.5 mt-1">
              <p>
                <span className="font-bold uppercase text-gray-500">
                  Event:
                </span>{" "}
                {confirmationModal.inquiry.eventType}
              </p>
              <p>
                <span className="font-bold uppercase text-gray-500">
                  Date:
                </span>{" "}
                {confirmationModal.inquiry.eventDate}
              </p>
              <p>
                <span className="font-bold uppercase text-gray-500">
                  Guests:
                </span>{" "}
                {confirmationModal.inquiry.guestCount}
              </p>
              {confirmationModal.inquiry.selectedPackage && (
                <p>
                  <span className="font-bold uppercase text-gray-500">
                    Package:
                  </span>{" "}
                  {confirmationModal.inquiry.selectedPackage}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setConfirmationModal(null)}
              className="mt-2 w-full bg-black text-white font-bold uppercase text-xs tracking-wide py-3 rounded-xl hover:bg-red-600 transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Catering;