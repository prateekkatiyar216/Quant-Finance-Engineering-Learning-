// Shared helpers for interactive activities and Practice Lab pages.
// Load at the end of <body>, before the page's own script. Defines globals:
// $, inr, signed, pct, cls, gauss, shuffle, avg, stdev, normCdf, kv, lineChart, xyChart, classifier, speedRound.

const $ = id => document.getElementById(id);
const inr = (n, d = 0) => (n < 0 ? "−" : "") + "₹" + Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (n, d = 0) => (n >= 0 ? "+" : "−") + "₹" + Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (x, d = 1) => (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(d) + "%";
const cls = n => n > 0 ? "v pos" : n < 0 ? "v neg" : "v";
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
const stdev = a => { const m = avg(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };   // sample standard deviation
// Probability that a standard normal variable is below x (Abramowitz & Stegun 26.2.17, accurate to about 1e-7)
const normCdf = x => {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const tail = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - tail : tail;
};
const kv = rows => rows.map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join("");

// Simple SVG line chart. series: array of number arrays. yfmt: optional label formatter for the top/bottom of the y range.
function lineChart(series, { w = 640, h = 200, hlines = [], colors = ["var(--accent)"], dots = [], pad = 12, yfmt = null, dashed = [] } = {}) {
  const all = series.flat().concat(hlines.map(l => l.y));
  let lo = Math.min(...all), hi = Math.max(...all);
  if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
  const n = Math.max(...series.map(s => s.length)) - 1 || 1;
  const padL = yfmt ? 84 : pad;   // left gutter for y-axis labels
  const X = i => padL + i / n * (w - padL - pad), Y = v => h - pad - (v - lo) / (hi - lo) * (h - 2 * pad);
  const hl = hlines.map(l => `<line x1="${padL}" x2="${w - pad}" y1="${Y(l.y)}" y2="${Y(l.y)}" style="stroke:${l.color};stroke-dasharray:6 5;stroke-width:1.5"/>`).join("");
  const pl = series.map((s, k) => `<polyline fill="none" style="stroke:${colors[k % colors.length]};stroke-width:2.2;stroke-linejoin:round${dashed[k] ? ";stroke-dasharray:7 5" : ""}" points="${s.map((v, i) => X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ")}"/>`).join("");
  const dt = dots.map(d => `<circle cx="${X(d.i)}" cy="${Y(d.v)}" r="5" style="fill:${d.color}"/>`).join("");
  const tx = (v, y) => `<text x="${padL - 8}" y="${y}" text-anchor="end" style="fill:var(--faint);font-size:12px;font-family:var(--font)">${yfmt(v)}</text>`;
  const grid = y => `<line x1="${padL}" x2="${w - pad}" y1="${y}" y2="${y}" style="stroke:var(--border);stroke-width:1"/>`;
  const lab = yfmt ? grid(Y(hi)) + grid(Y(lo)) + tx(hi, Y(hi) + 4) + tx(lo, Y(lo) + 4) : "";
  return `<svg class="chart" viewBox="0 0 ${w} ${h}">${hl}${pl}${dt}${lab}</svg>`;
}

// x–y chart with real axes, for curves and labelled points (e.g. risk vs return).
// curves: [{ pts: [[x, y], ...], color, dash }]; points: [{ x, y, color, label, below }]; xr / yr: [min, max].
function xyChart({ curves = [], points = [], xr, yr, xfmt = String, yfmt = String, xlabel = "", ylabel = "", w = 640, h = 300, ticks = 4 }) {
  const L = 62, R = 18, T = 30, B = 44;
  const X = x => L + (x - xr[0]) / (xr[1] - xr[0]) * (w - L - R), Y = y => h - B - (y - yr[0]) / (yr[1] - yr[0]) * (h - T - B);
  const txt = (x, y, s, a = "middle", c = "var(--faint)") => `<text x="${x}" y="${y}" text-anchor="${a}" style="fill:${c};font-size:12px;font-family:var(--font);paint-order:stroke;stroke:var(--bg-2);stroke-width:4px">${s}</text>`;
  let g = "";
  for (let i = 0; i <= ticks; i++) {
    const xv = xr[0] + (xr[1] - xr[0]) * i / ticks, yv = yr[0] + (yr[1] - yr[0]) * i / ticks;
    g += `<line x1="${L}" x2="${w - R}" y1="${Y(yv)}" y2="${Y(yv)}" style="stroke:var(--border);stroke-width:1"/>` + txt(L - 8, Y(yv) + 4, yfmt(yv), "end") + txt(X(xv), h - B + 18, xfmt(xv));
  }
  const cv = curves.map(c => `<polyline fill="none" style="stroke:${c.color};stroke-width:2.2;stroke-linejoin:round${c.dash ? ";stroke-dasharray:7 5" : ""}" points="${c.pts.map(([x, y]) => X(x).toFixed(1) + "," + Y(y).toFixed(1)).join(" ")}"/>`).join("");
  const pt = points.map(p => {
    const right = X(p.x) > w * 0.6;   // flip the label so it never runs off the edge
    return `<g><title>${p.label}</title><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="14" fill="transparent"/><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="6" style="fill:${p.color};stroke:var(--bg-2);stroke-width:2"/>${txt(X(p.x) + (right ? -11 : 11), Y(p.y) + (p.below ? 18 : -9), p.label, right ? "end" : "start", "var(--text)")}</g>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${w} ${h}">${g}${txt((L + w - R) / 2, h - 8, xlabel)}${txt(10, 16, ylabel, "start")}${cv}${pt}</svg>`;
}

// Reusable "pick the right category" game. items: [text, answerKey, why]; choices: [key, label]. Returns a reset function.
function classifier(boxId, scoreId, items, choices) {
  function render() {
    let right = 0, done = 0;
    $(scoreId).textContent = "0 / 0";
    const order = shuffle(items.map((_, i) => i));
    $(boxId).innerHTML = order.map((i, n) => `
      <div class="scen" data-i="${i}">
        <div>${n + 1}. ${items[i][0]}</div>
        <div class="btn-row">${choices.map(([k, l]) => `<button class="ghost" data-a="${k}">${l}</button>`).join("")}</div>
        <div class="fb"></div>
      </div>`).join("");
    $(boxId).querySelectorAll(".scen").forEach(card => card.querySelectorAll("button").forEach(btn => btn.onclick = () => {
      const [, ans, why] = items[+card.dataset.i], ok = btn.dataset.a === ans;
      card.querySelectorAll("button").forEach(b => { b.disabled = true; if (b.dataset.a === ans) b.classList.add("right"); });
      if (!ok) btn.classList.add("wrong");
      card.classList.add("done");
      card.querySelector(".fb").innerHTML = (ok ? "✅ Correct. " : "❌ Not quite. ") + why;
      done++; if (ok) right++;
      $(scoreId).textContent = `${right} / ${done}`;
    }));
  }
  render();
  return render;
}

// Timed true/false round. Expects elements: tf-time, tf-bar, tf-score, tf-q, tf-start, tf-btns, tf-t, tf-f, tf-fb.
function speedRound(TF, secs = 60) {
  let q = [], i = 0, score = 0, left = secs, timer = null, missed = [];
  const paint = () => {
    $("tf-time").textContent = left + "s";
    $("tf-bar").style.width = (left / secs * 100) + "%";
    $("tf-score").textContent = `${score} / ${i}`;
  };
  function end() {
    clearInterval(timer); timer = null; paint();
    $("tf-btns").hidden = true; $("tf-start").hidden = false; $("tf-start").textContent = "Play again";
    const skipped = q.length - i;
    $("tf-q").innerHTML = `🏁 <strong>${score} / ${q.length}</strong> correct${skipped ? ` (${skipped} not answered in time)` : ""}${score === q.length ? " · Perfect! 🎉" : ""}`;
    $("tf-fb").innerHTML = missed.length
      ? "<strong>Review the ones you missed:</strong><br>" + missed.map(([t, ans, why]) => `• "${t}" → <strong>${ans ? "True" : "False"}</strong>. ${why}`).join("<br>")
      : "";
  }
  function answer(a) {
    if (!timer) return;
    const [, ans, why] = q[i];
    if (a === ans) { score++; $("tf-fb").innerHTML = "✅ Correct"; }
    else { missed.push(q[i]); $("tf-fb").innerHTML = `❌ ${why}`; }
    i++; paint();
    if (i >= q.length) end(); else $("tf-q").textContent = q[i][0];
  }
  $("tf-start").onclick = () => {
    q = shuffle([...TF]); i = 0; score = 0; left = secs; missed = [];
    clearInterval(timer);
    timer = setInterval(() => { left--; paint(); if (left <= 0) end(); }, 1000);
    $("tf-start").hidden = true; $("tf-btns").hidden = false;
    $("tf-fb").innerHTML = "";
    $("tf-q").textContent = q[0][0];
    paint();
  };
  $("tf-t").onclick = () => answer(true);
  $("tf-f").onclick = () => answer(false);
}

// Practice Lab progress: marks each <section class="lab-act" data-act> as tried on first interaction.
// Saved under "qf-lab-<body data-lab>". Expects lab-count, lab-bar and lab-reset elements.
(function () {
  const acts = [...document.querySelectorAll(".lab-act")];
  if (!acts.length || !$("lab-count")) return;
  const KEY = "qf-lab-" + (document.body.dataset.lab || "x");
  let tried = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  const paint = () => {
    acts.forEach(s => s.classList.toggle("tried", tried.has(s.dataset.act)));
    $("lab-count").textContent = `${tried.size} / ${acts.length}`;
    $("lab-bar").style.width = (tried.size / acts.length * 100) + "%";
  };
  acts.forEach(s => {
    const mark = () => { if (tried.has(s.dataset.act)) return; tried.add(s.dataset.act); localStorage.setItem(KEY, JSON.stringify([...tried])); paint(); document.dispatchEvent(new Event("qf-progress-changed")); };
    s.addEventListener("click", e => { if (e.target.closest("button")) mark(); });
    s.addEventListener("input", mark);
  });
  $("lab-reset").onclick = () => {
    tried = new Set();
    localStorage.removeItem(KEY);
    localStorage.setItem(KEY.replace("qf-lab-", "qf-labreset-"), Date.now());   // so syncing doesn't bring old ticks back
    paint();
    document.dispatchEvent(new Event("qf-progress-changed"));
  };
  document.addEventListener("qf-synced", () => { tried = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); paint(); });
  paint();
})();
