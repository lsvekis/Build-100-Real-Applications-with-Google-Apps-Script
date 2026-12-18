// Synchronized code walkthrough viewer: line numbers, file tabs, search, folding, copy, download,
// font size, full screen, highlight-only mode, explanation cards with Previous/Next, line picking.
import { h, $, $$, esc, copyText, download, toast } from "../core/ui.js";
import { highlightFor, splitHighlighted, foldRegions } from "./highlight.js";

export class CodeView {
  constructor(root, { files, highlights = [], cards = null, onSelect = null, compact = false }) {
    this.root = root; this.files = files; this.highlights = highlights; this.cardsRoot = cards; this.onSelect = onSelect;
    this.file = files[0].name; this.current = -1; this.dim = false; this.size = 14; this.folded = new Set(); this.picked = new Set();
    this.build(compact);
    this.renderFile();
    if (cards) this.renderCards();
  }
  build(compact) {
    const fileTabs = h("div.filetabs", { role: "tablist", "aria-label": "Source files" });
    this.fileTabs = fileTabs;
    this.search = h("input", { type: "search", placeholder: "Search code", "aria-label": "Search code" });
    this.search.addEventListener("input", () => this.applySearch());
    this.search.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); this.nextMatch(); } });
    const btn = (label, fn, title) => h("button.btn.small.ghost", { type: "button", onclick: fn, title: title || label }, label);
    this.dimBtn = h("button.btn.small.ghost", { type: "button", "aria-pressed": "false", onclick: () => this.toggleDim() }, "Highlight Code Only");
    this.bar = h("div.codebar",
      fileTabs, h("span.spacer"),
      compact ? null : this.search,
      btn("A−", () => this.font(-1), "Smaller code"), btn("A+", () => this.font(1), "Larger code"),
      this.dimBtn,
      btn("Copy Selection", () => this.copySelection()),
      btn("Copy File", () => copyText(this.src(), this.file + " copied")),
      btn("Download", () => download(this.file, this.src())),
      btn("Full Screen", () => this.fullscreen()));
    this.body = h("div.codebody", { tabindex: "0", "aria-label": "Source code" });
    this.view = h("div.codeview", this.bar, this.body);
    this.root.replaceChildren(this.view);
    this.view.addEventListener("keydown", e => { if (e.key === "Escape" && this.view.classList.contains("fullscreen")) this.fullscreen(); });
  }
  src() { return this.files.find(f => f.name === this.file).content; }
  renderTabs() {
    this.fileTabs.replaceChildren(...this.files.map(f => h("button", { type: "button", role: "tab", "aria-selected": String(f.name === this.file), onclick: () => { this.file = f.name; this.folded.clear(); this.renderFile(); this.paintHighlight(false); } }, f.name)));
  }
  renderFile() {
    this.renderTabs();
    const src = this.src();
    const lines = splitHighlighted(highlightFor(this.file, src));
    this.regions = /\.(gs|js|html)$/.test(this.file) ? foldRegions(src) : [];
    const starts = new Map(this.regions.map(r => [r.start, r]));
    this.body.replaceChildren(...lines.map((html, i) => {
      const n = i + 1;
      const r = starts.get(n);
      const fold = r ? h("button.fold", { type: "button", "aria-label": "Fold lines " + r.start + "–" + r.end, "aria-expanded": "true", onclick: () => this.toggleFold(r) }, "▾") : h("span.fold", "");
      const num = h("button", { type: "button", title: "Highlight line " + n, "aria-label": "Highlight line " + n, onclick: (e) => this.pickLine(n, e.shiftKey) }, String(n));
      return h("div.codeline", { "data-line": n }, h("span.gut", fold, num), h("span.src", { html: html || " " }));
    }));
    this.applySearch();
  }
  toggleFold(r) {
    const open = !this.folded.has(r.start);
    if (open) this.folded.add(r.start); else this.folded.delete(r.start);
    this.paintFolds();
  }
  paintFolds() {
    const hidden = new Set();
    this.regions.forEach(r => { if (this.folded.has(r.start)) for (let i = r.start + 1; i < r.end; i++) hidden.add(i); });
    $$(".codeline", this.body).forEach(el => {
      const n = +el.dataset.line;
      el.classList.toggle("folded-hidden", hidden.has(n));
      const b = $(".fold", el); if (b && b.tagName === "BUTTON") { const f = this.folded.has(n); b.textContent = f ? "▸" : "▾"; b.setAttribute("aria-expanded", String(!f)); }
      const note = $(".foldnote", el); if (note) note.remove();
      if (this.folded.has(n)) $(".src", el).append(h("span.foldnote", " … " + (this.regions.find(r => r.start === n).end - n - 1) + " lines folded"));
    });
  }
  applySearch() {
    const q = (this.search && this.search.value || "").toLowerCase();
    this.matches = [];
    $$(".codeline", this.body).forEach(el => { const m = q && el.textContent.toLowerCase().includes(q); el.classList.toggle("match", !!m); if (m) this.matches.push(el); });
    this.matchIdx = -1;
  }
  nextMatch() { if (!this.matches || !this.matches.length) { toast("No matches."); return; } this.matchIdx = (this.matchIdx + 1) % this.matches.length; this.matches[this.matchIdx].scrollIntoView({ block: "center" }); }
  font(d) { this.size = Math.min(28, Math.max(11, this.size + d * 2)); this.view.style.setProperty("--code-size", this.size + "px"); this.body.style.fontSize = this.size + "px"; }
  setFont(px) { this.size = px; this.body.style.fontSize = px + "px"; }
  toggleDim(force) { this.dim = force === undefined ? !this.dim : force; this.body.classList.toggle("dimmed", this.dim && (this.current >= 0 || this.picked.size > 0)); this.dimBtn.setAttribute("aria-pressed", String(this.dim)); }
  fullscreen() { const on = this.view.classList.toggle("fullscreen"); if (on) this.body.focus(); }
  copySelection() { const s = String(window.getSelection()); if (!s.trim()) { toast("Select some code first."); return; } copyText(s.replace(/^\d+\s/gm, ""), "Selection copied"); }
  pickLine(n, extend) {
    if (!extend) { this.picked.clear(); }
    if (extend && this.lastPick) { const a = Math.min(this.lastPick, n), b = Math.max(this.lastPick, n); for (let i = a; i <= b; i++) this.picked.add(i); } else this.picked.add(n);
    this.lastPick = n; this.current = -1; this.paintHighlight(false);
    if (this.cardsRoot) $$(".hcard", this.cardsRoot).forEach(c => c.removeAttribute("aria-current"));
    if (this.onSelect) this.onSelect(null, { lines: Array.from(this.picked) });
  }
  select(i, scroll = true) {
    if (i < 0 || i >= this.highlights.length) return;
    this.current = i; this.picked.clear();
    const hl = this.highlights[i];
    if (hl.file !== this.file) { this.file = hl.file; this.folded.clear(); this.renderFile(); }
    // Unfold anything that hides the highlighted lines.
    this.regions.forEach(r => { if (r.start < hl.startLine && r.end > hl.startLine) this.folded.delete(r.start); });
    this.paintFolds();
    this.paintHighlight(scroll);
    if (this.cardsRoot) this.paintCards();
    if (this.onSelect) this.onSelect(hl, { index: i });
  }
  selectId(id, scroll = true) { const i = this.highlights.findIndex(x => x.id === id); if (i >= 0) this.select(i, scroll); }
  paintHighlight(scroll) {
    const hl = this.current >= 0 ? this.highlights[this.current] : null;
    let first = null;
    $$(".codeline", this.body).forEach(el => {
      const n = +el.dataset.line;
      const on = hl ? (hl.file === this.file && n >= hl.startLine && n <= hl.endLine) : this.picked.has(n);
      el.classList.toggle("hl", !!on);
      if (on && !first) first = el;
    });
    this.body.classList.toggle("dimmed", this.dim && !!first);
    if (scroll && first) { const top = first.offsetTop - this.body.clientHeight / 4; this.body.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  clear() { this.current = -1; this.picked.clear(); this.paintHighlight(false); if (this.cardsRoot) this.paintCards(); }
  next() { this.select(Math.min(this.highlights.length - 1, this.current + 1)); }
  prev() { this.select(Math.max(0, this.current - 1)); }
  renderCards() {
    const list = h("div.hcards");
    this.highlights.forEach((hl, i) => {
      const body = h("div.body", { hidden: true },
        h("p", hl.explain),
        h("dl.kv",
          h("dt", "Lines"), h("dd", hl.file + " " + hl.startLine + "–" + hl.endLine),
          h("dt", "Why"), h("dd", hl.why),
          h("dt", "Input"), h("dd", hl.input),
          h("dt", "Output"), h("dd", hl.output),
          h("dt", "Methods"), h("dd", (hl.methods || []).map(m => h("code", m)).reduce((a, c, k) => (k ? a.concat([", ", c]) : [c]), [])),
          h("dt", "Concepts"), h("dd", (hl.concepts || []).join(", ")),
          h("dt", "Watch out"), h("dd", hl.risks),
          h("dt", "Modify it"), h("dd", hl.modify)));
      const card = h("div.hcard", { "data-id": hl.id },
        h("button", { type: "button", "aria-expanded": "false", onclick: () => this.select(i) }, h("span.n", String(i + 1)), hl.title),
        body);
      list.append(card);
    });
    const nav = h("div.btnrow",
      h("button.btn.small", { type: "button", onclick: () => this.prev() }, "◀ Previous"),
      h("button.btn.small.primary", { type: "button", onclick: () => this.next() }, "Next ▶"),
      h("button.btn.small.ghost", { type: "button", onclick: () => this.clear() }, "Clear highlight"));
    this.cardsRoot.replaceChildren(nav, list);
  }
  paintCards() {
    $$(".hcard", this.cardsRoot).forEach((c, i) => {
      const on = i === this.current;
      c.toggleAttribute("aria-current", on); if (on) c.setAttribute("aria-current", "true");
      $(".body", c).hidden = !on; $("button", c).setAttribute("aria-expanded", String(on));
    });
  }
}
