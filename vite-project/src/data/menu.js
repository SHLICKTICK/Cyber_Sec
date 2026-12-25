// src/data/menu.js

const menu = [
  // ================= BURGERS =================
  {
    id: 1,
    name: "The Classic",
    description:
      "Crispy chicken, pickles, lettuce and our signature sauce.",
    price: 29.99,
    category: "burgers",
    image: "/src/assets/ChickenSandwich.png",
  },

  {
    id: 2,
    name: "Spicy Deluxe",
    description:
      "Spicy crispy chicken with pepper jack cheese and spicy mayo.",
    price: 39.99,
    category: "burgers",
    image: "/src/assets/SpicyDeluxe.png",
  },

  {
    id: 3,
    name: "BBQ Crunch",
    description:
      "Smoky BBQ sauce, crispy onions and cheddar cheese.",
    price: 45.99,
    category: "burgers",
    image: "/src/assets/BBQCrunch.png",
  },

  {
    id: 4,
    name: "Honey Butter",
    description:
      "Honey Butter Chicken with cheese and sauce.",
    price: 39.99,
    category: "burgers",
    image: "/src/assets/HoneyButter.png",
  },

  {
    id: 5,
    name: "Mushroom Swiss",
    description:
      "Creamy mushroom sauce with swiss cheese and crispy chicken.",
    price: 39.99,
    category: "burgers",
    image: "/src/assets/MushroomSwiss.png",
  },

  // ================= WRAPS =================
  {
    id: 6,
    name: "Crispy Wrap",
    description:
      "Crispy chicken wrap with lettuce, tomato and garlic sauce.",
    price: 44.99,
    category: "wraps",
    image: "/src/assets/Wraps.png",
  },

  {
    id: 7,
    name: "Buffalo Ranch Wrap",
    description:
      "Spicy tenders, ranch dressing and fresh veggies.",
    price: 49.49,
    category: "wraps",
    image: "/src/assets/BuffaloRanchWrap.png",
  },
   {
    id: 8,
    name: "Southwest Wrap",
    description:
      "Crispy chicken, black beans, corn, lettuce and smoky chipotle ranch.",
    price: 49.99,
    category: "wraps",
    image: "/src/assets/SouthwestWrap.png",
  }, {
    id: 9,
    name: "Caesar Wrap",
    description:
      "Crispy chicken, romaine lettuce, parmesan cheese and Caesar dressing.",
    price: 49.99,
    category: "wraps",
    image: "/src/assets/CaesarsWrap.png",
  },

  // ================= FRIES =================
  {
    id: 10,
    name: "Loaded Fries",
    description:
      "Cheese sauce, crispy chicken bites and jalapeños.",
    price: 59.99,
    category: "fries",
    image: "/src/assets/LoadedFries.png",
  },

  {
    id: 11,
    name: "Garlic Parmesan Fries",
    description:
      "Golden fries topped with creamy parmesan sauce.",
    price: 29.99,
    category: "fries",
    image: "/src/assets/GarlicParmesanFries.png",
  },
  {
    id: 12,
    name: "Spicy Fries",
    description:
      "Crispy golden fries tossed in our bold spicy seasoning.",
    price: 19.99,
    category: "fries",
    image: "/src/assets/SpicyFries.png",
  },
  {
    id: 13,
    name: "Sweet Potato Fries",
    description:
      "Crispy sweet potato fries lightly dusted with sea salt.",
    price: 29.99,
    category: "fries",
    image: "/src/assets/SweetPotatoFries.png",
  },


  // ================= TENDERS =================
  {
    id: 14,
    name: "5pc Tenders",
    description:
      "Five crispy tenders served with your favorite dipping sauce.",
    price: 24.99,
    category: "tenders",
    image: "/src/assets/Tenders.png",
  },

  {
    id: 15,
    name: "Honey BBQ Tenders",
    description:
      "Five crispy tenders tossed in sweet honey BBQ sauce.", 
    price: 34.99,
    category: "tenders",
    image: "/src/assets/HoneyBBQTenders.png",
  },
  {
    id: 16,
    name: "Tenders and Fries Combo",  
    description:
      "Crispy tenders served with golden fries and your choice of dipping sauce.",
    price: 44.99,
    category: "combos",
    image: "/src/assets/TendersAndFriesCombo.png",
  },
  {
    id: 17,
    name: "Spicy Tenders",
    description:
      "Spicy crispy tenders served with your favorite dipping sauce.",
    price: 34.99,
    category: "tenders",
    image: "/src/assets/SpicyTenders.png",
  },

  // ================= BOWLS =================
  {
    id: 18,
    name: "Southwest Bowl",
    description:
      "Crispy chicken, rice, black beans, corn, pico, chipotle mayo.",
    price: 34.99,
    category: "bowls",
    image: "/src/assets/SouthwestBowl.png",
  },

  {
    id: 19,
    name: "Buffalo Rice Bowl",
    description:
      "Spicy chicken, rice, lettuce, carrots, blue cheese, drizzle.",
    price: 34.99,
    category: "bowls",
    image: "/src/assets/BuffaloRiceBowl.png",
  },
  {
    id: 20,
    name: "BBQ Bowl",
    description:
      "Crispy chicken, rice, corn, cheese, BBQ sauce.",
    price: 34.99,
    category: "bowls",
    image: "/src/assets/BBQBowl.png",
  },
  {
    id: 21,
    name: "Teriyaki Bowl",
    description:
      "Teriyaki chicken, rice, edamame, carrots, scallions, yum yum sauce.",
    price: 34.99,
    category: "bowls",
    image: "/src/assets/TeriyakiBowl.png",
  },
  {
    id: 22,
    name: "Caesar Bowl",
    description:
      "Crispy chicken, romaine, croutons, parmesan, Caesar dressing.",
    price: 34.99,
    category: "bowls",
    image: "/src/assets/CaesarBowl.png",
  },

  // ================= COMBOS =================
  {
    id: 23,
    name: "Classic Meal Combo",
    description:
      "Our Classic crispy chicken burger paired with golden fries and an ice-cold drink.",
    price: 49.99,
    category: "combos",
    image: "/src/assets/mealCombo.png",
  },
  {
    id: 24,
    name: "Spicy Deluxe Combo",
    description:
      "Spicy Deluxe chicken burger with seasoned crinkle fries, dipping sauce, and chilled cola.",
    price: 59.99,
    category: "combos",
    image: "/src/assets/SpicyDeluxeCombo.jpg",
  },

  // ================= SIDES =================
  {
    id: 25,
    name: "Creamy Coleslaw",
    description:
      "Crisp shredded cabbage and carrots tossed in our house creamy dressing.",
    price: 18.99,
    category: "sides",
    image: "/src/assets/CreamyColeslaw.jpg",
  },
  {
    id: 26,
    name: "Mac & Cheese",
    description:
      "Rich, creamy baked macaroni topped with melted golden cheddar.",
    price: 26.99,
    category: "sides",
    image: "/src/assets/MacAndCheese.jpg",
  },

  // ================= DRINKS =================
  {
    id: 27,
    name: "Classic Cola",
    description:
      "Ice-cold refreshing cola served over crushed ice.",
    price: 16.99,
    category: "drinks",
    image: "/src/assets/ClassicCola.jpg",
  },
  {
    id: 28,
    name: "Fresh Lemonade",
    description:
      "Chilled freshly squeezed lemonade with crisp citrus flavor.",
    price: 19.99,
    category: "drinks",
    image: "/src/assets/FreshLemonade.jpg",
  },
  {
    id: 29,
    name: "Vanilla Milkshake",
    description:
      "Thick, hand-spun vanilla bean milkshake topped with whipped cream.",
    price: 29.99,
    category: "drinks",
    image: "/src/assets/VanillaMilkshake.jpg",
  }
];

export default menu;