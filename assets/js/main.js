/* =====================================================================
   Sno Biz website engine
   ---------------------------------------------------------------------
   This file reads the content files in /content and builds the page.
   You normally DON'T need to edit this file. To change words, prices,
   flavors, dates or reviews, edit the files in the /content folder.
   ===================================================================== */
(function () {
  "use strict";

  var D = window.SNOBIZ || {};
  var site = D.site || {};
  var menu = D.menu || { categories: [], items: [], flavors: [], toppings: [] };
  var schedule = D.schedule || { seasons: [], events: [] };
  var reviews = D.reviews || { mode: "handpicked", items: [] };
  var gallery = D.gallery || [];

  ["site", "menu", "schedule", "reviews", "gallery"].forEach(function (k) {
    if (!D[k]) console.error("[Sno Biz] content/" + k + ".js did not load. It may have a typo (a missing comma or quote).");
  });

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function visible(item) { return item && item.show !== false; }
  function parseDate(s) {
    var p = String(s || "").split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function fmtDay(d) { return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate(); }
  function fmtRange(a, b) {
    if (a.getTime() === b.getTime()) return fmtDay(a);
    if (a.getMonth() === b.getMonth()) return MONTHS[a.getMonth()] + " " + a.getDate() + "–" + b.getDate();
    return MONTHS[a.getMonth()] + " " + a.getDate() + " – " + MONTHS[b.getMonth()] + " " + b.getDate();
  }

  var hb = site.homeBase || {};
  var fullAddress = [hb.street, [hb.city, [hb.state, hb.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean).join(", ");

  /* ---------- maps & directions ---------- */
  // Google Maps uses the visitor's current location as the starting point
  // when no origin is given, so this plots a route from wherever they are.
  function directionsUrl(query, placeId) {
    var url = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(query);
    if (placeId) url += "&destination_place_id=" + encodeURIComponent(placeId);
    return url;
  }
  function appleMapsUrl(query) { return "https://maps.apple.com/?daddr=" + encodeURIComponent(query); }
  var isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  var homeQuery = hb.mapsQuery || fullAddress;

  $all(".js-directions").forEach(function (a) { a.href = directionsUrl(homeQuery, hb.googlePlaceId); });
  $all(".js-apple-maps").forEach(function (a) { a.href = appleMapsUrl(homeQuery); a.hidden = !isApple; });
  var mapFrame = $("#map-frame");
  if (mapFrame) mapFrame.src = "https://maps.google.com/maps?q=" + encodeURIComponent(homeQuery) + "&z=15&output=embed";

  /* ---------- simple text bindings ---------- */
  function lookup(path) {
    if (path === "site.homeBase.address") return fullAddress;
    if (path === "site.homeBase.city-state") return [hb.city, hb.state].filter(Boolean).join(", ");
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, D);
  }
  $all("[data-bind]").forEach(function (el) {
    var v = lookup(el.getAttribute("data-bind"));
    if (v != null && v !== "") el.textContent = v;
  });

  var tel = "tel:" + String(site.phone || "").replace(/[^\d+]/g, "");
  $all(".js-phone").forEach(function (a) { a.href = tel; });
  $all(".js-email").forEach(function (a) { a.href = "mailto:" + (site.email || ""); });
  var yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- order ahead ---------- */
  // Buttons only appear when site.ordering.show is true AND a link is set.
  var ord = site.ordering || {};
  if (ord.show !== false && ord.link) {
    $all(".js-order").forEach(function (a) {
      a.href = ord.link;
      if (ord.buttonText) a.textContent = ord.buttonText;
      a.hidden = false;
    });
    $all(".js-order-note").forEach(function (el) { el.textContent = ord.note || ""; });
    var ob = $("#order-banner"); if (ob) ob.hidden = false;
    // Order Ahead becomes the main header button; Book Us becomes a plain link.
    $all(".js-book-link").forEach(function (a) { a.classList.remove("nav-cta"); });
    document.body.classList.add("has-ordering");
  }

  /* ---------- announcement ---------- */
  var ann = site.announcement;
  var annEl = $("#announcement");
  if (annEl && ann && ann.show && ann.text) {
    annEl.innerHTML = ann.link
      ? '<a href="' + esc(ann.link) + '">' + esc(ann.text) + " <span aria-hidden='true'>→</span></a>"
      : esc(ann.text);
    annEl.hidden = false;
  }

  /* ---------- menu ---------- */
  var items = (menu.items || []).filter(visible);
  var cats = ["All"].concat((menu.categories || []).filter(function (c) {
    return items.some(function (i) { return i.category === c; });
  }));
  var tabsEl = $("#menu-tabs"), gridEl = $("#menu-grid");

  function renderMenu(cat) {
    var list = cat === "All" ? items : items.filter(function (i) { return i.category === cat; });
    gridEl.innerHTML = list.map(function (i) {
      return '<article class="menu-card">' +
        (i.featured ? '<span class="badge">Signature</span>' : "") +
        '<div class="menu-img"><img src="assets/images/menu/' + esc(i.image) + '" alt="' + esc(i.name) + '" loading="lazy" width="240" height="240" onerror="this.style.visibility=\'hidden\'"></div>' +
        "<h3>" + esc(i.name) + "</h3>" +
        (i.price ? '<p class="price">' + esc(i.price) + "</p>" : "") +
        "<p>" + esc(i.description) + "</p>" +
        "</article>";
    }).join("");
    $all("button", tabsEl).forEach(function (b) {
      var on = b.getAttribute("data-cat") === cat;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.classList.toggle("active", on);
    });
  }
  if (tabsEl && gridEl) {
    tabsEl.innerHTML = cats.map(function (c) {
      return '<button type="button" role="tab" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("");
    tabsEl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (b) renderMenu(b.getAttribute("data-cat"));
    });
    renderMenu("All");
  }

  /* ---------- flavors & toppings ---------- */
  var flavors = (menu.flavors || []).filter(visible).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  var flavorList = $("#flavor-list");
  var countEl = $("#flavor-count"); if (countEl && flavors.length) countEl.textContent = flavors.length;
  if (flavorList) {
    flavorList.innerHTML = flavors.map(function (f, idx) {
      return '<li class="flavor c' + (idx % 6) + '" data-name="' + esc(f.name.toLowerCase()) + '">' + esc(f.name) +
        (f.sugarFree ? ' <span class="tag tag-sf" title="Available sugar free">SF</span>' : "") +
        (f.dyeFree ? ' <span class="tag tag-df" title="Available dye free">DF</span>' : "") + "</li>";
    }).join("");
    var search = $("#flavor-search");
    if (search) search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      $all("li", flavorList).forEach(function (li) { li.hidden = q && li.getAttribute("data-name").indexOf(q) === -1; });
    });
  }
  var topList = $("#topping-list");
  if (topList) topList.innerHTML = (menu.toppings || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");

  /* ---------- hours ---------- */
  var hoursEl = $("#hours-list");
  if (hoursEl) hoursEl.innerHTML = (site.hours || []).map(function (h) {
    return "<div><dt>" + esc(h.days) + "</dt><dd>" + esc(h.time) + "</dd></div>";
  }).join("");

  /* ---------- schedule ---------- */
  var now = today();
  function seasonDays(s) {
    return (s.days || []).map(function (d) { return DAYS.indexOf(String(d).slice(0, 3)); }).filter(function (n) { return n >= 0; });
  }
  function nextSeasonDate(s, from) {
    var days = seasonDays(s), start = parseDate(s.from), end = parseDate(s.to);
    var d = new Date(Math.max(from.getTime(), start.getTime()));
    for (var i = 0; i < 8 && d <= end; i++) {
      if (days.indexOf(d.getDay()) !== -1) return d;
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    }
    return null;
  }
  function dayList(s) {
    var names = seasonDays(s).map(function (n) { return DAYS_LONG[n]; });
    if (names.length <= 1) return names.join("");
    return names.slice(0, -1).join(", ") + " & " + names[names.length - 1];
  }

  var seasons = (schedule.seasons || []).filter(visible).filter(function (s) { return parseDate(s.to) >= now; });
  var events = (schedule.events || []).filter(visible)
    .filter(function (e) { return parseDate(e.end || e.start) >= now; })
    .sort(function (a, b) { return parseDate(a.start) - parseDate(b.start); });

  function dirButton(address, label) {
    return address ? '<a class="btn btn-small" href="' + directionsUrl(address) + '" target="_blank" rel="noopener">' + (label || "Directions") + "</a>" : "";
  }
  function eventPlace(e) { return [e.city, e.private ? "" : e.address].filter(Boolean).join(" · "); }

  var schedEl = $("#schedule-list");
  if (schedEl) {
    var html = "";
    seasons.forEach(function (s) {
      html += '<article class="season-card">' +
        '<div class="season-badge">Every week</div>' +
        "<h3>" + esc(s.name) + "</h3>" +
        '<p class="when"><strong>' + esc(dayList(s)) + "</strong>, " + esc(s.time || "") + "</p>" +
        '<p class="muted">' + esc(fmtRange(parseDate(s.from), parseDate(s.to))) + (s.address ? " · " + esc(s.address) : "") + "</p>" +
        (s.note ? "<p>" + esc(s.note) + "</p>" : "") +
        dirButton(s.address) + "</article>";
    });
    var lastMonth = "";
    if (events.length) html += '<div class="event-list">';
    events.forEach(function (e) {
      var a = parseDate(e.start), b = parseDate(e.end || e.start);
      var m = MONTHS_LONG[a.getMonth()] + " " + a.getFullYear();
      if (m !== lastMonth) { html += '<h3 class="month">' + esc(m) + "</h3>"; lastMonth = m; }
      var live = a <= now && b >= now;
      html += '<article class="event' + (live ? " live" : "") + '">' +
        '<div class="event-date"><span class="mon">' + MONTHS[a.getMonth()] + '</span><span class="day">' + a.getDate() + (b > a ? "–" + b.getDate() : "") + "</span></div>" +
        '<div class="event-body"><h4>' + esc(e.name) + (live ? ' <span class="live-pill">Here now!</span>' : "") + "</h4>" +
        '<p class="muted">' + (e.private ? "Private event" : esc(eventPlace(e) || "Location TBA")) + (e.time && !e.private ? " · " + esc(e.time) : "") + "</p></div>" +
        (e.private ? "" : dirButton(e.address)) + "</article>";
    });
    if (events.length) html += "</div>";
    if (!seasons.length && !events.length) html = '<p class="empty">' + esc(schedule.emptyMessage || "New dates coming soon!") + "</p>";
    schedEl.innerHTML = html;
  }

  /* "Where are we now / next?" card in the hero */
  var nowCard = $("#now-card");
  if (nowCard) {
    var candidates = [];
    events.filter(function (e) { return !e.private; }).forEach(function (e) {
      candidates.push({ date: parseDate(e.start), end: parseDate(e.end || e.start), name: e.name, place: e.city || e.address, time: e.time, address: e.address });
    });
    seasons.forEach(function (s) {
      var d = nextSeasonDate(s, now);
      if (d) candidates.push({ date: d, end: d, name: s.name, place: [hb.city, hb.state].filter(Boolean).join(", "), time: s.time, address: s.address });
    });
    candidates.forEach(function (c) { if (c.date < now) c.date = now; });
    candidates.sort(function (a, b) { return a.date - b.date; });
    var c = candidates[0];
    if (c) {
      var isToday = c.date.getTime() === now.getTime();
      nowCard.innerHTML = '<span class="now-label">' + (isToday ? "📍 Find us today" : "📍 Next stop") + "</span>" +
        "<strong>" + esc(c.name) + "</strong>" +
        "<span>" + esc([isToday ? "" : fmtDay(c.date), c.place, c.time].filter(Boolean).join(" · ")) + "</span>" +
        '<a href="#schedule">Full schedule →</a>';
      nowCard.hidden = false;
    }
  }

  /* ---------- reviews ---------- */
  function stars(n) {
    var full = Math.round(Number(n) * 2) / 2, out = "";
    for (var i = 1; i <= 5; i++) out += '<span class="star' + (i <= full ? " on" : i - 0.5 === full ? " half" : "") + '">★</span>';
    return '<span class="stars" aria-label="' + esc(n) + ' out of 5 stars">' + out + "</span>";
  }
  var sumEl = $("#review-summary");
  if (sumEl && reviews.summary && reviews.summary.show && reviews.mode !== "widget") {
    sumEl.innerHTML = stars(reviews.summary.rating) + " <strong>" + esc(reviews.summary.rating) + "</strong> out of 5" +
      (reviews.summary.count ? " · " + esc(reviews.summary.count) + " reviews" : "") +
      (reviews.summary.source ? " on " + esc(reviews.summary.source) : "");
  }
  var revArea = $("#review-area");
  if (revArea) {
    if (reviews.mode === "widget" && reviews.widgetCode) {
      // Insert the widget code, and re-create any <script> tags so they run.
      var holder = document.createElement("div");
      holder.className = "review-widget";
      holder.innerHTML = reviews.widgetCode;
      $all("script", holder).forEach(function (old) {
        var s = document.createElement("script");
        Array.prototype.forEach.call(old.attributes, function (a) { s.setAttribute(a.name, a.value); });
        s.text = old.text;
        old.parentNode.replaceChild(s, old);
      });
      revArea.appendChild(holder);
    } else {
      revArea.innerHTML = '<div class="review-grid">' + (reviews.items || []).filter(visible).map(function (r) {
        var initial = esc(String(r.name || "?").charAt(0));
        return '<figure class="review-card">' + stars(r.stars || 5) +
          (r.title ? "<h3>" + esc(r.title) + "</h3>" : "") +
          "<blockquote>“" + esc(r.text) + "”</blockquote>" +
          '<figcaption><span class="avatar">' + initial + "</span><span><strong>" + esc(r.name) + "</strong>" +
          (r.source || r.date ? '<small>' + esc([r.source ? "via " + r.source : "", r.date].filter(Boolean).join(" · ")) + "</small>" : "") +
          "</span></figcaption></figure>";
      }).join("") + "</div>";
    }
  }
  var revActions = $("#review-actions");
  if (revActions) {
    revActions.innerHTML =
      (reviews.writeReviewLink ? '<a class="btn btn-primary" href="' + esc(reviews.writeReviewLink) + '" target="_blank" rel="noopener">Leave us a review</a>' : "") +
      (reviews.allReviewsLink ? ' <a class="btn btn-ghost" href="' + esc(reviews.allReviewsLink) + '" target="_blank" rel="noopener">Read all reviews</a>' : "");
  }

  /* ---------- gallery ---------- */
  var galEl = $("#gallery-grid");
  if (galEl) {
    var photos = gallery.filter(visible);
    if (!photos.length) { var gs = $("#gallery"); if (gs) gs.hidden = true; }
    galEl.innerHTML = photos.map(function (p, i) {
      return '<button type="button" class="gal-item" data-i="' + i + '"><img src="assets/images/photos/' + esc(p.file) + '" alt="' + esc(p.caption) + '" loading="lazy"></button>';
    }).join("");
    var dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.innerHTML = '<button type="button" class="lb-close" aria-label="Close">×</button><img alt=""><p></p>';
    document.body.appendChild(dlg);
    galEl.addEventListener("click", function (e) {
      var b = e.target.closest(".gal-item"); if (!b) return;
      var p = photos[+b.getAttribute("data-i")];
      $("img", dlg).src = "assets/images/photos/" + p.file;
      $("img", dlg).alt = p.caption || "";
      $("p", dlg).textContent = p.caption || "";
      if (dlg.showModal) dlg.showModal(); else window.open($("img", dlg).src);
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest(".lb-close")) dlg.close(); });
  }

  /* ---------- story ---------- */
  var storyEl = $("#story-text");
  if (storyEl && site.story) storyEl.innerHTML = (site.story.paragraphs || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");

  /* ---------- booking ---------- */
  if (site.booking && site.booking.show === false) { var bk = $("#book"); if (bk) bk.hidden = true; }

  /* ---------- social ---------- */
  var ICONS = {
    facebook: '<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>',
    instagram: '<path d="M12 7.3A4.7 4.7 0 1012 16.7 4.7 4.7 0 0012 7.3zm0 7.7a3 3 0 110-6 3 3 0 010 6zm6-7.9a1.1 1.1 0 11-2.2 0 1.1 1.1 0 012.2 0zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zm-2.1 9.7a3.3 3.3 0 01-1.8 1.8c-1.3.5-4.3.4-5.7.4s-4.4.1-5.7-.4a3.3 3.3 0 01-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7A3.3 3.3 0 016.3 4.5c1.3-.5 4.3-.4 5.7-.4s4.4-.1 5.7.4a3.3 3.3 0 011.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7z"/>',
    x: '<path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.3l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>',
    tiktok: '<path d="M16.6 5.8A4.3 4.3 0 0115.5 3h-3.1v12.4a2.6 2.6 0 11-1.8-2.5V9.7a5.8 5.8 0 105 5.7V9.1a7.4 7.4 0 004.3 1.4V7.4a4.3 4.3 0 01-3.3-1.6z"/>',
    youtube: '<path d="M23 7.2a3 3 0 00-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 001 7.2 31 31 0 00.5 12 31 31 0 001 16.8a3 3 0 002.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 002.1-2.1 31 31 0 00.5-4.8 31 31 0 00-.5-4.8zM9.7 15V9l5.8 3-5.8 3z"/>',
  };
  var socEl = $("#social-links");
  if (socEl) {
    var soc = site.social || {};
    socEl.innerHTML = Object.keys(ICONS).filter(function (k) { return soc[k]; }).map(function (k) {
      return '<a href="' + esc(soc[k]) + '" target="_blank" rel="noopener" aria-label="' + k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[k] + "</svg></a>";
    }).join("");
  }

  /* ---------- search engine data (Google business info) ---------- */
  try {
    var ld = {
      "@context": "https://schema.org",
      "@type": "IceCreamShop",
      name: site.businessName,
      description: site.seo && site.seo.description,
      url: site.seo && site.seo.url,
      telephone: site.phone,
      email: site.email,
      image: (site.seo && site.seo.url ? site.seo.url : "") + "/assets/images/photos/truck-crowd.jpg",
      address: { "@type": "PostalAddress", streetAddress: hb.street, addressLocality: hb.city, addressRegion: hb.state, postalCode: hb.zip, addressCountry: "US" },
      sameAs: Object.keys(site.social || {}).map(function (k) { return site.social[k]; }).filter(Boolean),
    };
    var ldEl = document.createElement("script");
    ldEl.type = "application/ld+json";
    ldEl.text = JSON.stringify(ld);
    document.head.appendChild(ldEl);
  } catch (err) { /* not critical */ }

  /* ---------- mobile nav ---------- */
  var toggle = $(".nav-toggle"), nav = $("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      document.body.classList.toggle("nav-open", !open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { toggle.setAttribute("aria-expanded", "false"); document.body.classList.remove("nav-open"); }
    });
  }
})();
