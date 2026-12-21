// Shared UI enhancements: reading progress, settings menu (theme + full screen), sidebar menu with scrollspy, back-to-top,
// table wrapping, topic info chips, scroll reveal and footer. Loaded last on every page.
(function () {
  const ASSETS = document.currentScript.src.replace(/[^/]*$/, "");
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

  // Settings menu (gear in the header): full screen (also "F") and light / dark theme.
  // The saved theme is applied early by the snippet in each page's <head>, so there is no flash.
  const root = document.documentElement;
  const wrap = header && header.querySelector(".wrap");
  if (wrap) {
    const THEME_KEY = "qfe-theme";
    const canFs = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    const actions = document.createElement("div");
    actions.className = "header-actions";
    const crumb = wrap.querySelector(".crumb");
    if (crumb) actions.appendChild(crumb);
    const box = document.createElement("div");
    box.className = "settings";
    box.innerHTML = `
      <button type="button" id="settings-btn" aria-label="Settings" title="Settings" aria-haspopup="true" aria-expanded="false" aria-controls="settings-panel">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
      </button>
      <div class="settings-panel" id="settings-panel" role="menu" aria-label="Settings">
        <div class="label">Theme</div>
        <div class="seg" role="radiogroup" aria-label="Theme">
          <button type="button" role="radio" data-theme="dark">🌙 Dark</button>
          <button type="button" role="radio" data-theme="light">☀️ Light</button>
        </div>
        ${canFs ? `<hr><button type="button" class="set-row" id="fs-toggle" role="menuitemcheckbox">
          <span>Full screen<kbd>F</kbd></span><span class="switch" aria-hidden="true"></span>
        </button>` : ""}
      </div>`;
    actions.appendChild(box);
    wrap.appendChild(actions);

    const btn = box.querySelector("#settings-btn");
    const panel = box.querySelector(".settings-panel");
    const setOpen = open => {
      panel.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open);
    };
    btn.onclick = e => { e.stopPropagation(); setOpen(!panel.classList.contains("open")); };
    document.addEventListener("click", e => { if (!box.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && panel.classList.contains("open")) { setOpen(false); btn.focus(); }
    });

    // Theme
    const themeBtns = [...box.querySelectorAll(".seg button")];
    const applyTheme = t => {
      if (t === "light") root.dataset.theme = "light"; else delete root.dataset.theme;
      themeBtns.forEach(b => b.setAttribute("aria-checked", b.dataset.theme === t));
    };
    themeBtns.forEach(b => b.onclick = () => {
      applyTheme(b.dataset.theme);
      try { localStorage.setItem(THEME_KEY, b.dataset.theme); } catch (_) {}
    });
    applyTheme(root.dataset.theme === "light" ? "light" : "dark");

    // Full screen
    if (canFs) {
      const fsBtn = box.querySelector("#fs-toggle");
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
        fsBtn.setAttribute("aria-checked", on);
        fsBtn.title = on ? "Exit full screen (F or Esc)" : "Full screen (F)";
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

  // Cloud sync (does nothing until assets/firebase-config.js is filled in)
  ["firebase-config.js", "sync.js"].forEach(f => {
    const s = document.createElement("script");
    s.src = ASSETS + f;
    s.async = false;   // keep them in order
    document.body.appendChild(s);
  });
})();
