// Optional cloud sync (Google sign-in + Firestore). Loaded by ui.js on every page.
// Progress always lives in localStorage first, so the site works signed out and offline.
// Synced: quiz scores ("qf-progress") and Practice Lab ticks ("qf-lab-<id>"). Best score and all ticks win when merging.
(function () {
  const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
  const UID_KEY = "qf-sync-uid";      // the account whose progress is in this browser
  const ON_KEY = "qf-sync-on";        // set while signed in
  const LAB = "qf-lab-", RESET = "qf-labreset-";
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch { return fallback; } };

  // ----- Data: { scores: { t01: {score,total,date} }, labs: { t01: { reset: ms, tried: [...] } } } -----
  function readLocal() {
    const labs = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i), p = [LAB, RESET].find(x => k.startsWith(x));
      if (p) labs[k.slice(p.length)] = null;
    }
    for (const id in labs) labs[id] = { reset: Number(localStorage.getItem(RESET + id)) || 0, tried: read(LAB + id, []) };
    return { scores: read("qf-progress", {}), labs };
  }

  function writeLocal(d) {
    localStorage.setItem("qf-progress", JSON.stringify(d.scores));
    for (const id in d.labs) {
      localStorage.setItem(LAB + id, JSON.stringify(d.labs[id].tried));
      if (d.labs[id].reset) localStorage.setItem(RESET + id, d.labs[id].reset);
    }
  }

  function clearLocal() {
    localStorage.removeItem("qf-progress");
    Object.keys(localStorage).filter(k => k.startsWith(LAB) || k.startsWith(RESET)).forEach(k => localStorage.removeItem(k));
  }

  // Gives the same result whichever way round a and b are, so devices always end up agreeing.
  function merge(a, b) {
    const out = { scores: {}, labs: {} };
    const ids = (x, y) => [...new Set([...Object.keys(x || {}), ...Object.keys(y || {})])].sort();
    for (const id of ids(a.scores, b.scores)) {
      const best = [a.scores?.[id], b.scores?.[id]]
        .filter(r => r && Number(r.total) > 0)
        .map(r => ({ score: Number(r.score) || 0, total: Number(r.total), date: String(r.date || "") }))
        .sort((x, y) => y.score / y.total - x.score / x.total || y.total - x.total || (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))[0];
      if (best) out.scores[id] = best;
    }
    for (const id of ids(a.labs, b.labs)) {
      const both = [a.labs?.[id], b.labs?.[id]].filter(Boolean);
      const reset = Math.max(...both.map(l => Number(l.reset) || 0));
      const tried = both.filter(l => (Number(l.reset) || 0) === reset).flatMap(l => Array.isArray(l.tried) ? l.tried : []);
      out.labs[id] = { reset, tried: [...new Set(tried)].sort() };
    }
    return out;
  }
  const EMPTY = { scores: {}, labs: {} };
  const same = (a, b) => JSON.stringify(merge(a, EMPTY)) === JSON.stringify(merge(b, EMPTY));

  // Merge cloud data into this browser. Returns the merged copy and refreshes the page if anything changed.
  function absorb(remote) {
    const local = readLocal(), merged = merge(local, remote);
    if (!same(local, merged)) {
      writeLocal(merged);
      document.dispatchEvent(new Event("qf-synced"));
    }
    return merged;
  }

  // ----- Settings menu row -----
  const panel = document.getElementById("settings-panel");
  if (!window.FIREBASE_CONFIG || !panel) return;
  panel.insertAdjacentHTML("beforeend", `<hr><div class="label">Sync across devices</div>
    <div class="sync-status" id="sync-status" role="status"></div>
    <button type="button" class="set-row" id="sync-btn"></button>`);
  const statusEl = document.getElementById("sync-status"), btn = document.getElementById("sync-btn");
  const paint = (status, label, disabled) => { statusEl.textContent = status; btn.textContent = label; btn.disabled = !!disabled; };
  const signedOut = msg => paint(msg || "Your progress is saved in this browser only.", "Sign in with Google");

  if (!/^https?:$/.test(location.protocol)) { paint("Sync works on the online version of this site.", "Sign in with Google", true); return; }
  signedOut();

  // ----- Firebase -----
  let fb = null, user = null, stop = null, running = false, again = false;

  function load() {
    return fb = fb || Promise.all(["app", "auth", "firestore"].map(m => import(`${SDK}firebase-${m}.js`))).then(([A, U, F]) => {
      const app = A.initializeApp(window.FIREBASE_CONFIG);
      const s = { U, F, auth: U.getAuth(app), db: F.getFirestore(app) };
      U.onAuthStateChanged(s.auth, u => onUser(s, u));
      return s;
    }).catch(e => { fb = null; throw e; });
  }

  function onUser(s, u) {
    if (stop) { stop(); stop = null; }
    user = u;
    if (!u) { localStorage.removeItem(ON_KEY); signedOut(); return; }
    const owner = localStorage.getItem(UID_KEY);
    if (owner && owner !== u.uid && !same(readLocal(), EMPTY)
        && !confirm("This browser has progress from a different account.\n\nOK: add it to this account.\nCancel: remove it from this browser and use this account's own progress.")) {
      clearLocal();
      document.dispatchEvent(new Event("qf-synced"));
    }
    localStorage.setItem(UID_KEY, u.uid);
    localStorage.setItem(ON_KEY, "1");
    paint("Syncing…", "Sign out");
    push();
    // Live updates from other devices. Cached snapshots are skipped because they may be out of date.
    stop = s.F.onSnapshot(s.F.doc(s.db, "progress", u.uid), snap => {
      if (snap.metadata.fromCache || !snap.exists()) return;
      if (!same(absorb(snap.data()), snap.data())) push();
    }, fail);
  }

  function fail(e) {
    console.warn("Sync:", e);
    if (user) paint(e.code === "permission-denied" ? "Sync was refused. Check the Firestore rules." : "Couldn't sync. Your progress is safe in this browser and will sync later.", "Sign out");
  }

  // Save to the cloud. A transaction merges with what's there, so a device that is behind can't erase newer progress.
  async function push() {
    if (!user) return;
    if (running) { again = true; return; }
    running = true;
    const u = user;
    try {
      const { F, db } = await load();
      const ref = F.doc(db, "progress", u.uid);
      const merged = await F.runTransaction(db, async tx => {
        const snap = await tx.get(ref), remote = snap.exists() ? snap.data() : EMPTY;
        const m = merge(readLocal(), remote);
        if (user === u && (!snap.exists() || !same(m, remote))) tx.set(ref, m);
        return m;
      });
      if (user === u) { absorb(merged); paint(`Synced as ${u.email || u.displayName}`, "Sign out"); }
    } catch (e) { fail(e); }
    running = false;
    if (again) { again = false; push(); }
  }

  btn.onclick = async () => {
    try {
      const { U, auth } = await load();
      if (user) { await U.signOut(auth); return; }
      await U.signInWithPopup(auth, new U.GoogleAuthProvider());
    } catch (e) {
      if (/popup-closed|cancelled-popup/.test(e.code)) return;
      console.warn("Sign-in:", e);
      signedOut(e.code === "auth/popup-blocked" ? "Your browser blocked the sign-in window. Allow pop-ups and try again."
        : e.code === "auth/unauthorized-domain" ? "This web address isn't in Firebase's Authorized domains yet."
        : "Couldn't sign in. Check your connection and try again.");
    }
  };

  document.addEventListener("qf-progress-changed", push);
  window.addEventListener("online", push);
  // Load Firebase only when needed: already signed in, or the settings menu is opened
  // (loading it before the click lets browsers allow the sign-in pop-up).
  if (localStorage.getItem(ON_KEY)) load().catch(() => paint("Offline. Your progress will sync later.", "Try again"));
  document.getElementById("settings-btn").addEventListener("click", () => load().catch(() => {}));
})();
