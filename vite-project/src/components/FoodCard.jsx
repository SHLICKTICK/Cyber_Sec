export default function FoodCard({ item }) {
  return (
    <div className="bg-zinc-900 rounded-xl overflow-hidden shadow-lg">
      <img src={item.image} className="h-40 w-full object-cover" />

      <div className="p-4">
        <h3 className="text-xl font-bold">{item.name}</h3>
        <p className="text-zinc-400">R{item.price}</p>

        {/*<button className="mt-3 w-full bg-red-500 py-2 rounded-lg">
          Add to Cart
        </button>*/}
        <button
          onClick={() => onAddToCart(item)}
          className="bg-black text-white rounded-full py-3 flex items-center justify-center gap-2 hover:bg-orange-500 transition duration-300 cursor-pointer"
        >
          <FaShoppingBag size={16} />
          ADD TO CART
        </button>
      </div>
    </div>
  );
}
