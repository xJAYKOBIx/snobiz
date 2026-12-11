/* =====================================================================
   SITE SETTINGS — the business basics.
   ---------------------------------------------------------------------
   Change anything between the quotes. Keep the commas and quotes.
   Lines starting with // are notes and don't show on the website.
   ===================================================================== */

window.SNOBIZ = window.SNOBIZ || {};

window.SNOBIZ.site = {
  // ---- Name & slogan -------------------------------------------------
  businessName: "Sno Biz of Sevier County",
  shortName: "Sno Biz",
  tagline: "Flavors That Rock!",
  intro:
    "Real Hawaiian shave ice and delicious drinks in over 40 amazing flavors. " +
    "Snoballs, slushes, smoothies, bubble teas, Sno Blended coffees, hand-dipped ice cream and more. " +
    "The perfect way to cool down on a hot Tennessee day!",

  // ---- Announcement bar (top of the page) ----------------------------
  // Set show to false to hide it. Great for "Closed this weekend" or
  // "Now serving pumpkin spice!" type notes.
  announcement: {
    show: true,
    text: "We're on the road for the Foodees Festival tour this winter. Check the schedule to find us!",
    link: "#schedule", // where the bar links to (use "" for no link)
  },

  // ---- Order ahead (online ordering) ---------------------------------
  // Customers order & pay on their phone, then grab it at the window.
  // Paste the ordering page link from your card system (Square, Clover,
  // Toast...) into link. The "Order Ahead" buttons only appear once
  // there's a link here AND show is true. Set show to false to pause
  // (for example on days you're closed or at a private event).
  ordering: {
    show: true,
    link: "",
    buttonText: "Order Ahead",
    note: "Skip the line! Order and pay on your phone, and we'll call your name when it's ready at the window.",
  },

  // ---- Contact --------------------------------------------------------
  phone: "865-896-8477",
  email: "bschmidt@snobiztn.com",

  // ---- Home base (used for the map and the Get Directions button) ----
  homeBase: {
    name: "Great Smokies Flea Market",
    // Where to find Sno Biz once you're at the market:
    details:
      "Two spots at the market: our original Shack right outside the East entrance, " +
      "and a second spot directly inside the main entrance. Both have seating!",
    street: "220 W Dumplin Valley Rd",
    city: "Kodak",
    state: "TN",
    zip: "37764",
    // What Google Maps should search for when someone taps "Get Directions".
    // A business name + address is most reliable.
    mapsQuery: "Great Smokies Flea Market, 220 W Dumplin Valley Rd, Kodak, TN 37764",
    // Optional: paste a Google "Place ID" here for pinpoint accuracy
    // (find it at https://developers.google.com/maps/documentation/places/web-service/place-id).
    googlePlaceId: "",
  },

  // ---- Regular hours at the home base --------------------------------
  // These show in the "Find Us" section. Use the schedule file for
  // specific dates and events.
  hours: [
    { days: "Friday – Sunday", time: "10am – 5pm" },
    { days: "Monday – Thursday", time: "Closed (or out at events!)" },
  ],
  hoursNote: "Flea market season runs spring through summer. In the fall and winter we travel to festivals — check the schedule!",

  // ---- Social media (leave "" to hide an icon) -----------------------
  social: {
    facebook: "https://www.facebook.com/snobiztn",
    instagram: "https://www.instagram.com/snobiztn",
    x: "https://x.com/snobiztn2",
    tiktok: "",
    youtube: "",
  },

  // ---- Booking / events ----------------------------------------------
  booking: {
    show: true,
    title: "Bring Sno Biz to your event",
    text:
      "Schools, ball games, festivals, church events, birthday parties, company picnics — " +
      "we bring the trailer and the fun right to you. Call or email us to check dates.",
  },

  // ---- Our story (About section) -------------------------------------
  // Each line in the list is one paragraph.
  story: {
    title: "Our Journey",
    paragraphs: [
      "I found Sno Biz in 1992 in Jefferson City, Missouri, and quickly became a regular customer. It wasn't long before I knew this is what I wanted to do!",
      "In 2006 we took the leap and started our first Sno Biz. It was a very primitive setup, but we got by and started to build a following. As our customer base grew, we were able to expand and upgrade our operations.",
      "By 2012 we had opened our first store in Lansing, Michigan. It did well, but Michigan summers are short! In 2015 we moved to Tennessee and started over, opening up at the Great Smokies Flea Market in Kodak.",
      "Fast forward to today: you'll still find our Shack out at the flea market, plus two trailers that take Sno Biz to events in Tennessee and beyond.",
    ],
  },

  // ---- Search engine info --------------------------------------------
  seo: {
    // The web address the site will live at (no slash at the end).
    url: "https://www.snobiztn.com",
    description:
      "Sno Biz of Sevier County: Hawaiian shave ice, snoballs, smoothies, bubble tea and ice cream at the Great Smokies Flea Market in Kodak, TN, and at events across the Southeast.",
  },
};
