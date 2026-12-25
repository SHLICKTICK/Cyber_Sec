import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaExclamationCircle, FaSearch, FaTimes } from "react-icons/fa";
import { RiShoppingBag4Fill } from "react-icons/ri";
import MenuCard from "../components/MenuCard";
import useMenu from "../hooks/useMenu";
import { useCart } from "../context/CartContext";

const categories = [
  "all",
  "burgers",
  "wraps",
  "tenders",
  "fries",
  "bowls",
  "sides",
  "drinks",
  "combos",
];

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCategory = searchParams.get("category");
  const initialCategory = categories.includes(paramCategory)
    ? paramCategory
    : "all";

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const { menu, loading, error } = useMenu();
  const { cartItems, addToCart, increaseQty, decreaseQty, totalItems, total } =
    useCart();

  useEffect(() => {
    const next = categories.includes(paramCategory) ? paramCategory : "all";
    setActiveCategory(next);
    if (paramCategory) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [paramCategory]);

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    if (cat === "all") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    const safeMenu = Array.isArray(menu) ? menu : [];
    const q = searchQuery.trim().toLowerCase();
    const matched = safeMenu.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...matched].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...matched].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "name-asc") {
      return [...matched].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
      );
    }
    return matched;
  }, [menu, activeCategory, searchQuery, sortBy]);

  const getItemQuantity = (id) => {
    const found = cartItems.find((item) => item._id === id);
    return found ? found.quantity : 0;
  };

  const hasFilters = Boolean(searchQuery.trim()) || activeCategory !== "all" || sortBy !== "featured";

  return (
    <div className={totalItems > 0 ? "pb-24" : ""}>
      {/* Intro Section */}
      <div className="flex flex-col items-center justify-center py-10 px-4">
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          Made Fresh. Made Right.
        </p>

        <div className="flex items-center gap-4">
          <span className="text-3xl text-black">≡</span>
          <h1
            className="text-6xl md:text-7xl font-black uppercase tracking-tight"
            style={{ fontFamily: "serif" }}
          >
            Our Menu
          </h1>
          <span className="text-3xl text-black">≡</span>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <span className="text-red-600 text-lg">★</span>
          <p className="text-black font-bold tracking-[0.3em] text-sm uppercase">
            Crispy. Juicy. Unforgettable.
          </p>
          <span className="text-red-600 text-lg">★</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-2.5 px-6 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategorySelect(cat)}
            className={`px-5 py-2 rounded-full font-bold uppercase text-xs md:text-sm tracking-wide transition-colors cursor-pointer
              ${
                activeCategory === cat
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Sort Controls */}
      <div className="max-w-4xl mx-auto px-6 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <FaSearch
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={14}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search burgers, wraps, sides, drinks..."
            aria-label="Search menu dishes"
            className="w-full border border-gray-200 bg-white rounded-full pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer"
            >
              <FaTimes size={13} />
            </button>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort menu items"
          className="border border-gray-200 bg-white rounded-full px-4 py-2.5 text-xs font-bold uppercase text-gray-700 focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Name: A – Z</option>
        </select>
      </div>

      {/* Loading Skeleton Grid */}
      {loading && (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading menu"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 justify-items-center md:p-6 my-6"
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl shadow-md overflow-hidden w-full max-w-[260px] flex flex-col animate-pulse"
            >
              <div className="w-full h-[220px] bg-gray-200 shrink-0" />
              <div className="p-5 flex flex-col items-center gap-3 flex-1">
                <div className="h-6 w-3/4 bg-gray-200 rounded-md" />
                <div className="w-full space-y-1.5 min-h-[48px] flex flex-col items-center">
                  <div className="h-3.5 w-full bg-gray-100 rounded" />
                  <div className="h-3.5 w-4/5 bg-gray-100 rounded" />
                </div>
                <div className="h-7 w-20 bg-gray-200 rounded-md mt-auto" />
                <div className="h-11 w-full bg-gray-200 rounded-full mt-1" />
              </div>
            </div>
          ))}
          <span className="sr-only">Loading menu...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex justify-center items-center py-20">
          <div className="flex flex-col items-center gap-4 text-center">
            <FaExclamationCircle className="text-red-600" size={44} />
            <h3 className="font-black uppercase text-xl">
              Something went wrong
            </h3>
            <p className="text-gray-500 text-sm max-w-md">
              {error}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-black text-white px-6 py-3 rounded-full font-bold uppercase hover:bg-red-600 transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty Search / Filter State */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center gap-3">
          <FaSearch className="text-gray-300" size={36} />
          <h3 className="font-black uppercase text-xl text-gray-700">
            No dishes match your search
          </h3>
          <p className="text-sm text-gray-500 max-w-md">
            Try another keyword or clear your filters to browse the full menu.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSortBy("featured");
                handleCategorySelect("all");
              }}
              className="mt-2 bg-black text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase hover:bg-red-600 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Menu Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 justify-items-center md:p-6 my-6">
          {filtered.map((item) => (
            <MenuCard
              key={item._id}
              item={item}
              quantity={getItemQuantity(item._id)}
              onAddToCart={addToCart}
              onIncrease={increaseQty}
              onDecrease={decreaseQty}
            />
          ))}
        </div>
      )}

      {/* Sticky Floating Bag Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-40 px-4 pointer-events-none">
          <div className="max-w-xl mx-auto bg-black text-white rounded-full shadow-2xl px-5 py-3 flex items-center justify-between gap-4 pointer-events-auto border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center shrink-0">
                <RiShoppingBag4Fill size={18} />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide">
                  {totalItems} {totalItems === 1 ? "Item" : "Items"} in Bag
                </p>
                <p className="text-xs text-gray-300 font-semibold">
                  Subtotal: R{total.toFixed(2)}
                </p>
              </div>
            </div>
            <Link
              to="/checkout"
              className="bg-white text-black hover:bg-red-600 hover:text-white transition-colors px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wide shrink-0"
            >
              Checkout →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;
