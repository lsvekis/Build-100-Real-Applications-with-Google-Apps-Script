// Lesson player: wires the prerendered lesson page to the virtual Workspace, the code walkthrough,
// experiments, exercises, investigations, questions, prompts and local progress.
import { $, $$, h, esc, toast, confirmDialog, promptDialog, copyText, download, initChrome, initTabs, base } from "../core/ui.js";
import * as store from "../core/store.js";
import * as run from "../core/runner.js";
import { Editor } from "../components/editor.js";
import { CodeView } from "../components/codeview.js";
import { SheetView } from "../components/sheetview.js";
import { Inspector } from "../components/inspector.js";
import { AppPreview } from "../components/apppreview.js";
import { highlightJs } from "../components/highlight.js";

initChrome();
const E = window.AS100Engine;
const root = document.querySelector("[data-project]");
const P = await (await fetch(root.dataset.json)).json();
const NS = "learner:" + P.id + ":";
const runnableNames = P.runnable.map(f => f.name);
const original = () => P.runnable.map(f => ({ name: f.name, content: f.content }));
const csv = rows => rows.map(r => r.map(v => { if (v && typeof v === "object" && v.__date) v = new Date(v.__date); const s = v instanceof Date ? E.displayCell(v) : String(v === null || v === undefined ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\n") + "\n";
const sheetsOf = st => { const o = {}; st.spreadsheet.sheets.forEach(s => { o[s.name] = E.sheetValues(s); }); return o; };
const env = files => ({ files, datasets: P.datasets });
const failSummary = r => r.checks.filter(c => !c.pass).map(c => c.label + ": expected " + c.expected + ", got " + c.actual).join(" · ");

// ---------------------------------------------------------------- state
let files = (await store.get(NS + "files")) || original();
if (!Array.isArray(files) || files.map(f => f.name).join() !== runnableNames.join()) files = original();
let ws = await store.get(NS + "state");
let datasetId = (await store.get(NS + "dataset")) || "sample";
let progress = Object.assign({ ran: false, tests: null, experiments: {}, exercises: {}, investigations: {}, questions: {}, build: {}, prompts: 0 }, (await store.get(NS + "progress")) || {});
let lastRun = null, lastTests = null;
const saveProgress = () => { store.set(NS + "progress", progress); paintProgress(); };
const saveState = () => store.set(NS + "state", ws);

async function freshState(id) {
  const st = E.createState(P.datasets[id]);
  try { return (await run.recalc(st, files)).state; } catch (e) { return st; }
}
if (!ws) ws = await freshState(datasetId);

// ---------------------------------------------------------------- tabs + progress
const tabs = initTabs($(".tabs"), (id) => { if (id === "code" && codeView) setTimeout(() => {}, 0); });
function score() {
  const parts = [
    progress.ran ? 1 : 0,
    progress.tests && progress.tests.passed === progress.tests.total ? 1 : 0,
    Object.values(progress.experiments).filter(Boolean).length / P.experiments.length,
    Object.values(progress.exercises).filter(Boolean).length / P.exercises.length,
    Object.values(progress.investigations).filter(Boolean).length / P.investigations.length,
    Math.min(1, Object.values(progress.questions).filter(Boolean).length / 8),
    Object.values(progress.build).filter(Boolean).length / P.buildSteps.length,
  ];
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
function nextAction() {
  if (!progress.ran) return ["Run the application", "run", "Open the Run tab and click Run Application."];
  if (!(progress.tests && progress.tests.passed === progress.tests.total)) return ["Run the tests", "run", "Click Run Tests and check every test passes."];
  const ex = P.experiments.find(e => !progress.experiments[e.id]); if (ex) return ["Experiment: " + ex.title, "experiments", ""];
  const x = P.exercises.find(e => !progress.exercises[e.id]); if (x) return ["Exercise: " + x.title, "exercises", ""];
  const d = P.investigations.find(e => !progress.investigations[e.id]); if (d) return ["Investigate: " + d.title, "debug", ""];
  if (Object.values(progress.questions).filter(Boolean).length < 8) return ["Answer the questions", "qa", ""];
  return ["Try the independent extension", "overview", "Then reflect and move on to the next project."];
}
function paintProgress() {
  const pct = score();
  $$("[data-progress-bar]").forEach(b => { b.style.width = pct + "%"; });
  $$("[data-progress-text]").forEach(t => { t.textContent = pct + "% complete"; });
  const [label, tab, extra] = nextAction();
  const na = $("[data-next-action]");
  if (na) { na.replaceChildren(...[h("span", "Recommended next: "), h("b", label), " ", h("button.btn.small", { type: "button", onclick: () => tabs.select(tab) }, "Go"), extra ? h("span.muted.small", " " + extra) : null].filter(Boolean)); }
  const tick = (id, done) => { const t = $('[role="tab"][data-tab="' + id + '"]'); if (!t) return; let s = $(".tick", t); if (done && !s) t.append(h("span.tick", { "aria-label": "completed" }, "✓")); if (!done && s) s.remove(); };
  tick("run", progress.ran && progress.tests && progress.tests.passed === progress.tests.total);
  tick("experiments", P.experiments.every(e => progress.experiments[e.id]));
  tick("exercises", P.exercises.every(e => progress.exercises[e.id]));
  tick("debug", P.investigations.every(e => progress.investigations[e.id]));
  tick("qa", Object.values(progress.questions).filter(Boolean).length >= 8);
  tick("build", P.buildSteps.every((s, i) => progress.build[i]));
  store.set("learner:index:" + P.id, { pct, title: P.title, number: P.number, updated: Date.now(), testsPassed: progress.tests ? progress.tests.passed : 0, testsTotal: progress.tests ? progress.tests.total : P.tests.filter(t => t.kind === "local").length, complete: pct >= 100 });
}

// ---------------------------------------------------------------- run tab
const sheetView = new SheetView($("#run-sheet"), {
  onEdit: async (st) => { ws = st; try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep values */ } sheetView.setState(ws); dataDirty = true; saveState(); },
  onMenu: (fn, label) => { toast("Menu: " + label + " → " + fn + "()"); runFn(fn); },
});
const inspector = new Inspector($("#run-inspector"));
let dataDirty = false;
const fnSelect = h("select", { id: "fn-select", "aria-label": "Function to run" }, ...P.functions.map(f => h("option", { value: f.name }, f.name + "() — " + f.label)));
const dsSelect = h("select", { "aria-label": "Dataset" }, ...Object.entries(P.datasets).filter(([, d]) => !d.hidden).map(([id, d]) => h("option", { value: id, selected: id === datasetId ? true : null }, d.label)));
$("#run-controls").replaceChildren(
  h("div.btnrow",
    h("button.btn.primary", { type: "button", id: "btn-run-app", onclick: () => runFn(P.entry) }, "▶ Run Application"),
    h("span", fnSelect), h("button.btn", { type: "button", onclick: () => runFn(fnSelect.value) }, "Run Selected Function"),
    h("button.btn", { type: "button", id: "btn-run-tests", onclick: runTests }, "Run Tests"),
    h("button.btn", { type: "button", onclick: stepThrough }, "Step Through Example")),
  h("div.btnrow",
    h("label.small", { for: "ds-select" }, "Data:"), Object.assign(dsSelect, { id: "ds-select" }),
    h("button.btn.small", { type: "button", onclick: () => loadDataset(dsSelect.value) }, "Load Sample Data"),
    h("button.btn.small", { type: "button", onclick: resetApp }, "Reset Application"),
    h("button.btn.small.ghost", { type: "button", onclick: () => { inspector.panes.log.replaceChildren(h("p.muted", "Log cleared.")); toast("Execution log cleared."); } }, "Clear Execution Log")));
sheetView.setState(ws);

// Simulated HtmlService: sidebars, dialogs and web app pages appear in #run-preview.
let webQuery = P.webQuery || "";
window.AS100_LESSON = { state: () => ws };
const preview = new AppPreview($("#run-preview"), {
  call: async (fn, args) => {
    const before = E.cloneDeep(ws);
    const res = await run.execute(ws, files, fn, { args, client: true });
    ws = res.state; saveState();
    sheetView.setState(ws);
    inspector.showRun(res, { before });
    return { ok: res.ok, value: res.returnValue, error: res.error };
  },
  navigate: (q) => { webQuery = q; runFn("doGet", { query: q }); },
});
async function runFn(fn, opts = {}) {
  const def = P.functions.find(f => f.name === fn);
  if (fn === "doGet" && !opts.args) { const q = opts.query !== undefined ? opts.query : webQuery; opts = Object.assign({}, opts, { args: [E.webEvent(q)], query: q }); }
  if (def && def.prompt && !opts.promptResponses) {
    const answer = await promptDialog(def.prompt.message, def.prompt.value || "");
    opts = Object.assign({}, opts, { promptResponses: [answer] });
  }
  const before = E.cloneDeep(ws);
  const btn = $("#btn-run-app"); btn.disabled = true;
  try {
    const res = await run.execute(ws, files, fn, opts);
    lastRun = res;
    ws = res.state; saveState();
    const created = res.state.spreadsheet.sheets.map(s => s.name).filter(n => !before.spreadsheet.sheets.some(b => b.name === n));
    const target = created[0] || (fn === P.entry ? P.outputSheet : null);
    sheetView.setState(ws, { select: target, markNew: created });
    let expected = null;
    if (!dataDirty) {
      const outs = P.expectedOutputs.filter(x => x.run === fn && x.dataset === datasetId);
      if (outs.length) expected = outs.flatMap(x => x.expect.map(e => E.check(e, { result: res, before, after: res.state })));
    }
    inspector.showRun(res, { expected, before });
    if (res.ui && res.ui.html) preview.show(res.ui.html, opts.query || "");
    if (fn === P.entry && res.ok) { progress.ran = true; saveProgress(); }
    return res;
  } catch (e) { inspector.showError(e.message); return null; }
  finally { btn.disabled = false; }
}
async function runTests() {
  const out = [];
  for (const t of P.tests) {
    if (t.kind !== "local") { out.push({ name: t.name, manual: t.manual, kindLabel: "Requires manual verification", pass: false, checks: [] }); continue; }
    try { const r = await run.runCase(t, env(files)); out.push({ name: t.name, pass: r.pass, checks: r.checks, explain: t.explain, kindLabel: "Locally verified" }); }
    catch (e) { out.push({ name: t.name, pass: false, checks: [{ pass: false, label: "Run", expected: "completes", actual: e.message }], explain: t.explain, kindLabel: "Locally verified" }); }
  }
  inspector.showTests(out);
  const auto = out.filter(r => !r.manual);
  progress.tests = { passed: auto.filter(r => r.pass).length, total: auto.length };
  lastTests = out; saveProgress();
}
async function stepThrough() {
  try { const steps = await run.trace(P.trace, sheetsOf(ws)); inspector.showSteps(steps); }
  catch (e) { inspector.showError("The example trace could not run on this data: " + e.message); }
}
async function loadDataset(id) {
  datasetId = id; dataDirty = false; store.set(NS + "dataset", id);
  ws = await freshState(id); saveState(); sheetView.setState(ws, { select: P.primarySheet });
  toast("Loaded: " + P.datasets[id].label);
}
async function resetApp() {
  if (!(await confirmDialog("Reset the application? The virtual spreadsheet goes back to the sample data and generated sheets are removed. Your code is kept."))) return;
  await loadDataset("sample"); dsSelect.value = "sample";
}

// ---------------------------------------------------------------- data tab
$$("[data-ds-action]").forEach(b => b.addEventListener("click", async () => {
  const a = b.dataset.dsAction;
  const primary = P.datasets.sample.sheets[P.primarySheet];
  if (a === "copy") copyText(csv(primary), "Raw data copied");
  else if (a === "csv") download(P.primarySheet.toLowerCase().replace(/\s+/g, "-") + ".csv", csv(primary), "text/csv");
  else if (a === "preview") tabs.select("run");
  else if (a === "restore") { if (await confirmDialog("Restore the original sample data? Edits to the virtual spreadsheet are replaced.")) { await loadDataset("sample"); dsSelect.value = "sample"; } }
  else { await loadDataset(a); dsSelect.value = a; tabs.select("run"); }
}));

// ---------------------------------------------------------------- code tab
const allFiles = P.files.map(f => ({ name: f.name, content: f.content }));
const codeView = new CodeView($("#walk-code"), { files: allFiles, highlights: P.codeHighlights, cards: $("#walk-cards") });
let editor = null;
$("#btn-edit-code").addEventListener("click", () => {
  const box = $("#code-edit"); box.hidden = !box.hidden;
  $("#btn-edit-code").setAttribute("aria-expanded", String(!box.hidden));
  if (!box.hidden && !editor) editor = new Editor($("#code-editor"), { files, label: "My code", onChange: (f) => { files = f; store.set(NS + "files", files); } });
});
$("#btn-restore-code").addEventListener("click", async () => {
  if (!(await confirmDialog("Restore the original code? Your edits to this project's code are replaced (exercise and investigation work is kept)."))) return;
  files = original(); await store.set(NS + "files", files); if (editor) editor.setFiles(files); toast("Original code restored.");
});

// ---------------------------------------------------------------- learn tab: architecture
const archBox = $("#arch-detail");
$$("[data-stage]").forEach(b => b.addEventListener("click", () => {
  $$("[data-stage]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  const s = P.architecture.stages.find(x => x.id === b.dataset.stage);
  const hl = P.codeHighlights.find(x => x.id === s.highlight);
  archBox.replaceChildren(h("h3.mt0", s.label), h("p", s.text), h("dl.kv",
    h("dt", "Input"), h("dd", s.input), h("dt", "Output"), h("dd", s.output), h("dt", "Methods"), h("dd", s.methods.join(", ")), h("dt", "Possible errors"), h("dd", s.errors)),
    h("pre.code", { html: highlightJs(hl.code) }),
    h("button.btn.small", { type: "button", onclick: () => { tabs.select("code"); codeView.selectId(hl.id); } }, "Show this in the Code tab"));
}));

// ---------------------------------------------------------------- build tab
let buildCode = (await store.get(NS + "build")) || P.starter[0].content;
const buildEditor = new Editor($("#build-editor"), { files: [{ name: "Code.gs", content: buildCode }], label: "Build editor", onChange: f => { buildCode = f[0].content; store.set(NS + "build", buildCode); } });
const buildFiles = () => files.map(f => f.name === "Code.gs" ? { name: "Code.gs", content: buildCode } : f);
$$("[data-build-step]").forEach(li => {
  const i = +li.dataset.buildStep, s = P.buildSteps[i], out = $(".build-result", li);
  if (progress.build[i]) li.classList.add("done");
  $(".btn-check", li).addEventListener("click", async () => {
    let checks = [];
    if (s.checkpoint.noCode) checks = s.checkpoint.expect.map(e => E.check(e, { after: ws, before: ws, result: null }));
    else for (const c of s.checkpoint.cases) { try { const r = await run.runCase(c, env(buildFiles())); checks.push(...r.checks); } catch (e) { checks.push({ pass: false, label: "Run", expected: "completes", actual: e.message }); } }
    const pass = checks.length && checks.every(c => c.pass);
    out.replaceChildren(h("div.result." + (pass ? "pass" : "fail"), h("span.icon", pass ? "✓" : "✗"), h("div", h("b", pass ? "Checkpoint passed: " + s.checkpoint.label : "Not yet: " + s.checkpoint.label), ...checks.filter(c => !c.pass).map(c => h("div.detail", c.label + " — expected " + c.expected + ", got " + c.actual)))));
    if (pass) { progress.build[i] = true; li.classList.add("done"); saveProgress(); }
  });
  const load = $(".btn-load", li);
  if (load) load.addEventListener("click", async () => {
    if (!(await confirmDialog("Replace the build editor's code with the complete code for this checkpoint?"))) return;
    buildCode = s.code === "@solution" ? P.runnable.find(f => f.name === "Code.gs").content : s.code;
    buildEditor.setFiles([{ name: "Code.gs", content: buildCode }]); store.set(NS + "build", buildCode); toast("Checkpoint code loaded.");
  });
});

// ---------------------------------------------------------------- experiments
function diffView(patches) {
  return h("div.diff", ...patches.flatMap(p => [h("div.muted", p.file || "Code.gs"), ...(p.find || "").split("\n").map(l => h("div.del", l)), ...(p.replace !== undefined ? p.replace : p.append || "").split("\n").map(l => h("div.add", l))]));
}
P.experiments.forEach(ex => {
  const card = $('[data-exp="' + ex.id + '"]'); if (!card) return;
  const mount = $(".mount", card);
  let st = null, xfiles = null, applied = false, guess = null;
  const sv = h("div"); const res = h("div"); const status = $(".status", card);
  const view = new SheetView(sv, { compact: true, label: "Experiment sheet", onEdit: async (s) => { st = s; try { st = (await run.recalc(st, xfiles)).state; } catch (e) { /* ignore */ } view.setState(st); } });
  const start = async () => { st = E.createState(P.datasets[ex.start]); xfiles = P.runnable.map(f => ({ ...f })); applied = false; try { st = (await run.recalc(st, xfiles)).state; } catch (e) { /* ignore */ } view.setState(st, { select: Object.keys(P.datasets[ex.start].sheets)[0] }); res.replaceChildren(h("p.muted.small", "Starting state loaded: " + P.datasets[ex.start].label + ". Make your prediction, then apply the change.")); };
  const pred = ex.predict.choices ? h("fieldset", h("legend", ex.predict.question), ...ex.predict.choices.map(c => h("label.opt", h("input", { type: "radio", name: "pred-" + ex.id, value: c, onchange: () => { guess = c; } }), c))) : h("div.field", h("label", { for: "pred-" + ex.id }, ex.predict.question), h("input", { id: "pred-" + ex.id, type: "text", oninput: e => { guess = e.target.value; } }));
  const apply = async () => {
    if (!st) await start();
    if (ex.ops) { E.applyOps(st, ex.ops); try { st = (await run.recalc(st, xfiles)).state; } catch (e) { /* ignore */ } view.setState(st, { changed: ex.ops.filter(o => o.a1).map(o => o.sheet + "!" + E.parseA1Cell(o.a1).r + "," + E.parseA1Cell(o.a1).c) }); }
    if (ex.patches) { xfiles = E.applyPatches(xfiles, ex.patches); try { st = (await run.recalc(st, xfiles)).state; } catch (e) { /* ignore */ } view.setState(st); }
    applied = true; toast("Change applied: " + ex.change);
  };
  const go = async () => {
    if (!st) await start();
    const before = E.cloneDeep(st);
    try {
      const r = ex.run ? await run.execute(st, xfiles, ex.run, ex.args ? { args: ex.args, client: !!ex.client } : undefined) : Object.assign({ ok: true, logs: [], ui: { alerts: [], toasts: [] } }, await run.recalc(st, xfiles));
      st = r.state; view.setState(st, { select: P.outputSheet });
      const checks = ex.expect.map(e => E.check(e, { result: r, before, after: r.state }));
      const pass = checks.every(c => c.pass);
      res.replaceChildren(
        guess !== null ? h("div.note" + (guess === ex.predict.answer ? ".good" : ".warn"), "Your prediction: " + guess + (ex.predict.answer ? " · Expected: " + ex.predict.answer : "")) : null,
        h("div.result." + (pass ? "pass" : "fail"), h("span.icon", pass ? "✓" : "✗"), h("div", h("b", pass ? "Result matches: " + ex.expected : "Not the documented result yet"), ...checks.filter(c => !c.pass).map(c => h("div.detail", c.label + ": expected " + c.expected + ", got " + c.actual)), !applied && !pass ? h("div.detail", "Tip: click Apply Change (or edit the cells yourself) before running.") : null)),
        r.logs.length ? h("pre.log", r.logs.map(l => l.text).join("\n")) : null,
        r.ok ? null : h("div.result.fail", h("span.icon", "✗"), h("div.detail", r.error.message)),
        pass ? h("div.note", h("p", ex.explain)) : null);
      if (pass) { progress.experiments[ex.id] = true; status.replaceChildren(h("span.badge.done", "Completed")); saveProgress(); }
    } catch (e) { res.replaceChildren(h("div.result.fail", h("span.icon", "✗"), h("div.detail", e.message))); }
  };
  mount.replaceChildren(
    h("div.predict", pred),
    ex.patches ? h("details.more", h("summary", "Code change for this experiment"), diffView(ex.patches)) : null,
    h("div.btnrow",
      h("button.btn.small", { type: "button", onclick: start }, "Load Starting State"),
      h("button.btn.small", { type: "button", onclick: apply }, "Apply Change"),
      h("button.btn.small.primary", { type: "button", onclick: go }, ex.run ? "Run " + ex.run + "()" : "Recalculate formulas"),
      h("button.btn.small.ghost", { type: "button", onclick: () => { start(); toast("Experiment reset."); } }, "Reset Experiment")),
    sv, res);
  if (progress.experiments[ex.id]) status.replaceChildren(h("span.badge.done", "Completed"));
  start();
});

// ---------------------------------------------------------------- exercises
function startFilesFor(code) { return code === "starter" ? P.runnable.map(f => f.name === "Code.gs" ? { name: "Code.gs", content: P.starter[0].content } : { ...f }) : P.runnable.map(f => ({ ...f })); }
for (const x of P.exercises) {
  const card = $('[data-ex="' + x.id + '"]'); if (!card) continue;
  const mount = $(".mount", card), status = $(".status", card);
  const key = NS + "ex:" + x.id;
  const saved = await store.get(key);
  let xfiles = saved && saved.files ? saved.files : startFilesFor(x.starter.code);
  let hintsShown = saved && saved.hints || 0, attempts = saved && saved.attempts || 0;
  const persist = () => store.set(key, { files: xfiles, hints: hintsShown, attempts });
  const hintList = h("ol.hints"); const hintBtn = h("button.btn.small", { type: "button" }, "Show a hint");
  const paintHints = () => { hintList.replaceChildren(...x.hints.slice(0, hintsShown).map(t => h("li", t))); hintBtn.textContent = hintsShown >= x.hints.length ? "All hints shown" : "Show hint " + (hintsShown + 1) + " of " + x.hints.length; hintBtn.disabled = hintsShown >= x.hints.length; };
  hintBtn.addEventListener("click", () => { hintsShown++; paintHints(); persist(); });
  const out = h("div"); const solBox = h("div");
  let ed = null, answers = null;
  const solBtn = h("button.btn.small.ghost", { type: "button", disabled: true }, "Show Solution");
  if (x.verify.answers) {
    answers = x.verify.answers.map((a, i) => h("div.field", h("label", { for: "ans-" + x.id + "-" + i }, a.q), h("input", { id: "ans-" + x.id + "-" + i, type: "text", autocomplete: "off" })));
  } else {
    ed = h("div");
  }
  const verify = async () => {
    attempts++; persist(); solBtn.disabled = false;
    if (answers) {
      const results = x.verify.answers.map((a, i) => { const v = $("input", answers[i]).value.trim().toLowerCase(); return { q: a.q, pass: a.accept.some(acc => acc.toLowerCase() === v) }; });
      const pass = results.every(r => r.pass);
      out.replaceChildren(h("div.result." + (pass ? "pass" : "fail"), h("span.icon", pass ? "✓" : "✗"), h("div", h("b", pass ? "All answers correct." : results.filter(r => !r.pass).length + " answer(s) not right yet."), ...results.filter(r => !r.pass).map(r => h("div.detail", "Check: " + r.q)))));
      if (pass) done();
      return;
    }
    const checks = [];
    for (const c of x.verify.cases) { try { const r = await run.runCase(c, env(xfiles)); checks.push(...r.checks.map(k => Object.assign(k, { label: (c.dataset ? "[" + c.dataset + " data] " : "") + k.label }))); } catch (e) { checks.push({ pass: false, label: "Run", expected: "completes", actual: e.message }); } }
    const pass = checks.every(c => c.pass);
    out.replaceChildren(h("div.result." + (pass ? "pass" : "fail"), h("span.icon", pass ? "✓" : "✗"), h("div", h("b", pass ? "Verified: your code meets every requirement." : "Not yet. " + checks.filter(c => !c.pass).length + " check(s) failed."), ...checks.map(c => h("div.detail", (c.pass ? "✓ " : "✗ ") + c.label + " — expected " + c.expected + (c.pass ? "" : ", got " + c.actual))))));
    if (pass) done();
  };
  const done = () => { progress.exercises[x.id] = true; status.replaceChildren(h("span.badge.done", "Verified")); saveProgress(); out.append(h("div.note.good", h("p", x.explanation))); };
  solBtn.addEventListener("click", () => {
    const parts = [h("h4", "Solution")];
    if (x.solution.text) parts.push(h("p", x.solution.text));
    if (x.solution.patches) parts.push(diffView(x.solution.patches), h("button.btn.small", { type: "button", onclick: async () => { if (!(await confirmDialog("Replace your exercise code with the solution?"))) return; xfiles = E.applyPatches(startFilesFor(x.starter.code), x.solution.patches); ed && edObj.setFiles(xfiles); persist(); toast("Solution applied. Click Verify to confirm."); } }, "Apply solution to my exercise code"));
    parts.push(h("p", x.explanation));
    solBox.replaceChildren(...parts);
  });
  let edObj = null;
  mount.replaceChildren(
    h("div.btnrow", hintBtn), hintList,
    answers ? h("div", ...answers) : ed,
    h("div.btnrow",
      h("button.btn.small.primary", { type: "button", onclick: verify }, "Verify"),
      solBtn,
      answers ? null : h("button.btn.small.ghost", { type: "button", onclick: async () => { if (!(await confirmDialog("Reset this exercise's code to its starting state?"))) return; xfiles = startFilesFor(x.starter.code); edObj.setFiles(xfiles); persist(); } }, "Reset Exercise")),
    out, solBox);
  if (ed) edObj = new Editor(ed, { files: xfiles, label: "Exercise " + x.title, onChange: f => { xfiles = f; persist(); } });
  paintHints();
  if (attempts) solBtn.disabled = false;
  if (progress.exercises[x.id]) status.replaceChildren(h("span.badge.done", "Verified"));
}

// ---------------------------------------------------------------- investigations
for (const d of P.investigations) {
  const card = $('[data-inv="' + d.id + '"]'); if (!card) continue;
  const mount = $(".mount", card), status = $(".status", card);
  const key = NS + "inv:" + d.id;
  const brokenFiles = () => d.patches ? E.applyPatches(P.runnable, d.patches) : P.runnable.map(f => ({ ...f }));
  const brokenState = () => E.applyOps(E.createState(P.datasets[d.start]), d.ops || []);
  const saved = await store.get(key);
  let ifiles = saved && saved.files || brokenFiles(), ist = saved && saved.state || brokenState(), causeOk = !!(saved && saved.causeOk), hints = saved && saved.hints || 0;
  const persist = () => store.set(key, { files: ifiles, state: ist, causeOk, hints });
  const svBox = h("div"), edBox = h("div"), out = h("div"), hintList = h("ol.hints");
  const sv = new SheetView(svBox, { compact: true, label: "Investigation sheet", onEdit: (s) => { ist = s; persist(); } });
  sv.setState(ist);
  const ed = new Editor(edBox, { files: ifiles, label: "Investigation code", onChange: f => { ifiles = f; persist(); } });
  const hintBtn = h("button.btn.small", { type: "button" }, "Show a hint");
  const paintHints = () => { hintList.replaceChildren(...d.hints.slice(0, hints).map(t => h("li", t))); hintBtn.disabled = hints >= d.hints.length; hintBtn.textContent = hints >= d.hints.length ? "All hints shown" : "Show hint " + (hints + 1) + " of " + d.hints.length; };
  hintBtn.addEventListener("click", () => { hints++; paintHints(); persist(); });
  const cause = h("fieldset", h("legend", d.cause.question), ...d.cause.options.map((o, i) => h("label.opt", h("input", { type: "radio", name: "cause-" + d.id, value: i }), o)));
  const causeOut = h("div");
  const reproduce = async () => {
    const r = await run.execute(ist, ifiles, d.run || P.entry);
    sv.setState(r.state, { select: P.outputSheet });
    out.replaceChildren(h("h4", "What happens now"), r.ok ? h("div.result.pass", h("span.icon", "✓"), h("div.detail", "Ran without an error.")) : h("div.result.fail", h("span.icon", "✗"), h("div.detail", r.error.name + ": " + r.error.message + (r.error.line ? " (" + r.error.file + " line " + r.error.line + ")" : ""))), r.logs.length ? h("pre.log", r.logs.map(l => l.text).join("\n")) : null);
  };
  const verify = async () => {
    if (!causeOk) { causeOut.replaceChildren(h("div.note.warn", "Identify the cause first: choose an answer above and click Check Cause.")); return; }
    const checks = [];
    for (const c of d.verify.cases) { const def = c.useCurrentState ? Object.assign({}, c, { state: ist }) : c; try { const r = await run.runCase(def, env(ifiles)); checks.push(...r.checks); } catch (e) { checks.push({ pass: false, label: "Run", expected: "completes", actual: e.message }); } }
    const pass = checks.every(c => c.pass);
    out.replaceChildren(h("div.result." + (pass ? "pass" : "fail"), h("span.icon", pass ? "✓" : "✗"), h("div", h("b", pass ? "Fixed and verified." : "Not fixed yet."), ...checks.filter(c => !c.pass).map(c => h("div.detail", c.label + ": expected " + c.expected + ", got " + c.actual)))),
      pass ? h("div.note.good", h("p", h("b", "Explanation: "), d.explanation), h("p", h("b", "Prevention: "), d.prevention)) : null);
    if (pass) { progress.investigations[d.id] = true; status.replaceChildren(h("span.badge.done", "Solved")); saveProgress(); }
  };
  mount.replaceChildren(
    h("div.btnrow", h("button.btn.small", { type: "button", onclick: reproduce }, "Run the Broken Application"), hintBtn), hintList,
    h("div.two", h("div", h("h4", "Code"), edBox), h("div", h("h4", "Data"), svBox)),
    h("div.predict", cause, h("button.btn.small", { type: "button", onclick: () => { const v = $("input:checked", cause); if (!v) return; causeOk = +v.value === d.cause.answer; persist(); causeOut.replaceChildren(h("div.note" + (causeOk ? ".good" : ".warn"), causeOk ? "Correct cause. Now fix it in the code or data and click Verify Fix." : "Not quite. Look at the symptoms and hints again.")); } }, "Check Cause"), causeOut),
    h("div.btnrow",
      h("button.btn.small.primary", { type: "button", onclick: verify }, "Verify Fix"),
      h("button.btn.small.ghost", { type: "button", onclick: async () => { if (!(await confirmDialog("Reset this investigation to its broken starting state?"))) return; ifiles = brokenFiles(); ist = brokenState(); causeOk = false; hints = 0; ed.setFiles(ifiles); sv.setState(ist); paintHints(); persist(); out.replaceChildren(); causeOut.replaceChildren(); } }, "Reset Investigation")),
    out);
  paintHints();
  if (progress.investigations[d.id]) status.replaceChildren(h("span.badge.done", "Solved"));
}

// ---------------------------------------------------------------- questions
$$("[data-q]").forEach(card => {
  const q = P.questions.find(x => x.id === card.dataset.q);
  const fb = $(".feedback", card), btn = $(".btn-check-q", card);
  if (progress.questions[q.id]) fb.replaceChildren(h("span.badge.done", "Answered correctly"));
  btn.addEventListener("click", () => {
    let correct = null;
    if (q.type === "mc" || q.type === "error") { const v = $("input:checked", card); if (!v) return toast("Choose an answer first."); correct = +v.value === q.answer; }
    else if (q.type === "multi") { const vs = $$("input:checked", card).map(i => +i.value).sort().join(); correct = vs === q.answer.slice().sort().join(); }
    else if (q.type === "predict" || q.type === "complete") { const v = $("input[type=text]", card).value.trim().toLowerCase().replace(/\s+/g, " "); correct = q.accept.some(a => a.toLowerCase() === v); }
    else if (q.type === "short") { const v = $("textarea", card).value.trim(); if (v.length < 15) return toast("Write a sentence or two first."); correct = null; }
    const parts = [];
    if (correct === true) parts.push(h("div.result.pass", h("span.icon", "✓"), h("div", h("b", "Correct."), h("div.detail", q.explain))));
    else if (correct === false) parts.push(h("div.result.fail", h("span.icon", "✗"), h("div", h("b", "Not quite."), h("div.detail", "Common misreading: " + q.misconception), h("div.detail", "Try again, or reveal the answer below."))));
    else parts.push(h("div.note", h("p", h("b", "Model answer: "), q.answer), h("p", "Self-assessment: tick what your answer covered. This is not graded automatically."), ...q.rubric.map((r, i) => h("label", { style: "display:flex;gap:6px;font-weight:500" }, h("input", { type: "checkbox", onchange: () => { const all = $$('input[type=checkbox]', fb).every(c => c.checked); if (all) { progress.questions[q.id] = true; saveProgress(); } } }), r))));
    parts.push(h("button.btn.small.ghost", { type: "button", onclick: () => { tabs.select("code"); codeView.selectId(q.codeRef); } }, "Show the related code"));
    fb.replaceChildren(...parts);
    if (correct) { progress.questions[q.id] = true; saveProgress(); }
  });
});

// ---------------------------------------------------------------- prompts
const KEY_RE = /\b(AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9_-]{20,}|ya29\.[A-Za-z0-9._-]{20,})\b/g;
P.prompts.forEach(pr => {
  const card = $('[data-prompt="' + pr.kind + '"]'); if (!card) return;
  const mount = $(".mount", card);
  const vars = Object.assign({}, pr.vars || {});
  const inc = { code: true, dataset: true, errors: true, tests: true };
  const ta = h("textarea", { "aria-label": "Prompt text (editable)", rows: 14 });
  let customized = false;
  const compose = () => {
    let t = "Act as a professional Google Apps Script developer and teacher.\n\nProject: " + P.title + " (Project " + P.num + ")\nObjective: " + pr.objective + "\n\n" + pr.task;
    Object.entries(vars).forEach(([k, v]) => { t = t.split("{{" + k + "}}").join(v); });
    const code = files.map(f => "// " + f.name + "\n" + f.content).join("\n\n");
    const sheet = E.getSheet(ws, P.primarySheet);
    const data = sheet ? csv(E.sheetValues(sheet)) : "(sheet " + P.primarySheet + " not found)";
    const docs = (ws.drive ? ws.drive.items : []).filter(i => i.doc && !i.trashed).slice(0, 4);
    const docText = docs.length ? "\n\nGoogle Docs in the virtual Drive (simulated):\n" + docs.map(i => "--- " + i.name + " ---\n" + E.docPlainText(i.doc).slice(0, 1500)).join("\n") + "\n" : "";
    const errs = lastRun ? (lastRun.ok ? "No error. Log:\n" + lastRun.logs.map(l => l.text).join("\n") : lastRun.error.name + ": " + lastRun.error.message + "\nLog:\n" + lastRun.logs.map(l => l.text).join("\n")) : "(not run yet: click Run Application on the Run tab)";
    const tests = lastTests ? lastTests.filter(r => !r.manual).map(r => (r.pass ? "PASS " : "FAIL ") + r.name + (r.pass ? "" : " — " + failSummary(r))).join("\n") : "(tests not run yet: click Run Tests on the Run tab)";
    t = t.split("[CURRENT SOURCE CODE]").join(inc.code ? "```javascript\n" + code + "\n```" : "(source code not included)");
    t = t.split("[CURRENT DATASET]").join(inc.dataset ? "```csv\n" + data + "```" + docText : "(dataset not included)");
    t = t.split("[EXECUTION ERRORS]").join(inc.errors ? errs : "(execution details not included)");
    t = t.split("[TEST RESULTS]").join(inc.tests ? tests : "(test results not included)");
    t += "\n\nExpected deliverables:\n" + pr.deliverables.map(d => "- " + d).join("\n") + "\n\nUse only documented Apps Script methods and say so if something is not possible. Do not invent API methods.";
    if (KEY_RE.test(t)) { t = t.replace(KEY_RE, "[REDACTED KEY]"); toast("A value that looks like an API key was removed from the prompt."); }
    return t;
  };
  const refresh = () => { if (!customized) ta.value = compose(); };
  ta.addEventListener("input", () => { customized = true; });
  const varInputs = Object.keys(vars).map(k => h("div.field", h("label", { for: "pv-" + pr.kind + "-" + k }, k.replace(/_/g, " ").toLowerCase()), h("input", { id: "pv-" + pr.kind + "-" + k, type: "text", value: vars[k], oninput: e => { vars[k] = e.target.value; refresh(); } })));
  const tog = (k, label) => h("label", h("input", { type: "checkbox", checked: true, onchange: e => { inc[k] = e.target.checked; refresh(); } }), label);
  mount.replaceChildren(
    varInputs.length ? h("div.vars", ...varInputs) : null,
    h("div.toggles", tog("code", "Include Current Code"), tog("dataset", "Include Current Dataset"), tog("errors", "Include Execution Errors"), tog("tests", "Include Test Results")),
    h("div.promptbox", ta),
    h("div.btnrow",
      h("button.btn.small.primary", { type: "button", onclick: () => { copyText(ta.value, "Prompt copied"); progress.prompts++; saveProgress(); } }, "Copy Prompt"),
      h("button.btn.small", { type: "button", onclick: () => { customized = false; refresh(); toast("Prompt rebuilt from your current code and data."); } }, "Refresh with My Code and Data"),
      h("button.btn.small", { type: "button", onclick: () => download("project-" + P.num + "-prompt-" + pr.kind + ".md", "# " + pr.title + "\n\n" + ta.value + "\n\n## Verify\n" + pr.verify.map(v => "- " + v).join("\n") + "\n\n## Follow-up\n" + pr.followUp + "\n") }, "Export Prompt")));
  refresh();
  $$('[role="tab"][data-tab="prompts"]').forEach(t => t.addEventListener("click", refresh));
});

// ---------------------------------------------------------------- reflection notes
const notes = $("#reflection-notes");
if (notes) { notes.value = (await store.get(NS + "notes")) || ""; notes.addEventListener("input", () => store.set(NS + "notes", notes.value)); }
$("#btn-reset-lesson") && $("#btn-reset-lesson").addEventListener("click", async () => {
  if (!(await confirmDialog("Reset this whole lesson? Your code, data, progress, exercise and investigation work for Project " + P.num + " are deleted from this browser. Presenter demo state is not affected."))) return;
  await store.clearPrefix(NS); await store.del("learner:index:" + P.id); location.reload();
});

// Deep links such as #code/h3
const deep = location.hash.slice(1).split("/");
if (deep[0] === "code" && deep[1]) codeView.selectId(deep[1]);
paintProgress();
document.documentElement.dataset.ready = "true";
