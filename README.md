# Sno Biz of Sevier County: website

The website for **Sno Biz**: Hawaiian shave ice, snoballs, smoothies, bubble tea and ice cream at
the Great Smokies Flea Market in Kodak, TN, and at festivals around the Southeast.

You own all of it. No monthly site builder, and nothing you can't change.

---

## The easy way to change anything: ask an AI

Open this project in **Claude** (claude.ai/code), or any AI coding assistant connected to this
GitHub repository, and just say what you want, in plain English:

- "Add a Mango Tango smoothie to the menu for $6.50"
- "We'll be at the Dandridge Fall Festival October 10–12, 10am to 6pm, at 131 W Main St, Dandridge TN"
- "Put up an announcement: Closed this Saturday for rain"
- "Add this Google review from Sarah M., 5 stars: ..."
- "Take Pumpkin Spice off the flavor list"
- "Change the pink color to a darker pink"

The AI reads [`CLAUDE.md`](CLAUDE.md), which explains how the site is put together, makes the
change, and publishes it. The live site updates about a minute later.

## The hands-on way: edit a file on GitHub

Everything you'd normally want to change lives in the **`content`** folder. Each file has notes at
the top explaining what to do.

| File | What's in it |
|------|-------------|
| `content/site.js` | Phone, email, address, hours, slogan, your story, social links, the announcement bar at the top, the Order Ahead link |
| `content/menu.js` | Menu items, prices, flavors, toppings |
| `content/schedule.js` | Where you'll be and when (flea market season + festivals and events) |
| `content/reviews.js` | The reviews shown on the site |
| `content/gallery.js` | The photo gallery |

To edit on GitHub: open the file, click the ✏️ pencil, make your change, then click
**Commit changes**. Done. Old schedule dates disappear from the site on their own.

**Tip:** keep the quotes `" "` and commas `,` where they are. If something breaks, GitHub shows a
red ❌ next to your change (from the automatic content checker), and you or the AI can fix it.

---

## Features

- **Get Directions**: one tap opens Google Maps with a route from wherever the visitor is standing
  to the flea market. iPhone users also get an Apple Maps button. Every schedule event with an
  address gets its own Directions button.
- **"Find us today / Next stop"**: the top of the page automatically shows where Sno Biz is today,
  or where it'll be next, based on the schedule.
- **Menu with tabs**, a searchable **flavor wall** (with sugar-free and dye-free tags), and toppings.
- **Order Ahead** buttons (header, top of page, menu, and a floating button on phones) that send
  customers to his online ordering page, so they can order and pay while standing in line and skip
  the cashier. They stay hidden until a link is pasted into `ordering.link` in `content/site.js`.
  Works with Square, Clover, Toast or any system that gives you an ordering link.
- **Hand-picked reviews**: you choose exactly which reviews appear. When you're ready for a live
  Google reviews widget, paste its code into `content/reviews.js` and switch `mode` to `"widget"`.
- **Schedule** that hides past dates by itself, with one entry for a whole flea market season.
- Built for phones first, fast to load, no ads, no tracking.

---

## Publishing (for whoever sets it up)

The site is plain HTML/CSS/JS, so any static host works. The simplest is **GitHub Pages**:

1. In this repo: **Settings → Pages**.
2. Under *Build and deployment*, choose **Deploy from a branch**, branch **`main`**, folder **`/ (root)`**, and Save.
3. A minute later the site is live at `https://<github-username>.github.io/<repo-name>/`.

> GitHub Pages on a **private** repository needs a paid GitHub plan (GitHub Pro, about $4/month).
> On a free account, make the repository **public** first (Settings → General → Danger Zone →
> Change visibility). Nothing secret is stored here, so a public repo is fine.
> Free alternatives that work with private repos: **Cloudflare Pages** or **Netlify**: connect
> the repo, leave the build command empty, set the output folder to `/`.

### Pointing snobiztn.com (or any domain) at the site

1. In GitHub: **Settings → Pages → Custom domain**, enter `www.snobiztn.com`, and Save.
   (This adds a `CNAME` file to the repo.)
2. Wherever the domain is registered (IONOS, GoDaddy, etc.), set the DNS records:
   - `CNAME` record: **`www`** → `<github-username>.github.io`
   - `A` records for the bare domain **`@`**, all four:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. Wait for DNS to update (usually under an hour, sometimes up to a day), then tick
   **Enforce HTTPS** in Settings → Pages.

GitHub's official guide: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

> If the domain is currently registered *through* the old website company, the owner may want to
> transfer it to a registrar they control (GoDaddy, Cloudflare, Namecheap…) before canceling the
> old plan, so the domain isn't lost.

---

## Preview on your own computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` by double-clicking also works, though the
map may not show.)

## Folder map

```
index.html            page layout
content/              ← all the words, prices, dates, reviews (edit these!)
assets/css/styles.css colors, fonts, look & feel
assets/js/main.js     turns the content files into the page
assets/images/        logo, menu pictures, photos
scripts/              content checker (runs automatically on GitHub)
CLAUDE.md             instructions for AI assistants
```
