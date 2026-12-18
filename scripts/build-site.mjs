// Builds the static site into dist/apps-script-100-projects/ and refreshes generated repository files
// (project READMEs, data CSV/JSON, expected results, docs) from the canonical sources.
// Usage: node scripts/build-site.mjs
import fs from "node:fs";
import path from "node:path";
import { ROOT, ACADEMY, COLLECTIONS, LEVELS, PROJECTS, PATHWAYS, loadAll, toCsv } from "./lib/load.mjs";
import { sampleDocs, slugify, readme, qaMd, exercisesMd, promptsMd, recordingMd, lessonMd, testCasesJson, expectedResults, publication, completeGuide } from "./lib/kit.mjs";
import { makeZip } from "./lib/zip.mjs";
import { renderLesson } from "./pages/lesson.mjs";
import * as pages from "./pages/site.mjs";
import { writeCapstoneDoc, capstoneData } from "./lib/capstone-doc.mjs";

const OUT = path.join(ROOT, "dist", "apps-script-100-projects");
fs.rmSync(path.join(ROOT, "dist"), { recursive: true, force: true });
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
const writeRepo = (rel, content) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
function copyDir(src, dst) { for (const e of fs.readdirSync(src, { withFileTypes: true })) { const s = path.join(src, e.name), d = path.join(dst, e.name); if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyDir(s, d); } else if (e.name !== "package.json") fs.copyFileSync(s, d); } }

const validation = JSON.parse(fs.readFileSync(path.join(ROOT, "reports/validation.json"), "utf8"));
writeCapstoneDoc(ROOT);
const all = await loadAll();
const projects = all.filter(p => validation.projects[p.id] && validation.projects[p.id].complete);
const skipped = all.filter(p => !projects.includes(p));
if (skipped.length) console.log("Not published (validation incomplete): " + skipped.map(p => p.id).join(", "));
const built = new Set(projects.map(p => p.number));
const ctx = { built, projects, pathways: PATHWAYS, validation };

// ---------------------------------------------------------------- assets
copyDir(path.join(ROOT, "web/assets"), path.join(OUT, "assets"));
write(".htaccess", `# Google Apps Script — 100 Applications Project Academy
Options -Indexes
<IfModule mod_mime.c>
  AddType application/javascript .js .mjs
  AddType application/json .json
  AddType text/plain .gs .md .csv
</IfModule>
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`);

// ---------------------------------------------------------------- per project: repo files, downloads, data, page
const zipsByCollection = {};
const allZipFiles = [];
for (const p of projects) {
  const repoDir = p.repoPath;
  const exp = expectedResults(p);
  const gen = []; // [relative path inside the project, content, label]
  gen.push(["README.md", readme(p), "Project README"]);
  gen.push(["questions-and-answers.md", qaMd(p), "Questions and answers"]);
  gen.push(["recording-guide.md", recordingMd(p), "Recording guide"]);
  gen.push(["exercises/README.md", exercisesMd(p), "Exercises, experiments and investigations"]);
  gen.push(["prompts/README.md", promptsMd(p), "AI prompts"]);
  gen.push(["lesson.md", lessonMd(p), "Printable lesson"]);
  gen.push(["tests/test-cases.json", testCasesJson(p), "Test cases (JSON)"]);
  for (const [id, d] of Object.entries(p.datasets)) {
    for (const [name, rows] of Object.entries(d.sheets)) gen.push(["data/" + id + "-" + name.toLowerCase().replace(/\s+/g, "-") + ".csv", toCsv(rows), (d.hidden ? "Test data" : "Data") + ": " + d.label + " — " + name]);
    gen.push(["data/" + id + ".json", JSON.stringify(d, null, 2) + "\n", (d.hidden ? "Test data" : "Data") + " (JSON): " + d.label]);
    if (!d.hidden) sampleDocs(p, id).forEach(doc => gen.push([doc.file, doc.text, (doc.id === "mailbox" ? "Fictional mailbox: " : "Template document: ") + d.label + " — " + doc.name]));
  }
  exp.forEach((e, i) => {
    if (e.values) gen.push(["expected/" + (e.sheetName || "output").toLowerCase().replace(/\s+/g, "-") + ".csv", toCsv(e.values), "Expected output: " + e.label]);
    if (e.doc) gen.push(["expected/" + slugify(e.doc.name) + ".txt", e.doc.text + "\n", "Expected document: " + e.label]);
  });
  gen.push(["expected/results.json", JSON.stringify(exp.map(e => ({ label: e.label, function: e.run, dataset: e.dataset, completed: e.ok, log: e.logs, sheet: e.sheetName, values: e.values, document: e.doc })), null, 2) + "\n", "Expected results (from a real run in the simulator)"]);
  // repository copy
  gen.forEach(([rel, content]) => writeRepo(path.join(repoDir, rel), content));
  // site downloads
  const inventory = [];
  const add = (rel, content, label) => { write("downloads/" + p.id + "/" + rel, content); inventory.push({ path: rel, label, size: Buffer.byteLength(content) }); };
  p.sourceFiles.forEach(f => add(f.path, f.content, "Source: " + f.name + " — " + f.role));
  p.starter.forEach(f => add(f.path, f.content, "Starter: " + f.name));
  gen.forEach(([rel, content, label]) => add(rel, content, label));
  const top = p.id + "-" + p.slug + "/";
  const complete = inventory.map(f => ({ name: top + f.path, data: fs.readFileSync(path.join(OUT, "downloads", p.id, f.path)) }));
  write("downloads/" + p.id + "/" + p.id + "-" + p.slug + "-complete.zip", makeZip(complete));
  write("downloads/" + p.id + "/" + p.id + "-" + p.slug + "-starter.zip", makeZip(complete.filter(f => /\/(starter|data|setup)\/|README\.md$/.test(f.name))));
  write("downloads/" + p.id + "/" + p.id + "-" + p.slug + "-solution.zip", makeZip(complete.filter(f => /\/(solution|setup|tests|expected)\//.test(f.name))));
  (zipsByCollection[p.collection] = zipsByCollection[p.collection] || []).push(...complete.map(f => ({ name: COLLECTIONS[p.collection - 1].repoDir + "/" + f.name, data: f.data })));
  allZipFiles.push(...complete.map(f => ({ name: COLLECTIONS[p.collection - 1].repoDir + "/" + f.name, data: f.data })));
  // client data
  const data = Object.assign({}, p, { dirAbs: undefined, files: p.sourceFiles.map(f => ({ name: f.name, path: f.path, role: f.role, content: f.content, runnable: f.runnable })) });
  delete data.sourceFiles;
  data.publicationText = publication(p);
  data.completeGuide = completeGuide(p);
  write("data/projects/" + p.id + ".json", JSON.stringify(data));
  write("projects/" + p.dir + "/index.html", renderLesson(p, Object.assign({ inventory }, ctx)));
}
for (const [c, files] of Object.entries(zipsByCollection)) write("downloads/collection-" + String(c).padStart(2, "0") + ".zip", makeZip(files));
write("downloads/all-built-projects.zip", makeZip(allZipFiles));

// ---------------------------------------------------------------- catalog for library, production, portfolio
const catalog = PROJECTS.map(m => {
  const p = projects.find(x => x.number === m.number);
  const base = { number: m.number, num: m.num, id: m.id, slug: m.slug, dir: m.dir, title: m.title, summary: m.summary, services: m.services, purposes: m.purposes, difficulty: m.difficulty, collection: m.collection, level: m.level, ai: m.ai, api: m.api, web: m.web, triggers: m.triggers, built: !!p, repoPath: m.repoPath, existing: m.existing };
  if (!p) return base;
  return Object.assign(base, {
    learningMinutes: p.learningMinutes, quickVideoMinutes: p.quickVideoMinutes, completeVideoMinutes: p.completeVideoMinutes, setup: p.install.projectType,
    methods: p.concepts.methods.map(x => x.name), concepts: p.concepts.js.map(x => x.name), category: p.purposes[0],
    tests: p.tests.filter(t => t.kind === "local").length, videoTitle: publication(p).title, videoDescription: publication(p).description,
    readiness: { source: true, dataset: true, demo: true, script: true, tests: "pass" },
  });
});
write("data/catalog.json", JSON.stringify({ generated: ACADEMY.verifiedOn, academy: ACADEMY, collections: COLLECTIONS, levels: LEVELS, pathways: PATHWAYS, projects: catalog }));

write("data/capstone.json", JSON.stringify(capstoneData()));

// ---------------------------------------------------------------- other pages
const site = pages.renderAll({ projects, catalog, built, validation, write });
const urls = Array.from(new Set(["", ...site.urls, ...projects.map(p => "projects/" + p.dir + "/")]));
fs.writeFileSync(path.join(OUT, "sitemap-urls.txt"), urls.map(u => ACADEMY.base + u).join("\n") + "\n");

// repository zip (source of everything above)
const repoFiles = [];
const skip = /^(dist|node_modules|reports\/browser|reports\/screenshots|\.git)(\/|$)/;
(function walk(dir) { for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) { const rel = dir ? dir + "/" + e.name : e.name; if (skip.test(rel)) continue; if (e.isDirectory()) walk(rel); else repoFiles.push({ name: ACADEMY.repoName + "/" + rel, data: fs.readFileSync(path.join(ROOT, rel)) }); } })("");
write("downloads/" + ACADEMY.repoName + "-repository.zip", makeZip(repoFiles));

let count = 0; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(path.join(d, e.name)); else count++; } })(OUT);
console.log("Built " + projects.length + " projects, " + urls.length + " pages, " + count + " files → " + path.relative(ROOT, OUT));
