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

function renderQuiz(containerId) {
  const box = document.getElementById(containerId);
  if (!box || !window.QUIZ) return;

  box.innerHTML = window.QUIZ.map((item, i) => `
    <div class="q" id="q${i}">
      <div class="qtext">${i + 1}. ${item.q}</div>
      ${item.options.map((opt, j) => `
        <label class="opt"><input type="radio" name="q${i}" value="${j}">${opt}</label>
      `).join("")}
      <div class="explain">${item.explain}</div>
    </div>
  `).join("") + `
    <button class="primary" id="checkBtn">Check my answers</button>
    <button class="ghost" id="resetBtn">Try again</button>
    <div class="score" id="scoreOut"></div>
  `;

  document.getElementById("checkBtn").onclick = () => {
    let score = 0;
    window.QUIZ.forEach((item, i) => {
      const qEl = document.getElementById("q" + i);
      const picked = qEl.querySelector("input:checked");
      qEl.classList.add("answered");
      qEl.querySelectorAll("label.opt").forEach((lab, j) => {
        lab.classList.remove("correct", "wrong");
        if (j === item.answer) lab.classList.add("correct");
        else if (picked && Number(picked.value) === j) lab.classList.add("wrong");
      });
      if (picked && Number(picked.value) === item.answer) score++;
    });
    const total = window.QUIZ.length;
    const pct = Math.round((score / total) * 100);
    const msg = pct >= 80 ? "Great job! You're ready for the next topic."
              : pct >= 50 ? "Good start. Re-read the sections you missed, then try again."
              : "Review the lesson once more, then try again. You've got this.";
    document.getElementById("scoreOut").textContent = `Score: ${score} / ${total} (${pct}%). ${msg}`;
    saveScore(window.TOPIC_ID, score, total);
  };

  document.getElementById("resetBtn").onclick = () => {
    renderQuiz(containerId);
    box.scrollIntoView({ behavior: "smooth" });
  };
}

document.addEventListener("DOMContentLoaded", () => renderQuiz("quiz"));
