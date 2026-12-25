import { useEffect } from "react";
import { Link } from "react-router-dom";

const SECTIONS = [
  {
    title: "1. Ordering & Menu Availability",
    body: "All menu items are prepared fresh to order and remain subject to daily kitchen availability. While we strive to keep prices and dish descriptions up to date, Crisp N Crunch reserves the right to adjust menu items or pricing at any time before an order is confirmed.",
  },
  {
    title: "2. Pricing & VAT",
    body: "All prices shown on our menu, bag, and checkout pages are in South African Rand (R) and include 15% VAT. Your total at checkout matches the amount payable upon delivery or store collection.",
  },
  {
    title: "3. Delivery & Store Pickup",
    body: "Estimated delivery times (25–30 minutes) and pickup times (15–20 minutes) are good-faith estimates and may vary during peak hours or inclement weather. Please provide accurate contact details and a complete street address so our team or driver can reach you.",
  },
  {
    title: "4. Payment Terms",
    body: "Delivery orders are settled via Cash on Delivery to the driver upon arrival. Store Pickup orders are Pay on Collection via cash or card at our counter at 123 Lekele Str, Ikageng Gate, Potchefstroom.",
  },
  {
    title: "5. Cancellations & Satisfaction Guarantee",
    body: "To cancel or update an active order, please call 014 465 4667 as soon as possible before kitchen preparation begins. If any item is missing or falls short of our quality standards, contact us within 2 hours with your Order ID so we can replace or refund the affected item.",
  },
  {
    title: "6. Contact Details",
    body: "Questions regarding these Terms of Service can be sent to queries@crispandcrunch.com or by calling 014 465 4667 during store operating hours.",
  },
];

function TermsOfService() {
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
          Terms of Service
        </h1>
        <p className="text-gray-500 text-sm mt-3">
          Last updated: November 2026
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10 space-y-8">
        <p className="text-gray-700 text-sm leading-relaxed">
          By browsing our website or placing an order with Crisp N Crunch
          Chicken, you agree to the terms outlined below.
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
            <Link
              to="/privacy-policy"
              className="text-gray-600 hover:text-red-600"
            >
              Privacy Policy
            </Link>
            <Link to="/help" className="text-red-600 hover:underline">
              Help & FAQs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TermsOfService;
