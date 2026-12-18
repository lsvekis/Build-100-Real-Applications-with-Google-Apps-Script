// Execution and data inspector: output, expected vs actual, log, service trace, data types, tests and step-through.
import { h, $$, esc, fmtValue } from "../core/ui.js";
const E = () => window.AS100Engine;

export class Inspector {
  constructor(root) {
    this.root = root;
    this.panes = {};
    const names = [["output", "Output"], ["log", "Execution log"], ["trace", "Service calls"], ["data", "Data"], ["tests", "Tests"], ["step", "Step through"]];
    this.tabs = h("div.itabs", { role: "tablist", "aria-label": "Inspector" });
    this.body = h("div.ibody", { "aria-live": "polite" });
    names.forEach(([id, label]) => {
      this.panes[id] = h("div", { role: "tabpanel", id: "insp-" + id + "-" + Math.random().toString(36).slice(2, 7), hidden: true }, h("p.muted", "Nothing yet."));
      this.tabs.append(h("button", { type: "button", role: "tab", "data-id": id, "aria-selected": "false", onclick: () => this.show(id) }, label));
      this.body.append(this.panes[id]);
    });
    root.replaceChildren(h("div.inspector", this.tabs, this.body));
    this.show("output");
  }
  show(id) { $$("button", this.tabs).forEach(b => b.setAttribute("aria-selected", String(b.dataset.id === id))); Object.entries(this.panes).forEach(([k, p]) => { p.hidden = k !== id; }); }
  showRun(res, { expected = null, before = null } = {}) {
    const out = this.panes.output; out.replaceChildren();
    const ok = res.ok;
    out.append(h("div.result." + (ok ? "pass" : "fail"), h("span.icon", ok ? "✓" : "✗"), h("div",
      h("b", ok ? "Completed: " + res.fn + "()" : "Error in " + res.fn + "()"),
      ok ? null : h("div.detail", (res.error.name || "Error") + ": " + res.error.message + (res.error.line ? " (" + res.error.file + ", line " + res.error.line + ")" : "")))));
    const created = before ? res.state.spreadsheet.sheets.map(s => s.name).filter(n => !before.spreadsheet.sheets.some(b => b.name === n)) : [];
    const dl = h("dl.kv",
      h("dt", "Function"), h("dd", h("code", res.fn + "(" + (res.args || []).map(fmtValue).join(", ") + ")")),
      h("dt", "Return value"), h("dd", res.returnValue === undefined ? "undefined" : h("code", fmtValue(res.returnValue))),
      h("dt", "Sheets"), h("dd", res.state.spreadsheet.sheets.map(s => s.name).join(", ") + (created.length ? " (new: " + created.join(", ") + ")" : "")),
      h("dt", "Service calls"), h("dd", String(res.trace.length)),
      h("dt", "Browser time"), h("dd", res.durationMs + " ms in your browser's simulator. This is not Apps Script runtime performance."));
    out.append(dl);
    if (res.ui && (res.ui.alerts.length || res.ui.toasts.length || res.ui.prompts.length)) {
      out.append(h("h4", "Dialogs (simulated)"), h("ul", ...res.ui.alerts.map(a => h("li", "Alert: " + (a.title ? a.title + " — " : "") + a.message + " → " + a.answer)), ...res.ui.prompts.map(p => h("li", "Prompt: " + p.message + " → " + JSON.stringify(p.answer))), ...res.ui.toasts.map(t => h("li", "Toast: " + (t.title ? t.title + " — " : "") + t.message))));
    }
    if (expected) out.append(this.compare(expected));
    this.panes.log.replaceChildren(res.logs.length ? h("pre.log", ...res.logs.map(l => h("div", { class: "lvl-" + l.level }, (l.level === "info" ? "" : l.level.toUpperCase() + " ") + l.text))) : h("p.muted", "No log output. Add console.log() to see values here."));
    if (!ok) this.panes.log.append(h("pre.log", h("div.err", (res.error.name || "Error") + ": " + res.error.message)));
    this.panes.trace.replaceChildren(res.trace.length ? h("ol.trace", ...res.trace.map(t => h("li", h("span.svc", t.svc), "." + t.call + (t.detail ? " — " + t.detail : "")))) : h("p.muted", "No service calls."));
    this.showData(res.state);
    this.show(ok ? "output" : "output");
  }
  compare(checks) {
    return h("div", h("h4", "Expected versus actual"), ...checks.map(c => h("div.result." + (c.pass ? "pass" : "fail"), h("span.icon", c.pass ? "✓" : "✗"), h("div", h("b", c.label), h("div.detail", "Expected: " + c.expected), c.pass ? null : h("div.detail", "Actual: " + c.actual)))));
  }
  showData(state) {
    const Eng = E();
    this.panes.data.replaceChildren(...state.spreadsheet.sheets.map(s => {
      const vals = Eng.sheetValues(s);
      const types = {};
      vals.slice(1).forEach(r => r.forEach(v => { const t = v instanceof Date ? "Date" : v === "" ? "empty" : typeof v; types[t] = (types[t] || 0) + 1; }));
      return h("div", h("h4", s.name), h("p.small", vals.length + " rows × " + (vals[0] ? vals[0].length : 0) + " columns (getDataRange). Value types below the header: " + (Object.entries(types).map(([k, n]) => k + " " + n).join(", ") || "none")));
    }));
  }
  showTests(results) {
    const pass = results.filter(r => r.pass).length;
    this.panes.tests.replaceChildren(h("p", h("b", pass + " of " + results.length + " tests passed.")),
      ...results.map(r => h("div.result." + (r.pass ? "pass" : (r.manual ? "" : "fail")), h("span.icon", r.manual ? "☐" : r.pass ? "✓" : "✗"), h("div",
        h("b", r.name), " ", h("span.tag", r.kindLabel),
        h("div.detail", r.manual ? r.manual : r.checks.map(c => (c.pass ? "✓ " : "✗ ") + c.label + " — expected " + c.expected + (c.pass ? "" : ", got " + c.actual)).join(" · ")),
        !r.pass && !r.manual && r.explain ? h("div.detail", "Why it matters: " + r.explain) : null))));
    this.show("tests");
  }
  showSteps(steps) {
    let i = 0;
    const list = h("ol");
    const render = () => {
      list.replaceChildren(...steps.map((s, k) => h("li", { "aria-current": k === i ? "true" : null, hidden: k > i ? true : null }, h("b", s.label), h("div", s.detail), h("div.state", s.state))));
    };
    const ctl = h("div.btnrow",
      h("button.btn.small", { type: "button", onclick: () => { i = Math.max(0, i - 1); render(); } }, "◀ Back"),
      h("button.btn.small.primary", { type: "button", onclick: () => { i = Math.min(steps.length - 1, i + 1); render(); } }, "Next step ▶"),
      h("button.btn.small", { type: "button", onclick: () => { i = steps.length - 1; render(); } }, "Show all"));
    render();
    this.panes.step.replaceChildren(h("div.note.sim", h("p", "Instrumented educational trace: a separate, annotated model of this project's logic run on the current data. It is not a debugger of your edited code.")), ctl, h("div.tracebox", list));
    this.show("step");
  }
  showError(msg) { this.panes.output.replaceChildren(h("div.result.fail", h("span.icon", "✗"), h("div", h("b", "Could not run"), h("div.detail", msg)))); this.show("output"); }
}
