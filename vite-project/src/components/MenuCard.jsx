import { useEffect, useRef, useState } from "react";
import { RiShoppingBag4Fill } from "react-icons/ri";
import { FaBan, FaCheck, FaMinus, FaPlus } from "react-icons/fa";

const MenuCard = ({ item, onAddToCart, quantity = 0, onIncrease, onDecrease }) => {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);
  const isSoldOut = item.available === false;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAddClick = () => {
    if (isSoldOut) return;
    onAddToCart(item);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setJustAdded(false);
    }, 900);
  };

  return (
    <div className="bg-white rounded-3xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 w-full max-w-[260px] flex flex-col">
      {/* Food Image */}
      <div className="relative w-full h-[220px] bg-gray-100 flex items-center justify-center p-4 shrink-0">
        {isSoldOut ? (
          <span className="absolute top-3 left-3 z-10 bg-black text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
            Sold Out
          </span>
        ) : (
          quantity > 0 && (
            <span className="absolute top-3 right-3 z-10 bg-red-600 text-white text-xs font-black uppercase px-2.5 py-1 rounded-full shadow-sm">
              {quantity} in bag
            </span>
          )
        )}
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-contain transition duration-300 ${
            isSoldOut ? "opacity-50 grayscale-[35%]" : "hover:scale-105"
          }`}
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      </div>

      {/* Card Content */}
      <div className="p-5 flex flex-col gap-0 flex-1">
        {/* Name */}
        <h3 className="text-xl font-bold text-center uppercase">
          {item.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-500 text-center leading-relaxed min-h-[48px]">
          {item.description}
        </p>

        {/* Price */}
        <p className="text-2xl font-extrabold text-center mt-auto">
          R{Number(item.price || 0).toFixed(2)}
        </p>

        {/* Action Button / Inline Stepper */}
        {isSoldOut ? (
          <button
            type="button"
            disabled
            className="mt-2 bg-gray-200 text-gray-500 rounded-full py-3 flex items-center justify-center gap-2 font-bold uppercase text-sm cursor-not-allowed"
          >
            <FaBan size={13} />
            SOLD OUT
          </button>
        ) : justAdded ? (
          <button
            type="button"
            onClick={handleAddClick}
            className="mt-2 bg-green-600 text-white rounded-full py-3 flex items-center justify-center gap-2 font-bold uppercase text-sm transition duration-300 cursor-pointer"
          >
            <FaCheck size={14} />
            ADDED TO BAG
          </button>
        ) : quantity > 0 && onIncrease && onDecrease ? (
          <div className="mt-2 bg-black text-white rounded-full p-1.5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => onDecrease(item._id)}
              aria-label={`Decrease ${item.name} quantity`}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <FaMinus size={12} />
            </button>
            <span className="font-black text-sm tracking-wide px-2">
              {quantity} IN BAG
            </span>
            <button
              type="button"
              onClick={() => onIncrease(item._id)}
              aria-label={`Increase ${item.name} quantity`}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <FaPlus size={12} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddClick}
            className="mt-2 bg-black text-white rounded-full py-3 flex items-center justify-center gap-2 hover:bg-red-700 transition duration-300 cursor-pointer font-bold"
          >
            <RiShoppingBag4Fill size={18} />
            ADD TO CART
          </button>
        )}
      </div>
    </div>
  );
};

export default MenuCard;