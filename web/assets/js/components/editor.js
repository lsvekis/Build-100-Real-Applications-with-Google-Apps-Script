// Multi-file code editor: a transparent textarea over syntax-highlighted code, with line numbers.
// Tab inserts two spaces; press Escape first to move focus out with Tab.
import { h, $$ } from "../core/ui.js";
import { highlightFor } from "./highlight.js";

export class Editor {
  constructor(root, { files, onChange, label = "Code editor", readOnlyFiles = [] }) {
    this.root = root; this.files = files.map(f => ({ name: f.name, content: f.content })); this.onChange = onChange; this.active = 0; this.readOnly = readOnlyFiles;
    this.tabs = h("div.edtabs.filetabs", { role: "tablist", "aria-label": label + " files" });
    this.gut = h("div.ed-gut", { "aria-hidden": "true" });
    this.pre = h("pre", { "aria-hidden": "true" });
    this.ta = h("textarea", { spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": label, wrap: "off" });
    this.scroll = h("div.ed-scroll", this.gut, h("div.ed-area", this.pre, this.ta));
    this.box = h("div.editor", this.scroll);
    root.replaceChildren(this.tabs, this.box);
    this.escape = false;
    this.ta.addEventListener("input", () => { this.files[this.active].content = this.ta.value; this.paint(); if (this.onChange) this.onChange(this.getFiles()); });
    this.ta.addEventListener("keydown", e => {
      if (e.key === "Escape") { this.escape = true; return; }
      if (e.key === "Tab" && !this.escape && !e.shiftKey) { e.preventDefault(); this.insert("  "); }
      if (e.key !== "Tab") this.escape = false;
    });
    this.renderTabs(); this.load();
  }
  insert(text) { const s = this.ta.selectionStart, e = this.ta.selectionEnd; this.ta.setRangeText(text, s, e, "end"); this.ta.dispatchEvent(new Event("input")); }
  renderTabs() {
    this.tabs.replaceChildren(...this.files.map((f, i) => h("button", { type: "button", role: "tab", "aria-selected": String(i === this.active), onclick: () => { this.active = i; this.renderTabs(); this.load(); } }, f.name)));
  }
  load() { const f = this.files[this.active]; this.ta.value = f.content; this.ta.readOnly = this.readOnly.includes(f.name); this.paint(); }
  paint() {
    const src = this.files[this.active].content;
    this.pre.innerHTML = highlightFor(this.files[this.active].name, src) + "\n";
    const n = src.split("\n").length;
    this.gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
    const lines = src.split("\n");
    const w = Math.max(...lines.map(l => l.length), 20);
    this.ta.style.width = "calc(" + (w + 4) + "ch + 24px)";
    this.pre.style.minWidth = this.ta.style.width;
    this.ta.style.height = (n * 1.6 + 1.2) + "em";
  }
  getFiles() { return this.files.map(f => ({ name: f.name, content: f.content })); }
  setFiles(files) { this.files = files.map(f => ({ name: f.name, content: f.content })); this.active = Math.min(this.active, this.files.length - 1); this.renderTabs(); this.load(); }
  show(name) { const i = this.files.findIndex(f => f.name === name); if (i >= 0) { this.active = i; this.renderTabs(); this.load(); } }
}
