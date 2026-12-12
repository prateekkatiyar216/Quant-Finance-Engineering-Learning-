// Shared quiz engine + progress tracking (saved in your browser's localStorage).
// Each topic page defines: window.TOPIC_ID and window.QUIZ = [{ q, options: [...], answer: index, explain }]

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
}

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#7aa2ff", "#a78bfa", "#3ecf8e", "#fbbf24", "#f87171"];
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

  box.innerHTML = `
    <div class="quiz-progress">
      <span id="qp-text">0 / ${total} answered</span>
      <div class="progress-bar"><div id="qp-bar"></div></div>
    </div>
    ${QUIZ.map((item, i) => `
      <div class="q" id="q${i}">
        <div class="qnum">QUESTION ${i + 1} OF ${total}</div>
        <div class="qtext">${item.q}</div>
        ${item.options.map((opt, j) => `
          <label class="opt"><input type="radio" name="q${i}" value="${j}"><span class="letter">${LETTERS[j]}</span><span>${opt}</span></label>
        `).join("")}
        <div class="explain">${item.explain}</div>
      </div>`).join("")}
    <div class="btn-row">
      <button class="primary" id="checkBtn">Check my answers</button>
      <button class="ghost" id="resetBtn">↺ Try again</button>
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
  }));

  document.getElementById("checkBtn").onclick = () => {
    let score = 0, unanswered = 0;
    QUIZ.forEach((item, i) => {
      const qEl = document.getElementById("q" + i);
      const picked = qEl.querySelector("input:checked");
      const right = picked && Number(picked.value) === item.answer;
      if (!picked) unanswered++;
      if (right) score++;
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
      pct >= 80 ? ["🎉 Topic complete!", "Great job. You're ready for the next topic.", "var(--good)"]
    : pct >= 50 ? ["👍 Nice progress", "Re-read the sections you missed (see the 💡 explanations), then try again.", "var(--warn)"]
    :             ["📚 Keep going", "Review the lesson and activities once more, then try again. You've got this.", "var(--bad)"];

    const out = document.getElementById("scoreOut");
    out.innerHTML = `
      <div class="card result-card">
        <div class="ring" style="--ring-color:${color}"><span>${pct}%</span></div>
        <div>
          <div class="t">${title}</div>
          <div class="m">You got <strong>${score} of ${total}</strong> right${unanswered ? ` (${unanswered} left blank)` : ""}. ${msg}</div>
        </div>
      </div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => out.querySelector(".ring").style.setProperty("--p", pct)));
    out.scrollIntoView({ behavior: "smooth", block: "center" });

    saveScore(window.TOPIC_ID, score, total);
    if (pct >= 80) launchConfetti();
  };

  document.getElementById("resetBtn").onclick = () => {
    renderQuiz(containerId);
    box.scrollIntoView({ behavior: "smooth" });
  };
}

document.addEventListener("DOMContentLoaded", () => renderQuiz("quiz"));
