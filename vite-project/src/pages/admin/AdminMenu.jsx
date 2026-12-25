import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaEdit,
  FaExclamationCircle,
  FaImage,
  FaPlus,
  FaSearch,
  FaTrash,
  FaTimes,
} from "react-icons/fa";
import api from "../../api/axiosConfig";
import toast from "react-hot-toast";

const CATEGORY_OPTIONS = [
  { value: "burgers", label: "Burgers" },
  { value: "wraps", label: "Wraps" },
  { value: "fries", label: "Fries" },
  { value: "tenders", label: "Tenders" },
  { value: "bowls", label: "Bowls" },
  { value: "sides", label: "Sides" },
  { value: "drinks", label: "Drinks" },
  { value: "combos", label: "Combos" },
];

const PRESET_IMAGES = [
  { label: "The Classic Burger", path: "/src/assets/ChickenSandwich.png" },
  { label: "Spicy Deluxe Burger", path: "/src/assets/SpicyDeluxe.png" },
  { label: "BBQ Crunch Burger", path: "/src/assets/BBQCrunch.png" },
  { label: "Honey Butter Burger", path: "/src/assets/HoneyButter.png" },
  { label: "Mushroom Swiss Burger", path: "/src/assets/MushroomSwiss.png" },
  { label: "Crispy Wrap", path: "/src/assets/Wraps.png" },
  { label: "Buffalo Ranch Wrap", path: "/src/assets/BuffaloRanchWrap.png" },
  { label: "Southwest Wrap", path: "/src/assets/SouthwestWrap.png" },
  { label: "Caesar Wrap", path: "/src/assets/CaesarsWrap.png" },
  { label: "Honey Mustard Wrap", path: "/src/assets/HoneyMustardWrap.png" },
  { label: "Loaded Fries", path: "/src/assets/LoadedFries.png" },
  { label: "Garlic Parmesan Fries", path: "/src/assets/GarlicParmesanFries.png" },
  { label: "Spicy Fries", path: "/src/assets/SpicyFries.png" },
  { label: "Sweet Potato Fries", path: "/src/assets/SweetPotatoFries.png" },
  { label: "Tenders & Fries Combo", path: "/src/assets/TendersAndFriesCombo.png" },
  { label: "Classic Meal Combo", path: "/src/assets/mealCombo.png" },
  { label: "Spicy Deluxe Combo", path: "/src/assets/SpicyDeluxeCombo.jpg" },
  { label: "5pc Tenders", path: "/src/assets/Tenders.png" },
  { label: "Honey BBQ Tenders", path: "/src/assets/HoneyBBQTenders.png" },
  { label: "Spicy Tenders", path: "/src/assets/SpicyTenders.png" },
  { label: "Southwest Bowl", path: "/src/assets/SouthwestBowl.png" },
  { label: "Buffalo Rice Bowl", path: "/src/assets/BuffaloRiceBowl.png" },
  { label: "BBQ Bowl", path: "/src/assets/BBQBowl.png" },
  { label: "Teriyaki Bowl", path: "/src/assets/TeriyakiBowl.png" },
  { label: "Caesar Bowl", path: "/src/assets/CaesarBowl.png" },
  { label: "Creamy Coleslaw", path: "/src/assets/CreamyColeslaw.jpg" },
  { label: "Mac & Cheese", path: "/src/assets/MacAndCheese.jpg" },
  { label: "Classic Cola", path: "/src/assets/ClassicCola.jpg" },
  { label: "Fresh Lemonade", path: "/src/assets/FreshLemonade.jpg" },
  { label: "Vanilla Milkshake", path: "/src/assets/VanillaMilkshake.jpg" },
];

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "burgers",
  image: "/src/assets/ChickenSandwich.png",
  available: true,
};

function AdminMenu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const navigate = useNavigate();

  const handleUnauthorized = () => {
    toast.error("Session expired. Please sign in again.");
    navigate("/admin/login", { replace: true });
  };

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { data } = await api.get("/menu");
        setItems(Array.isArray(data) ? data : []);
      } catch {
        setError("Could not load menu items.");
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    });
  }, [items, categoryFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormState(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormState({
      name: item.name || "",
      description: item.description || "",
      price: item.price !== undefined ? String(item.price) : "",
      category: item.category || "burgers",
      image: item.image || "/src/assets/ChickenSandwich.png",
      available: item.available !== false,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    const trimmedName = formState.name.trim();
    const trimmedDesc = formState.description.trim();
    const trimmedImage = formState.image.trim();
    const parsedPrice = Number(formState.price);

    if (!trimmedName) {
      setFormError("Dish name is required.");
      return;
    }
    if (!trimmedDesc) {
      setFormError("Description is required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || formState.price === "") {
      setFormError("Please enter a valid price (0 or greater).");
      return;
    }
    if (!trimmedImage) {
      setFormError("Image path or URL is required.");
      return;
    }

    const payload = {
      name: trimmedName,
      description: trimmedDesc,
      price: Math.round(parsedPrice * 100) / 100,
      category: formState.category,
      image: trimmedImage,
      available: Boolean(formState.available),
    };

    setSaving(true);
    try {
      if (editingItem) {
        const { data } = await api.put(`/menu/${editingItem._id}`, payload);
        setItems((prev) =>
          prev.map((m) => (m._id === editingItem._id ? data : m))
        );
        toast.success(`Updated "${data.name}"`);
      } else {
        const { data } = await api.post("/menu", payload);
        setItems((prev) => [data, ...prev]);
        toast.success(`Added "${data.name}" to menu`);
      }
      setModalOpen(false);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      setFormError(
        err.response?.data?.message || "Unable to save menu item right now."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    const nextAvailable = item.available === false;
    setTogglingId(item._id);
    try {
      const { data } = await api.put(`/menu/${item._id}`, {
        available: nextAvailable,
      });
      setItems((prev) => prev.map((m) => (m._id === item._id ? data : m)));
      toast.success(
        nextAvailable
          ? `"${item.name}" marked In Stock`
          : `"${item.name}" marked Sold Out`
      );
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      toast.error("Failed to update availability.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/menu/${deleteTarget._id}`);
      setItems((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleUnauthorized();
        return;
      }
      toast.error(
        err.response?.data?.message || "Failed to delete menu item."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading menu"
        className="max-w-7xl mx-auto px-6 py-10 animate-pulse"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-black uppercase">Admin — Menu</h1>
            <div className="h-4 w-36 bg-gray-200 rounded" />
          </div>
          <div className="h-11 w-32 bg-gray-200 rounded-xl" />
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-8 w-20 bg-gray-100 rounded-full" />
            ))}
          </div>
          <div className="h-10 w-full lg:w-72 bg-gray-100 rounded-xl" />
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-100">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="px-6 py-4 flex items-center justify-between gap-6">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-gray-200 shrink-0" />
                <div className="space-y-2 flex-1 max-w-md">
                  <div className="h-4 w-40 bg-gray-200 rounded" />
                  <div className="h-3 w-full bg-gray-100 rounded" />
                </div>
              </div>
              <div className="h-6 w-20 bg-gray-100 rounded-full" />
              <div className="h-4 w-16 bg-gray-200 rounded" />
              <div className="flex items-center gap-2">
                <div className="h-8 w-16 bg-gray-100 rounded-lg" />
                <div className="h-8 w-20 bg-gray-100 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">Loading menu...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4 text-center px-6">
        <FaExclamationCircle className="text-red-500" size={44} />
        <p className="text-gray-600 font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase">Admin — Menu</h1>
          <p className="text-gray-500 text-sm">
            {items.length} dish{items.length === 1 ? "" : "es"} on the menu
            {items.some((i) => i.available === false) && (
              <span className="text-red-600 font-semibold">
                {" "}
                · {items.filter((i) => i.available === false).length} sold out
              </span>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="bg-black text-white px-5 py-3 rounded-xl font-bold uppercase text-xs tracking-wide flex items-center gap-2 hover:bg-red-600 transition-colors cursor-pointer"
        >
          <FaPlus size={12} /> Add Dish
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-colors cursor-pointer ${
              categoryFilter === "all"
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All ({items.length})
          </button>
          {CATEGORY_OPTIONS.map((cat) => {
            const count = items.filter((i) => i.category === cat.value).length;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategoryFilter(cat.value)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase transition-colors cursor-pointer ${
                  categoryFilter === cat.value
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <FaSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={13}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes..."
            className="w-full border border-gray-200 rounded-xl pl-9 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Menu Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 font-bold uppercase text-xs text-gray-500">
                  Dish
                </th>
                <th className="text-left px-6 py-4 font-bold uppercase text-xs text-gray-500">
                  Category
                </th>
                <th className="text-left px-6 py-4 font-bold uppercase text-xs text-gray-500">
                  Price
                </th>
                <th className="text-left px-6 py-4 font-bold uppercase text-xs text-gray-500">
                  Status
                </th>
                <th className="text-right px-6 py-4 font-bold uppercase text-xs text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr
                  key={item._id}
                  className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <img
                        key={item.image}
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-contain bg-gray-100 p-1 shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-500 max-w-md line-clamp-2 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-block bg-gray-100 text-gray-700 text-xs font-bold uppercase px-3 py-1 rounded-full">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-gray-900">
                    R{Number(item.price).toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item)}
                      disabled={togglingId === item._id}
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-colors cursor-pointer disabled:opacity-50 ${
                        item.available === false
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-green-100 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      {togglingId === item._id
                        ? "Saving..."
                        : item.available === false
                          ? "Sold Out"
                          : "In Stock"}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:border-black hover:text-black px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        <FaEdit size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1.5 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                      >
                        <FaTrash size={11} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-16 px-6 text-gray-400">
            <p className="font-medium">
              {items.length === 0
                ? "No menu items yet."
                : "No dishes match your search or category filter."}
            </p>
            {(searchQuery || categoryFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("all");
                }}
                className="mt-3 text-xs font-bold uppercase text-red-600 hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Dish Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-black uppercase">
                {editingItem ? "Edit Dish" : "Add New Dish"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-black p-1 cursor-pointer"
              >
                <FaTimes size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Dish Name
                </label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Spicy Honey Sandwich"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Category
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Price (R)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formState.price}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    placeholder="39.99"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe ingredients, crunch, sauce, or spice level..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Choose Store Image Preset
                </label>
                <select
                  value={
                    PRESET_IMAGES.some((p) => p.path === formState.image)
                      ? formState.image
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      setFormState((prev) => ({
                        ...prev,
                        image: e.target.value,
                      }));
                    }
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white mb-2"
                >
                  <option value="">Custom image path / URL...</option>
                  {PRESET_IMAGES.map((preset) => (
                    <option key={preset.path} value={preset.path}>
                      {preset.label}
                    </option>
                  ))}
                </select>

                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Image Path or URL
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden">
                    {formState.image ? (
                      <img
                        key={formState.image}
                        src={formState.image}
                        alt="Preview"
                        className="w-full h-full object-contain p-1"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <FaImage className="text-gray-400" size={16} />
                    )}
                  </div>
                  <input
                    type="text"
                    value={formState.image}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        image: e.target.value,
                      }))
                    }
                    placeholder="/src/assets/ChickenSandwich.png"
                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(formState.available)}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      available: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-black cursor-pointer"
                />
                <span className="text-xs font-bold uppercase text-gray-700">
                  Available for customers to order (uncheck to mark Sold Out)
                </span>
              </label>

              {formError && (
                <p className="text-red-600 text-xs font-bold">{formError}</p>
              )}

              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 border border-gray-300 text-gray-800 font-bold uppercase text-xs py-3 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-black text-white font-bold uppercase text-xs py-3 rounded-xl hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Create Dish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 flex flex-col gap-4">
            <h3 className="text-xl font-black uppercase">Delete Dish?</h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove{" "}
              <span className="font-bold text-black">{deleteTarget.name}</span>{" "}
              from the menu?
            </p>
            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 border border-gray-300 text-gray-800 font-bold uppercase text-xs py-3 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 bg-red-600 text-white font-bold uppercase text-xs py-3 rounded-xl hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMenu;
