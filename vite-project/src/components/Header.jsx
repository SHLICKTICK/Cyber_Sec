import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RiShoppingBag4Fill } from "react-icons/ri";
import { useCart } from '../context/CartContext';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);
  const { totalItems } = useCart();
  const prevTotalRef = useRef(totalItems);

  useEffect(() => {
    if (totalItems > prevTotalRef.current) {
      setBagPulse(true);
      const timer = setTimeout(() => setBagPulse(false), 450);
      prevTotalRef.current = totalItems;
      return () => clearTimeout(timer);
    }
    prevTotalRef.current = totalItems;
  }, [totalItems]);

  return (
    <nav className="relative z-20 flex items-center justify-between px-6 py-4 bg-white shadow-lh uppercase">
      {/* Logo */}
      <Link to="/" className="w-30 h-auto cursor-pointer">
        <img src="/src/assets/logo.png" alt="Crisp N Crunch Logo" className="w-full h-auto object-contain" />
      </Link>

      {/* Desktop Nav Links */}
      <ul className="hidden lg:flex gap-8 font-medium text-black">
        <li><Link to="/" className="hover:text-red-600 transition-colors">Home</Link></li>
        <li><Link to="/menu" className="hover:text-red-600 transition-colors">Menu</Link></li>
        <li><Link to="/about" className="hover:text-red-600 transition-colors">About Us</Link></li>
        <li><Link to="/location" className="hover:text-red-600 transition-colors">Location</Link></li>
        <li><Link to="/catering" className="hover:text-red-600 transition-colors">Catering</Link></li>
        <li><Link to="/contact" className="hover:text-red-600 transition-colors">Contact</Link></li>
      </ul>

      {/* Desktop Right Side Buttons */}
      <div className="hidden lg:flex items-center gap-3">
        <Link to="/menu">
          <button className="bg-black text-white px-6 py-2 rounded-full hover:bg-red-600 transition-colors uppercase cursor-pointer">
            Order Now →
          </button>
        </Link>

        {/* Cart Icon */}
        <Link
          to="/checkout"
          aria-label="View bag"
          className={`relative p-2 transition-transform duration-300 ${
            bagPulse ? "scale-125 text-red-600" : "scale-100"
          }`}
        >
          <RiShoppingBag4Fill size={26} />
          {totalItems > 0 && (
            <span
              className={`absolute -top-0.5 -right-0.5 bg-red-600 text-white text-xs min-w-5 h-5 px-1 rounded-full flex items-center justify-center font-bold transition-transform duration-300 ${
                bagPulse ? "scale-125" : "scale-100"
              }`}
            >
              {totalItems}
            </span>
          )}
        </Link>
      </div>

      {/* Mobile Right Controls (Bag + Hamburger) */}
      <div className="lg:hidden flex items-center gap-3">
        <Link
          to="/checkout"
          aria-label="View bag"
          className={`relative p-2 transition-transform duration-300 ${
            bagPulse ? "scale-125 text-red-600" : "scale-100"
          }`}
        >
          <RiShoppingBag4Fill size={24} />
          {totalItems > 0 && (
            <span
              className={`absolute -top-0.5 -right-0.5 bg-red-600 text-white text-xs min-w-5 h-5 px-1 rounded-full flex items-center justify-center font-bold transition-transform duration-300 ${
                bagPulse ? "scale-125" : "scale-100"
              }`}
            >
              {totalItems}
            </span>
          )}
        </Link>

        <button
          className="flex flex-col gap-1.5 p-2 cursor-pointer"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`block w-6 h-0.5 bg-black transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
          <span className={`block w-6 h-0.5 bg-black transition-all ${menuOpen ? 'opacity-0' : ''}`}></span>
          <span className={`block w-6 h-0.5 bg-black transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white shadow-lg z-50 flex flex-col px-6 py-4 gap-4">
          <Link to="/" className="font-medium hover:text-red-600" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/menu" className="font-medium hover:text-red-600" onClick={() => setMenuOpen(false)}>Menu</Link>
          <Link to="/about" className="font-medium hover:text-red-600" onClick={() => setMenuOpen(false)}>About Us</Link>
          <Link to="/location" className="font-medium hover:text-red-600" onClick={() => setMenuOpen(false)}>Location</Link>
          <Link to="/catering" className="font-medium hover:text-red-600" onClick={() => setMenuOpen(false)}>Catering</Link>
          <Link to="/contact" className="font-medium hover:text-red-600" onClick={() => setMenuOpen(false)}>Contact</Link>
          <Link to="/menu" onClick={() => setMenuOpen(false)}>
            <button className="bg-black text-white px-6 py-2 rounded-full font-bold hover:bg-red-600 transition-colors w-full cursor-pointer">
              Order Now →
            </button>
          </Link>
        </div>
      )}
    </nav>
  );
}

export default Header;