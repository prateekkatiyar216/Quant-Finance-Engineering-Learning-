// Shared UI enhancements: reading progress, full screen toggle, sidebar menu with scrollspy, back-to-top,
// table wrapping, topic info chips, scroll reveal and footer. Loaded last on every page.
(function () {
  const main = document.querySelector("main");
  const header = document.querySelector("header.site");
  const isTopic = !!document.getElementById("quiz") || document.body.classList.contains("lab");

  // Wrap tables so they scroll on small screens and get rounded borders
  document.querySelectorAll("main table").forEach(t => {
    const w = document.createElement("div");
    w.className = "table-wrap";
    if (t.style.maxWidth) { w.style.maxWidth = t.style.maxWidth; t.style.maxWidth = ""; }
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
  });

  // Topic info chips under the lead paragraph
  const lead = document.querySelector("main p.lead");
  if (isTopic && lead) {
    const words = main.innerText.split(/\s+/).length;
    const mins = Math.max(5, Math.round(words / 200 / 5) * 5);
    const acts = document.querySelectorAll(".card.widget, .flash-grid").length;
    const qs = window.QUIZ ? window.QUIZ.length : 0;
    const best = (typeof getProgress === "function") ? getProgress()[window.TOPIC_ID] : null;
    lead.insertAdjacentHTML("afterend", `<div class="meta">
      <span class="chip">${document.body.dataset.time || `⏱ ~${mins} min read`}</span>
      ${acts ? `<span class="chip">🎮 ${acts} interactive activities</span>` : ""}
      ${qs ? `<span class="chip">📝 ${window.QUIZ_OPTS ? `${qs} questions` : `${qs}-question quiz`}</span>` : ""}
      ${best ? `<span class="chip" style="color:var(--good)">✓ Best score ${best.score}/${best.total}</span>` : ""}
    </div>`);
  }

  // Reading progress bar
  let bar = null;
  if (header && isTopic) {
    bar = document.createElement("div");
    bar.id = "read-progress";
    header.appendChild(bar);
  }

  // Full screen toggle in the header (button + "F" key); hidden where the browser lacks the API
  const root = document.documentElement;
  const canFs = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  const wrap = header && header.querySelector(".wrap");
  if (wrap && canFs) {
    const actions = document.createElement("div");
    actions.className = "header-actions";
    const crumb = wrap.querySelector(".crumb");
    if (crumb) actions.appendChild(crumb);
    const fsBtn = document.createElement("button");
    fsBtn.id = "fs-toggle";
    fsBtn.type = "button";
    actions.appendChild(fsBtn);
    wrap.appendChild(actions);

    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
    const toggleFs = () => {
      if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
        if (p && p.catch) p.catch(() => {});
      }
    };
    const syncFs = () => {
      const on = !!fsEl();
      fsBtn.innerHTML = on
        ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg><span>Exit</span>`
        : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Full screen</span>`;
      fsBtn.title = on ? "Exit full screen (F or Esc)" : "Full screen (F)";
      fsBtn.setAttribute("aria-label", on ? "Exit full screen" : "Enter full screen");
      fsBtn.setAttribute("aria-pressed", on);
      root.classList.toggle("is-fullscreen", on);
    };
    fsBtn.onclick = toggleFs;
    document.addEventListener("fullscreenchange", syncFs);
    document.addEventListener("webkitfullscreenchange", syncFs);
    document.addEventListener("keydown", e => {
      if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const t = e.target;
        if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
        e.preventDefault();
        toggleFs();
      }
    });
    syncFs();
  }

  // Sidebar menu with scrollspy (shown on wide screens only)
  const sections = [...document.querySelectorAll("main h2[id]")];
  let links = [];
  if (isTopic && sections.length > 2) {
    const nav = document.createElement("nav");
    nav.className = "sidebar";
    nav.innerHTML = `<div class="label">On this page</div>` +
      sections.map(h => `<a href="#${h.id}">${h.textContent.replace(/^\d+\.\s*/, "")}</a>`).join("");
    document.body.appendChild(nav);
    links = [...nav.querySelectorAll("a")];
  }

  // Back-to-top button
  const top = document.createElement("button");
  top.id = "to-top";
  top.title = "Back to top";
  top.setAttribute("aria-label", "Back to top");
  top.textContent = "↑";
  top.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(top);

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    top.classList.toggle("show", y > 600);
    if (links.length) {
      let idx = 0;
      sections.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) idx = i; });
      links.forEach((a, i) => a.classList.toggle("active", i === idx));
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Fade content in as it scrolls into view
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll("main .card, main .table-wrap, main .callout, main .module, main .stat-tile, main .flash-grid")
      .forEach(el => { el.classList.add("reveal"); io.observe(el); });
  }

  // Footer
  document.body.insertAdjacentHTML("beforeend",
    `<footer class="site">Quant Finance Engineering · a learn-as-you-build project · Progress is saved in this browser</footer>`);
})();
