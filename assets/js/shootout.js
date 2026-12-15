/* =====================================================================
   Sno Biz Shootout — the hockey game in the top banner.
   ---------------------------------------------------------------------
   Settings (prize code, jersey number, number of shots, wording) live in
   content/game.js. You normally DON'T need to edit this file.

   How it plays: you slap-shot scoops of ice cream at the net. The
   direction of the swipe aims the scoop and the speed of the swipe sets
   how hard it goes. The penguin goalie slides back and forth and reacts
   to each shot. A goal splats in the net; a save splats on the penguin.
   All the art is drawn in code: no images, no outside requests.
   ===================================================================== */
(function () {
  "use strict";

  var D = window.SNOBIZ || {};
  var G = D.game;
  var art = document.querySelector(".hero-art");
  if (!G || G.show === false || !art) return;
  var canvas = document.createElement("canvas");
  if (!canvas.getContext) return;

  /* ---------- settings ---------- */
  var SHOTS = Math.max(1, Math.min(6, Math.round(+G.shots) || 5));
  var TO_WIN = Math.max(1, Math.min(SHOTS, Math.round(+G.goalsToWin) || 3));
  var prize = G.prize || {};
  var jersey = String(G.jerseyNumber == null ? "" : G.jerseyNumber).slice(0, 3);
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- rink layout (in "rink units": the rink is 400 × 400) ---------- */
  var W = 400, H = 400;
  var NET_L = 110, NET_R = 290, GOAL_Y = 212, CROSS_Y = 126; // net mouth
  var PLANE_Y = 220;                 // where the penguin stands (each shot is checked here)
  var START_X = 200, START_Y = 358;    // where each scoop starts
  var PS = 1.1;                      // penguin size
  var PAD_REACH = 28;                // how far the penguin covers either side of its middle
  var FLAVORS = ["#ff8fb8", "#8ee6c4", "#8b5a3c", "#fff1c9", "#5ab8ff", "#c9a2ff"];
  var FONT = "Fredoka, 'Trebuchet MS', sans-serif";

  /* ---------- helpers ---------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function sizeAt(y) { return lerp(7, 20, clamp((y - 170) / (START_Y - 170), 0, 1.15)); }

  /* ---------- page parts ---------- */
  var SCOOP_ICON = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 13h10l-5 10z" opacity=".6"/><path d="M4.5 12.5a7.5 7.5 0 0115 0c0 .8-.6 1.3-1.3 1.3-.6 0-1 .5-1.2 1.1-.2.6-.7 1-1.3 1s-1.1-.4-1.3-1c-.2-.6-.7-1-1.4-1s-1.2.4-1.4 1c-.2.6-.7 1-1.3 1s-1.1-.4-1.3-1c-.2-.6-.6-1.1-1.2-1.1-.7 0-1.3-.5-1.3-1.3z"/></svg>';

  var rink = el("div", "rink");
  rink.hidden = true;
  canvas.className = "rink-canvas";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", (G.title || "Shootout") +
    ": swipe toward the net to shoot. With a keyboard, use the left and right arrows to aim and the space bar to shoot.");
  var hud = el("div", "rink-hud", '<span class="rink-goals">Goals <b>0</b></span><span class="rink-dots"></span>');
  hud.setAttribute("aria-hidden", "true");
  var closeBtn = el("button", "rink-close", "&times;");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close the game");
  var panel = el("div", "rink-panel");
  panel.hidden = true;
  var live = el("p", "sr-only");
  live.setAttribute("aria-live", "polite");
  rink.appendChild(canvas);
  rink.appendChild(hud);
  rink.appendChild(panel);
  rink.appendChild(live);
  if (!G.rinkFirst) rink.appendChild(closeBtn);
  art.appendChild(rink);

  var launch = el("button", "rink-launch", SCOOP_ICON + "<span>" + esc(G.buttonText || "Take a shot!") + "</span>");
  launch.type = "button";
  if (!G.rinkFirst) art.appendChild(launch);

  var goalsEl = hud.querySelector("b");
  var dotsEl = hud.querySelector(".rink-dots");

  function directionsHref() {
    var a = document.querySelector(".js-directions");
    return a && /^https?:/.test(a.href) ? a.href : "#find-us";
  }

  /* ---------- game state ---------- */
  var S;
  function newGame() {
    S = {
      mode: "aim", shot: 0, goals: 0, results: [], t: S ? S.t : 0,
      gx: 200, gv: 0, lean: 0, wobble: 0, pose: "", poseT: 0, w: rand(1.6, 2.1),
      ball: newBall(0),
      pSplats: [], wSplats: [],
      shotT: 0, react: 0, guess: 200, gspeed: 0, betweenT: 0,
      drag: null, aimX: null, keyAim: 200, usingKeys: false,
      fx: [], bits: [], light: 0, ripple: 0, rippleX: 200, kick: 0,
      hint: 1,
    };
    renderHud();
  }

  // The scoop being shot. h = how high it is off the ice.
  function newBall(n) {
    return { x: START_X, y: START_Y, vx: 0, vy: 0, h: 0, arc: 0, state: "rest", fade: 1, color: FLAVORS[n % FLAVORS.length] };
  }

  function renderHud() {
    goalsEl.textContent = S.goals;
    var html = "";
    for (var i = 0; i < SHOTS; i++) {
      var r = S.results[i];
      html += '<i class="' + (r === true ? "hit" : r === false ? "miss" : "") + '"></i>';
    }
    dotsEl.innerHTML = html;
  }

  /* ---------- canvas sizing ---------- */
  var ctx = canvas.getContext("2d");
  var bg = document.createElement("canvas");
  var scale = 1;
  function resize() {
    var cssW = canvas.clientWidth || 360;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var px = Math.round(cssW * dpr);
    if (canvas.width !== px) {
      canvas.width = canvas.height = px;
      bg.width = bg.height = px;
      scale = px / W;
      drawBackground();
    }
  }

  /* ---------- the rink (drawn once, then reused) ---------- */
  function drawBackground() {
    var c = bg.getContext("2d");
    c.setTransform(scale, 0, 0, scale, 0, 0);
    // ice
    var ice = c.createLinearGradient(0, 0, 0, H);
    ice.addColorStop(0, "#d7ecfb");
    ice.addColorStop(1, "#f6fbff");
    c.fillStyle = ice;
    c.fillRect(0, 0, W, H);
    // skate scratches
    c.strokeStyle = "rgba(255,255,255,.75)";
    c.lineWidth = 1.2;
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 26; i++) {
      var x = rnd() * W, y = 70 + rnd() * (H - 80), l = 20 + rnd() * 50, a = rnd() * 0.6 - 0.3;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l / 2, y + Math.sin(a) * l, x + l, y + Math.sin(a) * l * 0.4);
      c.stroke();
    }
    // glass + crowd glow
    var glass = c.createLinearGradient(0, 0, 0, 26);
    glass.addColorStop(0, "#2f6bff");
    glass.addColorStop(1, "#7fb6ff");
    c.fillStyle = glass;
    c.fillRect(0, 0, W, 26);
    c.fillStyle = "rgba(255,255,255,.25)";
    c.beginPath(); c.moveTo(40, 0); c.lineTo(66, 0); c.lineTo(50, 26); c.lineTo(24, 26); c.fill();
    c.beginPath(); c.moveTo(300, 0); c.lineTo(312, 0); c.lineTo(296, 26); c.lineTo(284, 26); c.fill();
    // boards with ads
    c.fillStyle = "#ffffff";
    c.fillRect(0, 26, W, 22);
    c.fillStyle = "#ffd23f";
    c.fillRect(0, 48, W, 5);
    c.fillStyle = "rgba(16,35,63,.12)";
    c.fillRect(0, 53, W, 2);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "700 13px " + FONT;
    c.fillStyle = "#0b5fc4"; c.fillText("SNO BIZ", 56, 38);
    c.fillStyle = "#d6006b"; c.fillText("KODAK, TN", 312, 38);
    c.fillStyle = "rgba(16,35,63,.15)";
    c.fillRect(112, 28, 2, 18); c.fillRect(262, 28, 2, 18);
    // face-off circles
    c.strokeStyle = "rgba(214,0,60,.55)";
    c.lineWidth = 3;
    [[52, 290], [348, 290]].forEach(function (p) {
      c.beginPath(); c.ellipse(p[0], p[1], 44, 26, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = "rgba(214,0,60,.65)";
      c.beginPath(); c.ellipse(p[0], p[1], 6, 4, 0, 0, Math.PI * 2); c.fill();
    });
    // blue line
    c.fillStyle = "rgba(26,140,255,.55)";
    c.fillRect(0, 332, W, 9);
    // goal line
    c.fillStyle = "rgba(214,0,60,.7)";
    c.fillRect(0, GOAL_Y - 1, W, 3);
    // crease
    c.fillStyle = "rgba(26,140,255,.28)";
    c.strokeStyle = "rgba(214,0,60,.7)";
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(200, GOAL_Y, 74, 32, 0, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    // shadow under the net
    c.fillStyle = "rgba(16,35,63,.12)";
    c.beginPath(); c.ellipse(200, GOAL_Y - 4, 98, 12, 0, 0, Math.PI * 2); c.fill();
  }

  /* ---------- drawing pieces ---------- */
  function drawNetBack(c) {
    var rip = S.ripple;
    // back panel mesh
    c.save();
    c.beginPath();
    c.moveTo(NET_L, GOAL_Y); c.lineTo(NET_L + 14, GOAL_Y - 14); c.lineTo(NET_L + 14, CROSS_Y + 12); c.lineTo(NET_R - 14, CROSS_Y + 12); c.lineTo(NET_R - 14, GOAL_Y - 14); c.lineTo(NET_R, GOAL_Y);
    c.lineTo(NET_R, CROSS_Y); c.lineTo(NET_L, CROSS_Y); c.closePath();
    c.fillStyle = "rgba(255,255,255,.55)";
    c.fill();
    c.clip();
    c.strokeStyle = "rgba(120,140,170,.55)";
    c.lineWidth = 1;
    var i, off;
    for (i = NET_L - 40; i < NET_R + 40; i += 9) {
      off = rip ? Math.sin((i - S.rippleX) / 9 + S.t * 30) * rip * 6 * Math.exp(-Math.abs(i - S.rippleX) / 50) : 0;
      c.beginPath(); c.moveTo(i, CROSS_Y); c.lineTo(i + 30 + off, GOAL_Y); c.stroke();
      c.beginPath(); c.moveTo(i + 30, CROSS_Y); c.lineTo(i + off, GOAL_Y); c.stroke();
    }
    c.restore();
    // base of the net
    c.strokeStyle = "#e8eef6";
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(NET_L, GOAL_Y); c.quadraticCurveTo(200, GOAL_Y - 22, NET_R, GOAL_Y); c.stroke();
  }

  function drawNetFront(c) {
    c.lineCap = "round";
    c.strokeStyle = "#7a0d22";
    c.lineWidth = 8;
    c.beginPath(); c.moveTo(NET_L, GOAL_Y); c.lineTo(NET_L, CROSS_Y); c.lineTo(NET_R, CROSS_Y); c.lineTo(NET_R, GOAL_Y); c.stroke();
    c.strokeStyle = "#e0123a";
    c.lineWidth = 5.5;
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,.5)";
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(NET_L - 1, GOAL_Y - 4); c.lineTo(NET_L - 1, CROSS_Y + 1); c.lineTo(NET_R - 2, CROSS_Y - 1); c.stroke();
    c.lineCap = "butt";
  }

  function drawGoalLight(c) {
    var on = S.light > 0 && (Math.floor(S.light * 8) % 2 === 0 || reduceMotion);
    c.fillStyle = "#10233f";
    c.fillRect(186, 0, 28, 6);
    c.fillStyle = on ? "#ff2d2d" : "#8a2b3a";
    c.beginPath(); c.arc(200, 6, 9, Math.PI, 0); c.fill();
    if (on) {
      var g = c.createRadialGradient(200, 6, 2, 200, 6, 70);
      g.addColorStop(0, "rgba(255,60,60,.55)");
      g.addColorStop(1, "rgba(255,60,60,0)");
      c.fillStyle = g;
      c.fillRect(120, 0, 160, 80);
    }
  }

  function drawScoop(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, Math.PI * 0.95, Math.PI * 0.05);
    // drippy bottom edge
    var n = 4, w = (r * 2) / n;
    for (var i = 0; i < n; i++) {
      var cx = x + r - w * (i + 0.5);
      c.arc(cx, y + r * 0.22, w / 2, 0, Math.PI);
    }
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(255,255,255,.45)";
    c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.2, -0.5, 0, Math.PI * 2); c.fill();
    if (color === "#fff1c9" || color === "#8b5a3c") { // sprinkles on vanilla & chocolate
      var sp = ["#ff2d8a", "#1a8cff", "#7ed321", "#ffd23f"];
      for (var k = 0; k < 4; k++) {
        c.fillStyle = sp[k];
        c.save(); c.translate(x - r * 0.5 + k * r * 0.35, y - r * 0.05 + (k % 2) * r * 0.3); c.rotate(k * 0.9);
        c.fillRect(-2.2, -0.9, 4.4, 1.8); c.restore();
      }
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // The Sno Biz penguin in goalie gear, facing the shooter.
  function drawPenguin(c) {
    var x = S.gx, base = PLANE_Y + 2;
    var breathe = reduceMotion ? 0 : Math.sin(S.t * 3) * 1.2;
    var cheer = S.pose === "save" ? Math.min(1, S.poseT * 4) : 0;
    var oops = S.pose === "goal" ? Math.min(1, S.poseT * 4) : 0;
    // shadow
    c.fillStyle = "rgba(16,35,63,.22)";
    c.beginPath(); c.ellipse(x, base, 44, 9, 0, 0, Math.PI * 2); c.fill();
    c.save();
    c.translate(x, base);
    c.rotate(S.lean + oops * Math.sin(S.t * 18) * 0.05);
    c.scale(PS, PS);

    // skates
    c.fillStyle = "#10233f";
    roundRect(c, -27, -8, 22, 7, 3); c.fill();
    roundRect(c, 5, -8, 22, 7, 3); c.fill();
    c.fillStyle = "#c9d6e8";
    c.fillRect(-27, -2, 22, 2); c.fillRect(5, -2, 22, 2);
    // leg pads
    [-26, 4].forEach(function (px) {
      c.fillStyle = "#ffffff";
      roundRect(c, px, -52, 22, 46, 7); c.fill();
      c.strokeStyle = "#10233f"; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = "#ff2d8a";
      c.fillRect(px + 2, -40, 18, 4);
      c.fillStyle = "#1a8cff";
      c.fillRect(px + 2, -26, 18, 4);
    });
    // body
    c.fillStyle = "#16182a";
    c.beginPath(); c.ellipse(0, -78 + breathe * 0.5, 30, 32, 0, 0, Math.PI * 2); c.fill();
    // jersey
    c.fillStyle = "#1a8cff";
    c.beginPath();
    c.moveTo(-26, -103 + breathe); c.quadraticCurveTo(0, -110 + breathe, 26, -103 + breathe);
    c.lineTo(38, -88 + breathe); c.lineTo(30, -80); c.lineTo(27, -52); c.quadraticCurveTo(0, -46, -27, -52);
    c.lineTo(-30, -80); c.lineTo(-38, -88 + breathe); c.closePath();
    c.fill();
    c.fillStyle = "#ff2d8a"; c.fillRect(-27, -62, 54, 5);
    c.fillStyle = "#ffd23f"; c.fillRect(-27, -57, 54, 2.5);
    if (jersey) {
      c.font = "700 " + (jersey.length > 2 ? 16 : 21) + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 3; c.strokeStyle = "#d6006b"; c.strokeText(jersey, 0, -80 + breathe * 0.5);
      c.fillStyle = "#ffffff"; c.fillText(jersey, 0, -80 + breathe * 0.5);
    }
    // goalie stick (blade along the ice) + blocker on the viewer's left
    c.fillStyle = "#10233f";
    c.save(); c.translate(-40, -78); c.rotate(-0.08);
    c.fillRect(-3, 0, 6, 66); c.restore();
    roundRect(c, -44, -14, 48, 8, 3); c.fill();
    c.fillStyle = "#ff2d8a"; c.fillRect(-36, -13, 10, 6);
    c.fillStyle = "#ffffff";
    roundRect(c, -52, -96, 20, 26, 5); c.fill();
    c.strokeStyle = "#10233f"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#1a8cff"; c.fillRect(-49, -88, 14, 4);
    // catching glove on the viewer's right (it goes up on a save)
    var gy = -82 - cheer * 32;
    c.fillStyle = "#16182a";
    c.beginPath(); c.moveTo(28, -96); c.quadraticCurveTo(40, -90 - cheer * 10, 40, gy + 6); c.lineTo(32, gy + 8); c.quadraticCurveTo(28, -88, 22, -90); c.fill();
    c.fillStyle = "#ff2d8a";
    c.beginPath(); c.arc(42, gy, 14, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffd6e8";
    c.beginPath(); c.arc(44, gy - 2, 7, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#10233f"; c.lineWidth = 1.5;
    c.beginPath(); c.arc(42, gy, 14, 0, Math.PI * 2); c.stroke();
    // head
    var hy = -114 + breathe;
    c.fillStyle = "#16182a";
    c.beginPath(); c.arc(0, hy, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(-7, hy - 1, 9, 0, Math.PI * 2); c.arc(7, hy - 1, 9, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(0, hy + 8, 12, 9, 0, 0, Math.PI * 2); c.fill();
    // pink shades
    c.fillStyle = "#ff2d8a";
    roundRect(c, -16, hy - 7, 14, 9, 3); c.fill();
    roundRect(c, 2, hy - 7, 14, 9, 3); c.fill();
    c.fillStyle = "#10233f"; c.fillRect(-3, hy - 5, 6, 2);
    c.fillRect(-22, hy - 5, 7, 2); c.fillRect(15, hy - 5, 7, 2);
    c.fillStyle = "rgba(255,255,255,.75)";
    c.fillRect(-13, hy - 5, 3, 2); c.fillRect(5, hy - 5, 3, 2);
    // beak (opens wide when a goal goes in)
    c.fillStyle = "#ffa31a";
    c.beginPath(); c.moveTo(-7, hy + 4); c.lineTo(7, hy + 4); c.lineTo(0, hy + 12 + oops * 2); c.closePath(); c.fill();
    if (oops) {
      c.fillStyle = "#d6006b";
      c.beginPath(); c.moveTo(-5, hy + 9); c.lineTo(5, hy + 9); c.lineTo(0, hy + 13 + oops * 4); c.closePath(); c.fill();
    }
    // ice cream splattered all over the penguin from its saves
    S.pSplats.forEach(function (sp) { drawSplat(c, sp, breathe); });
    c.restore();
  }

  // A splat of ice cream on something upright (the penguin, the net, the boards).
  function makeSplat(x, y, r, color) {
    var blobs = [], drips = [];
    for (var i = 0; i < 7; i++) {
      var a = (i / 7) * Math.PI * 2 + rand(-0.3, 0.3), d = r * rand(0.75, 1.15);
      blobs.push([Math.cos(a) * d, Math.sin(a) * d * 0.85, r * rand(0.28, 0.5)]);
    }
    for (var k = 0; k < 3; k++) drips.push([rand(-r * 0.7, r * 0.7), r * rand(0.6, 1.4), r * rand(0.16, 0.26)]);
    return { x: x, y: y, r: r, color: color, blobs: blobs, drips: drips, age: 0 };
  }
  function drawSplat(c, sp, dy) {
    var y = sp.y + (dy || 0), grow = Math.min(1, sp.age * 8), drip = Math.min(1, sp.age * 0.8);
    c.fillStyle = sp.color;
    c.beginPath(); c.arc(sp.x, y, sp.r * 0.8 * grow, 0, Math.PI * 2); c.fill();
    sp.blobs.forEach(function (b) {
      c.beginPath(); c.arc(sp.x + b[0] * grow, y + b[1] * grow, b[2] * grow, 0, Math.PI * 2); c.fill();
    });
    sp.drips.forEach(function (d) {
      var len = d[1] * drip;
      c.fillRect(sp.x + d[0] - d[2], y, d[2] * 2, len);
      c.beginPath(); c.arc(sp.x + d[0], y + len, d[2] * 1.15, 0, Math.PI * 2); c.fill();
    });
    c.fillStyle = "rgba(255,255,255,.45)";
    c.beginPath(); c.ellipse(sp.x - sp.r * 0.3, y - sp.r * 0.3, sp.r * 0.28 * grow, sp.r * 0.16 * grow, -0.5, 0, Math.PI * 2); c.fill();
  }

  // The scoop of ice cream you're shooting, with its shadow on the ice.
  function drawBall(c, b) {
    if (b.fade <= 0) return;
    var r = sizeAt(b.y) * 0.9;
    c.globalAlpha = b.fade;
    c.fillStyle = "rgba(16,35,63," + (0.25 - Math.min(0.15, b.h / 600)) + ")";
    c.beginPath(); c.ellipse(b.x, b.y + r * 0.55, r * (1 - Math.min(0.4, b.h / 250)), r * 0.35, 0, 0, Math.PI * 2); c.fill();
    c.save();
    c.translate(b.x, b.y - b.h);
    if (b.state === "fly" && !reduceMotion) c.rotate(S.shotT * 9);
    drawScoop(c, 0, 0, r, b.color);
    c.restore();
    c.globalAlpha = 1;
  }

  // The shooter's stick at the bottom of the rink (you!)
  function drawStick(c) {
    var k = S.kick;
    var dx = S.drag ? clamp((S.drag.x - S.drag.sx) * 0.15, -20, 20) : 0;
    var dy = S.drag ? 8 : 0;
    var lift = Math.sin(k * Math.PI) * 30;
    c.save();
    c.globalAlpha = S.ball.state === "rest" || k > 0 ? 1 : 0.9;
    c.translate(dx, dy - lift);
    c.lineCap = "round";
    c.strokeStyle = "#8a5a2b"; c.lineWidth = 12;
    c.beginPath(); c.moveTo(236, 380); c.lineTo(330, 440); c.stroke();
    c.strokeStyle = "#10233f"; c.lineWidth = 13;
    c.beginPath(); c.moveTo(168, 384); c.quadraticCurveTo(200, 388, 238, 380); c.stroke();
    c.strokeStyle = "#ff2d8a"; c.lineWidth = 9; c.setLineDash([5, 3]);
    c.beginPath(); c.moveTo(182, 386); c.quadraticCurveTo(205, 388, 226, 383); c.stroke();
    c.setLineDash([]);
    c.lineCap = "butt";
    c.restore();
  }

  function drawAim(c) {
    var tx = aimTarget();
    if (tx == null) return;
    var y1 = PLANE_Y - 6;
    c.save();
    c.strokeStyle = "rgba(214,0,107,.75)";
    c.lineWidth = 3;
    c.setLineDash([2, 9]);
    c.lineCap = "round";
    c.beginPath(); c.moveTo(START_X, START_Y - 14); c.lineTo(tx, y1); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = "rgba(214,0,107,.9)";
    c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(tx, y1, 11, 5, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  function drawHint(c) {
    if (S.mode !== "aim" || S.drag || S.hint <= 0) return;
    var a = Math.min(1, S.hint) * (0.9 + 0.1 * Math.sin(S.t * 4));
    var bob = reduceMotion ? 0 : Math.sin(S.t * 4) * 4;
    c.save();
    c.globalAlpha = a;
    c.fillStyle = "rgba(16,35,63,.78)";
    roundRect(c, 108, 272 + bob, 184, 34, 17); c.fill();
    c.fillStyle = "#ffffff";
    c.font = "700 16px " + FONT;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(S.usingKeys ? "← → aim · Space shoots" : "Swipe toward the net ↑", 200, 290 + bob);
    c.restore();
  }

  function drawFx(c) {
    S.bits.forEach(function (b) {
      c.fillStyle = b.color;
      c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
      c.fillRect(-3, -1.2, 6, 2.4);
      c.restore();
    });
    S.fx.forEach(function (f) {
      var p = 1 - f.life / f.max;
      var s = Math.min(1, p * 5) * (1 + (1 - Math.min(1, p * 5)) * 0.4);
      c.save();
      c.globalAlpha = Math.min(1, f.life * 3);
      c.translate(f.x, f.y - p * 18);
      c.scale(s, s);
      c.font = "700 " + f.size + "px " + FONT;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.lineJoin = "round";
      c.lineWidth = 7; c.strokeStyle = "#10233f"; c.strokeText(f.text, 0, 0);
      c.fillStyle = f.color; c.fillText(f.text, 0, 0);
      c.restore();
    });
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawGoalLight(ctx);
    drawNetBack(ctx);
    S.wSplats.forEach(function (sp) { if (!sp.front) drawSplat(ctx, sp); });
    var p = S.ball;
    var behind = p.y < PLANE_Y && p.state !== "rest";
    if (behind) drawBall(ctx, p);
    drawNetFront(ctx);
    S.wSplats.forEach(function (sp) { if (sp.front) drawSplat(ctx, sp); });
    drawPenguin(ctx);
    drawFx(ctx);
    if (S.mode === "aim") drawAim(ctx);
    if (!behind) drawBall(ctx, p);
    drawStick(ctx);
    drawHint(ctx);
  }

  /* ---------- game logic ---------- */
  function say(text, color, x, y, size) {
    S.fx.push({ text: text, color: color, x: x == null ? 200 : x, y: y == null ? PLANE_Y + 48 : y, size: size || 44, life: 1.1, max: 1.1 });
  }

  function aimTarget() {
    if (S.drag && S.drag.ok) return S.drag.tx;
    if (S.usingKeys) return S.keyAim;
    return null;
  }

  // Where a swipe points at the penguin's line, and how hard it was.
  function readSwipe(d) {
    var dx = d.x - d.sx, dy = d.y - d.sy;
    if (dy > -14 || Math.abs(dx) > -dy * 2.2) return null;
    var tx = clamp(START_X + (dx / -dy) * (START_Y - PLANE_Y), 20, 380);
    // speed = distance covered in the last ~120 ms of the swipe
    var pts = d.pts, last = pts[pts.length - 1], first = pts[0];
    for (var i = pts.length - 1; i >= 0; i--) { first = pts[i]; if (last.t - pts[i].t > 120) break; }
    var ms = Math.max(16, last.t - first.t);
    var dist = Math.hypot(last.x - first.x, last.y - first.y);
    return { tx: tx, power: dist / ms };
  }

  function shoot(tx, power) {
    var speed = clamp(220 + power * 480, 280, 760);
    var vx = tx - START_X, vy = PLANE_Y - START_Y, len = Math.hypot(vx, vy);
    S.ball.vx = (vx / len) * speed;
    S.ball.vy = (vy / len) * speed;
    S.ball.state = "fly";
    S.ball.arc = rand(60, 170);   // how high the scoop flies (so it can hit pads, jersey or face)
    S.mode = "flight";
    S.shotT = 0;
    S.kick = 1;
    S.hint = 0;
    S.drag = null;
    // the penguin reads the shot: gets quicker as it gets mad
    S.react = 0.17 - S.shot * 0.006;
    S.gspeed = 190 + S.goals * 25 + S.shot * 8;
    S.guess = clamp(tx + rand(-14, 14), NET_L + 26, NET_R - 26);
    setLive(false);
  }

  function resolve(kind) {
    var p = S.ball;
    var hy = PLANE_Y - p.h;          // where the scoop is on screen when it gets there
    var r = sizeAt(PLANE_Y) * 0.9;
    S.shot++;
    if (kind === "goal") {
      S.goals++;
      S.results.push(true);
      p.state = "in";
      S.light = 1.6;
      S.ripple = 1;
      S.rippleX = p.x;
      S.pose = "goal"; S.poseT = 0;
      say("GOAL!", "#ffd23f", 200, PLANE_Y + 40, 54);
      live.textContent = "Goal! " + S.goals + " goals on " + S.shot + " shots.";
    } else {
      S.results.push(false);
      if (kind === "save") {
        // splat! right on the penguin, wherever the scoop hit
        S.pSplats.push(makeSplat((p.x - S.gx) / PS, -(p.h + 4) / PS, r * 1.7, p.color));
        S.pose = "save"; S.poseT = 0;
        S.wobble = 1;
        p.fade = 0; p.state = "gone";
        burst(p.x, hy, p.color, 12);
        say(["SPLAT!", "SAVE!", "DENIED!", "BRAIN FREEZE!", "STOPPED!", "SAVE!"][(S.shot - 1) % 6], "#ffffff");
      } else if (kind === "post") {
        S.wSplats.push(makeSplat(p.x < 200 ? NET_L : NET_R, hy, r, p.color));
        S.wSplats[S.wSplats.length - 1].front = true;
        p.fade = 0; p.state = "gone";
        burst(p.x, hy, p.color, 10);
        S.wobble = 1.4;
        say("DING!", "#ffd23f");
      } else {
        p.state = "wide";
        say("WIDE!", "#ffffff");
      }
      live.textContent = "No goal. " + S.goals + " goals on " + S.shot + " shots.";
    }
    S.betweenT = 1.25;
    renderHud();
  }

  function burst(x, y, color, n) {
    var cols = [color, "#ff2d8a", "#1a8cff", "#ffd23f", "#7ed321"];
    for (var i = 0; i < n; i++) {
      S.bits.push({ x: x, y: y, vx: rand(-160, 160), vy: rand(-220, -60), rot: rand(0, 6), vr: rand(-10, 10), life: rand(0.6, 1.1), color: cols[i % cols.length] });
    }
  }

  function updateGoalie(dt) {
    var target, maxV;
    if (S.mode === "flight" && S.ball.state === "fly") {
      if (S.shotT > S.react) { target = S.guess; maxV = S.gspeed; }
      else { target = S.gx; maxV = 0; }
    } else if (S.mode === "flight") {
      target = S.gx; maxV = 40;
    } else {
      // sliding back and forth across the crease
      target = 200 + 46 * Math.sin(S.t * S.w) + 14 * Math.sin(S.t * S.w * 2.7 + 1);
      maxV = 95 + S.goals * 12;
    }
    target = clamp(target, NET_L + 26, NET_R - 26);
    var step = clamp(target - S.gx, -maxV * dt, maxV * dt);
    S.gx += step;
    S.gv = dt ? step / dt : 0;
    var wantLean = clamp(S.gv / 300, -1, 1) * 0.22;
    S.lean += (wantLean - S.lean) * Math.min(1, dt * 10);
  }

  function update(dt) {
    S.t += dt;
    if (S.hint > 0 && S.mode === "aim" && S.shot > 0) S.hint -= dt * 0.5;
    S.kick = Math.max(0, S.kick - dt * 3.5);
    S.light = Math.max(0, S.light - dt);
    S.ripple = Math.max(0, S.ripple - dt * 1.4);
    S.wobble = Math.max(0, S.wobble - dt * 1.5);
    if (S.pose) { S.poseT += dt; if (S.poseT > 1.1) S.pose = ""; }

    updateGoalie(dt);

    var p = S.ball;
    if (S.mode === "flight") {
      S.shotT += dt;
      var py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.state === "fly") {
        // the scoop arcs up through the air on its way to the net
        var prog = clamp((START_Y - p.y) / (START_Y - PLANE_Y), 0, 1);
        p.h = Math.sin(prog * Math.PI * 0.75) * p.arc;
      }
      if (p.state === "fly" && p.y <= PLANE_Y) {
        // reached the penguin: what happened?
        var t = (py - PLANE_Y) / (py - p.y);
        var x = lerp(p.x - p.vx * dt, p.x, t);
        var r = sizeAt(PLANE_Y) * 0.5;
        if (x < NET_L - 6 || x > NET_R + 6) resolve("wide");
        else if (Math.abs(x - NET_L) < 6 || Math.abs(x - NET_R) < 6) resolve("post");
        else if (Math.abs(x - S.gx) < PAD_REACH + r) resolve("save");
        else resolve("goal");
      } else if (p.state === "in") {
        // into the back of the net: splat on the mesh
        p.x = clamp(p.x, NET_L + 16, NET_R - 16);
        if (p.y < GOAL_Y - 18) {
          var hit = clamp(p.y - p.h, CROSS_Y + 16, GOAL_Y - 10);
          S.wSplats.push(makeSplat(p.x, hit, sizeAt(p.y) * 1.5, p.color));
          burst(p.x, hit, p.color, 8);
          p.vx = p.vy = 0; p.fade = 0; p.state = "gone";
        }
      } else if (p.state === "wide") {
        // over the boards side: splat on the glass
        if (p.y < 58 || p.x < 8 || p.x > 392) {
          var wy = clamp(p.y - p.h, 14, 44);
          S.wSplats.push(makeSplat(clamp(p.x, 14, 386), wy, sizeAt(p.y) * 1.1, p.color));
          burst(clamp(p.x, 14, 386), wy, p.color, 8);
          p.vx = p.vy = 0; p.fade = 0; p.state = "gone";
        }
      }
      if (p.state !== "fly") {
        S.betweenT -= dt;
        if (S.betweenT <= 0) nextShot();
      }
    }

    S.pSplats.forEach(function (sp) { sp.age += dt; });
    S.wSplats.forEach(function (sp) { sp.age += dt; });
    S.bits = S.bits.filter(function (b) {
      b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.life -= dt;
      return b.life > 0;
    });
    S.fx = S.fx.filter(function (f) { f.life -= dt; return f.life > 0; });
  }

  function nextShot() {
    if (S.shot >= SHOTS) return gameOver();
    S.mode = "aim";
    S.ball = newBall(S.shot);
    setLive(true);
  }

  function gameOver() {
    S.mode = "over";
    S.ball.fade = 0;
    setLive(false);
    var won = S.goals >= TO_WIN;
    var kicker = "You scored " + S.goals + " of " + SHOTS;
    var html = '<div class="rink-card">';
    if (won) {
      for (var i = 0; i < 40; i++) S.bits.push({ x: rand(40, 360), y: rand(-20, 40), vx: rand(-40, 40), vy: rand(0, 120), rot: rand(0, 6), vr: rand(-8, 8), life: rand(1.2, 2.2), color: ["#ff2d8a", "#1a8cff", "#ffd23f", "#7ed321", "#8b5cf6"][i % 5] });
      html += '<p class="rink-kicker">' + esc(kicker) + "!</p><h3>" + esc(G.winTitle || "You win!") + "</h3>";
      if (prize.show !== false && prize.code) {
        html += '<button type="button" class="rink-code" data-act="copy" aria-label="Copy the code ' + esc(prize.code) + '">' +
          "<span>" + esc(prize.code) + "</span><small>Tap to copy</small></button>";
        if (prize.offer) html += '<p class="rink-offer">' + esc(prize.offer) + "</p>";
      }
      html += '<div class="rink-actions"><a class="btn btn-primary" href="' + esc(directionsHref()) + '" target="_blank" rel="noopener">Get Directions</a>' +
        '<button type="button" class="btn btn-ghost" data-act="again">Play again</button></div>';
    } else {
      html += '<p class="rink-kicker">' + esc(kicker) + "</p><h3>" + esc(G.loseTitle || "So close!") + "</h3>" +
        '<p class="rink-offer">' + esc(G.loseText || "Shoot again?") + "</p>" +
        '<div class="rink-actions"><button type="button" class="btn btn-primary" data-act="again">Shoot again</button>' +
        '<a class="btn btn-ghost" href="#menu">See the Menu</a></div>';
    }
    html += "</div>";
    panel.innerHTML = html;
    panel.hidden = false;
    live.textContent = kicker + ". " + (won ? (G.winTitle || "") + (prize.show !== false && prize.code ? " Your code is " + prize.code + "." : "") : (G.loseTitle || ""));
  }

  function showIntro() {
    panel.innerHTML = '<div class="rink-card"><p class="rink-kicker">' + esc(G.title || "Shootout") + "</p><h3>Can you beat the penguin?</h3>" +
      '<p class="rink-offer">' + esc(G.intro || "") + "</p>" +
      '<div class="rink-actions"><button type="button" class="btn btn-primary" data-act="again">' + SCOOP_ICON + " Play</button></div></div>";
    panel.hidden = false;
    S.mode = "intro";
  }

  function start() {
    newGame();
    panel.hidden = true;
    panel.innerHTML = "";
    setLive(true);
    try { canvas.focus({ preventScroll: true }); } catch (e) { /* older browsers */ }
  }

  // While a game is going, swipes on the rink are shots. Otherwise the page scrolls normally.
  function setLive(on) { rink.classList.toggle("is-live", !!on); }

  /* ---------- input: touch, mouse, pen ---------- */
  function toRink(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height), t: e.timeStamp || Date.now() };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (S.mode !== "aim" || (e.pointerType === "mouse" && e.button !== 0)) return;
    var p = toRink(e);
    S.usingKeys = false;
    S.drag = { id: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y, pts: [p], ok: false, tx: null };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    e.preventDefault();
  });
  canvas.addEventListener("pointermove", function (e) {
    var d = S.drag;
    if (!d || d.id !== e.pointerId) return;
    var p = toRink(e);
    d.x = p.x; d.y = p.y;
    d.pts.push(p);
    if (d.pts.length > 40) d.pts.shift();
    var s = readSwipe(d);
    d.ok = !!s;
    d.tx = s ? s.tx : null;
  });
  function endDrag(e) {
    var d = S.drag;
    if (!d || d.id !== e.pointerId) return;
    var p = toRink(e);
    d.x = p.x; d.y = p.y; d.pts.push(p);
    var s = readSwipe(d);
    S.drag = null;
    if (e.type === "pointerup" && s && S.mode === "aim") shoot(s.tx, s.power);
    else if (e.type === "pointerup" && Math.hypot(d.x - d.sx, d.y - d.sy) > 10) S.hint = 1.5;
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  /* ---------- input: keyboard ---------- */
  canvas.addEventListener("keydown", function (e) {
    if (S.mode !== "aim") return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      S.usingKeys = true;
      S.keyAim = clamp(S.keyAim + (e.key === "ArrowLeft" ? -12 : 12), 60, 340);
      e.preventDefault();
    } else if (e.key === " " || e.key === "Enter") {
      S.usingKeys = true;
      shoot(S.keyAim, 1.1);
      e.preventDefault();
    }
  });

  /* ---------- buttons ---------- */
  panel.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var act = b.getAttribute("data-act");
    if (act === "again") start();
    if (act === "copy" && navigator.clipboard) {
      navigator.clipboard.writeText(prize.code).then(function () {
        var small = b.querySelector("small");
        if (small) small.textContent = "Copied!";
      }, function () { /* copy blocked: the code is still on screen */ });
    }
  });

  function open() {
    art.classList.add("rink-on");
    rink.hidden = false;
    launch.hidden = true;
    resize();
    start();
    wake();
  }
  function close() {
    art.classList.remove("rink-on");
    rink.hidden = true;
    launch.hidden = false;
    setLive(false);
    try { launch.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  launch.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  rink.addEventListener("keydown", function (e) { if (e.key === "Escape" && !G.rinkFirst) close(); });

  /* ---------- animation loop (only runs while the rink is on screen) ---------- */
  var onScreen = true, running = false, lastT = 0;
  function frame(now) {
    if (rink.hidden || !onScreen || document.hidden) { running = false; return; }
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  function wake() {
    if (running || rink.hidden || !onScreen || document.hidden) return;
    running = true;
    lastT = 0;
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      wake();
    }).observe(rink);
  }
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("resize", function () { if (!rink.hidden) resize(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (bg.width) drawBackground(); });

  newGame();
  if (G.rinkFirst) {
    art.classList.add("rink-on");
    rink.hidden = false;
    resize();
    showIntro();
    wake();
  }

  // For testing in the browser console: SNOBIZ._shootout.state()
  D._shootout = { state: function () { return S; }, open: open, shoot: function (tx, p) { if (S.mode === "aim") shoot(tx, p); } };
})();
