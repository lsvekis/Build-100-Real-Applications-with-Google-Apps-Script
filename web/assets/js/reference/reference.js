// Filter for reference, glossary and help pages, plus backup/restore controls on the help page.
import { $, $$, initChrome, toast, confirmDialog, download } from "../core/ui.js";
import * as store from "../core/store.js";
initChrome();
const q = $("#ref-q");
if (q) q.addEventListener("input", () => {
  const v = q.value.trim().toLowerCase();
  $$("[data-ref]").forEach(el => { el.hidden = !!v && !el.dataset.ref.includes(v) && !el.textContent.toLowerCase().includes(v); });
});
const exp = $("#btn-export");
if (exp) exp.addEventListener("click", async () => download("apps-script-100-backup-" + new Date().toISOString().slice(0, 10) + ".json", await store.exportBackup(), "application/json"));
const imp = $("#imp");
if (imp) imp.addEventListener("change", async () => {
  const f = imp.files[0]; if (!f) return;
  try { const n = await store.importBackup(await f.text()); toast("Imported " + n + " saved items."); } catch (e) { toast("Import failed: " + e.message); }
  imp.value = "";
});
const clr = $("#btn-clear");
if (clr) clr.addEventListener("click", async () => {
  if (!(await confirmDialog("Delete all your saved code, data, progress, notes, portfolio and production records from this browser? Export a backup first if you want to keep them.", "Delete everything"))) return;
  await store.clearPrefix(""); toast("All personal data cleared.");
});
const hc = $("#btn-contrast");
if (hc) hc.addEventListener("click", () => { const on = document.documentElement.dataset.contrast !== "high"; document.documentElement.dataset.contrast = on ? "high" : ""; localStorage.setItem("as100-contrast", on ? "high" : ""); toast(on ? "High contrast on." : "High contrast off."); });
document.documentElement.dataset.ready = "true";
