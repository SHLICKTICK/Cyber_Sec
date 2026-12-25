import { Link } from "react-router-dom";
import HeroCarousel from "../components/HeroCarousel";
import { GiChicken } from "react-icons/gi";
import { LuLeaf } from "react-icons/lu";
import { MdDeliveryDining } from "react-icons/md";
import { GoVerified } from "react-icons/go";

function Home() {
  return (
    <main>
      {/* Hero Carousel */}
      <HeroCarousel />
      {/* Feature Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-gray-200">
        <div className="flex items-center justify-center md:justify-start gap-4 px-8 py-16 border-b sm:border-b-0 border-r-0 lg:border-r border-r border-gray-200">
          <GiChicken className="text-5xl text-black shrink-0" />
          <div className="text-center md:text-left">
            <p className="font-black text-black text-sm uppercase tracking-wide">
              100% Real Chicken
            </p>
            <p className="text-gray-500 text-xs mt-1">
              No fillers. No shortcuts.
              <br />
              Just real, premium chicken.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-start gap-4 px-8 py-16 border-b sm:border-b-0 border-r-0 lg:border-r border-r border-gray-200">
          <LuLeaf className="text-5xl text-black shrink-0" />
          <div className="text-center md:text-left">
            <p className="font-black text-black text-sm uppercase tracking-wide">
              Fresh Ingredients
            </p>
            <p className="text-gray-500 text-xs mt-1">
              Sourced daily. Made fresh.
              <br />
              Packed with flavor.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-start gap-4 px-8 py-16 border-b sm:border-b-0 border-r-0 lg:border-r border-r border-gray-200">
          <MdDeliveryDining className="text-5xl text-black shrink-0" />
          <div className="text-center md:text-left">
            <p className="font-black text-black text-sm uppercase tracking-wide">
              Fast Delivery
            </p>
            <p className="text-gray-500 text-xs mt-1">
              Hot, crispy, and delivered
              <br />
              right to your door.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-start gap-4 px-8 py-16">
          <GoVerified className="text-5xl text-black shrink-0" />
          <div className="text-center md:text-left">
            <p className="font-black text-black text-sm uppercase tracking-wide">
              Satisfaction Guaranteed
            </p>
            <p className="text-gray-500 text-xs mt-1">
              Love it or let us know.
              <br />
              We'll make it right.
            </p>
          </div>
        </div>
      </section>
      {/* Meal Combo Promo Section */}
      <section className="relative w-full overflow-hidden">
        {/* Desktop Layout */}
        <div
          className="hidden md:flex items-center justify-between relative min-h-[280px] p-6"
          style={{
            backgroundImage: "url('/src/assets/ComboOnTable.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Overlay for readability */}

          {/* Left Text */}
          <div className="relative z-10 pl-12 max-w-sm">
            <h2 className="font-black text-4xl xl:text-5xl leading-tight text-black uppercase">
              BOLD FLAVOR.
              <br />
              <span className="text-red-700">BETTER TOGETHER.</span>
            </h2>
            <p className="text-gray-700 mt-3 mb-6 text-sm font-medium">
              Make it a meal. Add fries and a drink
              <br />
              to any order.
            </p>
            <Link
              to="/menu?category=combos"
              className="bg-black text-white px-8 py-3 rounded-full font-bold text-sm hover:bg-red-700 transition-colors inline-flex items-center gap-2 w-fit cursor-pointer"
            >
              BUILD YOUR MEAL <span>→</span>
            </Link>
          </div>

          {/* Center Food Image */}
          

          {/* Right Badge */}
          <div className="relative z-10 pr-12">
            <div className="flex flex-col items-center justify-center bg-black text-white rounded-full w-32 h-32 xl:w-36 xl:h-36 border-4 border-black">
              <p className="text-xs font-bold tracking-widest">★ MAKE IT A ★</p>
              <p className="text-3xl font-black leading-none">MEAL</p>
              <p className="text-xs font-bold tracking-widest">SAVE MORE</p>
            </div>
          </div>
        </div>

        {/* Mobile Layout */}
        <div
          className="md:hidden relative overflow-hidden rounded-3xl mx-4 my-6"
          style={{
            backgroundImage: "url('/src/assets/mealBg.png')",
            backgroundSize: "cover",
            backgroundPosition: "top",
          }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-[#F5EFE6]/85" />

          {/* Content */}
          <div className="relative z-10 px-6 pt-10 pb-0">
            {/* Chicken sketch top right */}
            <div className="absolute top-4 right-4 opacity-15">
              <svg width="70" height="100" viewBox="0 0 80 120" fill="none">
                <path
                  d="M40 10 C20 10 10 30 15 50 C10 60 5 80 20 90 C30 100 50 100 60 90 C75 80 70 60 65 50 C70 30 60 10 40 10Z"
                  stroke="#333"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M25 90 C20 100 15 110 20 115"
                  stroke="#333"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M55 90 C60 100 65 110 60 115"
                  stroke="#333"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M35 20 C30 15 25 12 28 8"
                  stroke="#333"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
            </div>

            <h2 className="font-black text-4xl leading-tight text-black uppercase mb-2">
              BOLD FLAVOR.
              <br />
              <span className="text-red-700">
                BETTER
                <br />
                TOGETHER.
              </span>
            </h2>
            <p className="text-gray-700 text-sm font-medium mb-6">
              Make it a meal. Add fries
              <br />
              and a drink to any order.
            </p>
            <Link
              to="/menu?category=combos"
              className="bg-black text-white px-8 py-3 rounded-full font-bold text-sm mb-8 hover:bg-red-700 transition-colors inline-flex items-center gap-2 w-fit cursor-pointer"
            >
              BUILD YOUR MEAL <span>→</span>
            </Link>

            {/* Food image at bottom */}
            <div className="flex justify-center items-end mt-4">
              <img
                src="/src/assets/mealCombo.png"
                alt="Meal combo"
                className="w-full object-cover object-top rounded-b-3xl"
                style={{ maxHeight: "300px" }}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
