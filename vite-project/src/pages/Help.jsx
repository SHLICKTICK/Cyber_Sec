import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaChevronDown,
  FaClock,
  FaEnvelope,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaPhone,
  FaQuestionCircle,
  FaShieldAlt,
  FaStore,
  FaUndoAlt,
} from "react-icons/fa";
import { MdDeliveryDining } from "react-icons/md";

const FAQ_ITEMS = [
  {
    question: "How do I place an order online?",
    answer:
      "Browse our Menu, add your favorite burgers, wraps, tenders, fries, or bowls to your bag, and click Checkout. Choose Delivery or Store Pickup, fill in your contact details, and submit your order—no account registration required.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Delivery orders are paid via Cash on Delivery directly to your driver when your food arrives. Store Pickup orders are Pay on Collection, where you can pay with cash or card at the counter.",
  },
  {
    question: "How long does delivery or store pickup take?",
    answer:
      "Store Pickup orders are typically prepared fresh in 15–20 minutes. Local delivery orders usually arrive within 25–30 minutes depending on distance and kitchen volume.",
  },
  {
    question: "How can I track my order after checkout?",
    answer:
      "Right after placing an order, you are taken to your live Order Confirmation page, which refreshes automatically every 15 seconds. You can also use the Active Order banner at the top of the site or visit our Order Tracking page anytime using your Order ID.",
  },
  {
    question: "Do menu prices include VAT?",
    answer:
      "Yes. All listed menu prices already include 15% VAT, and you can download a PDF receipt with the VAT breakdown directly from your Order Confirmation page.",
  },
  {
    question: "Do you offer catering for offices or events?",
    answer:
      "Yes! We offer Lunch Box, The Classic, The Favorite, and The Ultimate catering packages for groups of 5 to 50+ people. Visit our Catering page to view packages and submit an inquiry.",
  },
];

function Help() {
  const location = useLocation();
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    const hashId = location.hash.replace("#", "");
    if (hashId) {
      const target = document.getElementById(hashId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.hash]);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* Intro Header */}
      <div className="flex flex-col items-center text-center mb-10">
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          We're Here To Help
        </p>
        <h1
          className="text-5xl md:text-7xl font-black uppercase leading-none"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          Help & Delivery Info
        </h1>
        <p className="text-gray-500 text-sm mt-3 max-w-lg">
          Everything you need to know about ordering, local delivery, store
          pickup, and our satisfaction guarantee at Crisp N Crunch.
        </p>

        {/* Quick Section Nav */}
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => scrollToSection("faqs")}
            className="px-5 py-2 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wide hover:bg-red-600 transition-colors cursor-pointer"
          >
            FAQs
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("delivery")}
            className="px-5 py-2 rounded-full bg-gray-100 text-gray-800 text-xs font-bold uppercase tracking-wide hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Delivery & Pickup
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("refunds")}
            className="px-5 py-2 rounded-full bg-gray-100 text-gray-800 text-xs font-bold uppercase tracking-wide hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Returns & Refunds
          </button>
        </div>
      </div>

      {/* FAQs Section */}
      <section id="faqs" className="scroll-mt-28 mb-12">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shrink-0">
            <FaQuestionCircle size={18} />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-gray-500">
              Quick answers about ordering, payment, and tracking
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-gray-900 text-sm md:text-base">
                    {item.question}
                  </span>
                  <FaChevronDown
                    size={13}
                    className={`text-gray-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-red-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Delivery & Pickup Section */}
      <section id="delivery" className="scroll-mt-28 mb-12">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
            <MdDeliveryDining size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase">
              Delivery & Pickup Info
            </h2>
            <p className="text-xs text-gray-500">
              Serving Potchefstroom fresh to your door or ready at the counter
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Delivery Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black uppercase flex items-center gap-2">
                <MdDeliveryDining className="text-red-600" size={22} />
                Local Delivery
              </h3>
              <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full uppercase">
                25–30 Mins
              </span>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <p className="flex items-start gap-2.5">
                <FaClock className="text-gray-400 mt-1 shrink-0" size={14} />
                <span>
                  <strong className="text-gray-900">Delivery Hours:</strong>{" "}
                  Monday – Sunday, 10:30 AM – 09:30 PM
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <FaMoneyBillWave
                  className="text-gray-400 mt-1 shrink-0"
                  size={14}
                />
                <span>
                  <strong className="text-gray-900">Payment:</strong> Cash on
                  Delivery paid directly to your driver. Please have the exact
                  amount ready if possible.
                </span>
              </p>
              <p className="text-xs text-gray-500 bg-gray-50 rounded-xl p-3">
                Tip: Add your gate code, unit number, or drop-off instructions
                in Checkout so our driver reaches you without delay.
              </p>
            </div>
          </div>

          {/* Pickup Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black uppercase flex items-center gap-2">
                <FaStore className="text-red-600" size={18} />
                Store Pickup
              </h3>
              <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
                15–20 Mins
              </span>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <p className="flex items-start gap-2.5">
                <FaMapMarkerAlt
                  className="text-red-600 mt-1 shrink-0"
                  size={14}
                />
                <span>
                  <strong className="text-gray-900">Pickup Location:</strong>{" "}
                  123 Lekele Str, Ikageng Gate, Potchefstroom
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <FaClock className="text-gray-400 mt-1 shrink-0" size={14} />
                <span>
                  <strong className="text-gray-900">Pickup Hours:</strong>{" "}
                  Monday – Sunday, 08:00 AM – 10:00 PM
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <FaMoneyBillWave
                  className="text-gray-400 mt-1 shrink-0"
                  size={14}
                />
                <span>
                  <strong className="text-gray-900">Payment:</strong> Pay on
                  Collection with cash or card at the counter when your order is
                  ready.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Returns & Refunds Section */}
      <section id="refunds" className="scroll-mt-28 mb-12">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shrink-0">
            <FaUndoAlt size={16} />
          </div>
          <div>
            <h2 className="text-2xl font-black uppercase">
              Returns & Refunds
            </h2>
            <p className="text-xs text-gray-500">
              Our promise if anything is missing or isn't right
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-4 text-sm text-gray-600 leading-relaxed">
          <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-xl p-4 text-green-900">
            <FaShieldAlt className="text-green-600 mt-0.5 shrink-0" size={18} />
            <p>
              <strong>Satisfaction Guaranteed:</strong> Every meal is made fresh
              to order. If your order arrives incorrect, missing an item, or not
              up to our standards, let us know right away and we will make it
              right.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="font-black uppercase text-xs tracking-wider text-gray-900 mb-2">
                Missing or Incorrect Items
              </h3>
              <p>
                Contact us within <strong>2 hours</strong> of receiving your
                order with your Order ID. Depending on your preference, we will
                promptly prepare a fresh replacement item or issue a refund /
                store credit for the affected item.
              </p>
            </div>
            <div>
              <h3 className="font-black uppercase text-xs tracking-wider text-gray-900 mb-2">
                Order Cancellations
              </h3>
              <p>
                Need to cancel or modify an order? Call us immediately on{" "}
                <strong className="text-gray-900">014 465 4667</strong>. Orders
                can be cancelled free of charge before our kitchen begins
                preparing your food.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Still Need Help CTA */}
      <div className="bg-black text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-black uppercase">Still Need Help?</h3>
          <p className="text-gray-300 text-sm mt-1">
            Reach our team directly or check your live order progress anytime.
          </p>
          <div className="flex flex-wrap gap-5 text-xs text-gray-300 mt-3">
            <span className="inline-flex items-center gap-1.5">
              <FaPhone className="text-red-500" size={12} /> 014 465 4667
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FaEnvelope className="text-red-500" size={12} />{" "}
              queries@crispandcrunch.com
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/track-order"
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wide transition-colors"
          >
            Track Order
          </Link>
          <Link
            to="/contact"
            className="bg-white text-black hover:bg-gray-200 px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wide transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Help;
