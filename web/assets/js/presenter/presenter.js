// Presenter Mode: a recording-ready demonstration of one project with its own demo state.
// ?p=NN&step=N&view=screen|guide. Instructor guide windows stay in sync over BroadcastChannel.
import { $, $$, h, esc, toast, copyText, download, initChrome, base } from "../core/ui.js";
import * as store from "../core/store.js";
import * as run from "../core/runner.js";
import { CodeView } from "../components/codeview.js";
import { SheetView } from "../components/sheetview.js";
import { Inspector } from "../components/inspector.js";

initChrome();
const E = window.AS100Engine;
const q = new URLSearchParams(location.search);
const num = (q.get("p") || "").padStart(2, "0");
const host = $("#presenter");

if (!q.get("p")) {
  document.documentElement.dataset.ready = "true";
} else {
  const catalog = await (await fetch(base() + "data/catalog.json")).json();
  const meta = catalog.projects.find(x => x.num === num && x.built);
  if (!meta) {
    host.replaceChildren(h("h1", "Presenter Mode"), h("p", "Project " + num + " is not built yet. Choose a built project from the list on the "), h("a", { href: base() + "presenter/" }, "Presenter page"));
    document.documentElement.dataset.ready = "true";
  } else {
    await start(await (await fetch(base() + "data/projects/" + meta.id + ".json")).json());
  }
}

async function start(P) {
  const NS = "demo:" + P.id + ":";
  const steps = P.recording.quick;
  const view = q.get("view") === "guide" ? "guide" : "screen";
  const chan = "BroadcastChannel" in window ? new BroadcastChannel("as100-presenter-" + P.id) : null;
  let stepIdx = Math.min(steps.length - 1, Math.max(0, (parseInt(q.get("step"), 10) || (await store.get(NS + "step")) || 1) - 1));
  document.title = "Presenter: Project " + P.num + " " + P.title;
  document.body.classList.add("presenter");

  // ------------------------------------------------------------ instructor guide window
  if (view === "guide") {
    const box = h("div.pres-guide");
    host.replaceChildren(h("div.pres-top", h("h1", "Instructor guide · Project " + P.num), h("span.demo-label", "Synced with the recording screen"),
      h("button.btn.small", { type: "button", onclick: () => send({ cmd: "prev" }) }, "◀ Previous"),
      h("button.btn.small.primary", { type: "button", onclick: () => send({ cmd: "next" }) }, "Next ▶"),
      h("button.btn.small", { type: "button", onclick: () => send({ cmd: "run" }) }, "Run on screen")), box);
    const paint = () => {
      const s = steps[stepIdx]; const n = steps[stepIdx + 1];
      const hl = s.highlight ? P.codeHighlights.find(x => x.id === s.highlight) : null;
      box.replaceChildren(h("h2", "Step " + (stepIdx + 1) + " of " + steps.length + ": " + s.title),
        h("dl", h("dt", "Say"), h("dd", s.explain), h("dt", "Show"), h("dd", s.show), h("dt", "Action"), h("dd", s.click || "—"),
          h("dt", "Highlight"), h("dd", hl ? hl.title + " (" + hl.file + ")" : "—"), h("dt", "Expected"), h("dd", s.expected),
          h("dt", "Concept"), h("dd", hl ? hl.explain : P.summary), h("dt", "Next"), h("dd", n ? n.title : "Closing: " + P.recording.closing)));
    };
    const send = m => { if (chan) chan.postMessage(m); else toast("This browser cannot sync windows."); };
    if (chan) { chan.onmessage = e => { if (e.data.type === "step") { stepIdx = e.data.step; paint(); } }; chan.postMessage({ type: "hello" }); }
    paint();
    document.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "n") send({ cmd: "next" }); if (e.key === "ArrowLeft" || e.key === "p") send({ cmd: "prev" }); });
    document.documentElement.dataset.ready = "true";
    return;
  }

  // ------------------------------------------------------------ recording screen
  const canonical = () => E.createState(P.datasets.sample);
  const files = P.runnable.map(f => ({ name: f.name, content: f.content }));
  let ws = (await store.get(NS + "state")) || canonical();
  try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep */ }
  const saveDemo = () => { store.set(NS + "state", ws); store.set(NS + "step", stepIdx + 1); };

  const B = (label, fn, cls = "") => h("button.btn.small" + cls, { type: "button", onclick: fn }, label);
  const stepBox = h("div.pres-step", { "aria-live": "polite" });
  const dots = h("div.stepdots");
  const notes = h("div.pres-step.pres-guide.instructor-only");
  const codeBox = h("div.pres-code"), appBox = h("div.pres-app");
  const sheetBox = h("div"), inspBox = h("div");
  appBox.append(sheetBox, inspBox);
  const main = h("div.pres-main", codeBox, appBox);
  const layoutSel = h("select", { "aria-label": "Layout", onchange: () => setLayout(layoutSel.value) },
    h("option", { value: "split" }, "Code + app"), h("option", { value: "codeonly" }, "Code only"), h("option", { value: "apponly" }, "App only"));
  host.replaceChildren(
    h("div.pres-top",
      h("h1", "Project " + P.num + ": " + P.title), h("span.demo-label", "Demo state · simulated Workspace"),
      h("div.btnrow",
        B("◀ Previous", () => go(stepIdx - 1)), B("Next ▶", () => go(stepIdx + 1), ".primary"),
        B("Highlight Code", () => highlight()), B("Show Input", () => showSheet(P.primarySheet)), B("Show Output", () => showSheet(P.outputSheet)),
        B("Run Application", () => runApp(), ".primary"), B("Modify Sample", () => modify()), B("Show Architecture", () => architecture()),
        B("Reveal Answer", () => reveal()), B("Reset Demo", () => resetDemo()), B("Copy Source", () => copyText(files.map(f => "// " + f.name + "\n" + f.content).join("\n\n"), "Source copied")),
        B("Real Workspace steps", () => realSteps()), layoutSel,
        B("A−", () => font(-2)), B("A+", () => font(2)), B("Contrast", () => contrast()), B("Notes", () => notesToggle()),
        B("Instructor window", () => window.open(base() + "presenter/?p=" + P.num + "&view=guide", "as100guide", "width=560,height=760")),
        h("a.btn.small", { href: base() + "projects/" + P.dir + "/" }, "End Demo"))),
    h("div", { style: "padding:10px 14px 0" }, stepBox, dots, notes), main);

  const codeView = new CodeView(codeBox, { files: P.files.map(f => ({ name: f.name, content: f.content })), highlights: P.codeHighlights });
  const sheetView = new SheetView(sheetBox, { label: "Virtual Google Sheets (demo)", onEdit: async st => { ws = st; try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep */ } sheetView.setState(ws); saveDemo(); } });
  const inspector = new Inspector(inspBox);
  sheetView.setState(ws, { select: P.primarySheet });
  let fontPx = 16; codeView.setFont(fontPx);

  function paintStep() {
    const s = steps[stepIdx];
    stepBox.replaceChildren(h("h2", (stepIdx + 1) + ". " + s.title), h("p.mt0", s.explain));
    dots.replaceChildren(...steps.map((x, i) => h("a", { href: "?p=" + P.num + "&step=" + (i + 1), title: x.title, "aria-current": i === stepIdx ? "step" : null, onclick: e => { e.preventDefault(); go(i); } }, String(i + 1))));
    notes.replaceChildren(h("dl", h("dt", "Show"), h("dd", s.show), h("dt", "Click"), h("dd", s.click || "—"), h("dt", "Expected"), h("dd", s.expected)));
  }
  async function go(i) {
    if (i < 0 || i >= steps.length) { toast(i < 0 ? "This is the first step." : "Last step. Closing: " + P.recording.closing); return; }
    stepIdx = i; paintStep(); saveDemo();
    history.replaceState(null, "", "?p=" + P.num + "&step=" + (i + 1));
    if (chan) chan.postMessage({ type: "step", step: stepIdx });
    const a = steps[i].action || {};
    if (a.sheet) showSheet(a.sheet);
    if (a.highlight || steps[i].highlight) highlight(a.highlight || steps[i].highlight);
    if (a.run) await runApp(a.run === true ? P.entry : a.run);
    if (a.experiment) { const ex = P.experiments.find(x => x.id === a.experiment); if (ex) await modify(ex); }
  }
  function highlight(id) {
    const s = steps[stepIdx];
    const target = id || s.highlight || (P.codeHighlights[(codeView.current + 1) % P.codeHighlights.length] || {}).id;
    if (target) { codeView.selectId(target); codeView.toggleDim(true); }
    if (main.classList.contains("apponly")) setLayout("split");
  }
  function showSheet(name) { if (name) { sheetView.show(name); inspector.showData(ws); } }
  async function runApp(fn = P.entry) {
    const before = E.cloneDeep(ws);
    try {
      const res = await run.execute(ws, files, fn);
      ws = res.state; saveDemo();
      const created = ws.spreadsheet.sheets.map(s => s.name).filter(n => !before.spreadsheet.sheets.some(b => b.name === n));
      sheetView.setState(ws, { select: created[0] || P.outputSheet, markNew: created });
      inspector.showRun(res, { before });
      if (main.classList.contains("codeonly")) setLayout("split");
    } catch (e) { inspector.showError(e.message); }
  }
  async function modify(ex = P.experiments[0]) {
    const next = E.cloneDeep(ws); E.applyOps(next, ex.ops || []); ws = next;
    try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep */ }
    sheetView.setState(ws, { select: (ex.ops && ex.ops[0] && ex.ops[0].sheet) || P.primarySheet }); saveDemo();
    toast("Demo change: " + ex.change);
  }
  function architecture() {
    const d = h("dialog", h("h2.mt0", "Architecture"), h("ol", ...P.architecture.stages.map(s => h("li", h("b", s.label), " — " + s.text))), h("form", { method: "dialog" }, h("button.btn", "Close")));
    document.body.append(d); d.showModal(); d.addEventListener("close", () => d.remove());
  }
  function reveal() { toast("Expected: " + steps[stepIdx].expected); }
  async function resetDemo() {
    ws = canonical(); try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep */ }
    sheetView.setState(ws, { select: P.primarySheet }); inspector.showData(ws); codeView.clear(); saveDemo();
    toast("Demo reset to the canonical sample data. Your lesson work was not changed.");
  }
  function realSteps() {
    const d = h("dialog", h("h2.mt0", "Recording in a real Google Sheet"), h("ol", ...(P.recording.real || P.install.steps || []).map(s => h("li", typeof s === "string" ? s : s.text || s.title))),
      h("p.small", "Use a copy of the sample data in a test spreadsheet, never a live business file."), h("form", { method: "dialog" }, h("button.btn", "Close")));
    document.body.append(d); d.showModal(); d.addEventListener("close", () => d.remove());
  }
  function setLayout(v) { layoutSel.value = v; main.classList.remove("codeonly", "apponly"); if (v !== "split") main.classList.add(v); }
  function font(d) { fontPx = Math.min(30, Math.max(12, fontPx + d)); codeView.setFont(fontPx); document.documentElement.style.setProperty("--pres-font", fontPx + "px"); }
  function contrast() { const r = document.documentElement; r.dataset.contrast = r.dataset.contrast === "high" ? "" : "high"; }
  function notesToggle() { document.body.classList.toggle("recording"); toast(document.body.classList.contains("recording") ? "Notes hidden (recording view)." : "Notes shown."); }

  if (chan) chan.onmessage = e => {
    const m = e.data;
    if (m.type === "hello") chan.postMessage({ type: "step", step: stepIdx });
    if (m.cmd === "next") go(stepIdx + 1);
    if (m.cmd === "prev") go(stepIdx - 1);
    if (m.cmd === "run") runApp();
  };
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, select, [contenteditable], td") || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    const map = { ArrowRight: () => go(stepIdx + 1), n: () => go(stepIdx + 1), ArrowLeft: () => go(stepIdx - 1), p: () => go(stepIdx - 1), h: () => highlight(), r: () => runApp(), i: () => showSheet(P.primarySheet), o: () => showSheet(P.outputSheet), a: () => architecture(), m: () => modify(), q: () => reveal(), f: () => codeView.fullscreen(), "+": () => font(2), "=": () => font(2), "-": () => font(-2), c: () => contrast(), s: () => setLayout(layoutSel.value === "split" ? "codeonly" : layoutSel.value === "codeonly" ? "apponly" : "split"), g: () => notesToggle() };
    if (map[k]) { e.preventDefault(); map[k](); }
  });
  paintStep();
  await go(stepIdx);
  document.documentElement.dataset.ready = "true";
}
