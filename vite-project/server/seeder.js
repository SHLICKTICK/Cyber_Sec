import dotenv from 'dotenv';
import connectDB from './config/db.js';
import MenuItem from './models/MenuItem.js';

dotenv.config({ path: './.env' });

const menuData = [
  { name: "The Classic", description: "Crispy chicken, pickles, lettuce and our signature sauce.", price: 29.99, category: "burgers", image: "/src/assets/ChickenSandwich.png", available: true },
  { name: "Spicy Deluxe", description: "Spicy crispy chicken with pepper jack cheese and spicy mayo.", price: 39.99, category: "burgers", image: "/src/assets/SpicyDeluxe.png", available: true },
  { name: "BBQ Crunch", description: "Smoky BBQ sauce, crispy onions and cheddar cheese.", price: 45.99, category: "burgers", image: "/src/assets/BBQCrunch.png", available: true },
  { name: "Honey Butter", description: "Honey Butter Chicken with cheese and sauce.", price: 39.99, category: "burgers", image: "/src/assets/HoneyButter.png", available: true },
  { name: "Mushroom Swiss", description: "Creamy mushroom sauce with swiss cheese and crispy chicken.", price: 39.99, category: "burgers", image: "/src/assets/MushroomSwiss.png", available: true },
  { name: "Crispy Wrap", description: "Crispy chicken wrap with lettuce, tomato and garlic sauce.", price: 44.99, category: "wraps", image: "/src/assets/Wraps.png", available: true },
  { name: "Buffalo Ranch Wrap", description: "Spicy tenders, ranch dressing and fresh veggies.", price: 49.49, category: "wraps", image: "/src/assets/BuffaloRanchWrap.png", available: true },
  { name: "Southwest Wrap", description: "Crispy chicken, black beans, corn, lettuce and smoky chipotle ranch.", price: 49.99, category: "wraps", image: "/src/assets/SouthwestWrap.png", available: true },
  { name: "Caesar Wrap", description: "Crispy chicken, romaine lettuce, parmesan cheese and Caesar dressing.", price: 49.99, category: "wraps", image: "/src/assets/CaesarsWrap.png", available: true },
  { name: "Loaded Fries", description: "Cheese sauce, crispy chicken bites and jalapeños.", price: 59.99, category: "fries", image: "/src/assets/LoadedFries.png", available: true },
  { name: "Garlic Parmesan Fries", description: "Golden fries topped with creamy parmesan sauce.", price: 29.99, category: "fries", image: "/src/assets/GarlicParmesanFries.png", available: true },
  { name: "Spicy Fries", description: "Crispy golden fries tossed in our bold spicy seasoning.", price: 19.99, category: "fries", image: "/src/assets/SpicyFries.png", available: true },
  { name: "Sweet Potato Fries", description: "Crispy sweet potato fries lightly dusted with sea salt.", price: 29.99, category: "fries", image: "/src/assets/SweetPotatoFries.png", available: true },
  { name: "5pc Tenders", description: "Five crispy tenders served with your favorite dipping sauce.", price: 24.99, category: "tenders", image: "/src/assets/Tenders.png", available: true },
  { name: "Honey BBQ Tenders", description: "Five crispy tenders tossed in sweet honey BBQ sauce.", price: 34.99, category: "tenders", image: "/src/assets/HoneyBBQTenders.png", available: true },
  { name: "Tenders and Fries Combo", description: "Crispy tenders served with golden fries and your choice of dipping sauce.", price: 44.99, category: "combos", image: "/src/assets/TendersAndFriesCombo.png", available: true },
  { name: "Spicy Tenders", description: "Spicy crispy tenders served with your favorite dipping sauce.", price: 34.99, category: "tenders", image: "/src/assets/SpicyTenders.png", available: true },
  { name: "Southwest Bowl", description: "Crispy chicken, rice, black beans, corn, pico, chipotle mayo.", price: 34.99, category: "bowls", image: "/src/assets/SouthwestBowl.png", available: true },
  { name: "Buffalo Rice Bowl", description: "Spicy chicken, rice, lettuce, carrots, blue cheese, drizzle.", price: 34.99, category: "bowls", image: "/src/assets/BuffaloRiceBowl.png", available: true },
  { name: "BBQ Bowl", description: "Crispy chicken, rice, corn, cheese, BBQ sauce.", price: 34.99, category: "bowls", image: "/src/assets/BBQBowl.png", available: true },
  { name: "Teriyaki Bowl", description: "Teriyaki chicken, rice, edamame, carrots, scallions, yum yum sauce.", price: 34.99, category: "bowls", image: "/src/assets/TeriyakiBowl.png", available: true },
  { name: "Caesar Bowl", description: "Crispy chicken, romaine, croutons, parmesan, Caesar dressing.", price: 34.99, category: "bowls", image: "/src/assets/CaesarBowl.png", available: true },
  { name: "Classic Meal Combo", description: "Our Classic crispy chicken burger paired with golden fries and an ice-cold drink.", price: 49.99, category: "combos", image: "/src/assets/mealCombo.png", available: true },
  { name: "Spicy Deluxe Combo", description: "Spicy Deluxe chicken burger with seasoned crinkle fries, dipping sauce, and chilled cola.", price: 59.99, category: "combos", image: "/src/assets/SpicyDeluxeCombo.jpg", available: true },
  { name: "Creamy Coleslaw", description: "Crisp shredded cabbage and carrots tossed in our house creamy dressing.", price: 18.99, category: "sides", image: "/src/assets/CreamyColeslaw.jpg", available: true },
  { name: "Mac & Cheese", description: "Rich, creamy baked macaroni topped with melted golden cheddar.", price: 26.99, category: "sides", image: "/src/assets/MacAndCheese.jpg", available: true },
  { name: "Classic Cola", description: "Ice-cold refreshing cola served over crushed ice.", price: 16.99, category: "drinks", image: "/src/assets/ClassicCola.jpg", available: true },
  { name: "Fresh Lemonade", description: "Chilled freshly squeezed lemonade with crisp citrus flavor.", price: 19.99, category: "drinks", image: "/src/assets/FreshLemonade.jpg", available: true },
  { name: "Vanilla Milkshake", description: "Thick, hand-spun vanilla bean milkshake topped with whipped cream.", price: 29.99, category: "drinks", image: "/src/assets/VanillaMilkshake.jpg", available: true },
];

const seedDB = async () => {
  await connectDB();
  try {
    await MenuItem.deleteMany();
    console.log('Old data cleared...');
    await MenuItem.insertMany(menuData);
    console.log('Menu data seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDB();