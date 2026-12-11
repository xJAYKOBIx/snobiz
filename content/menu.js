/* =====================================================================
   MENU — treats, flavors and toppings.
   ---------------------------------------------------------------------
   HOW TO:
   • Add a treat: copy one { ... } block, paste it, and change the words.
   • Remove a treat: delete its whole { ... } block (and its comma).
   • Hide a treat for now: set  show: false
   • Prices: put a price like "$5.00" or "Small $4 / Large $6".
     Leave price: "" to show no price.
   • Pictures go in assets/images/menu/ — then put the file name in image.
   • Category decides which tab the treat shows up under.
   ===================================================================== */

window.SNOBIZ = window.SNOBIZ || {};

window.SNOBIZ.menu = {
  // The tabs across the top of the menu, in order.
  categories: ["Shave Ice", "Drinks", "Ice Cream"],

  items: [
    {
      name: "Real Hawaiian Shave Ice",
      category: "Shave Ice",
      featured: true, // featured = gets a "Signature" badge
      description:
        "Our signature treat! Soft, smooth shave ice that's soothing to eat — not hard and crunchy like a snow cone. Mix and match from 40+ vibrant flavors.",
      price: "",
      image: "shave-ice.webp",
      show: true,
    },
    {
      name: "Super Sundae",
      category: "Shave Ice",
      description:
        "Can't decide between shave ice and ice cream? Have both! Vanilla ice cream topped with shave ice, your choice of flavors, whipped cream and a cherry.",
      price: "",
      image: "super-sundae.webp",
      show: true,
    },
    {
      name: "Smoothies",
      category: "Drinks",
      description:
        "Fresh fruit blended with any of your favorite Sno Biz flavors. Let your mind wander through the possibilities!",
      price: "",
      image: "smoothie.webp",
      show: true,
    },
    {
      name: "Bubble Tea",
      category: "Drinks",
      description:
        "Fresh-brewed black tea with a splash of milk and any flavor you like, finished with delicious popping boba pearls.",
      price: "",
      image: "bubble-tea.webp",
      show: true,
    },
    {
      name: "Sno Blended Frappe",
      category: "Drinks",
      description:
        "A cool, creamy take on a coffeehouse classic. Comes in Mocha, Vanilla and Caramel.",
      price: "",
      image: "sno-blended-frappe.webp",
      show: true,
    },
    {
      name: "Slushes (32 oz)",
      category: "Drinks",
      description:
        "The gas-station favorite, livened up with our Sno Biz flavors.",
      price: "",
      image: "slush.webp",
      show: true,
    },
    {
      name: "Granitas",
      category: "Drinks",
      description: "Our amazing Sno Biz flavors on the rocks. A great way to cool off on a hot day.",
      price: "",
      image: "granita.webp",
      show: true,
    },
    {
      name: "Frozen Lemonade",
      category: "Drinks",
      description:
        "A crowd pleaser! Regular or pink lemonade, with a splash of any Sno Biz flavor to make your own combo.",
      price: "",
      image: "frozen-lemonade.webp",
      show: true,
    },
    {
      name: "Lemonade",
      category: "Drinks",
      description: "Regular, pink, or add one of our great flavors to make your own.",
      price: "",
      image: "lemonade.webp",
      show: true,
    },
    {
      name: "Fresh Iced Tea (32 oz)",
      category: "Drinks",
      description: "Cane Brew iced tea — out of this world! Regular or sweet.",
      price: "",
      image: "iced-tea.webp",
      show: true,
    },
    {
      name: "Hand-Dipped Ice Cream Cones",
      category: "Ice Cream",
      description:
        "Pick a cake, sugar or waffle cone, then add one of our many amazing craft ice creams.",
      price: "",
      image: "ice-cream-cone.webp",
      show: true,
    },
    {
      name: "Milkshakes",
      category: "Ice Cream",
      description:
        "Thick, creamy, hand-dipped shakes. Choose any shave ice flavor or any of our craft ice cream flavors.",
      price: "",
      image: "milkshake.webp",
      show: true,
    },
    {
      name: "Waffle Cone Nachos",
      category: "Ice Cream",
      description:
        "Waffle chips topped with 2 scoops of ice cream, toppings, whipped cream and a cherry. So good!",
      price: "",
      image: "waffle-cone-nachos.webp",
      show: true,
    },
    {
      name: "Banana Split",
      category: "Ice Cream",
      description: "Who doesn't love a banana split!",
      price: "",
      image: "banana-split.webp",
      show: true,
    },
    {
      name: "Ice Cream Floats",
      category: "Ice Cream",
      description: "Your choice of soda with vanilla ice cream. You can never go wrong here!",
      price: "",
      image: "ice-cream-float.webp",
      show: true,
    },
  ],

  // ---- Flavors ---------------------------------------------------------
  // sugarFree: true  → shows a "SF" tag
  // dyeFree: true    → shows a "DF" tag
  // Add a new flavor by copying a line. Order doesn't matter — the
  // website sorts them A to Z automatically.
  flavors: [
    { name: "Banana" },
    { name: "Birthday Cake" },
    { name: "Blackberry" },
    { name: "Black Cherry" },
    { name: "Blueberry" },
    { name: "Blue Raspberry" },
    { name: "Bubblegum" },
    { name: "Butterbeer" },
    { name: "Cheesecake" },
    { name: "Cherry", dyeFree: true },
    { name: "Cinnamon" },
    { name: "Coconut" },
    { name: "Cola" },
    { name: "Cotton Candy", sugarFree: true },
    { name: "Daiquiri" },
    { name: "Dr. Pepper" },
    { name: "Grape" },
    { name: "Green Apple" },
    { name: "Guava" },
    { name: "Kiwi" },
    { name: "Lemon" },
    { name: "Lemonade" },
    { name: "Lime" },
    { name: "Mango" },
    { name: "Margarita" },
    { name: "Orange" },
    { name: "Passion Fruit", sugarFree: true },
    { name: "Peach" },
    { name: "Peppermint", sugarFree: true },
    { name: "Pineapple", sugarFree: true },
    { name: "Piña Colada" },
    { name: "Pink Lemonade" },
    { name: "Pirates Punch" },
    { name: "Pumpkin Spice" },
    { name: "Red Apple" },
    { name: "Red Raspberry", sugarFree: true },
    { name: "Root Beer" },
    { name: "Strawberry", sugarFree: true },
    { name: "Tiger's Blood" },
    { name: "Vanilla", sugarFree: true },
    { name: "Watermelon" },
  ],

  // ---- Toppings --------------------------------------------------------
  toppings: [
    "Creme Topping",
    "Marshmallow",
    "Fun Dip",
    "Caramel",
    "Gummies",
    "Chocolate",
    "Rainbow Nerds",
  ],
};
