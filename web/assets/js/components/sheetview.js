// Virtual Google Sheets preview: sheet tabs, grid, formula bar, editable cells and custom menus,
// plus a Drive tab that previews simulated Google Docs, folders and exported PDFs.
// Clearly labelled as a local simulation. Uses the synchronous helpers of workspace-engine.js.
import { h, $, $$ } from "../core/ui.js";
const E = () => window.AS100Engine;

export class SheetView {
  constructor(root, { editable = true, onEdit = null, onMenu = null, label = "Virtual Google Sheets", compact = false } = {}) {
    this.root = root; this.editable = editable; this.onEdit = onEdit; this.onMenu = onMenu; this.label = label; this.compact = compact;
    this.state = null; this.sheet = null; this.sel = { r: 1, c: 1 }; this.newSheets = new Set(); this.changed = new Set();
    this.fileSel = null; this.newFiles = new Set();
  }
  gmailOn() { const g = this.state && this.state.gmail; return !!g && (g.threads.length + g.drafts.length + g.sent.length + g.labels.length) > 0; }
  formsOn() { const f = this.state && this.state.forms; return !!f && f.list.length > 0; }
  calOn() { const c = this.state && this.state.calendar; return !!c && c.calendars.length > 0; }
  tasksOn() { const t = this.state && this.state.tasks; return !!t && t.lists.length > 0; }
  webOn() { const st = this.state; return !!st && ((!!st.http && (st.http.fixtures.length + st.http.requests.length) > 0) || (st.triggers || []).length > 0); }
  extraOn(name) { return name === "@forms" ? this.formsOn() : name === "@calendar" ? this.calOn() : name === "@tasks" ? this.tasksOn() : name === "@web" ? this.webOn() : false; }
  extraKeys(st) {
    const out = [];
    if (st.forms) st.forms.list.forEach(f => { out.push("form:" + f.id); f.responses.forEach(r => out.push("resp:" + r.id)); });
    if (st.calendar) st.calendar.calendars.forEach(k => k.events.forEach(e => out.push("ev:" + e.id + ":" + e.start + ":" + e.title)));
    if (st.tasks) st.tasks.lists.forEach(l => l.tasks.forEach(t => out.push("task:" + t.id + ":" + t.status)));
    if (st.http) st.http.requests.forEach(q => out.push("req:" + q.n));
    (st.triggers || []).forEach(t => out.push("trig:" + t.id));
    return out;
  }
  driveItems() { return this.state && this.state.drive ? this.state.drive.items.filter(i => i.id !== "root" && !i.trashed) : []; }
  setState(state, { select, markNew = [], changed = [] } = {}) {
    const prevIds = new Set(this.driveItems().map(i => i.id));
    const prevMail = new Set(this.state && this.state.gmail ? this.state.gmail.drafts.map(d => d.id).concat(this.state.gmail.sent.map(m => m.id)) : []);
    const hadState = !!this.state;
    const prevExtra = new Set(this.state ? this.extraKeys(this.state) : []);
    this.state = state;
    this.newSheets = new Set(markNew);
    this.changed = new Set(changed);
    const fresh = hadState && markNew !== null ? this.driveItems().filter(i => !prevIds.has(i.id)) : [];
    this.newFiles = new Set(fresh.map(i => i.id));
    const g = state.gmail;
    this.newMail = new Set(hadState && markNew !== null && g ? g.drafts.map(d => d.id).concat(g.sent.map(m => m.id)).filter(id => !prevMail.has(id)) : []);
    if (this.newMail.size) this.mailSel = [...this.newMail][0];
    this.newExtra = new Set(hadState && markNew !== null ? this.extraKeys(state).filter(k => !prevExtra.has(k)) : []);
    const names = state.spreadsheet.sheets.map(s => s.name);
    if (select === "@drive" && this.driveItems().length) {
      this.sheet = "@drive";
      const docsNew = fresh.filter(i => i.mimeType !== E().MIME.FOLDER);
      if (docsNew.length) this.fileSel = docsNew[0].id;
    }
    else if (select === "@gmail" && this.gmailOn()) this.sheet = "@gmail";
    else if (select && this.extraOn(select)) this.sheet = select;
    else if (this.extraOn(this.sheet)) { /* keep the Forms, Calendar or Tasks tab */ }
    else if (select && names.includes(select)) this.sheet = select;
    else if (this.sheet === "@gmail" && this.gmailOn()) { /* keep the Gmail tab */ }
    else if (this.sheet === "@drive" && this.driveItems().length) { /* keep the Drive tab */ }
    else if (!names.includes(this.sheet)) this.sheet = names[0];
    this.render();
  }
  show(name) { if (this.state && (this.state.spreadsheet.sheets.some(s => s.name === name) || (name === "@drive" && this.driveItems().length) || (name === "@gmail" && this.gmailOn()) || this.extraOn(name))) { this.sheet = name; this.render(); } }
  current() { return E().getSheet(this.state, this.sheet); }
  render() {
    if (!this.state) return;
    if (this.sheet === "@drive") return this.renderDrive();
    if (this.sheet === "@gmail") return this.renderGmail();
    if (this.sheet === "@forms") return this.renderForms();
    if (this.sheet === "@calendar") return this.renderCalendar();
    if (this.sheet === "@tasks") return this.renderTasks();
    if (this.sheet === "@web") return this.renderWeb();
    const st = this.state, sh = this.current(), Eng = E();
    const tz = st.spreadsheet.tz;
    const R = Math.max(Eng.lastRow(sh) + 2, this.compact ? 6 : 10), C = Math.max(Eng.lastCol(sh) + 1, this.compact ? 4 : 6);
    const head = h("div.vws-head",
      h("span.simlabel", "▦ " + this.label),
      h("span.muted", st.spreadsheet.name + " · local simulation, not Google Sheets"),
      this.menus());
    const ref = h("span.ref", Eng.a1(this.sel.r, this.sel.c));
    const raw = this.rawValue(sh, this.sel.r, this.sel.c);
    const input = h("input", { type: "text", "aria-label": "Cell " + Eng.a1(this.sel.r, this.sel.c) + " value", value: raw, readonly: this.editable ? null : true });
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); this.commit(input.value); this.move(1, 0); } if (e.key === "Escape") { input.value = raw; this.focusCell(); } });
    input.addEventListener("change", () => this.commit(input.value));
    const fbar = h("div.fbar", ref, h("span", { "aria-hidden": "true" }, "fx"), input);
    this.fx = input;
    const table = h("table", { role: "grid", "aria-label": "Sheet " + this.sheet + " cells" });
    const thead = h("tr", h("th.rowh", { scope: "col" }, ""), ...Array.from({ length: C }, (_, j) => h("th", { scope: "col" }, Eng.colLetter(j + 1))));
    table.append(h("thead", thead));
    const tb = h("tbody");
    for (let r = 1; r <= R; r++) {
      const tr = h("tr", h("th.rowh", { scope: "row" }, String(r)));
      for (let c = 1; c <= C; c++) {
        const key = r + "," + c;
        const v = ((sh.values[r - 1] || [])[c - 1]);
        const fmt = sh.formats[key] || {};
        const err = sh.notes["err:" + key];
        const td = h("td", { role: "gridcell", tabindex: r === this.sel.r && c === this.sel.c ? "0" : "-1", "data-r": r, "data-c": c, title: err || sh.notes[key] || (sh.formulas[key] ? sh.formulas[key] : null) }, Eng.displayCell(v === undefined ? "" : v, fmt.numberFormat, tz));
        if (typeof v === "number" || v instanceof Date) td.classList.add("num");
        if (err) td.classList.add("err");
        if (r === this.sel.r && c === this.sel.c) td.classList.add("sel");
        if (this.changed.has(this.sheet + "!" + key)) td.classList.add("changed");
        if (sh.frozen && r === sh.frozen) td.classList.add("frozen");
        if (fmt.background) td.style.background = fmt.background;
        if (fmt.fontWeight === "bold") td.style.fontWeight = "700";
        if (fmt.fontColor) td.style.color = fmt.fontColor;
        tr.append(td);
      }
      tb.append(tr);
    }
    table.append(tb);
    table.addEventListener("click", e => { const td = e.target.closest("td"); if (td) this.select(+td.dataset.r, +td.dataset.c); });
    table.addEventListener("dblclick", e => { const td = e.target.closest("td"); if (td && this.editable) this.fx.focus(); });
    table.addEventListener("keydown", e => {
      const k = e.key;
      if (k === "ArrowDown") { e.preventDefault(); this.move(1, 0); } else if (k === "ArrowUp") { e.preventDefault(); this.move(-1, 0); }
      else if (k === "ArrowRight") { e.preventDefault(); this.move(0, 1); } else if (k === "ArrowLeft") { e.preventDefault(); this.move(0, -1); }
      else if ((k === "Enter" || k === "F2") && this.editable) { e.preventDefault(); this.fx.focus(); this.fx.select(); }
      else if ((k === "Delete" || k === "Backspace") && this.editable) { e.preventDefault(); this.commit(""); }
    });
    const grid = h("div.vws-grid", table);
    this.root.replaceChildren(h("div.vws", head, fbar, grid, this.tabs()));
  }
  tabs() {
    const st = this.state;
    const items = this.driveItems();
    const sheetTabs = st.spreadsheet.sheets.map(s => {
      const b = h("button", { type: "button", role: "tab", "aria-selected": String(s.name === this.sheet), onclick: () => { this.sheet = s.name; this.sel = { r: 1, c: 1 }; this.render(); } }, s.name);
      if (this.newSheets.has(s.name)) b.classList.add("new");
      return b;
    });
    if (items.length) {
      const files = items.filter(i => i.mimeType !== E().MIME.FOLDER).length;
      const b = h("button.drivetab", { type: "button", role: "tab", "aria-selected": String(this.sheet === "@drive"), onclick: () => { this.sheet = "@drive"; this.render(); } }, "Drive and Docs (" + files + ")");
      if (this.newFiles.size) b.classList.add("new");
      sheetTabs.push(b);
    }
    if (this.gmailOn()) {
      const g = st.gmail;
      const b = h("button.drivetab", { type: "button", role: "tab", "aria-selected": String(this.sheet === "@gmail"), onclick: () => { this.sheet = "@gmail"; this.render(); } }, "Gmail (" + g.threads.length + " threads, " + g.drafts.length + " drafts)");
      if (this.newMail && this.newMail.size) b.classList.add("new");
      sheetTabs.push(b);
    }
    const extra = (key, text, prefix) => { const b = h("button.drivetab", { type: "button", role: "tab", "aria-selected": String(this.sheet === key), onclick: () => { this.sheet = key; this.render(); } }, text); if ([...(this.newExtra || [])].some(k => prefix.some(p => k.startsWith(p)))) b.classList.add("new"); sheetTabs.push(b); };
    if (this.formsOn()) extra("@forms", "Forms (" + st.forms.list.length + ")", ["form:", "resp:"]);
    if (this.calOn()) extra("@calendar", "Calendar (" + st.calendar.calendars.reduce((n, k) => n + k.events.length, 0) + " events)", ["ev:"]);
    if (this.tasksOn()) extra("@tasks", "Tasks (" + st.tasks.lists.reduce((n, l) => n + l.tasks.length, 0) + ")", ["task:"]);
    if (this.webOn()) extra("@web", "Requests (" + (st.http ? st.http.requests.length : 0) + ")" + ((st.triggers || []).length ? " · Triggers (" + st.triggers.length + ")" : ""), ["req:", "trig:"]);
    return h("div.sheettabs", { role: "tablist", "aria-label": "Sheets and simulated Workspace services" }, ...sheetTabs);
  }
  renderDrive() {
    const st = this.state, Eng = E(), M = Eng.MIME;
    const items = this.driveItems();
    if (!items.some(i => i.id === this.fileSel)) { const first = items.find(i => i.mimeType !== M.FOLDER); this.fileSel = first ? first.id : null; }
    const head = h("div.vws-head", h("span.simlabel", "▤ Virtual Google Drive and Docs"), h("span.muted", "local simulation, not Google Drive · nothing is created in your account"), this.menus());
    const icon = i => i.mimeType === M.FOLDER ? "📁" : i.mimeType === M.PDF ? "📕" : i.mimeType === M.GOOGLE_DOCS ? "📄" : i.mimeType === M.GOOGLE_SHEETS ? "📊" : i.mimeType === M.MICROSOFT_WORD ? "📝" : /^image\//.test(i.mimeType) ? "🖼" : "🗎";
    const KIND = { [M.GOOGLE_DOCS]: "Google Docs", [M.GOOGLE_SHEETS]: "Google Sheets", [M.PDF]: "PDF", [M.MICROSOFT_WORD]: "Word (.docx)", [M.MICROSOFT_EXCEL]: "Excel (.xlsx)", [M.PLAIN_TEXT]: "Text", [M.CSV]: "CSV" };
    const tree = h("ul.vdrive-tree", { role: "tree", "aria-label": "Drive files" });
    const walk = (parentId, depth) => {
      st.drive.items.filter(i => i.parent === parentId && !i.trashed).sort((a, b) => (a.mimeType === M.FOLDER ? 0 : 1) - (b.mimeType === M.FOLDER ? 0 : 1)).forEach(i => {
        const isF = i.mimeType === M.FOLDER;
        const btn = h("button", { type: "button", role: "treeitem", "aria-selected": String(i.id === this.fileSel), style: "padding-left:" + (6 + depth * 14) + "px", onclick: () => { if (!isF) { this.fileSel = i.id; this.render(); } } }, icon(i) + " " + i.name);
        if (this.newFiles.has(i.id)) btn.classList.add("new");
        if (isF) btn.classList.add("folder");
        tree.append(h("li", btn));
        if (isF) walk(i.id, depth + 1);
      });
    };
    tree.append(h("li", h("span.muted.small", "📁 My Drive")));
    walk("root", 1);
    const sel = items.find(i => i.id === this.fileSel);
    let preview;
    if (!sel) preview = h("p.muted", "No files yet.");
    else {
      const share = (sel.owner && sel.owner !== "learner@example.com" ? " · owner " + sel.owner : "") + (sel.access && sel.access !== "PRIVATE" ? " · link: " + sel.access + (sel.permission ? " (" + sel.permission + ")" : "") : "") + ((sel.editors || []).length ? " · editors " + sel.editors.join(", ") : "") + ((sel.viewers || []).length ? " · viewers " + sel.viewers.join(", ") : "") + (sel.mine === "view" ? " · you can view only" : "") + (sel.size !== undefined ? " · " + sel.size + " bytes" : "");
      const meta = h("div.vdrive-meta", h("b", sel.name), h("span.muted.small", " · " + (KIND[sel.mimeType] || sel.mimeType) + " · " + (Eng.drivePath(st, sel) || "My Drive") + " · id " + sel.id + " · modified " + String(sel.updated).slice(0, 10) + share + (sel.description ? " · " + sel.description : "")));
      if (sel.doc) preview = h("div", meta, this.docPage(sel.doc, "Simulated Google Docs preview"));
      else if (sel.blob && sel.blob.snapshot) preview = h("div", meta, h("div.note.sim.small", "Simulated PDF export: a preview of the document as it was when getAs(MimeType.PDF) ran. No real PDF file is produced."), this.docPage(sel.blob.snapshot, "PDF · " + (sel.blob.pages || 1) + " page" + ((sel.blob.pages || 1) === 1 ? "" : "s")));
      else if (sel.table) preview = h("div", meta, h("div.note.sim.small", "Simulated Google Sheets file: a preview of its first sheet."), h("table.vdrive-table", sel.table.slice(0, 50).map((r, i) => h("tr", r.map(c => h(i === 0 ? "th" : "td", String(c)))))));
      else preview = h("div", meta, sel.mimeType === M.MICROSOFT_WORD ? h("div.note.sim.small", "Simulated Word file: its text is shown as plain lines. Real .docx files keep their formatting.") : null, h("pre.log", (sel.blob && sel.blob.text) || "(empty file)"));
    }
    this.root.replaceChildren(h("div.vws", head, h("div.vdrive", h("div.vdrive-side", tree), h("div.vdrive-main", preview)), this.tabs()));
  }
  renderGmail() {
    const g = this.state.gmail, newMail = this.newMail || new Set();
    const head = h("div.vws-head", h("span.simlabel", "✉ Virtual Gmail"), h("span.muted", "fictional mailbox, not your Gmail · drafts stay here and nothing is ever sent"), this.menus());
    const last = t => t.messages.reduce((mx, m) => (m.date > mx ? m.date : mx), "");
    const threads = g.threads.filter(t => !t.trashed).slice().sort((a, b) => (last(b) > last(a) ? 1 : -1));
    const list = h("ul.vdrive-tree", { role: "tree", "aria-label": "Mailbox" });
    const item = (key, text, cls) => { const b = h("button", { type: "button", role: "treeitem", "aria-selected": String(this.mailSel === key), onclick: () => { this.mailSel = key; this.render(); } }, text); if (cls) b.classList.add(cls); if (newMail.has(key)) b.classList.add("new"); list.append(h("li", b)); };
    const section = (t) => list.append(h("li", h("span.muted.small", t)));
    section("Inbox and archive (" + threads.length + ")");
    threads.forEach(t => { const m = t.messages[t.messages.length - 1] || { subject: "", from: "" }; const unread = t.messages.some(x => x.unread); item("t:" + t.id, (unread ? "● " : "") + (t.messages[0] || m).subject + " — " + String(m.from).replace(/<.*>/, "").trim() + (t.labels.length ? " [" + t.labels.join(", ") + "]" : "") + (t.inbox ? "" : " (archived)"), unread ? "folder" : null); });
    section("Drafts (" + g.drafts.length + ")");
    g.drafts.forEach(d => item(d.id, "✎ " + (d.msg.to || "(no recipient)") + " — " + d.msg.subject));
    if (g.sent.length) { section("Sent (simulated, " + g.sent.length + ")"); g.sent.forEach(m => item(m.id, "➤ " + m.to + " — " + m.subject)); }
    if (g.labels.length) section("Labels: " + g.labels.join(", "));
    const msgView = (m, note) => h("div.vmail-msg", note ? h("div.note.sim.small", note) : null,
      h("div.vdrive-meta", h("b", m.subject || "(no subject)"), h("div.muted.small", "From " + m.from + " · To " + (m.to || "(no recipient)") + (m.cc ? " · Cc " + m.cc : "") + (m.bcc ? " · Bcc " + m.bcc : "") + " · " + String(m.date).slice(0, 16).replace("T", " ") + " UTC" + (m.unread ? " · unread" : "") + (m.starred ? " · ★" : ""))),
      h("pre.log", m.body || "(empty)"),
      m.html ? h("div.muted.small", "HTML body: " + m.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300)) : null,
      m.attachments && m.attachments.length ? h("div.small", "Attachments: " + m.attachments.map(a => a.name + " (" + a.contentType + ", " + a.size + " bytes)").join(", ")) : null);
    let main = h("p.muted", "Choose a thread or a draft.");
    const sel = this.mailSel || "";
    if (sel.startsWith("t:")) { const t = g.threads.find(x => "t:" + x.id === sel); if (t) main = h("div", h("div.muted.small", "Thread " + t.id + (t.labels.length ? " · labels " + t.labels.join(", ") : "") + (t.important ? " · important" : "")), ...t.messages.map(m => msgView(m))); }
    else { const d = g.drafts.find(x => x.id === sel); const s = g.sent.find(x => x.id === sel); if (d) main = msgView(d.msg, "Simulated Gmail draft " + d.id + ". In real Gmail it would wait in Drafts until a person opens it and clicks Send."); else if (s) main = msgView(s, "Simulated send: the code called send, but the simulator never sends email. In real Gmail this message would have been delivered."); }
    this.root.replaceChildren(h("div.vws", head, h("div.vdrive", h("div.vdrive-side", list), h("div.vdrive-main", main)), this.tabs()));
  }
  renderForms() {
    const fs = this.state.forms, nx = this.newExtra || new Set(), tz = this.state.spreadsheet.tz, Eng = E();
    if (!fs.list.some(f => f.id === this.formSel)) this.formSel = (fs.list.find(f => nx.has("form:" + f.id)) || fs.list[0]).id;
    const head = h("div.vws-head", h("span.simlabel", "☑ Virtual Google Forms"), h("span.muted", "fictional forms and responses, not in your Google account"), this.menus());
    const list = h("ul.vdrive-tree", { role: "tree", "aria-label": "Forms" });
    fs.list.forEach(f => { const b = h("button", { type: "button", role: "treeitem", "aria-selected": String(f.id === this.formSel), onclick: () => { this.formSel = f.id; this.render(); } }, "☑ " + f.title + " (" + f.responses.length + " responses)"); if (nx.has("form:" + f.id)) b.classList.add("new"); list.append(h("li", b)); });
    const f = fs.list.find(x => x.id === this.formSel);
    const KIND = { TEXT: "Short answer", PARAGRAPH_TEXT: "Paragraph", MULTIPLE_CHOICE: "Multiple choice", CHECKBOX: "Checkboxes", LIST: "Dropdown", SCALE: "Linear scale", DATE: "Date", SECTION_HEADER: "Section" };
    const q = f.items.map((it, i) => h("li.vform-item", h("b", it.title || "(untitled question)"), it.required ? h("span.muted", " *required") : null, h("div.muted.small", KIND[it.type] + (it.type === "SCALE" ? " " + it.lower + "–" + it.upper + (it.lowLabel || it.highLabel ? " (" + it.lowLabel + " … " + it.highLabel + ")" : "") : "") + (it.help ? " · " + it.help : "")), it.choices.length ? h("div.small", it.choices.join(" · ") + (it.other ? " · Other" : "")) : null));
    const titleOf = id => { const it = f.items.find(x => x.id === +id || String(x.id) === String(id)); return it ? it.title : id; };
    const resp = f.responses.slice(-25).map(r => { const row = h("li.small", h("span.muted", Eng.formatDate(new Date(r.timestamp), tz, "yyyy-MM-dd HH:mm") + (r.email ? " · " + r.email : "") + " · "), Object.entries(r.answers).map(([k, v]) => titleOf(k) + ": " + (Array.isArray(v) ? v.join(", ") : v)).join(" · ")); if (nx.has("resp:" + r.id)) row.classList.add("new"); return row; });
    const main = h("div", h("div.note.sim.small", "Simulated Google Form " + f.id + (f.accepting ? " · accepting responses" : " · not accepting responses") + (f.collectEmail ? " · collects email" : "") + ". Nobody can open or answer it; responses here are made up."),
      h("h4", f.title), f.description ? h("p.small", f.description) : null, h("ol", ...q),
      f.confirmation ? h("p.small.muted", "Confirmation message: " + f.confirmation) : null,
      h("h5", "Responses (" + f.responses.length + (f.responses.length > 25 ? ", last 25 shown" : "") + ")"), resp.length ? h("ul", ...resp) : h("p.muted.small", "No responses yet."));
    this.root.replaceChildren(h("div.vws", head, h("div.vdrive", h("div.vdrive-side", list), h("div.vdrive-main", main)), this.tabs()));
  }
  renderCalendar() {
    const c = this.state.calendar, nx = this.newExtra || new Set(), tz = this.state.spreadsheet.tz, Eng = E();
    const head = h("div.vws-head", h("span.simlabel", "📅 Virtual Google Calendar"), h("span.muted", "fictional calendars · no invitation is ever sent"), this.menus());
    const all = []; c.calendars.forEach(k => k.events.forEach(e => all.push({ k, e })));
    all.sort((a, b) => Date.parse(a.e.start) - Date.parse(b.e.start));
    const byDay = new Map();
    all.forEach(x => { const d = Eng.formatDate(new Date(x.e.start), tz, "EEE d MMM yyyy"); if (!byDay.has(d)) byDay.set(d, []); byDay.get(d).push(x); });
    const days = [...byDay.entries()].map(([d, list]) => h("li", h("b", d), h("ul", ...list.map(({ k, e }) => {
      const li = h("li.small", (e.allDay ? "All day" : Eng.formatDate(new Date(e.start), tz, "HH:mm") + "–" + Eng.formatDate(new Date(e.end), tz, "HH:mm")) + " · " + e.title + (e.location ? " · " + e.location : "") + (c.calendars.length > 1 ? " [" + k.name + "]" : "") + (e.guests.length ? " · guests: " + e.guests.map(g => g.email + (g.status !== "INVITED" ? " (" + g.status.toLowerCase() + ")" : "")).join(", ") : "") + (Object.keys(e.tags).length ? " · tags " + Object.entries(e.tags).map(([a, b]) => a + "=" + b).join(", ") : ""));
      if ([...nx].some(key => key.startsWith("ev:" + e.id + ":"))) li.classList.add("new");
      return li;
    }))));
    const main = h("div", h("div.note.sim.small", "Simulated calendars: " + c.calendars.map(k => k.name + (k.owned ? "" : " (read-only)")).join(", ") + ". Times are shown in " + tz + ". Events created here never reach your Google Calendar, and guests are never invited." + (c.invites.length ? " The code asked for invitations " + c.invites.length + " time(s); the simulator sent nothing." : "")), days.length ? h("ul.vcal", ...days) : h("p.muted", "No events."));
    this.root.replaceChildren(h("div.vws", head, h("div.vdrive-main", main), this.tabs()));
  }
  renderTasks() {
    const t = this.state.tasks, nx = this.newExtra || new Set();
    const head = h("div.vws-head", h("span.simlabel", "✓ Virtual Google Tasks"), h("span.muted", "fictional task lists, not your Google Tasks"), this.menus());
    const lists = t.lists.map(l => h("li", h("b", l.title), h("span.muted.small", " · " + l.id), h("ul", ...l.tasks.map(x => { const li = h("li.small", (x.status === "completed" ? "☑ " : "☐ ") + x.title + (x.due ? " · due " + x.due.slice(0, 10) : "") + (x.notes ? " · " + x.notes.replace(/\s+/g, " ").slice(0, 120) : "")); if ([...nx].some(k => k.startsWith("task:" + x.id + ":"))) li.classList.add("new"); return li; }))));
    const main = h("div", h("div.note.sim.small", "Simulated Google Tasks (the Tasks advanced service). Nothing is created in your account."), h("ul.vcal", ...lists));
    this.root.replaceChildren(h("div.vws", head, h("div.vdrive-main", main), this.tabs()));
  }
  renderWeb() {
    const st = this.state, http = st.http || { fixtures: [], requests: [] }, nx = this.newExtra || new Set();
    const head = h("div.vws-head", h("span.simlabel", "⇄ Simulated UrlFetchApp"), h("span.muted", "prepared responses only · nothing is sent to the internet"), this.menus());
    const reqs = http.requests.map(q => { const li = h("li.small", h("code", q.method + " " + q.url), " → ", h("b", String(q.status)), q.fixture ? h("span.muted", " (prepared response " + q.fixture + ")") : h("span.muted", " (no prepared response)"), Object.keys(q.headers || {}).length ? h("div.muted", "Headers: " + Object.keys(q.headers).map(k => k + ": " + q.headers[k]).join(" · ")) : null, q.payload ? (q.payload.length > 160 ? h("details.small", h("summary", "Request body (" + q.payload.length + " characters)"), h("pre.small", q.payload)) : h("div.muted", "Payload: " + q.payload)) : null); if (nx.has("req:" + q.n)) li.classList.add("new"); return li; });
    const fx = http.fixtures.map(f => h("li.small", h("code", (f.method || "GET") + " " + f.url + (f.query ? " ?" + Object.keys(f.query).map(k => k + "=" + f.query[k]).join("&") : "")), " → ", f.sequence ? "sequence " + f.sequence.map(x => x.status || 200).join(", ") : String(f.status || 200), f.payloadIncludes ? h("span.muted", " · when the body contains " + [].concat(f.payloadIncludes).map(t => "“" + t + "”").join(" and ")) : null, f.note ? h("span.muted", " · " + f.note) : null));
    const trig = (st.triggers || []).map(t => { const li = h("li.small", h("b", t.fn), " · ", t.every || t.type, h("span.muted", " · " + t.id)); if (nx.has("trig:" + t.id)) li.classList.add("new"); return li; });
    const main = h("div",
      h("div.note.sim.small", "Simulated requests. UrlFetchApp answers from the prepared responses listed below and never contacts the internet. API keys and tokens are masked (•••). Triggers are recorded only: the simulator never runs them on a schedule."),
      h("h4", "Requests this run sent (" + http.requests.length + ")"), reqs.length ? h("ol.vcal", ...reqs) : h("p.muted", "No requests yet."),
      h("h4", "Prepared responses (" + http.fixtures.length + ")"), fx.length ? h("ul.vcal", ...fx) : h("p.muted", "None."),
      trig.length || (st.triggers || []).length === 0 ? h("div", h("h4", "Project triggers (" + (st.triggers || []).length + ")"), trig.length ? h("ul.vcal", ...trig) : h("p.muted", "No triggers.")) : null);
    this.root.replaceChildren(h("div.vws", head, h("div.vdrive-main", main), this.tabs()));
  }
  docPage(doc, label) {
    const run = (el) => {
      const node = h("span");
      const a = el.attrs || {};
      node.textContent = el.text || "";
      if (a.Bold) node.style.fontWeight = "700";
      if (a.Italic) node.style.fontStyle = "italic";
      if (a.ForegroundColor) node.style.color = a.ForegroundColor;
      if (a.FontSize) node.style.fontSize = Math.min(32, Math.max(9, a.FontSize)) + "px";
      return node;
    };
    const tag = { TITLE: "h1", SUBTITLE: "p.sub", HEADING1: "h2", HEADING2: "h3", HEADING3: "h4", HEADING4: "h5", HEADING5: "h6", HEADING6: "h6" };
    const out = [];
    const section = (list, cls) => {
      if (!list) return;
      const box = h("div." + cls);
      let listBox = null;
      list.forEach(el => {
        if (el.t !== "li") listBox = null;
        if (el.t === "p") { const t = h(tag[el.heading] || "p", run(el)); if (el.align && el.align !== "LEFT") t.style.textAlign = el.align.toLowerCase(); if (!el.text) t.innerHTML = "&nbsp;"; box.append(t); }
        else if (el.t === "li") { if (!listBox) { listBox = h(el.glyph === "NUMBER" ? "ol" : "ul"); box.append(listBox); } listBox.append(h("li", { style: el.nest ? "margin-left:" + el.nest * 18 + "px" : null }, run(el))); }
        else if (el.t === "table") box.append(h("table.vdoc-table", h("tbody", ...el.rows.map(r => h("tr", ...r.map(c => { const td = h("td", run(c)); if (c.bg) td.style.background = c.bg; return td; }))))));
        else if (el.t === "hr") box.append(h("hr"));
        else if (el.t === "pb") box.append(h("div.vdoc-break", "page break"));
      });
      out.push(box);
    };
    section(doc.header, "vdoc-header");
    section(doc.body, "vdoc-body");
    section(doc.footer, "vdoc-footer");
    return h("div.vdoc", { role: "document", "aria-label": label }, h("div.vdoc-label", label), ...out);
  }
  menus() {
    const menus = (this.state.menus || []);
    if (!menus.length || !this.onMenu) return null;
    return h("div.vws-menus", ...menus.map(m => h("details", h("summary", m.name), h("div.menu", { role: "menu" }, ...m.items.map(it => it.separator ? h("hr") : h("button", { type: "button", role: "menuitem", onclick: (e) => { e.target.closest("details").open = false; this.onMenu(it.fn, it.label); } }, (it.sub ? it.sub + " ▸ " : "") + it.label))))));
  }
  rawValue(sh, r, c) {
    const f = sh.formulas[r + "," + c]; if (f) return f;
    const v = ((sh.values[r - 1] || [])[c - 1]);
    if (v === undefined || v === "") return "";
    return E().displayCell(v, null, this.state.spreadsheet.tz);
  }
  select(r, c) { this.sel = { r: Math.max(1, r), c: Math.max(1, c) }; this.render(); this.focusCell(); }
  move(dr, dc) { this.select(this.sel.r + dr, this.sel.c + dc); }
  focusCell() { const td = $('td[tabindex="0"]', this.root); if (td) td.focus(); }
  commit(text) {
    if (!this.editable) return;
    const sh = this.current(), Eng = E(), { r, c } = this.sel, key = r + "," + c;
    const old = this.rawValue(sh, r, c);
    if (String(text) === old) return;
    while (sh.values.length < r) sh.values.push([]);
    const row = sh.values[r - 1]; while (row.length < c) row.push("");
    if (String(text).startsWith("=")) { sh.formulas[key] = String(text); row[c - 1] = ""; }
    else { delete sh.formulas[key]; row[c - 1] = Eng.parseCell(String(text), this.state.spreadsheet.tz); }
    this.changed.add(this.sheet + "!" + key);
    if (this.onEdit) this.onEdit(this.state, { sheet: this.sheet, a1: Eng.a1(r, c) });
    this.render(); this.focusCell();
  }
}
