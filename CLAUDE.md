# Instructions for AI assistants (Claude, ChatGPT, Copilot, etc.)

This is the website for **Sno Biz of Sevier County**, a shave ice and treats business based at the
Great Smokies Flea Market in Kodak, TN, that also travels to festivals and events.

The owner is not a programmer. They will ask for changes in plain English, like
"add a mango smoothie for $6" or "we'll be at the Gatlinburg festival May 3–5". Make the change,
keep everything else exactly as it is, and explain what you changed in one or two plain sentences.

## How the site works

- Plain HTML, CSS and JavaScript. **No build step, no frameworks, no npm install.** Keep it that way.
- Hosted on GitHub Pages straight from the `main` branch. Pushing to `main` publishes the site
  (it goes live in about a minute).
- All words, prices, dates and reviews live in the **`content/`** folder. `assets/js/main.js` reads
  those files and builds the page.

| To change…                                   | Edit this file                 |
|----------------------------------------------|--------------------------------|
| Phone, email, address, hours, slogan, story, social links, top announcement bar, "Book us" text | `content/site.js` |
| Menu items, prices, categories, flavors, toppings | `content/menu.js`          |
| Dates and places (flea market season, festivals, schools) | `content/schedule.js` |
| Reviews shown, star rating, live review widget | `content/reviews.js`         |
| Photo gallery                                | `content/gallery.js` + `assets/images/photos/` |
| Hockey shootout game in the banner (prize code, jersey number, shots, wording) | `content/game.js` (engine: `assets/js/shootout.js`) |
| Colors and fonts                             | top of `assets/css/styles.css` (the `:root` block) |
| Page layout / adding a whole new section     | `index.html` (+ `assets/js/main.js` if it needs data) |

## Rules

1. **Prefer editing `content/*.js`.** Only touch `index.html`, `main.js` or `styles.css` when the
   request can't be done with content alone (new section, layout or color change).
2. Content files are JavaScript objects. Keep quotes, commas and brackets valid. Keep the friendly
   comments at the top of each file; they're how the owner finds their way around.
3. Dates are always `"YYYY-MM-DD"`. Past schedule events hide themselves automatically, so don't
   delete old ones unless asked (it's fine to clean up entries more than a year old).
4. New images: put menu pictures in `assets/images/menu/` (square, about 240×240, `.webp` or `.png`
   with a transparent background looks best) and photos in `assets/images/photos/` (`.jpg`, max
   ~1600px wide, under ~400 KB). Use lowercase-with-dashes file names.
5. Reviews: only show real reviews from real customers, quoted exactly as written. Never invent
   reviews or ratings.
6. Don't add tracking, ads, cookie banners or third-party scripts unless the owner asks.
7. Keep it fast and phone-friendly. Most visitors are on their phones, often standing in a parking lot.
8. The "Get Directions" buttons use `site.homeBase.mapsQuery` (and `googlePlaceId` if set). They open
   Google Maps with the visitor's current location as the start point. Don't replace this with an
   API that needs a key.

## Before you finish any change

Run the checker and fix anything it reports:

```bash
node scripts/check-content.mjs
```

If you changed layout or styles, preview locally:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Then commit with a short, plain message (e.g. "Add mango smoothie to the menu") and push to `main`.
