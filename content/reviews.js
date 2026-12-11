/* =====================================================================
   REVIEWS — what customers are saying.
   ---------------------------------------------------------------------
   MODE:
   • "handpicked" (default): shows the reviews listed below. You choose
     exactly which ones appear. Copy them from Google, Facebook, etc.
   • "widget": shows a live Google reviews widget instead. Paste the
     embed code your widget company gives you into widgetCode below,
     then change mode to "widget". (Elfsight, Trustmary, EmbedSocial
     and others all give you a snippet like this.)
   ===================================================================== */

window.SNOBIZ = window.SNOBIZ || {};

window.SNOBIZ.reviews = {
  mode: "handpicked",

  // Overall rating shown above the reviews. Set show: false to hide it.
  summary: {
    show: true,
    rating: 4.5,
    count: 24,
    source: "Google",
  },

  // Link for the "Leave us a review" button.
  // Best: your Google "write a review" link. In Google Business Profile,
  // click "Ask for reviews" and copy the link it gives you.
  writeReviewLink: "https://www.google.com/search?q=Sno+Biz+Great+Smokies+Flea+Market+Kodak+TN",
  // Link to read all reviews (optional, "" to hide).
  allReviewsLink: "",

  // The hand-picked reviews. stars: 1 to 5. date is just text.
  items: [
    {
      name: "Myangel Jolaee",
      stars: 5,
      source: "Google",
      date: "",
      text: "Came down here for a family trip & made mutiple stops back to the truck! Only place that I saw that took cards and also took his time listening to us be indecisive. Great spot 10/10",
    },
    {
      name: "Eli Shoffner",
      stars: 5,
      source: "Google",
      date: "",
      text: "All around best snow cones I’ve had more flavor than a normal snow cone Great group of people too interact with too",
    },
    {
      name: "James Swan",
      stars: 5,
      source: "Google",
      date: "",
      text: "Great shaved ice and great service.",
    },
    {
      name: "Happy Customer",
      title: "Best Shave Ice!!",
      stars: 5,
      source: "",
      date: "",
      text: "Best customer service I've ever had. The Hawaiian ice is amazing too. Highly recommend you go and check this place out, you won't regret it! :)",
    },
    {
      name: "Happy Customer",
      title: "Top Notch!",
      stars: 5,
      source: "",
      date: "",
      text: "Great place! The snoballs are delicious, the Sno Blended coffee is out of this world and the folks there are top notch. You want a tasty way to beat the heat? Go to Sno Biz!!",
    },
    {
      name: "Happy Customer",
      title: "Our Go-To Place",
      stars: 5,
      source: "",
      date: "",
      text: "We loved this place so much we vowed to make it our go-to place when we want a treat. If you haven't checked this place out, you are really missing out!",
    },
  ],

  // Paste a live widget's embed code between the backticks ` ` below.
  widgetCode: ``,
};
