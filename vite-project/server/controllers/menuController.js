import mongoose from 'mongoose';
import MenuItem from '../models/MenuItem.js';
import { isDBConnected } from '../config/db.js';
import { broadcastCountsUpdate } from '../utils/notificationHub.js';

const VALID_CATEGORIES = ['burgers', 'wraps', 'fries', 'tenders', 'bowls', 'sides', 'drinks', 'combos'];

const fallbackMenu = [
  { _id: "1", name: "The Classic", description: "Crispy chicken, pickles, lettuce and our signature sauce.", price: 29.99, category: "burgers", image: "/src/assets/ChickenSandwich.png", available: true },
  { _id: "2", name: "Spicy Deluxe", description: "Spicy crispy chicken with pepper jack cheese and spicy mayo.", price: 39.99, category: "burgers", image: "/src/assets/SpicyDeluxe.png", available: true },
  { _id: "3", name: "BBQ Crunch", description: "Smoky BBQ sauce, crispy onions and cheddar cheese.", price: 45.99, category: "burgers", image: "/src/assets/BBQCrunch.png", available: true },
  { _id: "4", name: "Honey Butter", description: "Honey Butter Chicken with cheese and sauce.", price: 39.99, category: "burgers", image: "/src/assets/HoneyButter.png", available: true },
  { _id: "5", name: "Mushroom Swiss", description: "Creamy mushroom sauce with swiss cheese and crispy chicken.", price: 39.99, category: "burgers", image: "/src/assets/MushroomSwiss.png", available: true },
  { _id: "6", name: "Crispy Wrap", description: "Crispy chicken wrap with lettuce, tomato and garlic sauce.", price: 44.99, category: "wraps", image: "/src/assets/Wraps.png", available: true },
  { _id: "7", name: "Buffalo Ranch Wrap", description: "Spicy tenders, ranch dressing and fresh veggies.", price: 49.49, category: "wraps", image: "/src/assets/BuffaloRanchWrap.png", available: true },
  { _id: "8", name: "Southwest Wrap", description: "Crispy chicken, black beans, corn, lettuce and smoky chipotle ranch.", price: 49.99, category: "wraps", image: "/src/assets/SouthwestWrap.png", available: true },
  { _id: "9", name: "Caesar Wrap", description: "Crispy chicken, romaine lettuce, parmesan cheese and Caesar dressing.", price: 49.99, category: "wraps", image: "/src/assets/CaesarsWrap.png", available: true },
  { _id: "10", name: "Loaded Fries", description: "Cheese sauce, crispy chicken bites and jalapeños.", price: 59.99, category: "fries", image: "/src/assets/LoadedFries.png", available: true },
  { _id: "11", name: "Garlic Parmesan Fries", description: "Golden fries topped with creamy parmesan sauce.", price: 29.99, category: "fries", image: "/src/assets/GarlicParmesanFries.png", available: true },
  { _id: "12", name: "Spicy Fries", description: "Crispy golden fries tossed in our bold spicy seasoning.", price: 19.99, category: "fries", image: "/src/assets/SpicyFries.png", available: true },
  { _id: "13", name: "Sweet Potato Fries", description: "Crispy sweet potato fries lightly dusted with sea salt.", price: 29.99, category: "fries", image: "/src/assets/SweetPotatoFries.png", available: true },
  { _id: "14", name: "5pc Tenders", description: "Five crispy tenders served with your favorite dipping sauce.", price: 24.99, category: "tenders", image: "/src/assets/Tenders.png", available: true },
  { _id: "15", name: "Honey BBQ Tenders", description: "Five crispy tenders tossed in sweet honey BBQ sauce.", price: 34.99, category: "tenders", image: "/src/assets/HoneyBBQTenders.png", available: true },
  { _id: "16", name: "Tenders and Fries Combo", description: "Crispy tenders served with golden fries and your choice of dipping sauce.", price: 44.99, category: "combos", image: "/src/assets/TendersAndFriesCombo.png", available: true },
  { _id: "17", name: "Spicy Tenders", description: "Spicy crispy tenders served with your favorite dipping sauce.", price: 34.99, category: "tenders", image: "/src/assets/SpicyTenders.png", available: true },
  { _id: "18", name: "Southwest Bowl", description: "Crispy chicken, rice, black beans, corn, pico, chipotle mayo.", price: 34.99, category: "bowls", image: "/src/assets/SouthwestBowl.png", available: true },
  { _id: "19", name: "Buffalo Rice Bowl", description: "Spicy chicken, rice, lettuce, carrots, blue cheese, drizzle.", price: 34.99, category: "bowls", image: "/src/assets/BuffaloRiceBowl.png", available: true },
  { _id: "20", name: "BBQ Bowl", description: "Crispy chicken, rice, corn, cheese, BBQ sauce.", price: 34.99, category: "bowls", image: "/src/assets/BBQBowl.png", available: true },
  { _id: "21", name: "Teriyaki Bowl", description: "Teriyaki chicken, rice, edamame, carrots, scallions, yum yum sauce.", price: 34.99, category: "bowls", image: "/src/assets/TeriyakiBowl.png", available: true },
  { _id: "22", name: "Caesar Bowl", description: "Crispy chicken, romaine, croutons, parmesan, Caesar dressing.", price: 34.99, category: "bowls", image: "/src/assets/CaesarBowl.png", available: true },
  { _id: "23", name: "Classic Meal Combo", description: "Our Classic crispy chicken burger paired with golden fries and an ice-cold drink.", price: 49.99, category: "combos", image: "/src/assets/mealCombo.png", available: true },
  { _id: "24", name: "Spicy Deluxe Combo", description: "Spicy Deluxe chicken burger with seasoned crinkle fries, dipping sauce, and chilled cola.", price: 59.99, category: "combos", image: "/src/assets/SpicyDeluxeCombo.jpg", available: true },
  { _id: "25", name: "Creamy Coleslaw", description: "Crisp shredded cabbage and carrots tossed in our house creamy dressing.", price: 18.99, category: "sides", image: "/src/assets/CreamyColeslaw.jpg", available: true },
  { _id: "26", name: "Mac & Cheese", description: "Rich, creamy baked macaroni topped with melted golden cheddar.", price: 26.99, category: "sides", image: "/src/assets/MacAndCheese.jpg", available: true },
  { _id: "27", name: "Classic Cola", description: "Ice-cold refreshing cola served over crushed ice.", price: 16.99, category: "drinks", image: "/src/assets/ClassicCola.jpg", available: true },
  { _id: "28", name: "Fresh Lemonade", description: "Chilled freshly squeezed lemonade with crisp citrus flavor.", price: 19.99, category: "drinks", image: "/src/assets/FreshLemonade.jpg", available: true },
  { _id: "29", name: "Vanilla Milkshake", description: "Thick, hand-spun vanilla bean milkshake topped with whipped cream.", price: 29.99, category: "drinks", image: "/src/assets/VanillaMilkshake.jpg", available: true },
];

function isSafeImageSource(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateMenuPayload(body, partial = false) {
  if (!body || typeof body !== 'object') return null;
  const payload = {};

  if (!partial || body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) return null;
    payload.name = body.name.trim().slice(0, 120);
  }
  if (!partial || body.description !== undefined) {
    if (typeof body.description !== 'string' || !body.description.trim()) return null;
    payload.description = body.description.trim().slice(0, 500);
  }
  if (!partial || body.price !== undefined) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0 || body.price > 50000) return null;
    payload.price = body.price;
  }
  if (!partial || body.category !== undefined) {
    if (typeof body.category !== 'string' || !VALID_CATEGORIES.includes(body.category)) return null;
    payload.category = body.category;
  }
  if (!partial || body.image !== undefined) {
    if (!isSafeImageSource(body.image)) return null;
    payload.image = body.image.trim();
  }
  if (body.available !== undefined) {
    if (typeof body.available !== 'boolean') return null;
    payload.available = body.available;
  } else if (!partial) {
    payload.available = true;
  }

  return payload;
}

// Authoritative menu catalog (DB when connected & populated, otherwise live in-memory fallback)
export const getAuthoritativeMenuCatalog = async () => {
  if (!isDBConnected()) {
    return fallbackMenu;
  }
  const items = await MenuItem.find().lean();
  return items.length ? items : fallbackMenu;
};

// GET all menu items
export const getMenuItems = async (req, res) => {
  try {
    const items = await getAuthoritativeMenuCatalog();
    res.status(200).json(items);
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ message: 'Failed to load menu items' });
  }
};

// GET single menu item
export const getMenuItemById = async (req, res) => {
  const { id } = req.params;
  if (!isDBConnected()) {
    const item = fallbackMenu.find((m) => m._id === id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    return res.status(200).json(item);
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: 'Item not found' });
  }
  try {
    const item = await MenuItem.findById(id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.status(200).json(item);
  } catch (error) {
    console.error('Get menu item error:', error);
    res.status(500).json({ message: 'Failed to load menu item' });
  }
};

// POST create menu item
export const createMenuItem = async (req, res) => {
  const payload = validateMenuPayload(req.body, false);
  if (!payload) {
    return res.status(400).json({ message: 'Invalid menu item payload' });
  }
  if (!isDBConnected()) {
    const newItem = { _id: String(Date.now()), ...payload };
    fallbackMenu.push(newItem);
    await broadcastCountsUpdate();
    return res.status(201).json(newItem);
  }
  try {
    const item = await MenuItem.create(payload);
    await broadcastCountsUpdate();
    res.status(201).json(item);
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(400).json({ message: 'Unable to create menu item' });
  }
};

// PUT update menu item
export const updateMenuItem = async (req, res) => {
  const { id } = req.params;
  const payload = validateMenuPayload(req.body, true);
  if (!payload || Object.keys(payload).length === 0) {
    return res.status(400).json({ message: 'Invalid menu item update payload' });
  }
  if (!isDBConnected()) {
    const idx = fallbackMenu.findIndex((m) => m._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Item not found' });
    fallbackMenu[idx] = { ...fallbackMenu[idx], ...payload };
    await broadcastCountsUpdate();
    return res.status(200).json(fallbackMenu[idx]);
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: 'Item not found' });
  }
  try {
    const item = await MenuItem.findByIdAndUpdate(id, payload, { new: true });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    await broadcastCountsUpdate();
    res.status(200).json(item);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(400).json({ message: 'Unable to update menu item' });
  }
};

// DELETE menu item
export const deleteMenuItem = async (req, res) => {
  const { id } = req.params;
  if (!isDBConnected()) {
    const idx = fallbackMenu.findIndex((m) => m._id === id);
    if (idx === -1) return res.status(404).json({ message: 'Item not found' });
    fallbackMenu.splice(idx, 1);
    await broadcastCountsUpdate();
    return res.status(200).json({ message: 'Item deleted successfully' });
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: 'Item not found' });
  }
  try {
    const item = await MenuItem.findByIdAndDelete(id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    await broadcastCountsUpdate();
    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ message: 'Failed to delete menu item' });
  }
};