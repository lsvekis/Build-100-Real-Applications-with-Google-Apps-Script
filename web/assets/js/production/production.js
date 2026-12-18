// Video production dashboard: readiness comes from validation; recording status is only what the user sets.
import { $, h, toast, download, initChrome, base } from "../core/ui.js";
import * as store from "../core/store.js";
initChrome();
const KEY = "production:status";
const STATUSES = ["Not started", "Scripted", "Recorded", "Edited", "Published"];
const cat = await (await fetch(base() + "data/catalog.json")).json();
let data = (await store.get(KEY)) || {};
const root = $("#production");
const filt = { q: "", status: "", ready: "" };
const isReady = p => p.built && p.readiness && p.readiness.source && p.readiness.dataset && p.readiness.demo && p.readiness.script && p.readiness.tests === "pass";
const rowOf = p => Object.assign({ status: "Not started", url: "", date: "", notes: "" }, data[p.id] || {});
const save = () => store.set(KEY, data);
function summary() {
  const counts = STATUSES.map(s => [s, cat.projects.filter(p => rowOf(p).status === s).length]);
  return h("div.statrow", h("div.stat", h("b", String(cat.projects.filter(isReady).length)), h("span", "ready to record")),
    h("div.stat", h("b", String(cat.projects.filter(p => !p.built).length)), h("span", "not built yet")),
    ...counts.map(([s, n]) => h("div.stat", h("b", String(n)), h("span", s.toLowerCase()))));
}
function csvCell(v) { const s = String(v === undefined || v === null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function exportCsv() {
  const rows = [["Project", "Title", "Collection", "Built", "Ready to record", "Status", "Recording date", "Video title", "Quick video minutes", "Lesson URL", "Published URL", "Notes"]];
  cat.projects.forEach(p => { const r = rowOf(p); rows.push([p.num, p.title, p.collection, p.built ? "yes" : "not built yet", isReady(p) ? "yes" : "no", r.status, r.date, p.videoTitle || "", p.quickVideoMinutes || "", cat.academy.base + "projects/" + p.dir + "/", r.url, r.notes]); });
  download("apps-script-100-production-schedule.csv", rows.map(r => r.map(csvCell).join(",")).join("\n") + "\n", "text/csv");
}
function paint() {
  const tbody = h("tbody");
  const q = filt.q.toLowerCase();
  cat.projects.filter(p => (!q || (p.num + " " + p.title).toLowerCase().includes(q)) && (!filt.status || rowOf(p).status === filt.status) && (!filt.ready || (filt.ready === "ready" ? isReady(p) : !isReady(p)))).forEach(p => {
    const r = rowOf(p);
    const upd = (k, v) => { data[p.id] = Object.assign(rowOf(p), { [k]: v }); save(); if (k === "status") paint(); };
    const sel = h("select", { "aria-label": "Status for project " + p.num, onchange: e => upd("status", e.target.value) }, ...STATUSES.map(s => h("option", { value: s, selected: s === r.status ? "" : null }, s)));
    tbody.append(h("tr", { id: p.id },
      h("td", p.num), h("td", p.built ? h("a", { href: base() + "projects/" + p.dir + "/" }, p.title) : p.title),
      h("td", p.built ? (isReady(p) ? h("span.badge.ready", "Ready") : h("span.badge", "Check tests")) : h("span.badge.pending", "not built yet")),
      h("td", sel),
      h("td", h("input", { type: "date", value: r.date, "aria-label": "Recording date", onchange: e => upd("date", e.target.value) })),
      h("td", h("input", { type: "url", value: r.url, placeholder: "https://…", "aria-label": "Published URL", onchange: e => upd("url", e.target.value) })),
      h("td", p.built ? h("a.btn.small", { href: base() + "presenter/?p=" + p.num }, "● Record") : "")));
  });
  root.replaceChildren(summary(),
    h("div.btnrow",
      h("input", { type: "search", placeholder: "Filter by number or title", value: filt.q, "aria-label": "Filter", oninput: e => { filt.q = e.target.value; paintSoon(); } }),
      h("select", { "aria-label": "Status filter", onchange: e => { filt.status = e.target.value; paint(); } }, h("option", { value: "" }, "All statuses"), ...STATUSES.map(s => h("option", { value: s, selected: filt.status === s ? "" : null }, s))),
      h("select", { "aria-label": "Readiness filter", onchange: e => { filt.ready = e.target.value; paint(); } }, h("option", { value: "" }, "All readiness"), h("option", { value: "ready", selected: filt.ready === "ready" ? "" : null }, "Ready to record"), h("option", { value: "not", selected: filt.ready === "not" ? "" : null }, "Not ready")),
      h("button.btn.small", { type: "button", onclick: exportCsv }, "Export CSV schedule"),
      h("button.btn.small", { type: "button", onclick: async () => download("as100-backup.json", JSON.stringify(await store.exportBackup(), null, 2), "application/json") }, "Export backup")),
    h("div.tablewrap", h("table.data", h("thead", h("tr", ...["#", "Project", "Readiness", "Status", "Recording date", "Published URL", ""].map(t => h("th", t)))), tbody)));
}
let tm; const paintSoon = () => { clearTimeout(tm); tm = setTimeout(() => { paint(); const s = $('input[type="search"]', root); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }, 200); };
paint();
if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ block: "center" }); }
document.documentElement.dataset.ready = "true";
