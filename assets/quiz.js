// Shared quiz engine + progress tracking (saved in your browser's localStorage).
// Each topic page defines: window.TOPIC_ID and window.QUIZ = [{ q, options: [...], answer: index, explain }]
// A long assessment can also set window.QUIZ_OPTS (all optional):
//   passTitle, passMsg          wording of the result card when you pass
//   draftKey                    localStorage key used to save unfinished answers
//   parts: [{ name, short, href }]   headings and a score per part. Each question then has part: index.
// With QUIZ_OPTS set, blank answers trigger a warning and the answers are locked after submitting.

const PROGRESS_KEY = "qf-progress";

function getProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {}; }
  catch { return {}; }
}

function saveScore(topicId, score, total) {
  const p = getProgress();
  const prev = p[topicId];
  if (!prev || score > prev.score) p[topicId] = { score, total, date: new Date().toISOString() };
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  document.dispatchEvent(new Event("qf-progress-changed"));   // sync.js saves it to the cloud when signed in
}

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#f1d9a0", "#d4ab5f", "#a87a33", "#8fa8d8", "#f3efe7"];
  for (let i = 0; i < 100; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.setProperty("--dx", (Math.random() * 200 - 100) + "px");
    c.style.animationDuration = (2.2 + Math.random() * 2) + "s";
    c.style.animationDelay = Math.random() * 0.5 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5500);
  }
}

function renderQuiz(containerId) {
  const box = document.getElementById(containerId);
  if (!box || !window.QUIZ) return;
  const QUIZ = window.QUIZ, total = QUIZ.length, LETTERS = "ABCDEFGH";
  const OPTS = window.QUIZ_OPTS || null, parts = OPTS && OPTS.parts;
  let warned = false, locked = false;

  box.innerHTML = `
    <div class="quiz-progress">
      <span id="qp-text">0 / ${total} answered</span>
      <div class="progress-bar"><div id="qp-bar"></div></div>
    </div>
    ${QUIZ.map((item, i) => `
      ${parts && (i === 0 || QUIZ[i - 1].part !== item.part) ? `<h2 class="quiz-part" id="part-${item.part + 1}">${parts[item.part].name}</h2>` : ""}
      <div class="q" id="q${i}">
        <div class="qnum">QUESTION ${i + 1} OF ${total}</div>
        <div class="qtext">${item.q}</div>
        ${item.options.map((opt, j) => `
          <label class="opt"><input type="radio" name="q${i}" value="${j}"><span class="letter">${LETTERS[j]}</span><span>${opt}</span></label>
        `).join("")}
        <div class="explain">${item.explain}</div>
      </div>`).join("")}
    <div class="btn-row">
      <button class="primary" id="checkBtn">${OPTS ? "Submit my answers" : "Check my answers"}</button>
      <button class="ghost" id="resetBtn">↺ ${OPTS ? "Start again" : "Try again"}</button>
    </div>
    <div id="scoreOut"></div>`;

  const updateProgress = () => {
    const n = box.querySelectorAll("input:checked").length;
    document.getElementById("qp-text").textContent = `${n} / ${total} answered`;
    document.getElementById("qp-bar").style.width = (n / total * 100) + "%";
  };

  box.querySelectorAll(".q").forEach(qEl => qEl.addEventListener("change", () => {
    qEl.querySelectorAll("label.opt").forEach(l => l.classList.toggle("selected", l.querySelector("input").checked));
    updateProgress();
    if (OPTS && OPTS.draftKey) {
      const draft = QUIZ.map((_, i) => { const c = box.querySelector(`input[name=q${i}]:checked`); return c ? Number(c.value) : null; });
      localStorage.setItem(OPTS.draftKey, JSON.stringify(draft));
    }
    if (OPTS) { warned = false; document.getElementById("scoreOut").innerHTML = ""; }
  }));

  // Restore unfinished answers
  if (OPTS && OPTS.draftKey) {
    let draft = [];
    try { draft = JSON.parse(localStorage.getItem(OPTS.draftKey)) || []; } catch { /* ignore a damaged draft */ }
    draft.forEach((v, i) => {
      const input = v === null ? null : box.querySelector(`input[name=q${i}][value="${v}"]`);
      if (input) { input.checked = true; input.closest("label").classList.add("selected"); }
    });
    updateProgress();
  }

  document.getElementById("checkBtn").onclick = () => {
    if (locked) return;
    const blank = QUIZ.map((_, i) => i).filter(i => !box.querySelector(`input[name=q${i}]:checked`));
    if (OPTS && blank.length && !warned) {
      warned = true;
      document.getElementById("scoreOut").innerHTML = `<div class="callout"><strong>You have ${blank.length} unanswered question${blank.length > 1 ? "s" : ""}</strong>Go to <a href="#q${blank[0]}">question ${blank[0] + 1}</a>, or press <em>Submit my answers</em> again to finish anyway. Blank answers count as wrong.</div>`;
      return;
    }
    let score = 0, unanswered = 0;
    const tally = (parts || []).map(() => [0, 0]);   // [right, total] for each part
    QUIZ.forEach((item, i) => {
      const qEl = document.getElementById("q" + i);
      const picked = qEl.querySelector("input:checked");
      const right = picked && Number(picked.value) === item.answer;
      if (!picked) unanswered++;
      if (right) score++;
      if (parts) { tally[item.part][1]++; if (right) tally[item.part][0]++; }
      qEl.classList.remove("is-right", "is-wrong");
      qEl.classList.add("answered", right ? "is-right" : "is-wrong");
      qEl.querySelectorAll("label.opt").forEach((lab, j) => {
        lab.classList.remove("correct", "wrong", "selected");
        if (j === item.answer) lab.classList.add("correct");
        else if (picked && Number(picked.value) === j) lab.classList.add("wrong");
      });
    });

    const pct = Math.round((score / total) * 100);
    const [title, msg, color] =
      pct >= 80 ? [OPTS?.passTitle || "🎉 Topic complete!", OPTS?.passMsg || "Great job. You're ready for the next topic.", "var(--good)"]
    : pct >= 50 ? ["👍 Nice progress", (OPTS ? "You need 80% to pass. Revise your weakest parts below, then try again." : "Re-read the sections you missed (see the 💡 explanations), then try again."), "var(--warn)"]
    :             ["📚 Keep going", `Review the lesson${OPTS ? "s" : ""} and activities once more, then try again. You've got this.`, "var(--bad)"];

    const out = document.getElementById("scoreOut");
    out.innerHTML = `
      <div class="card result-card">
        <div class="ring" style="--ring-color:${color}"><span>${pct}%</span></div>
        <div>
          <div class="t">${title}</div>
          <div class="m">You got <strong>${score} of ${total}</strong> right${unanswered ? ` (${unanswered} left blank)` : ""}. ${msg}</div>
        </div>
      </div>
      ${parts ? `<div class="card"><strong>Your score by part</strong>${parts.map((p, k) => {
        const [r, n] = tally[k], weak = r / n < 0.8;
        return `<div class="part-row"><span>${weak ? "📖" : "✅"} ${p.short}</span><div class="progress-bar"><div style="width:${r / n * 100}%"></div></div><b>${r}/${n}</b>${p.href ? `<a href="${p.href}">${weak ? "Revise this" : "Open lesson"}</a>` : "<span></span>"}</div>`;
      }).join("")}<p style="font-size:14px;color:var(--muted);margin-bottom:0">Scroll up to see the explanation for every question.</p></div>` : ""}`;
    if (OPTS) {   // lock the answers, because the explanations are now visible
      locked = true;
      box.querySelectorAll("input").forEach(i => i.disabled = true);
      document.getElementById("checkBtn").disabled = true;
      if (OPTS.draftKey) localStorage.removeItem(OPTS.draftKey);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => out.querySelector(".ring").style.setProperty("--p", pct)));
    out.scrollIntoView({ behavior: "smooth", block: "center" });

    saveScore(window.TOPIC_ID, score, total);
    if (pct >= 80) launchConfetti();
  };

  document.getElementById("resetBtn").onclick = () => {
    if (OPTS && !locked && box.querySelector("input:checked") && !confirm("Clear all your answers and start again?")) return;
    if (OPTS && OPTS.draftKey) localStorage.removeItem(OPTS.draftKey);
    renderQuiz(containerId);
    box.scrollIntoView({ behavior: "smooth" });
  };
}

document.addEventListener("DOMContentLoaded", () => renderQuiz("quiz"));
