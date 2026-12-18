// Learning portfolio: reads learner progress from this browser only.
import { $, h, download, initChrome, base } from "../core/ui.js";
import * as store from "../core/store.js";
initChrome();
const cat = await (await fetch(base() + "data/catalog.json")).json();
const root = $("#portfolio");
const built = cat.projects.filter(p => p.built);
const rows = [];
for (const p of built) {
  const NS = "learner:" + p.id + ":";
  const pr = await store.get(NS + "progress"); const files = await store.get(NS + "files"); const refl = await store.get(NS + "notes");
  rows.push({ p, pr, modified: !!files, refl });
}
const started = rows.filter(r => r.pr || r.modified || r.refl);
const n = o => Object.values(o || {}).filter(Boolean).length;
function exportMd() {
  const lines = ["# My Apps Script learning portfolio", "", "Exported " + new Date().toISOString().slice(0, 10) + " from the Google Apps Script 100 Applications Project Academy.", ""];
  started.forEach(({ p, pr, modified, refl }) => {
    lines.push("## Project " + p.num + ": " + p.title, "");
    if (pr) lines.push("- Ran the application: " + (pr.ran ? "yes" : "no"), "- Tests: " + (pr.tests ? pr.tests.passed + "/" + pr.tests.total + " passed" : "not run"), "- Experiments: " + n(pr.experiments), "- Exercises verified: " + n(pr.exercises), "- Investigations solved: " + n(pr.investigations), "- Questions answered: " + n(pr.questions));
    if (modified) lines.push("- Modified code saved in the browser");
    if (refl) lines.push("", "**Reflection notes**", "", String(refl));
    lines.push("");
  });
  download("my-apps-script-portfolio.md", lines.join("\n"), "text/markdown");
}
root.replaceChildren(
  h("div.statrow", h("div.stat", h("b", String(started.length)), h("span", "projects started")), h("div.stat", h("b", String(rows.filter(r => r.pr && r.pr.tests && r.pr.tests.passed === r.pr.tests.total).length)), h("span", "with all tests passing")), h("div.stat", h("b", String(built.length)), h("span", "projects available"))),
  started.length ? h("div.tablewrap", h("table.data", h("thead", h("tr", ...["Project", "Ran", "Tests", "Experiments", "Exercises", "Investigations", "Code"].map(t => h("th", t)))),
    h("tbody", ...started.map(({ p, pr, modified }) => h("tr", h("td", h("a", { href: base() + "projects/" + p.dir + "/" }, p.num + " " + p.title)), h("td", pr && pr.ran ? "✓" : "—"), h("td", pr && pr.tests ? pr.tests.passed + "/" + pr.tests.total : "—"), h("td", String(n(pr && pr.experiments))), h("td", String(n(pr && pr.exercises))), h("td", String(n(pr && pr.investigations))), h("td", modified ? "modified" : "original")))))) :
    h("p", "Nothing saved yet. ", h("a", { href: base() + "projects/" + (built[0] || {}).dir + "/" }, "Start Project 01"), " and your progress will appear here."),
  h("div.btnrow", h("button.btn", { type: "button", onclick: exportMd, disabled: started.length ? null : "" }, "Export portfolio (Markdown)"), h("a.btn", { href: base() + "help/#backup" }, "Back up or restore browser data")));
const next = rows.find(r => !(r.pr && r.pr.tests && r.pr.tests.passed === r.pr.tests.total));
const cl = document.getElementById("continue-link"); if (cl && next) cl.href = base() + "projects/" + next.p.dir + "/";
document.documentElement.dataset.ready = "true";
