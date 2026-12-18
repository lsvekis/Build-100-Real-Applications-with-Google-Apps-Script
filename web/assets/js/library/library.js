// Application library: search by purpose, service, method or concept, and filter.
import { $, $$, initChrome } from "../core/ui.js";
import * as store from "../core/store.js";
initChrome();
const q = $("#f-q"), c = $("#f-c"), s = $("#f-s"), d = $("#f-d"), x = $("#f-x"), count = $("#f-count");
const cards = $$("[data-card]");
const params = new URLSearchParams(location.search);
if (params.get("q")) q.value = params.get("q");
const SYN = { "send personalized emails": "email gmail draft personalized", "generate invoices": "invoice pdf", "create documents": "document docs generate", "organize files": "drive files organize folder", "analyze spreadsheet data": "analyze spreadsheet report dashboard totals", "build a web application": "web application html", "use gemini ai": "gemini ai", "automate repetitive work": "automate repetitive" };
function apply() {
  const words = (SYN[q.value.trim().toLowerCase()] || q.value).toLowerCase().split(/\s+/).filter(Boolean);
  let n = 0;
  cards.forEach(card => {
    const t = card.dataset.text;
    const okQ = !words.length || (SYN[q.value.trim().toLowerCase()] ? words.some(w => t.includes(w)) : words.every(w => t.includes(w)));
    const okC = !c.value || card.dataset.c === c.value;
    const okS = !s.value || card.dataset.s.split("|").includes(s.value);
    const okD = !d.value || card.dataset.d === d.value;
    const okX = !x.value || (x.value === "built" ? !card.classList.contains("notbuilt") : card.dataset.flags.split(" ").includes(x.value));
    const show = okQ && okC && okS && okD && okX;
    card.hidden = !show; if (show) n++;
  });
  count.textContent = n + " of " + cards.length + " applications shown.";
}
[q, c, s, d, x].forEach(el => el.addEventListener("input", apply));
apply();
// Completion status from this browser
for (const el of $$("[data-status]")) {
  const p = await store.get("learner:index:" + el.dataset.status);
  if (p) el.innerHTML = p.complete ? '<span class="badge done">Completed</span>' : '<span class="badge ready">' + p.pct + "% done</span>";
}
document.documentElement.dataset.ready = "true";
