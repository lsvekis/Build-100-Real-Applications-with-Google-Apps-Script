// Derived lesson resources generated from the authored content, so every page, README and
// download describes the same implemented application.
import { ACADEMY, COLLECTIONS, LEVELS, Engine, toCsv } from "./load.mjs";

export const lessonUrl = p => ACADEMY.base + "projects/" + p.dir + "/";
export const repoUrl = p => ACADEMY.repoUrl + "/tree/main/" + p.repoPath;
const mins = n => n + " min";

// Complete Project Lesson recording guide, built from the project's real sections and control names.
export function completeGuide(p) {
  const d1 = p.investigations[0];
  const sections = [
    { title: "The problem", tab: "Overview", steps: [p.recording.hook, "Problem: " + p.problem, "Who uses it: " + p.audience] },
    { title: "Architecture", tab: "Learn", steps: p.architecture.stages.map(s => "Click the " + s.label + " stage: " + s.text) },
    { title: "Setup", tab: "Data", steps: ["Click Load Sample Data and show the " + p.primarySheet + " sheet.", "Real Workspace: " + p.install.projectType, "Data: " + p.install.data] },
    { title: "Build it step by step", tab: "Build", steps: p.buildSteps.map((s, i) => "Step " + (i + 1) + " — " + s.title + ": " + s.action + " Expected: " + s.expected) },
    { title: "Code explanation", tab: "Code", steps: p.codeHighlights.map((h, i) => "Card " + (i + 1) + " " + h.title + " (" + h.file + " lines " + h.startLine + "–" + h.endLine + "): " + h.why) },
    { title: "Execution", tab: "Run", steps: ["Click Run Application.", "Expected: " + p.preview, "Click Step Through Example to show the instrumented trace."] },
    { title: "Testing", tab: "Run", steps: ["Click Run Tests: " + p.tests.filter(t => t.kind === "local").length + " local tests should pass.", ...p.tests.filter(t => t.kind === "local").slice(0, 4).map(t => t.name + " — " + t.explain)] },
    { title: "Debugging", tab: "Debug", steps: ["Open " + d1.title + ". Scenario: " + d1.scenario, "Click Run the Broken Application. Actual: " + d1.actual, "Choose the cause and click Check Cause, then fix it and click Verify Fix.", "Prevention: " + d1.prevention] },
    { title: "Independent extension", tab: "Overview", steps: [p.extension.title + ": " + p.extension.brief, "Show the AI Prompts tab and remind viewers to verify AI output against the tests."] },
  ];
  const total = p.completeVideoMinutes;
  const weights = [1, 1.2, 0.8, 2.6, 2.4, 1, 1, 1.4, 0.6];
  const sum = weights.reduce((a, b) => a + b, 0);
  sections.forEach((s, i) => { s.minutes = Math.max(1, Math.round(total * weights[i] / sum)); });
  return sections;
}

export function publication(p) {
  const url = lessonUrl(p);
  const description = [
    p.description,
    "",
    "In this lesson you will:",
    ...p.recording.objectives.map(o => "• " + o),
    "",
    "Interactive lesson, sample data and complete source code: " + url,
    "Source code (GitHub repository path, available once the repository is published): " + repoUrl(p),
    "",
    "Chapters (add timestamps after recording):",
    ...p.publication.chapters.map(c => "00:00 " + c),
    "",
    "Part of " + ACADEMY.title + " by " + ACADEMY.author + ".",
    "#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript",
  ].join("\n");
  const linkedin = "New lesson: " + p.title + ". " + p.problem.split(". ")[0] + ". In about " + p.quickVideoMinutes + " minutes you will " + p.recording.objectives[0].charAt(0).toLowerCase() + p.recording.objectives[0].slice(1) + " and " + p.recording.objectives[p.recording.objectives.length - 1].charAt(0).toLowerCase() + p.recording.objectives[p.recording.objectives.length - 1].slice(1) + ". Sample data, source code and tests are free in the interactive lesson: " + url + " #GoogleAppsScript #Automation";
  return { title: p.publication.title, alt: p.publication.alt, description, linkedin, chapters: p.publication.chapters, thumbnail: p.publication.thumbnail, objectives: p.recording.objectives, url, repo: repoUrl(p) };
}

const H = (n, t) => "#".repeat(n) + " " + t + "\n\n";
const bullets = a => a.map(x => "- " + x).join("\n") + "\n\n";
const code = (lang, s) => "```" + lang + "\n" + s.replace(/\s*$/, "") + "\n```\n\n";

export function expectedResults(p) {
  // Runs the solution against each expected output so the repository's expected/ files come from real runs.
  return p.expectedOutputs.map(x => {
    const st = Engine.createState(p.datasets[x.dataset]);
    Engine.recalc(st, p.runnable);
    const r = Engine.execute(st, p.runnable, x.run);
    const sheet = x.table ? Engine.getSheet(r.state, x.expect.find(e => e.sheet).sheet) : null;
    const docRef = x.doc ? x.doc : null;
    const item = docRef ? Engine.driveFind(r.state, docRef) : null;
    const doc = item ? { name: item.name, mimeType: item.mimeType, folder: Engine.drivePath(r.state, item), text: Engine.fileText(item) } : null;
    return { label: x.label, dataset: x.dataset, run: x.run, ok: r.ok, logs: r.logs.map(l => l.text), sheetName: sheet ? sheet.name : null, values: sheet ? Engine.sheetValues(sheet) : null, doc };
  });
}

/** Template documents in the sample dataset, as plain text for READMEs and downloads. */
export function sampleDocs(p, id = "sample") {
  const d = p.datasets[id]; if (!d) return [];
  const docs = d.drive ? (d.drive.files || []).filter(f => f.doc !== undefined).map(f => ({ id: f.id, name: f.name, kind: "Google Docs template (simulated)", file: "data/" + id + "-" + f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".txt", text: Engine.docPlainText({ body: Engine.parseDocSpec(f.doc) }) + "\n" })) : [];
  if (d.gmail && (d.gmail.threads || []).length) docs.push({ id: "mailbox", name: "Fictional mailbox (" + d.gmail.threads.length + " threads)", kind: "simulated Gmail; every person, address and message is made up", file: "data/" + id + "-mailbox.txt", text: mailboxText(d.gmail) });
  return docs;
}
export function mailboxText(g) {
  const out = [];
  (g.threads || []).forEach(t => {
    out.push("=== Thread " + t.id + (t.labels && t.labels.length ? " · labels: " + t.labels.join(", ") : "") + (t.archived ? " · archived" : "") + (t.important ? " · important" : ""));
    (t.messages || []).forEach(m => {
      out.push("From: " + m.from, "To: " + (m.to || ""), m.cc ? "Cc: " + m.cc : null, "Date: " + String(m.date || "").replace("T", " ").replace(/:00Z$/, " UTC").replace(/Z$/, " UTC"), "Subject: " + m.subject + (m.unread ? "   (unread)" : "") + (m.starred ? "   ★" : ""));
      (m.attachments || []).forEach(a => out.push("Attachment: " + a.name + " (" + (a.mimeType || a.contentType || "text/plain") + ")"));
      out.push("", String(m.body || ""), "");
    });
  });
  return out.filter(x => x !== null).join("\n") + "\n";
}
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export { slugify };

export function readme(p) {
  const exp = expectedResults(p);
  let s = H(1, "Project " + p.num + " — " + p.title);
  s += p.description + "\n\n";
  s += "Part of **" + ACADEMY.title + "**, " + COLLECTIONS[p.collection - 1].title + " (Collection " + p.collection + "), Level " + p.level + " " + LEVELS[p.level - 1].title + ". Interactive lesson: " + lessonUrl(p) + "\n\n";
  s += H(2, "Application overview") + "**Problem.** " + p.problem + "\n\n**Who uses it.** " + p.audience + "\n\n**Value.** " + p.value + "\n\nDifficulty: " + p.difficulty + " · Learning time: " + p.learningMinutes + " min · Video: " + p.quickVideoMinutes + " min quick / " + p.completeVideoMinutes + " min complete\n\n";
  s += H(2, "Learning objectives") + bullets(p.learningObjectives);
  s += H(2, "Required services") + bullets(p.services.concat(p.install.advancedServices && p.install.advancedServices !== "None." ? [p.install.advancedServices] : []));
  s += H(2, "Files") + bullets(p.sourceFiles.map(f => "`" + f.path + "` — " + f.role).concat(p.starter.map(f => "`" + f.path + "` — starter for the Build steps")));
  s += H(2, "Installation (real Google Workspace)") + "**Project type:** " + p.install.projectType + "\n\n";
  s += "1. Create the project: " + p.install.projectType + "\n2. Prepare the data: " + p.install.data + "\n3. Add the files: " + p.install.files.join(", ") + ". In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.\n4. Resource IDs: " + p.install.resourceIds + "\n5. Script Properties: " + p.install.scriptProperties + "\n6. Advanced services: " + p.install.advancedServices + "\n7. Choose **" + p.install.run + "** in the function menu and click **Run**.\n8. Authorization: " + p.install.authorization + "\n9. Verify: " + p.install.verify + "\n\nPermissions requested:\n\n" + bullets(p.install.permissions);
  if (p.install.deployment) s += H(2, "Deploy as a web app") + p.install.deployment.steps.map((x, i) => (i + 1) + ". " + x).join("\n") + "\n\n" + bullets([["Execute as", p.install.deployment.executeAs], ["Who has access", p.install.deployment.access], ["Testing", p.install.deployment.testing], ["Updating a deployment", p.install.deployment.updating], ["Security", p.install.deployment.security]].map(([k, v]) => "**" + k + ":** " + v));
  s += H(2, "Sample data") + "Files in `data/`: " + Object.entries(p.datasets).filter(([, d]) => !d.hidden).map(([id]) => "`" + id + "`").join(", ") + " (one CSV per sheet, plus JSON).\n\n";
  s += Object.entries(p.datasets.sample.sheets).map(([name, rows]) => "**" + name + "**\n\n" + code("csv", toCsv(rows))).join("");
  s += sampleDocs(p).map(d => "**" + d.name + "** (" + d.kind + ", `" + d.file + "`)\n\n" + code("text", d.text)).join("");
  s += H(2, "Expected output") + exp.map(e => "**" + e.label + "** (`" + e.run + "()` on the " + e.dataset + " data)\n\n" + (e.values ? code("csv", toCsv(e.values)) : "") + (e.doc ? "Document **" + e.doc.name + "** (" + (e.doc.mimeType === Engine.MIME.PDF ? "simulated PDF export" : "Google Docs") + ", in " + e.doc.folder + "):\n\n" + code("text", e.doc.text) : "") + (e.logs.length ? "Execution log:\n\n" + code("", e.logs.join("\n")) : "")).join("");
  s += H(2, "Testing") + "Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:\n\n" + bullets(p.tests.map(t => t.name + " — " + (t.kind === "local" ? "locally verified in the academy simulator" : "requires manual verification in real Apps Script")));
  s += H(2, "What happens when…") + bullets([["it runs twice", p.reliability.runTwice], ["data is missing", p.reliability.missingData], ["a service fails", p.reliability.serviceFails], ["permissions", p.reliability.permissions], ["resources created or modified", p.reliability.resources], ["recovery", p.reliability.recovery]].map(([k, v]) => "**" + k + ":** " + v));
  s += H(2, "Exercises") + "See `exercises/README.md`: " + p.exercises.map(x => x.title).join("; ") + ".\n\n";
  s += H(2, "AI prompts") + "See `prompts/README.md`: " + p.prompts.map(x => x.title).join("; ") + ".\n\n";
  s += H(2, "Troubleshooting") + bullets(p.install.troubleshoot.map(t => "**" + t.problem + "** — " + t.fix));
  s += H(2, "Reset") + p.install.reset + "\n\n";
  s += H(2, "Extension idea") + "**" + p.extension.title + ".** " + p.extension.brief + "\n\n" + bullets(p.extension.requirements);
  s += H(2, "Official documentation") + bullets(p.officialReferences.map(r => "[" + r.label + "](" + r.url + ")"));
  s += "---\n\nVerification: business logic locally verified in the academy's virtual Workspace on " + ACADEMY.verifiedOn + ". Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.\n";
  return s;
}

export function qaMd(p) {
  let s = H(1, "Project " + p.num + " — Questions and answers");
  p.questions.forEach((q, i) => {
    s += H(2, (i + 1) + ". " + q.q.replace(/\n/g, " ")) + "_" + q.category + " · " + q.type + "_\n\n";
    if (q.options) s += q.options.map((o, k) => "- " + String.fromCharCode(65 + k) + ") " + o).join("\n") + "\n\n";
    const ans = q.type === "multi" ? q.answer.map(k => String.fromCharCode(65 + k) + ") " + q.options[k]).join("; ") : q.options ? String.fromCharCode(65 + q.answer) + ") " + q.options[q.answer] : q.answer;
    s += "**Answer:** " + ans + "\n\n**Explanation:** " + q.explain + "\n\n**Common misreading:** " + q.misconception + "\n\n**Related concept:** " + q.concept + " · code section `" + q.codeRef + "`\n\n";
    if (q.rubric) s += "**Self-assessment rubric:**\n\n" + bullets(q.rubric);
  });
  return s;
}

export function exercisesMd(p) {
  let s = H(1, "Project " + p.num + " — Guided exercises");
  p.exercises.forEach((x, i) => {
    s += H(2, (i + 1) + ". " + x.title + " (" + x.kind + ")") + "**Objective:** " + x.objective + "\n\n**Instructions:** " + x.instructions + "\n\n**Starting point:** " + (x.starter.code === "starter" ? "starter code" : "the complete solution") + " with the `" + x.starter.dataset + "` data\n\n**Expected result:** " + x.expected + "\n\n**Hints:**\n\n" + x.hints.map((t, k) => (k + 1) + ". " + t).join("\n") + "\n\n";
    s += "<details><summary>Solution</summary>\n\n" + (x.solution.text ? x.solution.text + "\n\n" : "") + (x.solution.patches || []).map(pt => pt.append ? "Add to `" + pt.file + "`:\n\n" + code("javascript", pt.append) : "In `" + pt.file + "` replace:\n\n" + code("javascript", pt.find) + "with:\n\n" + code("javascript", pt.replace)).join("") + "**Why:** " + x.explanation + "\n\n</details>\n\n";
  });
  s += H(2, "Debugging investigations");
  p.investigations.forEach(d => {
    s += H(3, d.title) + d.scenario + "\n\n**Expected:** " + d.expected + "\n\n**Actual:** " + d.actual + "\n\n**Symptoms:**\n\n" + bullets(d.symptoms) + "**Hints:**\n\n" + d.hints.map((t, k) => (k + 1) + ". " + t).join("\n") + "\n\n<details><summary>Cause and fix</summary>\n\n" + d.cause.options[d.cause.answer] + "\n\n" + d.explanation + "\n\n**Prevention:** " + d.prevention + "\n\n</details>\n\n";
  });
  s += H(2, "Experiments") + p.experiments.map((e, i) => (i + 1) + ". **" + e.title + "** — " + e.change + " Predict: " + e.predict.question + " Expected: " + e.expected).join("\n") + "\n";
  return s;
}

export function promptsMd(p) {
  let s = H(1, "Project " + p.num + " — AI development prompts") + "Replace [CURRENT SOURCE CODE], [CURRENT DATASET], [EXECUTION ERRORS] and [TEST RESULTS] with your own material, or use the lesson's AI Prompts tab, which fills them in for you. Never paste API keys, personal data or confidential workplace data into an AI tool.\n\n";
  p.prompts.forEach((pr, i) => {
    let t = pr.task; Object.entries(pr.vars || {}).forEach(([k, v]) => { t = t.split("{{" + k + "}}").join(v); });
    s += H(2, (i + 1) + ". " + pr.title + " (" + pr.kind + ")") + "**Objective:** " + pr.objective + "\n\n**When to use it:** " + pr.when + "\n\n**Editable variables:** " + (Object.keys(pr.vars || {}).map(k => "`" + k + "` (default: " + pr.vars[k] + ")").join(", ") || "none") + "\n\n" + code("text", t) + "**Expected deliverables:**\n\n" + bullets(pr.deliverables) + "**Verify before you trust it:**\n\n" + bullets(pr.verify) + "**Follow-up prompt:** " + pr.followUp + "\n\n**Responsible AI:** check every method name against the official reference, run the provided tests, and keep real data out of prompts.\n\n";
  });
  return s;
}

export function recordingMd(p) {
  const pub = publication(p);
  let s = H(1, "Project " + p.num + " — Recording guide");
  s += H(2, "Quick demonstration (" + p.quickVideoMinutes + " minutes)") + "**Opening hook.** " + p.recording.hook + "\n\n**Learning objectives**\n\n" + bullets(p.recording.objectives);
  s += "**Preparation checklist**\n\n" + bullets(["Required data loaded (Presenter Mode → Start Demo loads the sample data)", "Source code available (Code tab)", "Correct project selected: Project " + p.num, "Demonstration state reset (Reset Demo)", "Required permissions explained: " + p.install.permissions.join("; "), "Expected result verified: " + p.preview]);
  s += "**Recording walkthrough**\n\n" + p.recording.quick.map((st, i) => (i + 1) + ". **" + st.title + "** — Show: " + st.show + (st.click ? " Click: " + st.click + "." : "") + (st.type ? " Type: `" + st.type + "`." : "") + (st.highlight ? " Highlight: card " + (p.codeHighlights.findIndex(h => h.id === st.highlight) + 1) + "." : "") + " Explain: " + st.explain + " Expected: " + st.expected).join("\n") + "\n\n";
  s += "**Closing takeaway.** " + p.recording.closing + "\n\n**Optional extension.** " + p.recording.optional + "\n\n";
  s += H(2, "Complete project lesson (" + p.completeVideoMinutes + " minutes)") + completeGuide(p).map(sec => H(3, sec.title + " — " + sec.tab + " tab, about " + mins(sec.minutes)) + bullets(sec.steps)).join("");
  s += H(2, "Optional real Workspace demonstration") + p.recording.real.map((r, i) => (i + 1) + ". " + r).join("\n") + "\n\n";
  s += H(2, "Publication resources") + "**Video title:** " + pub.title + "\n\n**Alternative title:** " + pub.alt + "\n\n**Thumbnail concept:** " + pub.thumbnail + "\n\n**YouTube description:**\n\n" + code("text", pub.description) + "**LinkedIn post:**\n\n" + code("text", pub.linkedin);
  return s;
}

export function lessonMd(p) {
  let s = H(1, "Project " + p.num + " — " + p.title) + p.description + "\n\n";
  s += H(2, "Architecture") + p.architecture.stages.map(st => "- **" + st.label + "** — " + st.text + " (input: " + st.input + "; output: " + st.output + ")").join("\n") + "\n\n";
  s += H(2, "Code walkthrough") + p.codeHighlights.map((h, i) => H(3, (i + 1) + ". " + h.title + " (" + h.file + " lines " + h.startLine + "–" + h.endLine + ")") + code("javascript", h.code) + h.explain + "\n\n- **Why:** " + h.why + "\n- **Input:** " + h.input + "\n- **Output:** " + h.output + "\n- **Watch out:** " + h.risks + "\n- **Modify it:** " + h.modify + "\n\n").join("");
  s += H(2, "Guided build") + p.buildSteps.map((b, i) => (i + 1) + ". **" + b.title + "** — " + b.action + " Expected: " + b.expected + " Checkpoint: " + b.checkpoint.label).join("\n") + "\n\n";
  s += H(2, "Reflection") + bullets(p.reflection);
  return s;
}

export function testCasesJson(p) {
  return JSON.stringify({ project: p.id, note: "Declarative test cases run by the academy's virtual Workspace engine (scripts/test-projects.mjs). kind: local = locally verified in the simulator; manual = requires verification in real Apps Script.", tests: p.tests }, null, 2) + "\n";
}
