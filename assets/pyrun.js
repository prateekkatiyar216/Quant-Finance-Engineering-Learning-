// Runs real Python inside the page using Pyodide (Python compiled for the browser).
// Load after lab.js. Defines globals: PRICES, pricesCsv, pyBox.
//
// Python runs in a background worker, so a never-ending loop can't freeze the page.
// The first run downloads Python from a CDN, so it needs an internet connection.

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";
const PY_TIME_LIMIT = 20;   // seconds of running time before a program is stopped

// Simulated daily prices for three made-up assets. The random numbers are seeded, so everyone gets the same data.
const PRICES = (() => {
  let s = 20260110;
  const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const z = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const out = { dates: [], TECH: [], BANK: [], GOLD: [] };
  let t = 1500, b = 800, g = 6000;
  for (const d = new Date(Date.UTC(2024, 0, 1)); d < Date.UTC(2026, 0, 1); d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() % 6 === 0) continue;   // skip weekends
    if (out.dates.length) {
      const m = z(), dt = Math.sqrt(1 / 252);
      t *= Math.exp(0.14 / 252 + 0.28 * dt * (0.6 * m + 0.8 * z()));
      b *= Math.exp(0.10 / 252 + 0.20 * dt * (0.6 * m + 0.8 * z()));
      g *= Math.exp(0.08 / 252 + 0.14 * dt * z());
    }
    out.dates.push(d.toISOString().slice(0, 10));
    out.TECH.push(+t.toFixed(2)); out.BANK.push(+b.toFixed(2)); out.GOLD.push(+g.toFixed(2));
  }
  return out;
})();
const pricesCsv = () => "Date,TECH,BANK,GOLD\n" + PRICES.dates.map((d, i) => [d, PRICES.TECH[i], PRICES.BANK[i], PRICES.GOLD[i]].join(",")).join("\n") + "\n";

const pyBox = (() => {
  // ---------- Code that runs inside the worker ----------
  const HARNESS = String.raw`
import sys, io, base64, traceback, warnings

def _qf_close(got, want, tol=1e-6):
    try:
        return abs(float(got) - want) <= tol
    except Exception:
        return False

def _qf_run(code, check):
    ns = {"__name__": "__main__"}
    buf, old = io.StringIO(), (sys.stdout, sys.stderr)
    sys.stdout = sys.stderr = buf
    error, verdict, images = "", "", []
    warnings.resetwarnings()
    warnings.filterwarnings("ignore", category=DeprecationWarning)
    try:
        if "matplotlib" in code or ".plot" in code:
            import matplotlib.pyplot as plt
            plt.switch_backend("agg")   # draw to an image, because the worker has no page to draw on
            plt.close("all")
            plt.rcdefaults()
            plt.rcParams.update({"figure.figsize": (8, 4), "figure.facecolor": "#10131a", "axes.facecolor": "#10131a",
                "savefig.facecolor": "#10131a", "text.color": "#e8eaef", "axes.labelcolor": "#98a2b3", "axes.edgecolor": "#353c4b",
                "xtick.color": "#98a2b3", "ytick.color": "#98a2b3", "grid.color": "#262c38", "legend.facecolor": "#1b2029",
                "legend.edgecolor": "#353c4b", "axes.prop_cycle": plt.cycler(color=["#7aa2ff", "#fbbf24", "#3ecf8e", "#f87171", "#a78bfa"])})
            plt.show = lambda *a, **k: None
        try:
            exec(compile(code, "your code", "exec"), ns)
        except SystemExit:
            pass
        except BaseException as e:
            # Show only the learner's own lines. Lines inside the libraries would just be confusing.
            src = code.split("\n")
            for f in traceback.extract_tb(e.__traceback__):
                if f.filename == "your code" and 0 < f.lineno <= len(src):
                    error += f"Line {f.lineno}: {src[f.lineno - 1].strip()}\n"
            error += "".join(traceback.format_exception_only(type(e), e))
        if "matplotlib.pyplot" in sys.modules:
            import matplotlib.pyplot as plt
            for n in plt.get_fignums():
                png = io.BytesIO()
                plt.figure(n).savefig(png, format="png", dpi=110, bbox_inches="tight")
                images.append(base64.b64encode(png.getvalue()).decode())
            plt.close("all")
        if check and not error:
            sys.stdout = sys.stderr = io.StringIO()   # hide anything printed while checking
            ns["close"], ns["printed"] = _qf_close, buf.getvalue()
            try:
                exec(compile(check, "check", "exec"), ns)
                verdict = "ok"
            except AssertionError as e:
                verdict = str(e) or "Not quite right yet."
            except NameError as e:
                verdict = f"Something is missing: {e}."
            except Exception as e:
                verdict = f"Your code failed when tested with other inputs: {type(e).__name__}: {e}"
    finally:
        sys.stdout, sys.stderr = old
    text = buf.getvalue()
    if len(text) > 8000:
        text = text[:8000] + "\n… (output cut off here)"
    return [text, error, verdict, images]
`;

  const WORKER = `
    let ready = null;
    const say = (type, data) => postMessage({ type, data });
    async function boot(url, harness, csv) {
      importScripts(url + "pyodide.js");
      const py = await loadPyodide({ indexURL: url });
      py.FS.writeFile("prices.csv", csv);
      py.runPython(harness);
      return py;
    }
    onmessage = async e => {
      const m = e.data;
      try {
        if (!ready) { say("status", "Downloading Python. The first time can take a minute…"); ready = boot(m.url, m.harness, m.csv); }
        const py = await ready;
        say("status", "Loading libraries…");
        await py.loadPackagesFromImports(m.code + "\\n" + m.check, { messageCallback: () => {} });
        if (/\\.plot\\b/.test(m.code)) await py.loadPackage("matplotlib", { messageCallback: () => {} });
        say("running");
        const run = py.globals.get("_qf_run"), out = run(m.code, m.check);
        say("done", out.toJs());
        out.destroy(); run.destroy();
      } catch (err) { ready = null; say("failed", String(err && err.message || err)); }
    };`;

  // ---------- One shared worker ----------
  let worker = null, job = null, timer = null;
  function stopWorker() { clearTimeout(timer); if (worker) worker.terminate(); worker = null; }
  function finish(type, data) { clearTimeout(timer); const j = job; job = null; if (j) j(type, data); }
  function getWorker() {
    if (worker) return worker;
    const url = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
    worker = new Worker(url);
    worker.onmessage = e => {
      const { type, data } = e.data;
      if (!job) return;
      if (type === "status") job("status", data);
      else if (type === "running") {
        job("status", "Running…");
        timer = setTimeout(() => { stopWorker(); finish("stopped", `Stopped after ${PY_TIME_LIMIT} seconds. Is there a loop that never ends?`); }, PY_TIME_LIMIT * 1000);
      } else {
        if (type === "failed") stopWorker();
        finish(type, data);
      }
    };
    worker.onerror = () => { stopWorker(); finish("failed", "The Python worker could not start."); };
    return worker;
  }

  // Plain-English hints for the errors beginners meet most often
  const HINTS = [
    [/IndentationError|TabError/, "Check the spaces at the start of your lines. Code inside a <code>def</code>, <code>for</code> or <code>if</code> must be indented by 4 spaces."],
    [/SyntaxError/, "Python couldn't read this line. Look for a missing bracket, quote, comma or colon (<code>:</code>)."],
    [/NameError/, "Python doesn't know that name. Is it spelled the same everywhere? Did you define or import it first?"],
    [/IndexError/, "You asked for a position that doesn't exist. Counting starts at 0, so the last item of a list of 5 is at position 4."],
    [/KeyError/, "That column or key doesn't exist. Check the spelling and the capital letters."],
    [/ModuleNotFoundError/, "That library isn't available here. NumPy, pandas and matplotlib are."],
    [/ZeroDivisionError/, "Something is being divided by zero."],
    [/NoneType/, "One of your values is <code>None</code>, which means \"nothing\". Did a function forget to <code>return</code> its answer?"],
    [/TypeError/, "Two things don't fit together, for example text with a number, or the wrong number of inputs to a function."],
    [/ValueError/, "The type is right but the value isn't acceptable, for example arrays of different lengths."],
    [/AttributeError/, "That object doesn't have a feature with this name. Check the spelling, and whether it's a list, an array or a DataFrame."]
  ];

  // ---------- The editor ----------
  // pyBox(elementId, { code, check, solution, hint, onPass })
  // check: Python that runs after the learner's code, in the same namespace. Use assert with a helpful message.
  //        close(a, b, tol) and printed (everything the program printed) are available.
  return function pyBox(id, { code, check = "", solution = "", hint = "", onPass = null }) {
    const root = $(id), el = cls => root.querySelector("." + cls);
    code = code.trim(); solution = solution.trim();
    root.innerHTML = `
      <div class="py">
        <div class="py-head"><span>🐍 Python</span><span class="py-tip">Ctrl + Enter to run</span></div>
        <textarea class="py-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code editor"></textarea>
      </div>
      <div class="btn-row">
        <button class="primary py-run">▶ Run</button><button class="ghost py-stop" hidden>■ Stop</button>
        <button class="ghost py-reset">↺ Reset code</button>
        ${hint ? `<button class="ghost py-hint">💡 Hint</button>` : ""}${solution ? `<button class="ghost py-sol">Show solution</button>` : ""}
      </div>
      <div class="result py-note" hidden></div>
      <div class="py-out" aria-live="polite"></div>`;
    const ta = el("py-code"), out = el("py-out"), note = el("py-note");
    const fit = () => { ta.rows = Math.max(4, ta.value.split("\n").length + 1); };
    const set = v => { ta.value = v; fit(); };
    const block = (cls, text) => { const p = document.createElement("pre"); p.className = cls; p.textContent = text; out.appendChild(p); };
    const line = html => out.insertAdjacentHTML("beforeend", `<div class="result">${html}</div>`);
    const busy = b => { el("py-run").hidden = b; el("py-stop").hidden = !b; };
    set(code);

    function show(type, data) {
      if (type === "status") { out.innerHTML = `<div class="py-status"><span class="py-spin"></span>${data}</div>`; return; }
      busy(false); out.innerHTML = "";
      if (type === "stopped") { line(`⏹ ${data}`); return; }
      if (type === "failed") {
        line(`⚠️ <strong>Python couldn't be loaded.</strong> It's downloaded from the internet the first time, so check your connection and press Run again. You can also copy this code into a free notebook at <a href="https://colab.research.google.com" target="_blank" rel="noopener">Google Colab</a>.`);
        block("py-text py-err", data); return;
      }
      const [text, error, verdict, images] = data;
      if (text) block("py-text", text.replace(/\n$/, ""));
      images.forEach(b => { const i = new Image(); i.className = "py-img"; i.alt = "Chart drawn by your code"; i.src = "data:image/png;base64," + b; out.appendChild(i); });
      if (error) {
        block("py-text py-err", error.trim());
        const last = error.trim().split("\n").pop(), h = HINTS.find(([re]) => re.test(last));
        if (h) line("💡 " + h[1]);
      } else if (!text && !images.length && !verdict) line("Your code ran, but printed nothing. Use <code>print(…)</code> to see a result.");
      if (verdict === "ok") { line(`✅ <strong class="pos">Correct!</strong> Your code passed every check.`); if (onPass) onPass(); }
      else if (verdict) { const d = document.createElement("div"); d.className = "result"; d.textContent = "❌ " + verdict; out.appendChild(d); }
    }
    function run() {
      if (job) { if (el("py-run").hidden) return; out.innerHTML = ""; line("⏳ Another program on this page is still running. Wait for it to finish or stop it first."); return; }
      busy(true); show("status", "Starting…");
      job = show;
      try { getWorker().postMessage({ code: ta.value, check, url: PYODIDE_URL, harness: HARNESS, csv: pricesCsv() }); }
      catch (e) { stopWorker(); finish("failed", String(e)); }
    }
    el("py-run").onclick = run;
    el("py-stop").onclick = () => { stopWorker(); finish("stopped", "Stopped. Python will need a moment to start again."); };
    el("py-reset").onclick = () => { set(code); if (el("py-stop").hidden) out.innerHTML = ""; note.hidden = true; };
    if (hint) el("py-hint").onclick = () => { note.innerHTML = "💡 " + hint; note.hidden = !note.hidden; };
    if (solution) el("py-sol").onclick = () => { set(solution); };
    ta.addEventListener("input", fit);
    let leave = false;   // Escape, then Tab, moves out of the editor for keyboard users
    ta.addEventListener("keydown", e => {
      const put = (s, back = 0) => { e.preventDefault(); const a = ta.selectionStart; ta.setRangeText(s, a - back, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input", { bubbles: true })); };
      const before = ta.value.slice(0, ta.selectionStart), cur = before.slice(before.lastIndexOf("\n") + 1);
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
      else if (e.key === "Escape") leave = true;
      else if (e.key === "Tab" && !e.shiftKey && !leave) put("    ");
      else if (e.key === "Enter") put("\n" + cur.match(/^ */)[0] + (/:\s*(#.*)?$/.test(cur) ? "    " : ""));
      else if (e.key === "Backspace" && ta.selectionStart === ta.selectionEnd && cur && /^( {4})+$/.test(cur)) put("", 4);
      if (e.key !== "Escape") leave = false;
    });
  };
})();

// Buttons with the class "get-prices" download the same data as a file, to use on your own computer
document.querySelectorAll(".get-prices").forEach(b => b.onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([pricesCsv()], { type: "text/csv" }));
  a.download = "prices.csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
