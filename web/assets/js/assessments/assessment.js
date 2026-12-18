// Mastery assessment: multiple choice with explanations and per-skill results, stored locally.
import { $, h, initChrome } from "../core/ui.js";
import * as store from "../core/store.js";
initChrome();
const root = $("#assessment");
const A = await (await fetch(root.dataset.json)).json();
const KEY = "assessment:" + A.id;
let saved = (await store.get(KEY)) || { attempts: [] };
const form = h("form.assess");
A.questions.forEach((q, i) => {
  form.append(h("fieldset.card.qcard", h("legend", (i + 1) + ". " + q.q), q.code ? h("pre", h("code", q.code)) : null,
    h("div.choices", ...q.choices.map((c, j) => h("label", h("input", { type: "radio", name: "q" + i, value: String(j) }), " " + c))),
    h("div.feedback", { id: "fb" + i, "aria-live": "polite" })));
});
const result = h("div", { "aria-live": "polite" });
form.append(h("div.btnrow", h("button.btn.primary", { type: "submit" }, "Check my answers"), h("button.btn", { type: "reset" }, "Clear")));
form.addEventListener("reset", () => { A.questions.forEach((q, i) => { $("#fb" + i).replaceChildren(); }); result.replaceChildren(); });
form.addEventListener("submit", e => {
  e.preventDefault();
  const skills = {}; let correct = 0;
  A.questions.forEach((q, i) => {
    const pick = form.querySelector('input[name="q' + i + '"]:checked');
    const ok = pick && Number(pick.value) === q.answer;
    if (ok) correct++;
    skills[q.skill] = skills[q.skill] || [0, 0]; skills[q.skill][1]++; if (ok) skills[q.skill][0]++;
    $("#fb" + i).replaceChildren(h("div.result." + (ok ? "pass" : "fail"), h("span.icon", ok ? "✓" : "✗"), h("div", h("b", ok ? "Correct" : pick ? "Not quite. Answer: " + q.choices[q.answer] : "Not answered. Answer: " + q.choices[q.answer]), h("div.detail", q.explain))));
  });
  const pct = Math.round(correct / A.questions.length * 100);
  saved.attempts.push({ date: new Date().toISOString(), score: pct }); store.set(KEY, saved);
  result.replaceChildren(h("div.card", h("h2.mt0", pct + "% · " + (pct >= A.pass ? "Passed" : "Not passed yet") + " (pass mark " + A.pass + "%)"),
    h("table.data", h("thead", h("tr", h("th", "Skill"), h("th", "Score"))), h("tbody", ...Object.entries(skills).map(([k, [a, b]]) => h("tr", h("td", k), h("td", a + "/" + b))))),
    h("p.small", "Attempts in this browser: " + saved.attempts.map(x => x.score + "%").join(", ") + ". Use the first attempt as the pre-training score and a later one as the post-training score.")));
  result.scrollIntoView({ block: "start" });
});
root.replaceChildren(form, result);
document.documentElement.dataset.ready = "true";
