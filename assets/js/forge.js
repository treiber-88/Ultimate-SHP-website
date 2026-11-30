/* Apraxxin forge effects: sparks and flames pour off any element with class "forge" while it is hovered.
   One full-window canvas, particles only simulated while something is alive. */
(function () {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canvas = document.createElement("canvas");
  canvas.id = "forge-fx";
  canvas.setAttribute("aria-hidden", "true");
  var ctx = canvas.getContext("2d");
  var dpr = 1, W = 0, H = 0;
  var sparks = [], flames = [], embers = [];
  var active = new Set();          // forge elements currently hot
  var running = false, last = 0;
  var MAX_SPARKS = 700, MAX_FLAMES = 520;
  var ambient = document.body.hasAttribute("data-embers");

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Pre-rendered soft flame blob, tinted at draw time by choosing one of several sprites.
  function blob(r, stops) {
    var c = document.createElement("canvas");
    c.width = c.height = r * 2;
    var g = c.getContext("2d");
    var grd = g.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(function (s) { grd.addColorStop(s[0], s[1]); });
    g.fillStyle = grd; g.fillRect(0, 0, r * 2, r * 2);
    return c;
  }
  var SPR = [
    blob(64, [[0, "rgba(255,250,220,1)"], [0.25, "rgba(255,210,90,0.9)"], [0.6, "rgba(255,110,20,0.35)"], [1, "rgba(255,60,0,0)"]]),
    blob(64, [[0, "rgba(255,200,80,0.95)"], [0.35, "rgba(255,110,20,0.7)"], [0.75, "rgba(210,30,10,0.25)"], [1, "rgba(150,0,0,0)"]]),
    blob(64, [[0, "rgba(230,60,20,0.8)"], [0.5, "rgba(170,20,10,0.35)"], [1, "rgba(80,0,0,0)"]]),
    blob(64, [[0, "rgba(60,40,38,0.35)"], [1, "rgba(30,20,20,0)"]])   // smoke
  ];

  function rand(a, b) { return a + Math.random() * (b - a); }

  function spawnSpark(x, y, power) {
    if (sparks.length >= MAX_SPARKS) return;
    var ang = rand(-Math.PI * 0.95, -Math.PI * 0.05);          // mostly upward
    var sp = rand(140, 520) * (power || 1);
    sparks.push({
      x: x, y: y, px: x, py: y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      life: rand(0.45, 1.25), age: 0,
      w: rand(1, 2.3),
      hue: rand(28, 52)
    });
  }

  function spawnFlame(x, y, size) {
    if (flames.length >= MAX_FLAMES) return;
    flames.push({
      x: x, y: y,
      vx: rand(-18, 18), vy: rand(-120, -60),
      r: size * rand(0.55, 1.1),
      life: rand(0.45, 0.95), age: 0,
      seed: Math.random() * 1000
    });
  }

  function spawnEmber() {
    embers.push({
      x: rand(0, W), y: H + 10,
      vx: rand(-10, 10), vy: rand(-55, -20),
      life: rand(5, 11), age: 0, r: rand(0.8, 2.2), seed: Math.random() * 100
    });
  }

  function emitFrom(el, dt) {
    var r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    var area = Math.max(1, r.width / 60);
    var size = Math.max(7, Math.min(30, r.height * 0.26));
    // flames lick up from the bottom edge of the letters, with a few small ones off the tops
    var nF = area * 30 * dt;
    for (var i = 0; i < nF || (i < 1 && Math.random() < nF); i++) {
      if (Math.random() < 0.78) spawnFlame(r.left + rand(0.02, 0.98) * r.width, r.top + r.height * rand(0.80, 1.0), size);
      else spawnFlame(r.left + rand(0.04, 0.96) * r.width, r.top + r.height * rand(0.08, 0.3), size * 0.6);
    }
    // sparks shower off the surface
    var nS = area * 16 * dt;
    for (var j = 0; j < nS || (j < 1 && Math.random() < nS); j++) {
      spawnSpark(r.left + rand(0, 1) * r.width, r.top + r.height * rand(0.1, 0.9), Math.min(1.4, 0.6 + r.height / 160));
    }
  }

  function burst(el, x, y, n) {
    var r = el.getBoundingClientRect();
    for (var i = 0; i < n; i++) {
      var sx = x != null ? x + rand(-8, 8) : r.left + rand(0, 1) * r.width;
      var sy = y != null ? y + rand(-8, 8) : r.top + rand(0.2, 0.8) * r.height;
      spawnSpark(sx, sy, rand(0.8, 1.6));
    }
  }

  function step(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    ctx.clearRect(0, 0, W, H);

    active.forEach(function (el) { emitFrom(el, dt); });
    if (ambient && embers.length < 46 && Math.random() < dt * 6) spawnEmber();

    ctx.globalCompositeOperation = "lighter";

    // ambient embers
    for (var e = embers.length - 1; e >= 0; e--) {
      var m = embers[e];
      m.age += dt;
      if (m.age > m.life || m.y < -20) { embers.splice(e, 1); continue; }
      m.x += (m.vx + Math.sin(m.age * 1.7 + m.seed) * 14) * dt;
      m.y += m.vy * dt;
      var ea = Math.sin(Math.PI * m.age / m.life) * 0.85;
      ctx.fillStyle = "rgba(255," + (90 + (m.seed % 1) * 80 | 0) + ",30," + ea.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
    }

    // flames
    for (var f = flames.length - 1; f >= 0; f--) {
      var p = flames[f];
      p.age += dt;
      var k = p.age / p.life;
      if (k >= 1) { flames.splice(f, 1); continue; }
      p.vy -= 60 * dt;                                   // buoyancy
      p.x += (p.vx + Math.sin(p.age * 9 + p.seed) * 22) * dt;
      p.y += p.vy * dt;
      var rr = p.r * (1 - k * 0.6);
      var spr = k < 0.2 ? SPR[0] : k < 0.55 ? SPR[1] : SPR[2];
      ctx.globalAlpha = (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88) * 0.6;
      // tall, narrow tongue that leans with its sideways drift
      ctx.drawImage(spr, p.x - rr * 0.65, p.y - rr * 2.2, rr * 1.3, rr * 3.2);
    }
    ctx.globalAlpha = 1;

    // sparks (drawn as streaks)
    ctx.lineCap = "round";
    for (var s = sparks.length - 1; s >= 0; s--) {
      var q = sparks[s];
      q.age += dt;
      if (q.age >= q.life || q.y > H + 40) { sparks.splice(s, 1); continue; }
      q.px = q.x; q.py = q.y;
      q.vy += 620 * dt;                                  // gravity
      q.vx *= 1 - 0.9 * dt; q.vy *= 1 - 0.4 * dt;        // drag
      q.x += q.vx * dt; q.y += q.vy * dt;
      var a = 1 - q.age / q.life;
      var light = 52 + 26 * a;
      ctx.strokeStyle = "hsla(" + q.hue + ",100%," + light + "%," + a.toFixed(3) + ")";
      ctx.lineWidth = q.w;
      ctx.beginPath();
      var tx = Math.max(-14, Math.min(14, (q.x - q.px) * 1.6)), ty = Math.max(-14, Math.min(14, (q.y - q.py) * 1.6));
      ctx.moveTo(q.px - tx, q.py - ty);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";

    if (active.size || sparks.length || flames.length || ambient) {
      requestAnimationFrame(step);
    } else {
      running = false;
      ctx.clearRect(0, 0, W, H);
    }
  }

  function kick() {
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
  }

  function heat(el, on) {
    if (on) { active.add(el); el.classList.add("is-hot"); }
    else { active.delete(el); el.classList.remove("is-hot"); }
    kick();
  }

  function init() {
    document.body.appendChild(canvas);
    resize();
    window.addEventListener("resize", resize);
    if (reduced) { canvas.remove(); return; }

    document.querySelectorAll(".forge").forEach(function (el) {
      el.addEventListener("mouseenter", function () { heat(el, true); burst(el, null, null, 36); });
      el.addEventListener("mouseleave", function () { heat(el, false); });
      el.addEventListener("focus", function () { heat(el, true); burst(el, null, null, 24); });
      el.addEventListener("blur", function () { heat(el, false); });
      var lastMove = 0;
      el.addEventListener("mousemove", function (ev) {
        var now = performance.now();
        if (now - lastMove > 60) { lastMove = now; burst(el, ev.clientX, ev.clientY, 5); }
      });
      el.addEventListener("touchstart", function (ev) {
        var t = ev.touches[0];
        heat(el, true); burst(el, t.clientX, t.clientY, 40);
        setTimeout(function () { heat(el, false); }, 900);
      }, { passive: true });
    });
    if (ambient) kick();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
