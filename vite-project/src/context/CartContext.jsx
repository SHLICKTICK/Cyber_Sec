import { createContext, useContext, useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Load cart from localStorage on first render
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("cartItems");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const cartRef = useRef(cartItems);
  cartRef.current = cartItems;

  // Save cart to localStorage every time it changes
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  const showAddedToast = (item, newQty) => {
    toast.custom(
      (t) => (
        <div
          className={`${
            t.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          } transition-all duration-200 max-w-sm w-full bg-black text-white shadow-xl rounded-2xl pointer-events-auto flex items-center gap-3 p-3 border border-white/10`}
        >
          {item.image && (
            <img
              src={item.image}
              alt={item.name}
              className="w-11 h-11 rounded-xl object-contain bg-white/10 p-1 shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-black uppercase tracking-wide truncate">
              {item.name}
            </p>
            <p className="text-xs text-gray-300">
              {newQty > 1 ? `Updated in bag (${newQty})` : "Added to bag"}
            </p>
          </div>
          <Link
            to="/checkout"
            onClick={() => toast.dismiss(t.id)}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase px-3 py-2 rounded-full shrink-0 transition-colors"
          >
            View Bag →
          </Link>
        </div>
      ),
      { id: `cart-add-${item._id}`, duration: 2500 }
    );
  };

  const isSameCartItem = (a, b) =>
    a._id === b._id ||
    (typeof a.name === "string" &&
      typeof b.name === "string" &&
      a.name.trim().toLowerCase() === b.name.trim().toLowerCase());

  // Add item to cart
  const addToCart = (item) => {
    const existing = cartRef.current.find((i) => isSameCartItem(i, item));
    const nextQty = existing ? existing.quantity + 1 : 1;

    setCartItems((prev) => {
      const found = prev.find((i) => isSameCartItem(i, item));
      if (found) {
        return prev.map((i) =>
          isSameCartItem(i, item) ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });

    showAddedToast(existing || item, nextQty);
  };

  // Remove item from cart
  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((i) => i._id !== id));
    toast.error("Item removed from bag!");
  };

  // Increase quantity
  const increaseQty = (id) => {
    setCartItems((prev) =>
      prev.map((i) => (i._id === id ? { ...i, quantity: i.quantity + 1 } : i))
    );
  };

  // Decrease quantity
  const decreaseQty = (id) => {
    const existing = cartRef.current.find((i) => i._id === id);
    if (existing && existing.quantity <= 1) {
      removeFromCart(id);
      return;
    }
    setCartItems((prev) =>
      prev
        .map((i) =>
          i._id === id ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  // Clear cart
  const clearCart = (options) => {
    setCartItems([]);
    if (!options?.silent) {
      toast.error("Cart cleared!");
    }
  };

  // Total price
  const total = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // Total items count
  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        total,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

export default CartContext;