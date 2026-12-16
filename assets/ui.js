// Shared UI enhancements: reading progress, sidebar menu with scrollspy, back-to-top,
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
