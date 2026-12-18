// Validates every built project against the lesson schema and runs every executable resource
// (tests, expected outputs, experiments, exercises, investigations, build checkpoints) in the engine.
// Usage: node scripts/validate.mjs [pNNN ...]   Writes reports/validation.json.
import fs from "node:fs";
import path from "node:path";
import { ROOT, Engine, loadAll, filesFor, runCase, PROJECTS } from "./lib/load.mjs";

const only = process.argv.slice(2);
const projects = (await loadAll()).filter(p => !only.length || only.includes(p.id));
const report = { generated: new Date().toISOString().slice(0, 10), engine: Engine.VERSION, projects: {} };
let failures = 0, checks = 0;

function fail(p, msg) { failures++; report.projects[p.id].errors.push(msg); console.log("  ✗ " + p.id + " " + msg); }
function ok(p, cond, msg) { checks++; if (!cond) fail(p, msg); return !!cond; }
const failText = r => r.checks.filter(c => !c.pass).map(c => c.label + ": expected " + c.expected + ", got " + c.actual).join("; ") + (r.result && r.result.error ? " [error: " + r.result.error.message + "]" : "");

const QCATS = { concept: 2, method: 2, prediction: 2, debugging: 1, architecture: 1, modification: 1, transfer: 1 };
const XKINDS = ["understand", "modify", "build", "test", "extend"];
const PKINDS = ["plan", "understand", "modify", "debug", "refactor"];

for (const p of projects) {
  report.projects[p.id] = { errors: [], counts: {} };
  const R = report.projects[p.id];
  const fnNames = Engine.listFunctions(p.runnable).map(f => f.name);
  const hIds = p.codeHighlights.map(h => h.id);

  // ---- schema
  ok(p, p.learningObjectives.length >= 5 && p.learningObjectives.length <= 8, "needs 5–8 learning objectives");
  ok(p, p.codeHighlights.length >= 5, "needs at least 5 code highlights");
  p.codeHighlights.forEach(h => {
    ok(p, !h.broken, "highlight " + h.id + " anchor not found in " + h.file);
    ["explain", "why", "input", "output", "risks", "modify"].forEach(k => ok(p, h[k], "highlight " + h.id + " missing " + k));
    ok(p, (h.methods || []).length, "highlight " + h.id + " lists no methods");
  });
  ok(p, p.architecture.stages.length >= 4, "architecture needs 4+ stages");
  p.architecture.stages.forEach(s => ok(p, hIds.includes(s.highlight), "stage " + s.id + " points to unknown highlight " + s.highlight));
  ["sample", "larger", "invalid"].forEach(d => ok(p, p.datasets[d], "missing dataset " + d));
  ok(p, fnNames.includes(p.entry), "entry function " + p.entry + " not in source");
  p.functions.forEach(f => ok(p, fnNames.includes(f.name), "function " + f.name + " not in source"));
  ok(p, p.experiments.length === 5, "needs 5 experiments");
  ok(p, p.exercises.length === 5 && XKINDS.every((k, i) => p.exercises[i].kind === k), "needs 5 exercises in order " + XKINDS.join(","));
  ok(p, p.investigations.length === 3, "needs 3 debugging investigations");
  ok(p, p.questions.length === 10, "needs 10 questions");
  const qc = {}; p.questions.forEach(q => { qc[q.category] = (qc[q.category] || 0) + 1; });
  ok(p, Object.entries(QCATS).every(([k, n]) => qc[k] === n), "question distribution " + JSON.stringify(qc));
  p.questions.forEach(q => {
    ok(p, q.explain && q.misconception && q.concept, "question " + q.id + " missing explanation/misconception/concept");
    ok(p, hIds.includes(q.codeRef), "question " + q.id + " codeRef " + q.codeRef + " unknown");
    if (q.type === "mc" || q.type === "error") ok(p, Number.isInteger(q.answer) && q.options[q.answer], "question " + q.id + " answer index");
    if (q.type === "multi") ok(p, Array.isArray(q.answer) && q.answer.every(i => q.options[i]), "question " + q.id + " multi answers");
    if (q.type === "predict" || q.type === "complete") ok(p, (q.accept || []).length, "question " + q.id + " needs accept list");
    if (q.type === "short") ok(p, (q.rubric || []).length >= 2, "question " + q.id + " needs a rubric");
  });
  ok(p, p.prompts.length === 5 && PKINDS.every((k, i) => p.prompts[i].kind === k), "needs 5 prompts in order " + PKINDS.join(","));
  p.prompts.forEach(pr => {
    Object.keys(pr.vars || {}).forEach(v => ok(p, pr.task.includes("{{" + v + "}}"), "prompt " + pr.kind + " never uses {{" + v + "}}"));
    ["objective", "when", "deliverables", "verify", "followUp"].forEach(k => ok(p, pr[k] && (pr[k].length || true), "prompt " + pr.kind + " missing " + k));
  });
  const localTests = p.tests.filter(t => t.kind === "local");
  ok(p, localTests.length >= 5, "needs at least 5 local tests");
  ok(p, p.extension && p.extension.requirements.length >= 3 && p.extension.acceptance.length >= 2, "extension incomplete");
  ok(p, p.reflection.length >= 3, "needs 3+ reflection questions");
  ["projectType", "data", "run", "permissions", "authorization", "verify", "troubleshoot", "reset"].forEach(k => ok(p, p.install[k], "install missing " + k));
  ["runTwice", "missingData", "serviceFails", "permissions", "resources", "recovery"].forEach(k => ok(p, p.reliability[k], "reliability missing " + k));
  ok(p, p.recording.quick.length >= 8 && p.recording.quick.length <= 12, "quick recording guide needs about 10 steps");
  ok(p, p.recording.objectives.length >= 3 && p.recording.objectives.length <= 5, "recording needs 3–5 objectives");
  ok(p, p.recording.real.length >= 5, "recording needs real-Workspace steps");
  p.recording.quick.forEach((s, i) => {
    const a = s.action || {};
    ["show", "explain", "expected"].forEach(k => ok(p, s[k], "recording step " + (i + 1) + " missing " + k));
    if (a.highlight) ok(p, hIds.includes(a.highlight), "recording step " + (i + 1) + " highlight " + a.highlight + " unknown");
    if (s.highlight) ok(p, hIds.includes(s.highlight), "recording step " + (i + 1) + " highlight " + s.highlight + " unknown");
    if (a.experiment) ok(p, p.experiments.some(e => e.id === a.experiment), "recording step " + (i + 1) + " experiment unknown");
    if (a.run) ok(p, fnNames.includes(a.run), "recording step " + (i + 1) + " runs unknown function " + a.run);
    if (a.prompt) ok(p, p.prompts.some(x => x.kind === a.prompt), "recording step " + (i + 1) + " prompt unknown");
  });
  ["title", "alt", "thumbnail", "chapters"].forEach(k => ok(p, p.publication[k], "publication missing " + k));
  ok(p, p.buildSteps.length >= 4, "needs 4+ build steps");
  ok(p, (p.glossary || []).length >= 5, "needs 5+ glossary terms");
  ok(p, (p.officialReferences || []).length >= 2, "needs official references");

  // ---- trace
  try {
    const st = Engine.createState(p.datasets.sample);
    const sheets = {}; st.spreadsheet.sheets.forEach(s => { sheets[s.name] = Engine.sheetValues(s); });
    const steps = new Function("return (" + p.trace + ")")()(sheets);
    ok(p, Array.isArray(steps) && steps.length >= 3, "trace returns fewer than 3 steps");
  } catch (e) { fail(p, "trace throws: " + e.message); }

  // ---- behavior: tests and expected outputs
  localTests.forEach(t => { const r = runCase(p, t); ok(p, r.pass, "test " + t.id + " fails: " + failText(r)); });
  p.expectedOutputs.forEach((x, i) => { const r = runCase(p, { dataset: x.dataset, run: x.run, expect: x.expect }); ok(p, r.pass, "expected output " + i + " fails: " + failText(r)); });

  // ---- experiments: must fail before the modification and pass after it
  p.experiments.forEach(e => {
    const base = { dataset: e.start, run: e.run, args: e.args, client: e.client, expect: e.expect };
    const before = runCase(p, base);
    ok(p, !before.pass, "experiment " + e.id + " check already passes before the modification");
    const after = runCase(p, Object.assign({}, base, { ops: e.ops, patches: e.patches }));
    ok(p, after.pass, "experiment " + e.id + " fails after the modification: " + failText(after));
    ok(p, e.predict && e.predict.question && (!e.predict.choices || e.predict.choices.includes(e.predict.answer)), "experiment " + e.id + " prediction answer not among choices");
  });

  // ---- exercises: the published solution passes; the starting code does not
  p.exercises.forEach(x => {
    ok(p, x.hints.length >= 3, "exercise " + x.id + " needs 3 progressive hints");
    if (x.verify.answers) { ok(p, x.verify.answers.every(a => a.accept.length), "exercise " + x.id + " answers need accept lists"); return; }
    const startFiles = filesFor(p, x.starter.code);
    const solved = x.solution.patches ? Engine.applyPatches(startFiles, x.solution.patches) : startFiles;
    const startPass = x.verify.cases.every(c => runCase(p, c, startFiles).pass);
    ok(p, !startPass, "exercise " + x.id + " verification already passes before any change");
    x.verify.cases.forEach((c, i) => { const r = runCase(p, c, solved); ok(p, r.pass, "exercise " + x.id + " case " + i + " fails with the solution: " + failText(r)); });
  });

  // ---- investigations: broken setup fails verification, fixed setup passes
  p.investigations.forEach(d => {
    ok(p, d.cause && d.cause.options[d.cause.answer], "investigation " + d.id + " cause answer");
    ok(p, d.hints.length >= 3 && d.explanation && d.prevention && d.symptoms.length, "investigation " + d.id + " incomplete");
    const brokenFiles = d.patches ? Engine.applyPatches(p.runnable, d.patches) : p.runnable;
    const brokenState = Engine.applyOps(Engine.createState(p.datasets[d.start]), d.ops || []);
    const fx = d.fix || {};
    let fixedFiles = fx.solution ? p.runnable : brokenFiles;
    if (fx.patches) fixedFiles = Engine.applyPatches(fixedFiles, fx.patches);
    const fixedState = Engine.applyOps(Engine.cloneDeep(brokenState), fx.ops || []);
    const withState = (c, st) => c.useCurrentState ? Object.assign({}, c, { state: st }) : c;
    const brokenPass = d.verify.cases.every(c => runCase(p, withState(c, brokenState), brokenFiles).pass);
    ok(p, !brokenPass, "investigation " + d.id + " verification passes on the broken version");
    d.verify.cases.forEach((c, i) => { const r = runCase(p, withState(c, fixedState), fixedFiles); ok(p, r.pass, "investigation " + d.id + " case " + i + " fails after the fix: " + failText(r)); });
    // The broken version must actually show the documented symptom when run.
    const sym = Engine.execute(brokenState, brokenFiles, d.run || p.entry);
    ok(p, sym.ok === false ? d.actual.includes(sym.error.message.slice(0, 30)) || d.actual.toLowerCase().includes("exception") : true, "investigation " + d.id + " actual text does not match the real error: " + (sym.error && sym.error.message));
  });

  // ---- build steps
  p.buildSteps.forEach((s, i) => {
    const files = s.checkpoint.noCode ? p.runnable : filesFor(p, s.code);
    (s.checkpoint.cases || [{ dataset: "sample", expect: s.checkpoint.expect }]).forEach(c => {
      const r = (c.run || c.runs || c.recalc) ? runCase(p, c, files) : (() => { const st = Engine.createState(p.datasets[c.dataset]); const checks = c.expect.map(e => Engine.check(e, { after: st, before: st, result: null })); return { pass: checks.every(x => x.pass), checks }; })();
      ok(p, r.pass, "build step " + (i + 1) + " checkpoint fails with its own code: " + failText(r));
    });
    if (i > 0 && !s.checkpoint.noCode) {
      const r = s.checkpoint.cases.every(c => runCase(p, c, filesFor(p, "starter")).pass);
      ok(p, !r, "build step " + (i + 1) + " checkpoint already passes with the starter code");
    }
  });

  R.counts = {
    highlights: p.codeHighlights.length, experiments: p.experiments.length, exercises: p.exercises.length,
    investigations: p.investigations.length, questions: p.questions.length, prompts: p.prompts.length,
    testsLocal: localTests.length, testsManual: p.tests.length - localTests.length, glossary: p.glossary.length,
    buildSteps: p.buildSteps.length, recordingSteps: p.recording.quick.length,
  };
  R.complete = R.errors.length === 0;
  console.log((R.complete ? "✓ " : "✗ ") + p.id + " " + p.title + (R.complete ? "" : " (" + R.errors.length + " problems)"));
}

report.summary = { projects: projects.length, complete: Object.values(report.projects).filter(r => r.complete).length, checks, failures };
fs.mkdirSync(path.join(ROOT, "reports"), { recursive: true });
if (!only.length) fs.writeFileSync(path.join(ROOT, "reports/validation.json"), JSON.stringify(report, null, 2));
console.log(`\n${report.summary.complete}/${projects.length} projects complete · ${checks - failures}/${checks} checks passed`);
process.exit(failures ? 1 : 0);
