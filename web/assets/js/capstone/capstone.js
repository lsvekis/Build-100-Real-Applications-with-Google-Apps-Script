// Capstone builder (Project 100): plan, document and export your own application in thirteen parts.
// Everything is saved in this browser only. Never calls an AI service; the prompt is copied out by the learner.
import { $, h, toast, copyText, download, confirmDialog, initChrome, base } from "../core/ui.js";
import * as store from "../core/store.js";
initChrome();
const KEY = "capstone:plan";
const data = await (await fetch(base() + "data/capstone.json")).json();
const SECTIONS = data.sections;
const KEYLIKE = /\b(AIza[0-9A-Za-z_\-]{20,}|sk-[A-Za-z0-9_\-]{16,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9\-]{10,})\b/;
let plan = Object.assign({ name: "", values: {}, checks: {} }, (await store.get(KEY)) || {});
const save = () => store.set(KEY, plan);
const root = $("#capstone");

const filled = s => s.fields.every(f => String(plan.values[f.id] || "").trim().length >= 10);
const ticked = s => s.checks.filter((c, j) => plan.checks[s.id + ":" + j]).length;
const allChecks = SECTIONS.reduce((n, s) => n + s.checks.length, 0);

function markdown() {
  const lines = ["# " + (plan.name.trim() || "My Apps Script application"), "", "Capstone plan written with the capstone builder of the Google Apps Script 100 Applications Project Academy (Project 100). Exported " + new Date().toISOString().slice(0, 10) + ".", ""];
  SECTIONS.forEach((s, i) => {
    lines.push("## " + (i + 1) + ". " + s.title, "");
    s.fields.forEach(f => {
      const v = String(plan.values[f.id] || "").trim();
      lines.push("**" + f.label + "**", "");
      if (!v) lines.push("_Not written yet._", "");
      else if (v.indexOf("\n") >= 0) { v.split("\n").filter(x => x.trim()).forEach(l => lines.push("- " + l.trim())); lines.push(""); }
      else lines.push(v, "");
    });
    lines.push("Checklist:", "");
    s.checks.forEach((c, j) => lines.push("- [" + (plan.checks[s.id + ":" + j] ? "x" : " ") + "] " + c));
    lines.push("");
  });
  return lines.join("\n");
}

function prompt() {
  const parts = SECTIONS.slice(0, 8).map(s => {
    const vals = s.fields.map(f => String(plan.values[f.id] || "").trim() ? "- " + f.label + ": " + String(plan.values[f.id]).trim().replace(/\n/g, "; ") : null).filter(Boolean);
    return vals.length ? s.title + ":\n" + vals.join("\n") : null;
  }).filter(Boolean).join("\n\n");
  return "I am building a Google Apps Script application called \"" + (plan.name.trim() || "my application") + "\".\n\n" + (parts || "(Write the problem and requirements in the capstone builder first.)") +
    "\n\nReview this plan before any code. Tell me: missing requirements, risky actions (sending email, deleting, sharing), rules that must be checked on the server, what could go wrong if an action runs twice, the fewest services and scopes, and five tests with expected results. Use only documented Apps Script services and methods, and say when you are unsure a method exists. Do not include API keys; secrets belong in Script Properties.";
}

const stat = h("div.statrow");
const review = h("div.card", { id: "cap-review" });
function refresh() {
  const done = SECTIONS.filter(filled).length;
  const checks = SECTIONS.reduce((n, s) => n + ticked(s), 0);
  stat.replaceChildren(h("div.stat", h("b", { id: "cap-done" }, done + " of " + SECTIONS.length), h("span", "parts written")), h("div.stat", h("b", checks + " of " + allChecks), h("span", "checklist items ticked")));
  const missing = SECTIONS.filter(s => !filled(s)).map(s => s.title);
  const security = SECTIONS.find(s => s.id === "security");
  const keyLike = Object.values(plan.values).some(v => KEYLIKE.test(String(v)));
  review.replaceChildren(h("h2.mt0", "Readiness review"),
    h("ul", { id: "cap-review-list" },
      h("li", missing.length ? "Still to write: " + missing.join(", ") + "." : "All thirteen parts are written."),
      h("li", ticked(security) === security.checks.length ? "Security review checklist complete." : "Security review: " + (security.checks.length - ticked(security)) + " checklist item(s) not ticked yet."),
      keyLike ? h("li", "Something that looks like an API key is in your plan. Remove it: keys belong in Script Properties, never in documents.") : null,
      h("li", "Before you publish anything, make sure every statement in your plan is true of what you built and tested.")));
}

function sectionCard(s, i) {
  const ref = h("div.note", { hidden: true, id: "cap-ref-" + s.id }, h("p", h("b", "Reference capstone (" + data.reference + ")")), ...s.fields.map(f => h("div", h("p.small", h("b", f.label)), h("p.small", { style: "white-space:pre-line" }, s.reference[f.id] || ""))));
  return h("section.card", { id: "part-" + s.id, style: "margin-bottom:16px" },
    h("h2.mt0", (i + 1) + ". " + s.title), h("p.small.muted", s.why),
    ...s.fields.map(f => h("div.field", h("label", { for: "cap-" + f.id }, f.label),
      h("textarea", { id: "cap-" + f.id, rows: 3, placeholder: f.hint, oninput: e => { plan.values[f.id] = e.target.value; save(); refresh(); } }))),
    h("fieldset", h("legend", "Checklist"), ...s.checks.map((c, j) => h("label", { style: "display:block" },
      h("input", { type: "checkbox", id: "cap-check-" + s.id + "-" + j, onchange: e => { plan.checks[s.id + ":" + j] = e.target.checked; save(); refresh(); } }), " ", c))),
    h("div.btnrow", h("button.btn.small", { type: "button", id: "cap-show-" + s.id, onclick: e => { ref.hidden = !ref.hidden; e.target.textContent = ref.hidden ? "Show the reference" : "Hide the reference"; } }, "Show the reference")), ref);
}

function fill() {
  $("#cap-name").value = plan.name;
  SECTIONS.forEach(s => {
    s.fields.forEach(f => { $("#cap-" + f.id).value = plan.values[f.id] || ""; });
    s.checks.forEach((c, j) => { $("#cap-check-" + s.id + "-" + j).checked = !!plan.checks[s.id + ":" + j]; });
  });
  refresh();
}

const hasContent = () => plan.name.trim() || Object.values(plan.values).some(v => String(v).trim());
const promptOut = h("textarea", { id: "cap-prompt-out", rows: 8, readonly: "", "aria-label": "AI planning prompt" });
root.replaceChildren(
  stat,
  h("div.card", { style: "margin-bottom:16px" }, h("div.field", h("label", { for: "cap-name" }, "Application name"), h("input", { id: "cap-name", type: "text", placeholder: "For example: Equipment loan desk", oninput: e => { plan.name = e.target.value; save(); } })),
    h("div.btnrow",
      h("button.btn.primary", { type: "button", id: "cap-export", onclick: () => { download("capstone-plan.md", markdown(), "text/markdown"); toast("Plan exported."); } }, "Export plan (Markdown)"),
      h("button.btn", { type: "button", id: "cap-prompt", onclick: () => { promptOut.value = prompt(); promptOut.hidden = false; copyText(promptOut.value, "Prompt copied"); } }, "Copy AI planning prompt"),
      h("button.btn", { type: "button", id: "cap-load", onclick: async () => {
        if (hasContent() && !(await confirmDialog("Replace your plan with the reference capstone's text? Your current text will be lost unless you exported it.", "Replace"))) return;
        plan = { name: data.reference + " (reference)", values: {}, checks: {} };
        SECTIONS.forEach(s => Object.assign(plan.values, s.reference));
        await save(); fill(); toast("Reference loaded. Change it into your own application.");
      } }, "Start from the reference"),
      h("button.btn.ghost", { type: "button", id: "cap-clear", onclick: async () => {
        if (!(await confirmDialog("Clear your whole plan from this browser?", "Clear"))) return;
        plan = { name: "", values: {}, checks: {} }; await store.del(KEY); fill(); toast("Plan cleared.");
      } }, "Clear my plan")),
    promptOut),
  review,
  ...SECTIONS.map(sectionCard));
promptOut.hidden = true;
fill();
document.documentElement.dataset.ready = "true";
