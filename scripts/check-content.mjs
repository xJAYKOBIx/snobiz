// Checks the content files for mistakes before publishing.
// Run:  node scripts/check-content.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = ["site", "menu", "schedule", "reviews", "gallery", "game"];
const ctx = { window: {} };
vm.createContext(ctx);
const problems = [];
const warn = (m) => problems.push(m);

for (const f of files) {
  const p = path.join(root, "content", f + ".js");
  try {
    vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: p });
  } catch (e) {
    console.error(`✗ content/${f}.js has a typo and won't load:\n  ${e.message}`);
    process.exit(1);
  }
  if (!ctx.window.SNOBIZ || !ctx.window.SNOBIZ[f]) warn(`content/${f}.js didn't set window.SNOBIZ.${f}`);
}

const { site, menu, schedule, reviews, gallery, game } = ctx.window.SNOBIZ;
const exists = (rel) => fs.existsSync(path.join(root, rel));
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !isNaN(new Date(s));

if (!site.phone) warn("site.js: phone is empty");
if (!site.homeBase?.mapsQuery && !site.homeBase?.street) warn("site.js: homeBase needs a mapsQuery or street address");

for (const i of menu.items || []) {
  if (!i.name) warn("menu.js: an item has no name");
  if (i.category && !(menu.categories || []).includes(i.category)) warn(`menu.js: "${i.name}" uses category "${i.category}", which isn't in the categories list`);
  if (i.image && !exists(`assets/images/menu/${i.image}`)) warn(`menu.js: picture not found for "${i.name}": assets/images/menu/${i.image}`);
}
for (const s of schedule.seasons || []) {
  if (!isDate(s.from) || !isDate(s.to)) warn(`schedule.js: season "${s.name}" needs from/to dates like 2027-03-05`);
}
for (const e of schedule.events || []) {
  if (!isDate(e.start)) warn(`schedule.js: event "${e.name}" has a bad start date "${e.start}" (use YEAR-MONTH-DAY)`);
  if (e.end && !isDate(e.end)) warn(`schedule.js: event "${e.name}" has a bad end date "${e.end}"`);
  if (e.end && e.end < e.start) warn(`schedule.js: event "${e.name}" ends before it starts`);
}
if (!["handpicked", "widget"].includes(reviews.mode)) warn(`reviews.js: mode must be "handpicked" or "widget"`);
if (reviews.mode === "widget" && !reviews.widgetCode.trim()) warn("reviews.js: mode is widget but widgetCode is empty");
for (const r of reviews.items || []) {
  if (r.stars && (r.stars < 1 || r.stars > 5)) warn(`reviews.js: review by ${r.name} has stars outside 1–5`);
}
for (const g of gallery || []) {
  if (!exists(`assets/images/photos/${g.file}`)) warn(`gallery.js: photo not found: assets/images/photos/${g.file}`);
}
if (game && game.show !== false) {
  const shots = Number(game.shots), toWin = Number(game.goalsToWin);
  if (!(shots >= 1 && shots <= 6)) warn("game.js: shots should be a number from 1 to 6");
  if (!(toWin >= 1 && toWin <= shots)) warn("game.js: goalsToWin should be a number from 1 up to the number of shots");
  if (game.prize && game.prize.show !== false && !String(game.prize.code || "").trim()) warn("game.js: the prize is turned on but has no code");
}

if (problems.length) {
  console.error("Found some things to fix:\n" + problems.map((p) => "  • " + p).join("\n"));
  process.exit(1);
}
console.log("✓ All content files look good!");
