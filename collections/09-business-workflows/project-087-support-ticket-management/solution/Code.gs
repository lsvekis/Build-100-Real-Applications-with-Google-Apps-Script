/**
 * Project 87 — Support Ticket Management Application.
 *
 * Support emails (Gmail label "support") become tickets in the Tickets sheet,
 * once per thread. Each ticket gets a category from the Rules sheet, a
 * priority, an agent (the least busy one for that category) and a due time
 * from the SLA hours. An acknowledgement reply is prepared as a draft. Agents
 * work from a sidebar: start a ticket, resolve it with a resolution note, and
 * a reply draft to the customer is prepared. checkSla() flags overdue
 * tickets. Nothing is sent, labelled or deleted.
 */
const DESK = {
  ticketSheet: "Tickets",
  ruleSheet: "Rules",
  agentSheet: "Agents",
  title: "Support desk",
  query: "label:support newer_than:7d",
  urgent: ["urgent", "outage", "down", "cannot log in"],
  slaHours: { High: 4, Normal: 24, Low: 72 },
  open: ["Open", "In progress"],
};
// Tickets columns (0-based).
const TC = { id: 0, thread: 1, received: 2, from: 3, subject: 4, category: 5, priority: 6, agent: 7, status: 8, due: 9, resolved: 10, resolution: 11, note: 12 };

/** Adds the Support menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Support")
    .addItem("Import new tickets", "importTickets")
    .addItem("Check SLAs", "checkSla")
    .addItem("Open the desk", "showDesk")
    .addToUi();
}

/** Menu: one ticket per new support thread, with category, priority, agent, due time and an acknowledgement draft. */
function importTickets() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Another import is running; nothing was imported.");
    return 0;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(DESK.ticketSheet);
    const rows = sh.getDataRange().getValues().slice(1).filter(r => String(r[TC.id]).trim());
    const known = {};
    rows.forEach(r => { known[r[TC.thread]] = true; });
    const rules = readRules_(ss);
    const agents = readAgents_(ss);
    let next = rows.reduce((m, r) => Math.max(m, Number(String(r[TC.id]).replace("T-", "")) || 0), 1000);
    let added = 0, ignored = 0;
    GmailApp.search(DESK.query).forEach(thread => {
      if (known[thread.getId()]) return;
      const first = thread.getMessages()[0];
      const from = first.getFrom();
      if (/no-?reply|mailer-daemon/i.test(from)) { ignored++; return; }
      const c = classify_(first.getSubject() + "\n" + first.getPlainBody(), rules);
      const agent = assign_(c.category, agents, rows);
      const id = "T-" + (++next);
      const received = first.getDate();
      const row = [id, thread.getId(), received, from, first.getSubject(), c.category, c.priority, agent, "Open", dueDate_(received, c.priority), "", "", agent ? "" : "Check: no agent for " + c.category];
      sh.appendRow(row);
      rows.push(row);
      known[thread.getId()] = true;
      thread.createDraftReply("Hello,\n\nThank you for contacting support. Your request is ticket " + id + " (" + c.category + ", " + c.priority + " priority). We will reply by " + Utilities.formatDate(row[TC.due], Session.getScriptTimeZone(), "EEE d MMM HH:mm") + ".\n\nSupport team");
      added++;
    });
    console.log("Imported " + added + " ticket(s) with " + added + " acknowledgement draft(s); ignored " + ignored + " automatic message(s). Nothing was sent.");
    return added;
  } finally {
    lock.releaseLock();
  }
}

/** Category from the first matching keyword rule (else General) and priority from urgent words. */
function classify_(text, rules) {
  const t = String(text).toLowerCase();
  const rule = rules.find(r => t.indexOf(r.keyword) >= 0);
  const category = rule ? rule.category : "General";
  const urgent = DESK.urgent.some(w => t.indexOf(w) >= 0);
  return { category: category, priority: urgent ? "High" : category === "General" ? "Low" : "Normal" };
}

/** The agent for a category with the fewest open tickets; ties go to the earlier row. "" when nobody covers it. */
function assign_(category, agents, tickets) {
  const able = agents.filter(a => a.categories.indexOf(category) >= 0);
  if (!able.length) return "";
  const load = name => tickets.filter(r => r[TC.agent] === name && DESK.open.indexOf(r[TC.status]) >= 0).length;
  return able.reduce((best, a) => load(a.name) < load(best.name) ? a : best).name;
}

/** Received time plus the SLA hours for the priority. */
function dueDate_(received, priority) {
  return new Date(received.getTime() + DESK.slaHours[priority] * 3600000);
}

/** Menu: notes open tickets that are past their due time. */
function checkSla() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DESK.ticketSheet);
  const rows = sh.getDataRange().getValues();
  const now = new Date();
  let open = 0, late = 0;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[TC.id]).trim() || DESK.open.indexOf(r[TC.status]) < 0) continue;
    open++;
    const hours = Math.floor((now - r[TC.due]) / 3600000);
    const note = r[TC.due] instanceof Date && now > r[TC.due] ? "Overdue by " + hours + " h" : "";
    if (note) late++;
    if (note !== r[TC.note]) sh.getRange(i + 1, TC.note + 1).setValue(note);
  }
  console.log("SLA check: " + open + " open ticket(s), " + late + " overdue.");
  return late;
}

/** Menu: the agent desk in a sidebar. */
function showDesk() {
  const template = HtmlService.createTemplateFromFile("Desk");
  template.title = DESK.title;
  SpreadsheetApp.getUi().showSidebar(template.evaluate().setTitle(DESK.title));
}

/** Called from the sidebar: open tickets (optionally one agent's), High first, then by due time. */
function getQueue(agent) {
  const tz = Session.getScriptTimeZone();
  const now = new Date();
  const order = { High: 0, Normal: 1, Low: 2 };
  const open = ticketRows_().map(x => x.r).filter(r => DESK.open.indexOf(r[TC.status]) >= 0);
  const items = open.filter(r => !agent || r[TC.agent] === agent)
    .sort((a, b) => order[a[TC.priority]] - order[b[TC.priority]] || a[TC.due] - b[TC.due])
    .map(r => ({ id: r[TC.id], subject: r[TC.subject], from: r[TC.from], category: r[TC.category], priority: r[TC.priority], agent: r[TC.agent], status: r[TC.status], due: Utilities.formatDate(r[TC.due], tz, "EEE d MMM HH:mm"), overdue: now > r[TC.due] }));
  const agents = Array.from(new Set(open.map(r => r[TC.agent]).filter(String))).sort();
  return { items: items, agents: agents, count: items.length };
}

/** Called from the sidebar: Open → In progress. */
function startTicket(id) {
  return withTicket_(id, (sh, row, r) => {
    if (r[TC.status] !== "Open") throw new Error(id + " is " + r[TC.status] + ", not Open.");
    sh.getRange(row, TC.status + 1).setValue("In progress");
    return id + " is in progress.";
  });
}

/** Called from the sidebar: resolves a ticket with a note and prepares the reply draft to the customer. */
function resolveTicket(id, resolution) {
  const text = String(resolution || "").trim();
  if (text.length < 10) throw new Error("Write a resolution of at least 10 characters.");
  return withTicket_(id, (sh, row, r) => {
    if (DESK.open.indexOf(r[TC.status]) < 0) throw new Error(id + " is already " + r[TC.status] + ".");
    sh.getRange(row, TC.status + 1, 1, 4).setValues([["Resolved", r[TC.due], new Date(), text]]);
    GmailApp.getThreadById(r[TC.thread]).createDraftReply("Hello,\n\n" + text + "\n\nYour ticket " + id + " is now resolved. Reply to this email if you need anything else.\n\nSupport team");
    return id + " is resolved. A reply draft is ready in Gmail; nothing was sent.";
  });
}

/** Runs fn on one ticket under the script lock, so two agents cannot change it at once. */
function withTicket_(id, fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("The desk is busy; try again.");
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DESK.ticketSheet);
    const hit = ticketRows_().find(x => x.r[TC.id] === String(id).trim());
    if (!hit) throw new Error("Ticket " + id + " was not found.");
    return fn(sh, hit.row, hit.r);
  } finally {
    lock.releaseLock();
  }
}

function ticketRows_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DESK.ticketSheet).getDataRange().getValues()
    .map((r, i) => ({ r: r, row: i + 1 })).slice(1).filter(x => String(x.r[TC.id]).trim());
}

/** Rules: keyword (lower case) → category, in sheet order. */
function readRules_(ss) {
  return ss.getSheetByName(DESK.ruleSheet).getDataRange().getValues().slice(1)
    .filter(r => String(r[0]).trim()).map(r => ({ keyword: String(r[0]).trim().toLowerCase(), category: String(r[1]).trim() }));
}

/** Agents: name, email and the categories they cover. */
function readAgents_(ss) {
  return ss.getSheetByName(DESK.agentSheet).getDataRange().getValues().slice(1)
    .filter(r => String(r[0]).trim()).map(r => ({ name: String(r[0]).trim(), email: String(r[1]).trim(), categories: String(r[2]).split(",").map(c => c.trim()) }));
}
