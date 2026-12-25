import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AiOutlineInstagram } from "react-icons/ai";
import {
  FaFacebookF,
  FaTiktok,
  FaCheckCircle,
  FaTimes,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { SiVisa, SiMastercard } from "react-icons/si";
import api from "../api/axiosConfig";

function Footer() {
  const [crewEmail, setCrewEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [crewError, setCrewError] = useState("");
  const [crewModal, setCrewModal] = useState(null);
  const [appNotice, setAppNotice] = useState("");
  const [socialNotice, setSocialNotice] = useState("");

  useEffect(() => {
    if (!crewModal) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setCrewModal(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [crewModal]);

  const handleCrewSubmit = async (e) => {
    e.preventDefault();
    const trimmed = crewEmail.trim();
    if (!trimmed) {
      setCrewError("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setCrewError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    setCrewError("");
    try {
      const { data } = await api.post("/subscribers", { email: trimmed });
      const msg =
        data?.message ||
        "You'll be the first to know about new flavors, special offers, and exclusive deals.";
      setCrewModal({
        email: trimmed.toLowerCase(),
        alreadySubscribed: Boolean(data?.alreadySubscribed),
        message: msg,
      });
      setCrewEmail("");
    } catch (err) {
      setCrewError(
        err.response?.data?.message ||
          "Could not sign you up right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-gray-50">
      {/* Top Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 px-6 md:px-16 py-12 border-b border-gray-200">
        {/* Logo & Tagline */}
        <div className="lg:col-span-1">
          <div className="text-3xl font-black uppercase leading-tight mb-2">
            <img src="/src/assets/logo.png" alt="Crisp N Crunch" />
          </div>
          <p className="text-red-600 text-lg mb-3">★</p>
          <p className="text-gray-600 text-sm leading-relaxed">
            Made fresh. Made right. Bold flavors and good vibes, every time.
          </p>
        </div>

        {/* Menu Links */}
        <div>
          <h4 className="text-red-600 font-bold tracking-widest text-sm mb-4">
            MENU
          </h4>
          <ul className="space-y-2 text-gray-700 text-sm">
            <li>
              <Link to="/menu" className="hover:text-red-600">
                Full Menu
              </Link>
            </li>
            <li>
              <Link to="/menu?category=burgers" className="hover:text-red-600">
                Chicken Burgers
              </Link>
            </li>
            <li>
              <Link to="/menu?category=tenders" className="hover:text-red-600">
                Chicken Tenders
              </Link>
            </li>
            <li>
              <Link to="/menu?category=wraps" className="hover:text-red-600">
                Chicken Wraps
              </Link>
            </li>
            <li>
              <Link to="/menu?category=fries" className="hover:text-red-600">
                Loaded Fries
              </Link>
            </li>
            <li>
              <Link to="/menu?category=bowls" className="hover:text-red-600">
                Rice Bowls
              </Link>
            </li>
            <li>
              <Link to="/menu?category=sides" className="hover:text-red-600">
                Sides
              </Link>
            </li>
            <li>
              <Link to="/menu?category=drinks" className="hover:text-red-600">
                Drinks
              </Link>
            </li>
            <li>
              <Link to="/menu?category=combos" className="hover:text-red-600">
                Meal Combos
              </Link>
            </li>
            <li>
              <Link to="/catering" className="hover:text-red-600">
                Catering Packages
              </Link>
            </li>
          </ul>
        </div>

        {/* Company Links */}
        <div>
          <h4 className="text-red-600 font-bold tracking-widest text-sm mb-4">
            COMPANY
          </h4>
          <ul className="space-y-2 text-gray-700 text-sm">
            <li>
              <Link to="/about" className="hover:text-red-600">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-red-600">
                Our Story
              </Link>
            </li>
            <li>
              <Link to="/catering" className="hover:text-red-600">
                Catering
              </Link>
            </li>
            <li>
              <Link to="/location" className="hover:text-red-600">
                Location
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-red-600">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Help Links */}
        <div>
          <h4 className="text-red-600 font-bold tracking-widest text-sm mb-4">
            HELP
          </h4>
          <ul className="space-y-2 text-gray-700 text-sm">
            <li>
              <Link to="/help#faqs" className="hover:text-red-600">
                FAQs
              </Link>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-red-600">
                Order Tracking
              </Link>
            </li>
            <li>
              <Link to="/help#delivery" className="hover:text-red-600">
                Delivery Info
              </Link>
            </li>
            <li>
              <Link to="/help#refunds" className="hover:text-red-600">
                Returns & Refunds
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-red-600">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-red-600">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        {/* Join The Crew */}
        <div>
          <h4 className="text-red-600 font-bold tracking-widest text-sm mb-4">
            JOIN THE CREW
          </h4>
          <p className="text-gray-600 text-sm mb-4 leading-relaxed">
            Be the first to know about new flavors, special offers, and
            exclusive deals.
          </p>
          <form onSubmit={handleCrewSubmit} noValidate>
            <input
              type="email"
              value={crewEmail}
              onChange={(e) => {
                setCrewEmail(e.target.value);
                if (crewError) setCrewError("");
              }}
              placeholder="Your email address"
              aria-label="Email address for new flavors, special offers, and exclusive deals"
              disabled={submitting}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm mb-3 focus:outline-none focus:border-red-600 bg-white disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "SIGNING UP..." : "SIGN ME UP →"}
            </button>
          </form>
          {crewError && (
            <p
              role="alert"
              className="mt-3 rounded-lg px-3 py-2 text-xs font-medium bg-red-50 border border-red-200 text-red-700"
            >
              {crewError}
            </p>
          )}
          <p className="text-gray-400 text-xs mt-3 italic">
            No spam. Just good stuff.
          </p>
        </div>

        {/* Get The App */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h4 className="text-red-600 font-bold tracking-widest text-sm">
              GET THE APP
            </h4>
            <span className="bg-black text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
              Soon
            </span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            Order ahead, earn rewards and get exclusive offers.
          </p>
          {/* Phone Mockup */}
          <div className="flex justify-center mb-6">
            <img
              src="/src/assets/phonemockup.png"
              alt="App Preview"
              className="w-48 object-contain drop-shadow-xl"
            />
          </div>
          {/* App Store Buttons */}
          <div className="flex flex-row gap-3">
            <button
              type="button"
              onClick={() =>
                setAppNotice(
                  "Our iOS app is launching soon! Join the Crew to be notified first."
                )
              }
              className="cursor-pointer hover:opacity-80 transition-opacity focus:outline-none"
              aria-label="App Store — Coming Soon"
            >
              <img
                src="/src/assets/AppStoreBtn.svg"
                alt="Download on App Store (Coming Soon)"
                className="w-30"
              />
            </button>
            <button
              type="button"
              onClick={() =>
                setAppNotice(
                  "Our Android app is launching soon! Join the Crew to be notified first."
                )
              }
              className="cursor-pointer hover:opacity-80 transition-opacity focus:outline-none"
              aria-label="Google Play — Coming Soon"
            >
              <img
                src="/src/assets/GooglePlayBtn.svg"
                alt="Get it on Google Play (Coming Soon)"
                className="w-30"
              />
            </button>
          </div>
          {appNotice && (
            <p className="mt-2.5 text-xs text-gray-600 bg-white border border-gray-200 rounded-lg px-3 py-2">
              {appNotice}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Dark Section */}
      <div className="bg-black text-white px-6 md:px-16 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-6">
          {/* Social Media */}
          <div>
            <p className="font-bold tracking-widest text-sm mb-4">
              LET'S STAY CONNECTED
            </p>
            <div className="flex gap-6">
              {[
                { label: "Instagram", icon: <AiOutlineInstagram className="text-2xl" /> },
                { label: "Facebook", icon: <FaFacebookF className="text-2xl" /> },
                { label: "TikTok", icon: <FaTiktok className="text-2xl" /> },
                { label: "X", icon: <FaXTwitter className="text-2xl" /> },
              ].map(({ label, icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={`${label} — coming soon`}
                  onClick={() =>
                    setSocialNotice(
                      `Our ${label} page (@crispandcrunch) is launching soon!`
                    )
                  }
                  className="cursor-pointer hover:text-red-600 transition-colors"
                >
                  {icon}
                </button>
              ))}
            </div>
            {socialNotice && (
              <p className="text-xs text-gray-400 mt-2">{socialNotice}</p>
            )}
          </div>

          {/* Payment Methods */}
          <div>
            <p className="font-bold tracking-widest text-sm mb-4">
              PAYMENT METHODS
            </p>
            <div className="flex gap-2 items-center flex-wrap">
              <div className="bg-white px-2 py-1 rounded">
                <SiVisa className="text-3xl text-blue-800" />
              </div>
              <div className="bg-white px-2 py-1 rounded">
                <SiMastercard className="text-3xl text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 pt-6 flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-gray-400 text-xs">
            © 2026 Crisp N Crunch Chicken. All rights reserved.
          </p>
          <p className="text-gray-400 text-xs">
            All prices include 15% VAT.
          </p>
        </div>
      </div>

      {/* Crew Signup Confirmation Modal */}
      {crewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crew-modal-title"
          onClick={() => setCrewModal(null)}
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative text-center flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setCrewModal(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-black p-1 cursor-pointer"
            >
              <FaTimes size={16} />
            </button>
            <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mt-1">
              <FaCheckCircle className="text-green-600" size={28} />
            </div>
            <h3
              id="crew-modal-title"
              className="text-xl font-black uppercase text-gray-900"
            >
              {crewModal.alreadySubscribed
                ? "You're Already In!"
                : "Welcome to the Crew!"}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {crewModal.message}
            </p>
            <p className="text-xs font-mono bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
              {crewModal.email}
            </p>
            <button
              type="button"
              onClick={() => setCrewModal(null)}
              className="mt-2 w-full bg-black text-white font-bold uppercase text-xs tracking-wide py-3 rounded-xl hover:bg-red-600 transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}

export default Footer;
