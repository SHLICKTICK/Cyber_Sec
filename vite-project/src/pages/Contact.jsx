import { useState } from "react";
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import { API_BASE_URL } from "../api/axiosConfig";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (status.type === "error") {
      setStatus({ type: "", message: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus({
        type: "error",
        message: "Please fill in your name, email address, and message.",
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "info", message: "Sending your message..." });

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          message: trimmedMessage,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus({
          type: "success",
          message: "Message sent successfully! We'll get back to you soon.",
        });
        setFormData({ name: "", email: "", message: "" });
      } else {
        throw new Error(data.error || "Failed to send message");
      }
    } catch (error) {
      console.error("Error:", error);
      setStatus({
        type: "error",
        message:
          error.message ||
          "Failed to send message. Please try again or call us directly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Intro Section */}
      <div className="flex flex-col items-center justify-center py-10 px-4">
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          ★★★★★★★★★★★
        </p>

        <div className="flex items-center gap-4">
          <h1
            className="text-5xl md:text-7xl font-black uppercase text-center leading-tight"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            We'd Love To <br /> Hear From You.
          </h1>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <span className="text-red-600 text-lg">★★★★★★★★★★★★★</span>
        </div>
      </div>

      {/* Main Contact Section */}
      <div className="flex flex-col md:flex-row gap-10 px-6 md:px-16 py-10 max-w-6xl mx-auto">
        {/* Left Side */}
        <div className="flex-1">
          <h2 className="text-4xl md:text-5xl font-black uppercase leading-tight">
            Have A Question, <br />
            <span className="text-red-600">Comment, Or Request?</span>
          </h2>

          <p className="text-2xl mt-2 mb-6" style={{ fontFamily: "cursive" }}>
            We're here for you!
            <span className="block w-16 h-1 bg-red-600 mt-1"></span>
          </p>

          <p className="text-gray-700 leading-relaxed mb-8">
            Whether you're placing a big order, planning an event, or just want
            to say hello — feel free to reach out. We'll get back to you as soon
            as possible.
          </p>

          {/* Contact Info */}
          <div className="flex flex-col gap-5">
            {[
              {
                icon: <FaMapMarkerAlt size={20} />,
                label: "VISIT US",
                info: ["123 Lekele Str,", "Ikageng Gate, Potchefstroom"],
              },
              {
                icon: <FaPhone size={20} />,
                label: "CALL US",
                info: ["014 465 4667"],
              },
              {
                icon: <FaEnvelope size={20} />,
                label: "EMAIL US",
                info: ["queries@crispandcrunch.com"],
              },
              {
                icon: <FaClock size={20} />,
                label: "HOURS",
                info: [
                  "Mon – Thu: 08:00 AM – 10:00 PM",
                  "Fri – Sat: 08:00 AM – 11:00 PM",
                  "Sun: 10:00 AM – 10:00 PM",
                ],
              },
            ].map(({ icon, label, info }) => (
              <div key={label}>
                <div className="flex items-start gap-4">
                  <div className="bg-black text-white p-3 rounded-full shrink-0">
                    {icon}
                  </div>
                  <div>
                    <p className="text-red-600 font-bold text-sm tracking-widest">
                      {label}
                    </p>
                    {info.map((line) => (
                      <p key={line} className="text-gray-800">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
                <hr className="mt-4 border-gray-200" />
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px bg-gray-200" />

        {/* Right Side — Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 bg-white rounded-2xl shadow-md p-8"
        >
          <h3 className="text-2xl font-black uppercase mb-1">
            Send Us A Message
          </h3>
          <p className="text-gray-500 text-sm mb-6">
            Fill out the form below and we'll get back to you.
          </p>

          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold mb-1">
                Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Your email address"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                Message *
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="How can we help you?"
                rows={6}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
            </div>

            {/* Status Message */}
            {status.message && (
              <div
                role={status.type === "error" ? "alert" : "status"}
                className={`text-sm font-semibold p-3 rounded-xl flex items-center gap-2.5 ${
                  status.type === "success"
                    ? "bg-green-50 text-green-700"
                    : status.type === "error"
                      ? "bg-red-50 text-red-700"
                      : "bg-blue-50 text-blue-700"
                }`}
              >
                {status.type === "success" && (
                  <FaCheckCircle className="shrink-0" size={16} />
                )}
                {status.type === "error" && (
                  <FaExclamationCircle className="shrink-0" size={16} />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-black text-white font-bold uppercase py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Sending..." : "Submit"} <IoSend size={18} />
            </button>
          </div>
        </form>
      </div>

      {/* IMAGE BACKGROUND SECTION */}
      <div
        className="md:flex items-center justify-between relative min-h-[280px] p-6"
        style={{
          backgroundImage: "url('/src/assets/ComboOnTable.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <h2 className="font-black text-4xl xl:text-5xl leading-tight text-black uppercase">
          MADE RIGHT.
          <br />
          <span className="text-red-700">MADE FRESH.</span>
        </h2>
      </div>
    </div>
  );
}

export default Contact;