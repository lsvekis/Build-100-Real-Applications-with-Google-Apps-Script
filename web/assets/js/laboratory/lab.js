// Free-form laboratory: any built project's code or a blank script against a virtual Google Sheet.
import { $, h, toast, download, confirmDialog, initChrome, base } from "../core/ui.js";
import * as store from "../core/store.js";
import * as run from "../core/runner.js";
import { Editor } from "../components/editor.js";
import { SheetView } from "../components/sheetview.js";
import { Inspector } from "../components/inspector.js";
initChrome();
const E = window.AS100Engine;
const NS = "lab:";
const cat = await (await fetch(base() + "data/catalog.json")).json();
const built = cat.projects.filter(p => p.built);
const BLANK = [{ name: "Code.gs", content: `/**
 * Laboratory scratch script. Runs against the virtual sheet on the right.
 */
function myFunction() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const values = sheet.getDataRange().getValues();
  Logger.log('Rows: ' + values.length);
  sheet.getRange(1, 4).setValue('Checked ' + values.length + ' rows');
}

/** A custom function: type =DOUBLE(A2) in a cell. */
function DOUBLE(value) {
  return value * 2;
}
` }];
const BLANK_DATA = { sheets: [{ name: "Sheet1", rows: [["Name", "Score"], ["Ada", 91], ["Grace", 84], ["Linus", 77]] }] };
const root = $("#lab");
let source = (await store.get(NS + "source")) || "blank";
let files = (await store.get(NS + "files")) || BLANK;
let ws = await store.get(NS + "state");
let P = null;
async function loadProject(id) { return (await fetch(base() + "data/projects/" + id + ".json")).json(); }
if (source !== "blank") P = await loadProject(source).catch(() => null);
if (!ws) ws = E.createState(P ? P.datasets.sample : BLANK_DATA);
const persist = () => { store.set(NS + "files", files); store.set(NS + "state", ws); store.set(NS + "source", source); };

const srcSel = h("select", { "aria-label": "Start from", onchange: () => switchSource(srcSel.value) }, h("option", { value: "blank" }, "Blank script"), ...built.map(p => h("option", { value: p.id, selected: p.id === source ? "" : null }, "Project " + p.num + ": " + p.title)));
const dataSel = h("select", { "aria-label": "Dataset" });
const fnSel = h("select", { "aria-label": "Function to run" });
const edBox = h("div"), svBox = h("div"), inBox = h("div");
root.replaceChildren(
  h("div.btnrow", h("label", "Start from ", srcSel), h("label", "Data ", dataSel), h("button.btn.small", { type: "button", onclick: () => loadData() }, "Load data"),
    h("label", "Function ", fnSel), h("button.btn.small.primary", { type: "button", onclick: () => runFn() }, "▶ Run"),
    h("button.btn.small", { type: "button", onclick: () => download("lab-" + (P ? P.slug : "script") + ".gs", files.map(f => "// ===== " + f.name + "\n" + f.content).join("\n\n")) }, "Download code"),
    h("button.btn.small", { type: "button", onclick: () => resetLab() }, "Reset laboratory")),
  h("div.two", h("div", edBox), h("div", svBox, inBox)));
const editor = new Editor(edBox, { files, label: "Laboratory code", onChange: f => { files = f; persist(); paintFns(); } });
const sheetView = new SheetView(svBox, { label: "Virtual Google Sheets (laboratory)", onEdit: async st => { ws = st; try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep */ } sheetView.setState(ws); persist(); } });
const inspector = new Inspector(inBox);
sheetView.setState(ws);
function paintData() { dataSel.replaceChildren(...(P ? Object.keys(P.datasets) : ["starter"]).map(k => h("option", { value: k }, k))); }
function paintFns() { const prev = fnSel.value; let names = []; try { names = E.listFunctions(files).map(f => f.name); } catch (e) { /* syntax error */ } fnSel.replaceChildren(...names.map(n => h("option", { value: n, selected: n === prev || (!prev && P && n === P.entry) ? "" : null }, n))); }
async function switchSource(v) {
  if (!(await confirmDialog("Replace the laboratory code and data with " + (v === "blank" ? "a blank script" : "this project's code") + "?"))) { srcSel.value = source; return; }
  source = v; P = v === "blank" ? null : await loadProject(v);
  files = P ? P.runnable.map(f => ({ name: f.name, content: f.content })) : BLANK;
  editor.setFiles(files); paintData(); paintFns(); await loadData();
}
async function loadData() {
  ws = E.createState(P ? P.datasets[dataSel.value || "sample"] : BLANK_DATA);
  try { ws = (await run.recalc(ws, files)).state; } catch (e) { /* keep */ }
  sheetView.setState(ws); inspector.showData(ws); persist();
}
async function runFn() {
  const fn = fnSel.value; if (!fn) { toast("No function found. Check the code for syntax errors."); return; }
  const before = E.cloneDeep(ws);
  try { const res = await run.execute(ws, files, fn); ws = res.state; persist(); const created = ws.spreadsheet.sheets.map(s => s.name).filter(n => !before.spreadsheet.sheets.some(b => b.name === n)); sheetView.setState(ws, { select: created[0], markNew: created }); inspector.showRun(res, { before }); }
  catch (e) { inspector.showError(e.message); }
}
async function resetLab() { if (!(await confirmDialog("Reset the laboratory to the blank script and data?"))) return; await store.clearPrefix(NS); location.reload(); }
paintData(); paintFns();
document.documentElement.dataset.ready = "true";
