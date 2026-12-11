/* =====================================================================
   SCHEDULE — where Sno Biz will be, and when.
   ---------------------------------------------------------------------
   Past events disappear from the website on their own, so you never
   have to clean up old dates.

   TWO KINDS OF ENTRIES:

   1) "seasons" — a spot you're at every week for a stretch of time
      (like the flea market every Friday–Sunday). One entry covers the
      whole season, no need to list every weekend.

   2) "events" — one-off dates (festivals, schools, ball games...).
      • start / end: dates written YEAR-MONTH-DAY, like "2027-03-14".
        For a one-day event, start and end are the same.
      • address: if you fill it in, a "Directions" button appears.
        Leave it "" if the address isn't known yet ("Address TBA").
      • private: true → shows as "Private event" (no address shown).
   ===================================================================== */

window.SNOBIZ = window.SNOBIZ || {};

window.SNOBIZ.schedule = {
  seasons: [
    {
      name: "Great Smokies Flea Market",
      // Days of the week: Sun, Mon, Tue, Wed, Thu, Fri, Sat
      days: ["Fri", "Sat", "Sun"],
      from: "2026-03-06",
      to: "2026-08-30",
      time: "10am – 5pm",
      address: "220 W Dumplin Valley Rd, Kodak, TN 37764",
      note: "Our home base! Find us outside the East entrance and inside the main entrance.",
    },
  ],

  events: [
    { start: "2026-03-14", end: "2026-03-14", name: "Seymour High School Baseball", city: "Seymour, TN", time: "11am – 5pm", address: "" },
    { start: "2026-03-27", end: "2026-03-27", name: "Seymour Junior High School", private: true },
    { start: "2026-03-27", end: "2026-03-27", name: "Pi Beta Phi Elementary School", private: true },
    { start: "2026-04-10", end: "2026-04-10", name: "Madisonville Primary", private: true },
    { start: "2026-04-24", end: "2026-04-24", name: "Seymour Junior High School", private: true },
    { start: "2026-05-22", end: "2026-05-22", name: "Seymour Junior High School", private: true },
    { start: "2026-05-22", end: "2026-05-22", name: "Pi Beta Phi Elementary School", private: true },
    { start: "2026-06-26", end: "2026-06-28", name: "Foodees Festival", city: "Chicago, IL", time: "10am – 7pm", address: "" },
    { start: "2026-09-04", end: "2026-09-06", name: "Foodees Festival", city: "Louisville, KY", time: "10am – 7pm", address: "" },
    { start: "2026-09-11", end: "2026-09-13", name: "Foodees Festival", city: "Winston-Salem, NC", time: "10am – 7pm", address: "" },
    { start: "2026-09-18", end: "2026-09-20", name: "Foodees Festival", city: "Rock Hill, SC", time: "10am – 7pm", address: "" },
    { start: "2026-09-25", end: "2026-09-27", name: "Foodees Festival", city: "Durham, NC", time: "10am – 7pm", address: "" },
    { start: "2026-10-02", end: "2026-10-04", name: "Foodees Festival", city: "Biloxi, MS", time: "10am – 7pm", address: "" },
    { start: "2026-10-16", end: "2026-10-18", name: "Foodees Festival", city: "Athens, GA", time: "10am – 7pm", address: "" },
    { start: "2026-10-23", end: "2026-10-25", name: "Foodees Festival", city: "Florence, SC", time: "10am – 7pm", address: "" },
    { start: "2026-10-30", end: "2026-11-01", name: "Foodees Festival", city: "Gadsden, AL", time: "10am – 7pm", address: "" },
    { start: "2026-11-06", end: "2026-11-08", name: "Foodees Festival", city: "Augusta, GA", time: "10am – 7pm", address: "" },
    { start: "2026-11-13", end: "2026-11-15", name: "Foodees Festival", city: "Orangeburg, SC", time: "10am – 7pm", address: "" },
    { start: "2026-12-04", end: "2026-12-06", name: "Foodees Festival", city: "Charleston, SC", time: "10am – 7pm", address: "" },
    { start: "2026-12-11", end: "2026-12-13", name: "Foodees Festival", city: "Myrtle Beach, SC", time: "10am – 7pm", address: "" },
  ],

  // Shown when there are no upcoming dates on the list.
  emptyMessage: "New dates are coming soon! Follow us on Facebook for the latest.",
};
