// AI development studio: plan → prompt → paste AI code → automated review → sandbox test → export.
// Never calls an AI service. Prompts are copied out by the user.
import { $, h, toast, copyText, download, initChrome } from "../core/ui.js";
import * as store from "../core/store.js";
import * as run from "../core/runner.js";
import { SheetView } from "../components/sheetview.js";
import { Inspector } from "../components/inspector.js";
initChrome();
const E = window.AS100Engine;
const KEY = "studio:plan";
const FIELDS = [
  ["name", "Application name", "e.g. Weekly Support Ticket Summary"],
  ["problem", "Problem it solves", "What repetitive or error-prone task does it replace?"],
  ["users", "Who uses it", "e.g. team lead, once a week"],
  ["data", "Data and sheet names", "Sheet names, column headers, a few example rows (no real personal data)"],
  ["services", "Apps Script services", "e.g. SpreadsheetApp only; draft emails with GmailApp.createDraft, never send"],
  ["inputs", "Inputs", "What the script reads"],
  ["outputs", "Outputs", "What it writes, where, and in what format"],
  ["constraints", "Constraints and safety", "e.g. do not delete data, do not send email, keep config in one object"],
  ["accept", "Acceptance criteria", "How you will know it works: concrete expected results for the sample data"],
];
const KEYLIKE = /\b(AIza[0-9A-Za-z_\-]{20,}|sk-[A-Za-z0-9_\-]{16,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9\-]{10,})\b/g;
let plan = Object.assign({ code: "", csv: "Name,Score\nAda,91\nGrace,84\n", sheet: "Sheet1" }, (await store.get(KEY)) || {});
const save = () => store.set(KEY, plan);
const root = $("#studio");
const redact = s => String(s || "").replace(KEYLIKE, "[REDACTED-KEY]");

function promptFor(kind) {
  const p = FIELDS.map(([k, label]) => plan[k] ? "- " + label + ": " + redact(plan[k]) : null).filter(Boolean).join("\n");
  const head = "I am building a Google Apps Script application.\n\n" + p + "\n\n";
  const rules = "Rules: use only documented Apps Script services and methods; read data in one getValues() call and write in one setValues() call; keep configuration in a single CONFIG object; never send email (create drafts), delete files or change sharing; never put API keys in code (use PropertiesService); validate input and throw clear errors.";
  return {
    plan: head + "Before writing any code, give me: 1) a short architecture (stages from input to output), 2) the functions you would write with their parameters and return values, 3) edge cases, 4) a test plan using my sample data with exact expected outputs. Ask me questions if anything is unclear.\n\n" + rules,
    implement: head + "Write the complete Code.gs following the plan. Separate pure calculation functions from the functions that read and write sheets, so they can be tested. Add a Tests.gs with runAllTests() that logs \"N passed, M failed\".\n\n" + rules,
    review: head + "Review this code for: methods that do not exist in Apps Script, quota or performance problems (calls inside loops), missing validation, unsafe actions (sending, deleting, sharing), hard-coded secrets, and anything that does not meet my acceptance criteria. Reply with a numbered list of issues and a corrected version.\n\n```javascript\n" + redact(plan.code) + "\n```",
    debug: head + "This code fails. Explain the cause first, then the smallest fix, then how to test the fix.\n\nError or wrong result:\n[describe it]\n\n```javascript\n" + redact(plan.code) + "\n```",
  }[kind];
}
function review(code) {
  const out = [];
  const add = (ok, label, detail) => out.push({ ok, label, detail });
  let fns = []; try { fns = E.listFunctions([{ name: "Code.gs", content: code }]).map(f => f.name); } catch (e) { /* ignore */ }
  try { new Function(code); add(true, "Syntax", "The code parses."); } catch (e) { add(false, "Syntax", e.message); }
  add(fns.length > 0, "Functions", fns.length ? fns.join(", ") : "No top-level functions found.");
  add(!KEYLIKE.test(code), "No hard-coded API keys", KEYLIKE.test(code) ? "Something that looks like an API key is in the code. Move it to Script Properties." : "None found."); KEYLIKE.lastIndex = 0;
  const risky = [["sendEmail", "sends email"], ["MailApp", "sends email"], ["setTrashed", "deletes files"], ["removeFile", "removes files"], ["deleteSheet", "deletes a sheet"], ["addEditor", "changes sharing"], ["setSharing", "changes sharing"], ["UrlFetchApp", "calls an external service"]].filter(([m]) => code.includes(m));
  add(!risky.length, "Unsafe actions", risky.length ? risky.map(([m, w]) => m + " (" + w + ")").join(", ") + ". Confirm this is intended; the course default is drafts and no deletion." : "None found.");
  const loopCalls = /for\s*\([^)]*\)\s*\{[^}]*\.(getValue|setValue|getRange)\(/s.test(code);
  add(!loopCalls, "Batch reads and writes", loopCalls ? "getValue/setValue/getRange appears inside a loop. Read with getValues() once and write with setValues() once." : "No per-cell calls in loops detected.");
  add(/CONFIG|const [A-Z_]{3,}\s*=/.test(code), "Configuration", /CONFIG|const [A-Z_]{3,}\s*=/.test(code) ? "Constants found." : "No configuration object. Sheet names and columns may be hard-coded throughout.");
  add(/throw new Error/.test(code), "Clear errors", /throw new Error/.test(code) ? "The code throws descriptive errors." : "No thrown errors: missing sheets or bad data may fail silently.");
  return out;
}
function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (c !== "\r") cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(v => v !== "" && !isNaN(v) ? Number(v) : v));
}

const form = h("div.card", h("h2.mt0", "1. Plan"), ...FIELDS.map(([k, label, ph]) => h("div.field", h("label", { for: "f-" + k }, label), h("textarea", { id: "f-" + k, rows: 2, placeholder: ph, oninput: e => { plan[k] = e.target.value; save(); } }, plan[k] || ""))));
const promptOut = h("textarea", { rows: 12, readonly: "", "aria-label": "Generated prompt" });
let kind = "plan";
const showPrompt = k => { kind = k; promptOut.value = promptFor(k); };
const promptCard = h("div.card", h("h2.mt0", "2. Prompt"), h("p.small", "Copy the prompt into the AI assistant you use. Anything that looks like an API key is redacted. Do not paste confidential data."),
  h("div.btnrow", ...[["plan", "Plan first"], ["implement", "Implement"], ["review", "Review my code"], ["debug", "Debug"]].map(([k, l]) => h("button.btn.small", { type: "button", onclick: () => showPrompt(k) }, l)),
    h("button.btn.small.primary", { type: "button", onclick: () => copyText(promptOut.value, "Prompt copied") }, "Copy prompt")), promptOut);
const codeIn = h("textarea", { rows: 14, spellcheck: "false", "aria-label": "AI-generated code", placeholder: "Paste the Code.gs the AI gave you", oninput: e => { plan.code = e.target.value; save(); } }, plan.code);
const reviewOut = h("div");
const reviewCard = h("div.card", h("h2.mt0", "3. Import and review the code"), codeIn, h("div.btnrow", h("button.btn.small.primary", { type: "button", onclick: () => paintReview() }, "Review code")), reviewOut);
function paintReview() { reviewOut.replaceChildren(...review(plan.code).map(r => h("div.result." + (r.ok ? "pass" : "fail"), h("span.icon", r.ok ? "✓" : "!"), h("div", h("b", r.label), h("div.detail", r.detail)))), h("p.small", "Automated checks are heuristics. They cannot prove that a method exists or that the logic is right: test it below and check the official reference.")); }
const csvIn = h("textarea", { rows: 5, "aria-label": "Sample CSV", oninput: e => { plan.csv = e.target.value; save(); } }, plan.csv);
const sheetName = h("input", { type: "text", value: plan.sheet, "aria-label": "Sheet name", oninput: e => { plan.sheet = e.target.value; save(); } });
const fnSel = h("select", { "aria-label": "Function" });
const svBox = h("div"), inBox = h("div");
const testCard = h("div.card", h("h2.mt0", "4. Test in the sandbox"), h("div.field", h("label", "Sample data (CSV, fictional data only)"), csvIn),
  h("div.btnrow", h("label", "Sheet name ", sheetName), h("button.btn.small", { type: "button", onclick: () => loadSheet() }, "Load sample data"), h("label", "Function ", fnSel), h("button.btn.small.primary", { type: "button", onclick: () => test() }, "▶ Run")), svBox, inBox);
const exportCard = h("div.card", h("h2.mt0", "5. Export"), h("div.btnrow",
  h("button.btn.small", { type: "button", onclick: () => download((plan.name || "apps-script-app").replace(/[^\w-]+/g, "-").toLowerCase() + "-Code.gs", plan.code || "") }, "Download Code.gs"),
  h("button.btn.small", { type: "button", onclick: () => download("plan.md", "# " + (plan.name || "Apps Script application") + "\n\n" + FIELDS.map(([k, l]) => "## " + l + "\n\n" + (plan[k] || "(not filled in)")).join("\n\n") + "\n", "text/markdown") }, "Download plan.md"),
  h("button.btn.small", { type: "button", onclick: async () => { await store.del(KEY); location.reload(); } }, "Clear studio")));
root.replaceChildren(h("div.two", form, h("div", promptCard, reviewCard)), testCard, exportCard);
let ws = E.createState({ sheets: [{ name: plan.sheet || "Sheet1", rows: parseCsv(plan.csv) }] });
const sheetView = new SheetView(svBox, { label: "Virtual Google Sheets (studio)", onEdit: st => { ws = st; sheetView.setState(ws); } });
const inspector = new Inspector(inBox);
sheetView.setState(ws);
function paintFns() { let n = []; try { n = E.listFunctions([{ name: "Code.gs", content: plan.code }]).map(f => f.name); } catch (e) { /* ignore */ } fnSel.replaceChildren(...n.map(x => h("option", { value: x }, x))); }
codeIn.addEventListener("input", paintFns);
function loadSheet() { ws = E.createState({ sheets: [{ name: plan.sheet || "Sheet1", rows: parseCsv(plan.csv) }] }); sheetView.setState(ws); toast("Sample data loaded."); }
async function test() {
  if (!fnSel.value) { toast("Paste code with at least one function first."); return; }
  const before = E.cloneDeep(ws);
  try { const res = await run.execute(ws, [{ name: "Code.gs", content: plan.code }], fnSel.value); ws = res.state; const created = ws.spreadsheet.sheets.map(s => s.name).filter(n => !before.spreadsheet.sheets.some(b => b.name === n)); sheetView.setState(ws, { select: created[0], markNew: created }); inspector.showRun(res, { before }); }
  catch (e) { inspector.showError(e.message); }
}
showPrompt("plan"); paintFns(); if (plan.code) paintReview();
document.documentElement.dataset.ready = "true";
