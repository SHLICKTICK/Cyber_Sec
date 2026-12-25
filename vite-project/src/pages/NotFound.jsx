import { Link } from "react-router-dom";
import { GiChicken } from "react-icons/gi";

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center gap-6">

      {/* Error Code */}
      <h1
        className="text-[180px] font-black leading-none text-gray-100"
        style={{ fontFamily: "'Bebas Neue', sans-serif" }}
      >
        404
      </h1>

      {/* Message */}
      <div className="-mt-10">
        <h2 className="text-3xl font-black uppercase mb-2">Page Not Found</h2>
        <p className="text-gray-500 max-w-md">
          Looks like this page flew the coop. The page you're looking for doesn't exist or has been moved.
        </p>
      </div>

      {/* Chicken icon */}
      <GiChicken size={64} className="text-red-600" />

      {/* Buttons */}
      <div className="flex gap-4">
        <Link
          to="/"
          className="bg-black text-white px-8 py-3 rounded-full font-bold uppercase hover:bg-red-600 transition-colors"
        >
          Go Home
        </Link>
        <Link
          to="/menu"
          className="border border-black text-black px-8 py-3 rounded-full font-bold uppercase hover:bg-black hover:text-white transition-colors"
        >
          View Menu
        </Link>
      </div>

    </div>
  );
}

export default NotFound;