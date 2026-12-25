import { useEffect } from "react";
import { Link } from "react-router-dom";

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you place a delivery or store pickup order, we collect your name, email address, phone number, and—for delivery orders—your street address and optional delivery instructions. When you submit a contact inquiry, we collect your name, email address, and message so our team can respond.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use your contact and order details solely to prepare, fulfill, and deliver your food, provide live order status updates, assist with customer support questions, and respond to catering or general inquiries. We never sell or rent your personal details to third parties.",
  },
  {
    title: "3. Local Browser Storage",
    body: "Our storefront uses your browser's local storage to remember the items in your bag, temporarily save checkout contact fields until your order is submitted, and keep a short list of recent Order IDs so you can return to live order tracking easily. You can clear your browser storage at any time.",
  },
  {
    title: "4. Payments",
    body: "Online ordering at Crisp N Crunch uses Cash on Delivery or Pay on Collection at the store counter. We do not collect or store credit card numbers through this website.",
  },
  {
    title: "5. Data Retention & Contact",
    body: "Order records and support messages are kept only as long as needed for order fulfillment, customer support, and accounting requirements. If you would like to update or remove your contact details, email queries@crispandcrunch.com or call 014 465 4667.",
  },
];

function PrivacyPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="flex flex-col items-center text-center mb-10">
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          Crisp N Crunch
        </p>
        <h1
          className="text-5xl md:text-7xl font-black uppercase leading-none"
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          Privacy Policy
        </h1>
        <p className="text-gray-500 text-sm mt-3">
          Last updated: November 2026
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 space-y-8">
        <p className="text-gray-700 text-sm leading-relaxed">
          At Crisp N Crunch, we respect your privacy and handle your personal
          information responsibly. This policy explains what information we
          collect when you browse our menu, place an order, or message our
          team.
        </p>

        {SECTIONS.map((section) => (
          <div
            key={section.title}
            className="border-t border-gray-100 pt-6 first:border-t-0 first:pt-0"
          >
            <h2 className="font-black uppercase text-base text-gray-900 mb-2">
              {section.title}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {section.body}
            </p>
          </div>
        ))}

        <div className="border-t border-gray-100 pt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            123 Lekele Str, Ikageng Gate, Potchefstroom · 014 465 4667
          </p>
          <div className="flex gap-4 text-xs font-bold uppercase">
            <Link to="/terms" className="text-gray-600 hover:text-red-600">
              Terms of Service
            </Link>
            <Link to="/contact" className="text-red-600 hover:underline">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;
