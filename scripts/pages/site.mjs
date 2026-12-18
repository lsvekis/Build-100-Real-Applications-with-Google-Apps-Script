// Home, library, collections, pathways, tools and reference pages.
import { layout, B, esc, md, table, list, ol, dl, pre } from "../lib/html.mjs";
import { ACADEMY, COLLECTIONS, LEVELS, PROJECTS, PATHWAYS } from "../lib/load.mjs";
import { GLOSSARY } from "../../content/glossary.mjs";
import { HELP } from "../../content/help.mjs";
import { WORKSHOPS, ASSESSMENTS } from "../../content/workshops.mjs";
import { coverage } from "../lib/coverage.mjs";

const pad = n => String(n).padStart(2, "0");

function pcard(c, built) {
  const tags = [c.difficulty, ...c.services].map((t, i) => `<span class="tag ${i ? "green" : "blue"}">${esc(t)}</span>`).join("");
  if (!built) return `<article class="card pcard notbuilt" data-card data-n="${c.number}" data-c="${c.collection}" data-d="${esc(c.difficulty)}" data-s="${esc(c.services.join("|"))}" data-flags="${[c.ai && "ai", c.api && "api", c.web && "web", c.triggers && "triggers"].filter(Boolean).join(" ")}" data-text="${esc((c.title + " " + c.summary + " " + c.purposes.join(" ") + " " + c.services.join(" ")).toLowerCase())}">
<span class="num">Project ${c.num}</span><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p><div class="tags">${tags}</div><p><span class="badge pending">Not built yet</span></p></article>`;
  return `<article class="card pcard" data-card data-n="${c.number}" data-c="${c.collection}" data-d="${esc(c.difficulty)}" data-s="${esc(c.services.join("|"))}" data-flags="${[c.ai && "ai", c.api && "api", c.web && "web", c.triggers && "triggers"].filter(Boolean).join(" ")}" data-text="${esc((c.title + " " + c.summary + " " + c.purposes.join(" ") + " " + c.services.join(" ") + " " + (c.methods || []).join(" ") + " " + (c.concepts || []).join(" ")).toLowerCase())}">
<span class="num">Project ${c.num}</span><h3><a href="${B}projects/${c.dir}/">${esc(c.title)}</a></h3><p>${esc(c.summary)}</p><div class="tags">${tags}</div>
<dl><dt>Outcome</dt><dd>${esc(c.purposes[0])}</dd><dt>Learn</dt><dd>${c.learningMinutes} min</dd><dt>Video</dt><dd>${c.quickVideoMinutes} / ${c.completeVideoMinutes} min</dd><dt>Setup</dt><dd>${esc(c.setup.split(" (")[0])}</dd><dt>Preview</dt><dd>Runs in the browser</dd><dt>Download</dt><dd>ZIP ready</dd><dt>Status</dt><dd data-status="${c.id}"><span class="badge ready">Ready</span></dd></dl></article>`;
}

export function renderAll({ projects, catalog, built, validation, write }) {
  const urls = [];
  const page = (rel, opts) => { write(rel + "index.html", layout(Object.assign({ path: rel }, opts))); if (!opts.noindex) urls.push(rel); };
  const cov = coverage({ projects, catalog, validation });
  const builtCount = projects.length;

  // ------------------------------------------------------------ home
  page("", {
    title: "Google Apps Script — 100 Applications Project Academy",
    description: "Build 100 real applications with Google Apps Script: Sheets, Docs, Drive, Gmail, Forms, Calendar, web apps, APIs and Gemini. Interactive lessons, complete source code, tests and video guides.",
    jsonld: [{ "@context": "https://schema.org", "@type": "Course", name: ACADEMY.title, description: ACADEMY.subtitle, provider: { "@type": "Organization", name: "DiscoveryVIP", url: "https://discoveryvip.com/" }, author: { "@type": "Person", name: ACADEMY.author }, url: ACADEMY.base, isAccessibleForFree: true, inLanguage: "en" }],
    body: `
<section class="hero">
<p class="eyebrow">${esc(ACADEMY.title)}</p>
<h1>Build 100 Real Applications with Google Apps Script.</h1>
<p class="lede">Learn Google Apps Script through practical projects involving Google Sheets, Docs, Drive, Gmail, Forms, Calendar, web applications, external APIs, automation and Gemini AI.</p>
<div class="btnrow"><a class="btn primary" href="${B}projects/01-automated-sales-dashboard/">Start Project 01</a><a class="btn" href="${B}projects/">Explore All 100 Applications</a><a class="btn" href="${B}pathways/">Choose a Learning Path</a><a class="btn" href="${B}laboratory/">Open the Interactive Laboratory</a></div>
<div class="btnrow small"><a href="${B}portfolio/" id="continue-link">Continue Learning</a> · <a href="${B}downloads/${ACADEMY.repoName}-repository.zip">Browse Source Code</a> · <a href="${B}projects/01-automated-sales-dashboard/#prompts">Explore AI Development Prompts</a> · <a href="${B}presenter/?p=01">Open Presenter Mode</a> · <a href="${B}reference/coverage/#github">GitHub repository status</a></div>
<div class="statrow"><div class="stat"><b>${builtCount} of 100</b><span>applications built</span></div><div class="stat"><b>${cov.counts.highlights.done}</b><span>code walkthroughs</span></div><div class="stat"><b>${cov.counts.tests.done}</b><span>automated tests</span></div><div class="stat"><b>${cov.counts.questions.done}</b><span>questions with answers</span></div><div class="stat"><b>0</b><span>sign-ups or API keys needed</span></div></div>
${builtCount === 100 ? `<p class="small muted">All 100 applications in all ten collections are built and pass the same quality checks in the lesson simulator. Each project also lists a manual test for a real Google account. See the <a href="${B}reference/coverage/">coverage report</a>.</p>` : `<p class="small muted">This academy is being built in phases. ${COLLECTIONS.filter(c => catalog.filter(x => x.collection === c.n && x.built).length === 10).map(c => "Collection " + c.n + " (" + esc(c.title) + ")").join(", ").replace(/, ([^,]*)$/, " and $1")} ${COLLECTIONS.filter(c => catalog.filter(x => x.collection === c.n && x.built).length === 10).length === 1 ? "is" : "are"} complete; the other ${100 - builtCount} applications are listed with a “not built yet” label until each one passes the same quality checks. See the <a href="${B}reference/coverage/">coverage report</a>.</p>`}
</section>
<h2>Your first result in five minutes</h2>
<ol class="steps"><li>Open <a href="${B}projects/01-automated-sales-dashboard/">Project 01: Automated Sales Dashboard</a>.</li><li>Click <b>Run</b>, then <b>▶ Run Application</b>. A Dashboard sheet appears with East 1350, West 650 and Grand Total 2000.</li><li>Change Laptop's sales to 1500 in the virtual sheet and run again. The total becomes 2300, because the code reads your data, not a stored answer.</li></ol>
<h2>What do you want to automate?</h2>
<div class="chips">${["Send personalized emails", "Generate invoices", "Create documents", "Organize files", "Analyze spreadsheet data", "Build a web application", "Use Gemini AI", "Automate repetitive work", "Clean data", "Track inventory"].map(t => `<a class="chip" href="${B}projects/?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join("")}</div>
<h2>Ten collections, five levels</h2>
<div class="grid">${COLLECTIONS.map(c => { const n = catalog.filter(x => x.collection === c.n && x.built).length; return `<article class="card"><p class="eyebrow">Collection ${c.n} · Projects ${pad(c.n * 10 - 9)}–${pad(c.n * 10)}</p><h3>${n ? `<a href="${B}collections/${c.slug}/">${esc(c.title)}</a>` : esc(c.title)}</h3><p class="muted">${esc(c.text)}</p><p>${n === 10 ? '<span class="badge ready">All 10 ready</span>' : n ? `<span class="badge ready">${n} ready</span>` : '<span class="badge pending">Not built yet</span>'}</p></article>`; }).join("")}</div>
<h2>Start with Collection 1</h2>
<div class="grid">${catalog.filter(c => c.collection === 1).map(c => pcard(c, c.built)).join("")}</div>
<h2>How every lesson works</h2>
<div class="grid">${[["Discover and predict", "A real problem, real sample data and a prediction before you run anything."], ["Understand the code", "A synchronized walkthrough highlights each section of the complete source as you read its explanation."], ["Run and inspect", "Execute the real Apps Script code against a virtual Google Sheet. See logs, service calls, data types and expected versus actual."], ["Experiment, exercise, debug", "Five experiments, five verified exercises and three broken applications to investigate in every project."], ["Use AI responsibly", "Five project-specific prompts that include your code and data, with verification steps."], ["Install it for real", "Exact steps to run the same code in your own Google account, plus ZIP downloads."]].map(([t, d]) => `<article class="card"><h3>${t}</h3><p class="muted">${d}</p></article>`).join("")}</div>
<h2>For instructors and video creators</h2>
<p>Every project has a <b>Start Recording</b> button that loads a prepared demonstration with talking points, highlighted code and expected results, a quick (5–8 minute) and a complete recording guide, publication resources and a <a href="${B}production/">production dashboard</a> for the whole 100-video course. See the <a href="${B}workshops/">workshop plans</a> for instructor-led training.</p>`,
  });

  // ------------------------------------------------------------ library
  const services = Array.from(new Set(catalog.flatMap(c => c.services))).sort();
  page("projects/", {
    title: "All 100 Google Apps Script Projects — Application Library",
    description: "Search 100 Google Apps Script project ideas and lessons by purpose, service, difficulty, JavaScript concept or Apps Script method. Built projects include source code, data and tests.",
    crumbs: [["Projects", null]],
    scripts: ["library/library.js"],
    body: `
<h1>Application library</h1>
<p class="lede">Find an application by what you want to do. ${builtCount} of 100 are built and ready; the rest are shown so you can see the full curriculum.</p>
<div class="filters" role="search">
<div class="field"><label for="f-q">Search by purpose, service, method or concept</label><input id="f-q" type="search" placeholder="e.g. send personalized emails, getValues, Map"></div>
<div class="field"><label for="f-c">Collection</label><select id="f-c"><option value="">All collections</option>${COLLECTIONS.map(c => `<option value="${c.n}">${c.n}. ${esc(c.title)}</option>`).join("")}</select></div>
<div class="field"><label for="f-s">Service</label><select id="f-s"><option value="">Any service</option>${services.map(s => `<option>${esc(s)}</option>`).join("")}</select></div>
<div class="field"><label for="f-d">Difficulty</label><select id="f-d"><option value="">Any</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
<div class="field"><label for="f-x">Type</label><select id="f-x"><option value="">Any type</option><option value="ai">Uses AI</option><option value="api">External API</option><option value="web">Web app or UI</option><option value="triggers">Triggers</option><option value="built">Built and ready only</option></select></div>
</div>
<p id="f-count" aria-live="polite" class="muted"></p>
<div class="grid" id="library">${catalog.map(c => pcard(c, c.built)).join("")}</div>`,
  });

  // ------------------------------------------------------------ collections
  page("collections/", {
    title: "Google Apps Script Project Collections",
    description: "Ten collections of ten Google Apps Script applications each, from Google Sheets foundations to professional capstones.",
    crumbs: [["Collections", null]],
    body: `<h1>Ten project collections</h1><p class="lede">Each collection contains ten distinct applications and ends with a complete system that combines them.</p>
${LEVELS.map(l => `<h2>Level ${l.n}: ${esc(l.title)} <span class="muted small">Projects ${pad(l.projects[0])}–${pad(l.projects[1])}</span></h2><p>${esc(l.text)} <b>Prerequisite:</b> ${esc(l.prereq)}</p>
<div class="grid">${COLLECTIONS.filter(c => c.n * 10 >= l.projects[0] && c.n * 10 <= l.projects[1]).map(c => { const items = catalog.filter(x => x.collection === c.n); const n = items.filter(x => x.built).length; return `<article class="card"><p class="eyebrow">Collection ${c.n}</p><h3>${n ? `<a href="${B}collections/${c.slug}/">${esc(c.title)}</a>` : esc(c.title)}</h3><p class="muted">${esc(c.text)}</p>${ol(items.map(i => i.built ? `${i.title}` : `${i.title} (not built yet)`))}</article>`; }).join("")}</div>`).join("")}`,
  });
  COLLECTIONS.forEach(c => {
    const items = catalog.filter(x => x.collection === c.n);
    if (!items.some(x => x.built)) return;
    const w = WORKSHOPS.find(x => x.collection === c.n);
    page("collections/" + c.slug + "/", {
      title: "Collection " + c.n + ": " + c.title + " — Google Apps Script Projects",
      description: "Ten Google Apps Script applications for " + c.title + ": " + c.text,
      crumbs: [["Collections", "collections/"], [c.title, null]],
      body: `<h1>Collection ${c.n}: ${esc(c.title)}</h1><p class="lede">${esc(c.text)}</p>
<div class="btnrow"><a class="btn primary" href="${B}projects/${items[0].dir}/">Start Project ${items[0].num}</a><a class="btn" href="${B}downloads/collection-${pad(c.n)}.zip" download>Download the collection</a>${w ? `<a class="btn" href="${B}workshops/${c.slug}/">Workshop plan</a>` : ""}${ASSESSMENTS.find(a => a.collection === c.n) ? `<a class="btn" href="${B}assessments/${c.slug}/">Mastery assessment</a>` : ""}</div>
<div class="grid">${items.map(i => pcard(i, i.built)).join("")}</div>
<h2>What you will be able to do</h2>${list(projects.filter(p => p.collection === c.n).map(p => p.learningObjectives[p.learningObjectives.length - 2]))}`,
    });
  });

  // ------------------------------------------------------------ pathways
  page("pathways/", {
    title: "Google Apps Script Learning Pathways",
    description: "Ten practical learning pathways through the 100 Apps Script applications, from complete beginner to professional Workspace automation engineer.",
    crumbs: [["Pathways", null]],
    body: `<h1>Learning pathways</h1><p class="lede">Follow a pathway to reach a goal without completing all 100 projects in order. Experienced developers can open any project directly.</p>
<div class="layout-side"><nav class="toc" aria-label="Pathways">${ol(PATHWAYS.map(w => `[${w.title}](#${w.id})`)).replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2">$1</a>')}</nav><div>
${PATHWAYS.map((w, i) => { const items = w.sequence.map(n => catalog[n - 1]); const ready = items.filter(x => x.built).length; return `<section class="card" id="${w.id}" style="margin-bottom:16px"><h2 class="mt0">${i + 1}. ${esc(w.title)}</h2>
${dl([["Target audience", esc(w.audience)], ["Prerequisites", esc(w.prereq)], ["Estimated time", "About " + w.hours + " hours"], ["Projects ready", ready + " of " + items.length]])}
<h3>Recommended sequence</h3><ol>${items.map(x => `<li>${x.built ? `<a href="${B}projects/${x.dir}/">Project ${x.num}: ${esc(x.title)}</a>` : `Project ${x.num}: ${esc(x.title)} <span class="badge pending">not built yet</span>`}</li>`).join("")}</ol>
<div class="two"><div><h3>Learning objectives</h3>${list(w.objectives)}</div><div><h3>Required deliverables</h3>${list(w.deliverables)}<h3>Assessment criteria</h3><p>${esc(w.assessment)}</p></div></div>
<p><b>Recommended next pathway:</b> ${w.next ? `<a href="#${w.next}">${esc(PATHWAYS.find(x => x.id === w.next).title)}</a>` : "Build your own application (Project 100) and publish it in your portfolio."}</p></section>`; }).join("")}</div></div>`,
  });

  // ------------------------------------------------------------ tools
  page("laboratory/", {
    title: "Interactive Apps Script Code Laboratory",
    description: "Write and run Google Apps Script code against a virtual Google Sheet in your browser. Load any built project, edit cells, run functions and inspect logs and service calls.",
    crumbs: [["Laboratory", null]], scripts: ["laboratory/lab.js"],
    body: `<h1>Interactive code laboratory</h1><p class="lede">A free-form Apps Script playground with a virtual Google Sheet. Start from a project or a blank script, run any function and inspect the result.</p>
<div class="note sim"><p><b>Local simulation.</b> Supported: SpreadsheetApp (sheets, ranges, values, formats, custom menus, alerts), custom functions in cell formulas, DocumentApp (documents, paragraphs, headings, lists, tables, replaceText, findText, headers and footers), DriveApp (files, folders, makeCopy, moveTo, setName, createFile, iterators, searchFiles() and searchFolders() with Drive query terms, and read-only sharing information: getOwner, getEditors, getViewers, getSharingAccess), the advanced Drive service's Files.copy (including Word, text and CSV conversion) and Files.get, simulated PDF export with getAs(MimeType.PDF), PropertiesService, CacheService, LockService, Utilities, Session, Logger and console. GmailApp over a fictional mailbox (search, threads, labels, attachments and drafts; nothing is ever sent), FormApp (forms, items and responses), CalendarApp (calendars, timed and all-day events, tags and guest lists; no invitations are sent) and the Tasks advanced service (task lists and tasks) are simulated too. HTML Service is simulated for templates (scriptlets), sidebars, modal dialogs and doGet web apps: the interface opens in a labelled preview pane and google.script.run calls the same virtual workspace; there is no real deployment, and the web app address is a fictional VIRTUAL-DEPLOYMENT URL. Changing sharing, deleting or trashing files and deleting tasks are refused on purpose. UrlFetchApp (fetch, fetchAll and getRequest) answers from prepared responses in each API's documented format; nothing is sent to the internet, every request is listed in the Requests tab with keys masked, and fictional services use reserved example.com addresses. Time-based triggers created with ScriptApp are recorded but never run; CacheService keeps values for their lifetime on a simulated clock, and LockService always grants the lock. Gemini API requests (Collection 8) go through the same UrlFetchApp simulation: they are answered by prepared responses in the documented Interactions format, chosen by the text of each request, so no model runs, no key is needed and nothing is sent to Google. With no key set, each Collection 8 project uses its bring-your-own-AI mode instead. Card Service (Collection 10) is simulated as data: the builders record what the script sets and build() returns a plain card description that the Run tab shows as data, not as Gmail would draw it; add-ons are never deployed or published, and GmailApp.setCurrentMessageAccessToken is accepted and recorded. SpreadsheetApp.openById opens the lesson spreadsheet by its id and refuses any other id. OAuth tokens are not simulated in this build and say so when called. Code runs in an isolated Web Worker with a 5-second limit and no network access.</p></div>
<div id="lab"><p class="muted">Loading…</p></div>`,
  });
  page("studio/", {
    title: "AI-Assisted Apps Script Application Development Studio",
    description: "Plan a new Google Apps Script application step by step, generate a structured AI development prompt, import and review AI-generated code, test it and export the project. No API key required.",
    crumbs: [["AI Studio", null]], scripts: ["studio/studio.js"],
    body: `<h1>AI application development studio</h1><p class="lede">Plan, prompt, review, test and export a new Apps Script application with any AI assistant you choose. No API key and no AI account are required: you copy the prompt out and paste the answer back in.</p>
<div class="two"><div class="card"><h2 class="mt0">Asking for code versus directing development</h2>${list(["**Asking for code**: “Write a script that emails people” gives unpredictable, untestable output.", "**Planning a solution**: define the problem, data, services, inputs and outputs first.", "**Providing useful context**: sample data, sheet names and constraints make answers specific.", "**Directing implementation**: ask for a plan and acceptance criteria before code.", "**Evaluating responses**: check every method exists and look for risky operations.", "**Testing behavior**: run the code against known data and compare with expected results.", "**Refining requirements**: change the plan, not just the code, when results are wrong.", "**Maintaining reusable solutions**: keep configuration separate and tests with the code."]).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")}</div>
<div class="card"><h2 class="mt0">Optional live AI</h2><p>This studio never calls an AI service. If you later connect Gemini to Apps Script, keep the API key in Script Properties on the server side, never in browser code, and remember that anyone who can edit a shared Apps Script project can read its Script Properties. Projects 71–80 (Collection 8) show secure integration step by step.</p><p>To document a whole application in thirteen professional parts, use the <a href="${B}capstone/">capstone builder</a> (Project 100).</p></div></div>
<div id="studio"><p class="muted">Loading…</p></div>`,
  });
  page("capstone/", {
    title: "Capstone Builder — Plan and Document Your Own Apps Script Application",
    description: "Plan, document and export your own Google Apps Script application in thirteen professional parts: problem, requirements, architecture, data model, services, implementation, testing, security review, documentation, deployment, AI-assisted development, demonstration and portfolio.",
    crumbs: [["Projects", "projects/"], ["Capstone builder", null]], scripts: ["capstone/capstone.js"],
    body: `<h1>Capstone builder</h1><p class="lede">Project 100's independent application builder. Work through the thirteen parts of a professional Apps Script application, compare each part with the reference capstone, and export your plan as a portfolio document.</p>
<div class="two"><div class="card"><h2 class="mt0">How to use it</h2><ol><li>Choose a real problem from your work, school or community.</li><li>Write each part. Use <b>Show the reference</b> to see how the Expense Claims capstone answers it.</li><li>Tick a checklist item only when it is true of what you have built.</li><li>Build and test the code in the <a href="${B}laboratory/">Laboratory</a> or the <a href="${B}studio/">AI Studio</a>, then in a real test copy in Google Sheets.</li><li>Export the plan as Markdown and keep it with your code.</li></ol></div>
<div class="card"><h2 class="mt0">Your data stays here</h2><p>Your plan is saved in this browser only and never sent anywhere. The AI prompt is copied out by you, so you choose the assistant; never paste API keys or real personal data into it. Read the reference capstone in <a href="${B}projects/100-build-your-own-application/">Project 100</a>.</p></div></div>
<div id="capstone"><p class="muted">Loading…</p></div>`,
  });
  page("presenter/", {
    title: "Presenter Mode — Record Apps Script Project Lessons",
    description: "Presenter Mode for recording the 100 Google Apps Script project videos: prepared demo state, talking points, synchronized code highlighting and a separate instructor guide window.",
    crumbs: [["Presenter", null]], scripts: ["presenter/presenter.js"], bodyClass: "presenter-page",
    body: `<div id="presenter"><h1>Presenter Mode</h1><p>Choose a project to record. Presenter Mode loads the canonical demonstration state, sample data, complete source and talking points, and keeps your own lesson work untouched.</p><ul>${projects.map(p => `<li><a href="${B}presenter/?p=${p.num}">Project ${p.num}: ${esc(p.title)}</a></li>`).join("")}</ul></div>`,
  });
  page("production/", {
    title: "Video Production Dashboard — 100 Apps Script Lessons",
    description: "Plan and track recording of the 100-video Google Apps Script course: readiness, recording status, titles, descriptions, URLs and a CSV production schedule.",
    crumbs: [["Production", null]], scripts: ["production/production.js"], noindex: true,
    body: `<h1>Video production dashboard</h1><p class="lede">Track all 100 lessons from “Not started” to “Published”. Everything you enter is saved in this browser only; export a backup or the CSV schedule to keep a copy.</p>
<div class="note"><p>Readiness columns come from the academy's validation report: a project is <b>ready to record</b> only when its source, datasets, demo state, recording script and tests all pass. Recording and publication statuses are only what you set here; nothing is marked recorded or published automatically.</p></div>
<div id="production"><p class="muted">Loading…</p></div>`,
  });
  page("portfolio/", {
    title: "My Apps Script Learning Portfolio",
    description: "Your saved Google Apps Script projects, tests, exercises, investigations and reflections, with a portfolio export. Stored only in your browser.",
    crumbs: [["Portfolio", null]], scripts: ["portfolio/portfolio.js"], noindex: true,
    body: `<h1>My learning portfolio</h1><p class="lede">Your progress, modified code, verified exercises, solved investigations and reflections across all projects. Stored only in this browser. To document your own application for a portfolio, use the <a href="${B}capstone/">capstone builder</a>.</p><div id="portfolio"><p class="muted">Loading…</p></div>`,
  });

  // ------------------------------------------------------------ reference
  const methods = new Map();
  projects.forEach(p => p.concepts.methods.forEach(m => {
    const e = methods.get(m.name) || Object.assign({}, m, { projects: [] });
    const hl = p.codeHighlights.filter(h => h.methods.some(x => x.split("(")[0].split(".").pop() === m.name.split("(")[0].split(".").pop()));
    e.projects.push({ p, hl });
    methods.set(m.name, e);
  }));
  const concepts = new Map();
  projects.forEach(p => p.concepts.js.forEach(c => { const e = concepts.get(c.name) || { name: c.name, text: c.text, projects: [] }; e.projects.push(p); concepts.set(c.name, e); }));
  const mistakes = p => p.concepts.mistakes;
  page("reference/", {
    title: "Apps Script Method and JavaScript Concept Reference",
    description: "Every Google Apps Script method and JavaScript concept used in the academy's applications, with return types, contexts, common mistakes, highlighted examples and links to the projects that use them.",
    crumbs: [["Reference", null]], scripts: ["reference/reference.js"],
    body: `<h1>Method and concept reference</h1><p class="lede">Find the applications that use a method or concept you want to practice.</p>
<div class="btnrow"><a class="btn small" href="${B}reference/glossary/">Glossary</a><a class="btn small" href="${B}reference/coverage/">Coverage, verification and limitations</a><a class="btn small" href="${B}reference/comparison/">Comparison with existing DiscoveryVIP resources</a><a class="btn small" href="${B}reference/curriculum/">Full 100-project curriculum</a></div>
<div class="field"><label for="ref-q">Filter methods and concepts</label><input id="ref-q" type="search" placeholder="e.g. getValues, Map, setValues"></div>
<h2>Apps Script methods (${methods.size})</h2>
${Array.from(methods.values()).sort((a, b) => a.name.localeCompare(b.name)).map(m => `<article class="card" data-ref="${esc(m.name.toLowerCase())}" style="margin:10px 0"><h3 class="mt0"><code>${esc(m.name)}</code></h3><p>${esc(m.text)}</p>
${dl([["Returns", `<code>${esc(m.returns)}</code>`], ["Parameters", esc(m.params)], ["Supported context", esc(m.context)], ["Official docs", `<a href="${m.doc}" rel="noopener">${esc(m.doc.replace("https://developers.google.com", ""))}</a>`], ["Used in", m.projects.map(({ p, hl }) => `<a href="${B}projects/${p.dir}/">Project ${p.num}</a>` + (hl.length ? " (" + hl.map(h => `<a href="${B}projects/${p.dir}/#code/${h.id}">${esc(h.title)}</a>`).join(", ") + ")" : "")).join("; ")]])}
${(() => { const ex = m.projects.find(x => x.hl.length); return ex ? pre(ex.hl[0].code) : ""; })()}
${(() => { const ms = m.projects.flatMap(({ p }) => mistakes(p)).filter(t => t.toLowerCase().includes(m.name.split("(")[0].split(".").pop().toLowerCase())); return ms.length ? `<p class="small"><b>Common mistakes:</b> ${ms.map(esc).join(" ")}</p>` : ""; })()}</article>`).join("")}
<h2>JavaScript concepts (${concepts.size})</h2>
<div class="tablewrap"><table><thead><tr><th>Concept</th><th>Explanation</th><th>Practice it in</th></tr></thead><tbody>${Array.from(concepts.values()).sort((a, b) => a.name.localeCompare(b.name)).map(c => `<tr data-ref="${esc(c.name.toLowerCase())}"><td><b>${esc(c.name)}</b></td><td>${md(c.text)}</td><td>${c.projects.map(p => `<a href="${B}projects/${p.dir}/">${p.num}</a>`).join(", ")}</td></tr>`).join("")}</tbody></table></div>`,
  });
  const glossary = GLOSSARY.concat(projects.flatMap(p => p.glossary.map(([t, d]) => ({ term: t, def: d, projects: [p.number] }))));
  const merged = new Map();
  glossary.forEach(g => { const k = g.term.toLowerCase(); const e = merged.get(k) || { term: g.term, def: g.def, projects: [] }; (g.projects || []).forEach(n => { if (!e.projects.includes(n)) e.projects.push(n); }); merged.set(k, e); });
  projects.forEach(p => { merged.forEach(e => { if (!e.projects.includes(p.number) && JSON.stringify([p.description, p.codeHighlights.map(h => h.explain)]).toLowerCase().includes(e.term.toLowerCase())) e.projects.push(p.number); }); });
  const gl = Array.from(merged.values()).sort((a, b) => a.term.localeCompare(b.term));
  page("reference/glossary/", {
    title: "Google Apps Script Glossary — " + gl.length + " Terms",
    description: "Plain-language definitions of " + gl.length + " Google Apps Script, Google Workspace and JavaScript terms, linked to the lessons that use them.",
    crumbs: [["Reference", "reference/"], ["Glossary", null]], scripts: ["reference/reference.js"],
    body: `<h1>Glossary</h1><p class="lede">${gl.length} terms, linked to the applications where they appear.</p><div class="field"><label for="ref-q">Search the glossary</label><input id="ref-q" type="search"></div>
<dl class="kv" style="grid-template-columns:minmax(160px,240px) 1fr">${gl.map(g => `<dt data-ref="${esc(g.term.toLowerCase())}" id="g-${esc(g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}">${esc(g.term)}</dt><dd data-ref="${esc(g.term.toLowerCase())}">${md(g.def)}${g.projects.length ? ` <span class="small">Used in ${g.projects.sort((a, b) => a - b).map(n => built.has(n) ? `<a href="${B}projects/${PROJECTS[n - 1].dir}/">${pad(n)}</a>` : pad(n)).join(", ")}</span>` : ""}</dd>`).join("")}</dl>`,
  });
  page("reference/coverage/", {
    title: "Content Coverage, Verification and Known Limitations",
    description: "What is built and verified in the Apps Script 100 Applications academy, how it was verified, and its known limitations.",
    crumbs: [["Reference", "reference/"], ["Coverage", null]],
    body: `<h1>Coverage, verification and limitations</h1><p class="lede">Only complete, distinct, functional and verified resources are counted. Generated ${esc(validation.generated)}.</p>
${table([["Target", "Built and verified", "Goal", "Status"], ...cov.rows.map(r => [r.label, r.done, r.goal, r.done >= r.goal ? "Complete" : r.done ? "In progress" : "Not built yet"])], { caption: "Coverage" })}
<h2>How resources are verified</h2>${list(cov.method)}
<h2 id="github">GitHub repository</h2><p>The companion repository <code>${ACADEMY.repoName}</code> is prepared as a complete directory and ZIP (<a href="${B}downloads/${ACADEMY.repoName}-repository.zip">download</a>). It has <b>not</b> been published to GitHub yet, so no lesson claims a live GitHub link.</p>
<h2>Technical verification</h2>${table([["Area", "Verification", "Date"], ...cov.technical.map(t => [t[0], t[1], ACADEMY.verifiedOn])])}
<h2>Known limitations</h2>${list(cov.limitations)}`,
  });
  page("reference/comparison/", {
    title: "Project Comparison with Existing DiscoveryVIP Apps Script Resources",
    description: "How each of the 100 Apps Script applications differs from the Hands-On AI Workshop and other DiscoveryVIP guides.",
    crumbs: [["Reference", "reference/"], ["Comparison", null]],
    body: `<h1>Comparison manifest</h1><p class="lede">Some applications share a name with projects in the <a href="https://discoveryvip.com/ai-workshop/">Hands-On AI Workshop</a> (30 Apps Script and Gemini projects) or the weekly summary guide. This table records how each new application differs, so nothing is duplicated without a reason. Existing guides were not modified.</p>
${table([["Project", "Existing resource", "How this application differs", "Status"], ...catalog.filter(c => c.existing).map(c => [c.num + " " + c.title, c.existing.guide === "ai-workshop" ? "Hands-On AI Workshop project " + pad(c.existing.project) : "Weekly Sheets summary report guide", c.existing.note, c.built ? "Built" : "Not built yet"])])}
<p>The other ${catalog.filter(c => !c.existing).length} applications have no direct equivalent in existing DiscoveryVIP guides.</p>`,
  });
  page("reference/curriculum/", {
    title: "The Complete 100-Project Google Apps Script Curriculum",
    description: "All 100 Google Apps Script applications in ten collections and five levels, with what each one builds.",
    crumbs: [["Reference", "reference/"], ["Curriculum", null]],
    body: `<h1>The 100-project curriculum</h1>${COLLECTIONS.map(c => `<h2>Collection ${c.n}: ${esc(c.title)}</h2>${table([["#", "Application", "What it does", "Services", "Status"], ...catalog.filter(x => x.collection === c.n).map(x => [x.num, x.title, x.summary, x.services.join(", "), x.built ? "Ready" : "Not built yet"])])}`).join("")}`,
  });

  // ------------------------------------------------------------ workshops and assessments
  page("workshops/", {
    title: "Instructor-Led Google Apps Script Workshop Plans",
    description: "Workshop plans for teaching the Apps Script project collections: agendas, demonstrations, exercises, assessments and rubrics.",
    crumbs: [["Workshops", null]],
    body: `<h1>Instructor-led workshop plans</h1><p class="lede">One workshop per collection. ${WORKSHOPS.length} of 10 written so far (one for each completed collection).</p>
<div class="grid">${COLLECTIONS.map(c => { const w = WORKSHOPS.find(x => x.collection === c.n); return `<article class="card${w ? "" : " notbuilt"}"><p class="eyebrow">Workshop ${c.n}</p><h3>${w ? `<a href="${B}workshops/${c.slug}/">${esc(w.title)}</a>` : esc(c.title)}</h3><p class="muted">${w ? esc(w.summary) : "Not built yet: written once Collection " + c.n + " is complete."}</p></article>`; }).join("")}</div>
<h2>Custom corporate programs</h2><p>Pick projects from any collection for a custom program: each lesson works on its own, and the <a href="${B}production/">production dashboard</a> exports a schedule. Participant progress is stored only in each participant's browser; there is no central tracking, so assess with the deliverables and rubrics.</p>`,
  });
  WORKSHOPS.forEach(w => {
    const c = COLLECTIONS[w.collection - 1];
    page("workshops/" + c.slug + "/", {
      title: "Workshop " + w.collection + ": " + w.title, description: w.summary,
      crumbs: [["Workshops", "workshops/"], [w.title, null]],
      body: `<h1>${esc(w.title)}</h1><p class="lede">${esc(w.summary)}</p>${dl([["Duration", esc(w.duration)], ["Audience", esc(w.audience)], ["Projects", w.projects.map(n => `<a href="${B}projects/${PROJECTS[n - 1].dir}/">${pad(n)} ${esc(PROJECTS[n - 1].title)}</a>`).join(", ")]])}
<h2>Learning objectives</h2>${list(w.objectives)}
<h2>Instructor agenda</h2>${table([["Time", "Segment", "What happens"], ...w.agenda])}
<h2>Prepared datasets</h2>${list(w.datasets)}
<h2>Demonstration instructions</h2>${ol(w.demos)}
<h2>Practical exercises</h2>${ol(w.exercises)}
<h2>Independent assignment</h2><p>${md(w.assignment)}</p>
<h2>Discussion questions and answers</h2>${dl(w.qa.map(([q, a]) => [q, md(a)]))}
<h2>Assessment rubric</h2>${table([["Criterion", "Developing", "Proficient", "Excellent"], ...w.rubric])}
<h2>Participant deliverables</h2>${list(w.deliverables)}
<h2>Pre-training and post-training assessment</h2><p>Use the <a href="${B}assessments/${c.slug}/">Collection ${w.collection} assessment</a> before the workshop (pre-training, untimed) and again at the end (post-training). Compare scores per skill; attendance alone is not a measure of capability.</p>`,
    });
  });
  ASSESSMENTS.forEach(a => {
    const c = COLLECTIONS[a.collection - 1];
    write("data/assessments/" + c.slug + ".json", JSON.stringify(a));
    page("assessments/" + c.slug + "/", {
      title: "Collection " + a.collection + " Mastery Assessment: " + c.title,
      description: "A " + a.questions.length + "-question mastery assessment for " + c.title + ", with explanations and per-skill results.",
      crumbs: [["Workshops", "workshops/"], ["Assessment: " + c.title, null]], scripts: ["assessments/assessment.js"],
      body: `<h1>Mastery assessment: ${esc(c.title)}</h1><p class="lede">${a.questions.length} questions across ${Array.from(new Set(a.questions.map(q => q.skill))).length} skills. Pass mark ${a.pass}%. Results stay in your browser.</p><div id="assessment" data-json="${B}data/assessments/${c.slug}.json">${ol(a.questions.map(q => q.q))}</div>`,
    });
  });

  // ------------------------------------------------------------ help
  page("help/", {
    title: "Help Center — Apps Script 100 Applications Academy",
    description: "How to complete a lesson, run applications, use the simulator, install in real Google Workspace, use AI prompts, Presenter Mode and troubleshoot Apps Script errors.",
    crumbs: [["Help", null]], scripts: ["reference/reference.js"],
    body: `<h1>Help Center</h1><div class="field"><label for="ref-q">Search help</label><input id="ref-q" type="search" placeholder="e.g. authorization, reset, presenter"></div>
<div class="layout-side"><nav class="toc" aria-label="Help topics">${ol(HELP.map(s => `<a href="#${s.id}">${esc(s.title)}</a>`)).replace(/&lt;a href=&quot;#([^&]+)&quot;&gt;(.*?)&lt;\/a&gt;/g, '<a href="#$1">$2</a>')}</nav>
<div>${HELP.map(s => `<section class="card" id="${s.id}" data-ref="${esc((s.title + " " + s.body.join(" ")).toLowerCase())}" style="margin-bottom:14px"><h2 class="mt0">${esc(s.title)}</h2>${s.body.map(b => `<p>${md(b)}</p>`).join("")}${s.list ? list(s.list) : ""}</section>`).join("")}
<section class="card" id="backup"><h2 class="mt0">Backup, restore and clear your data</h2><p>Everything you do is saved in this browser (IndexedDB). Export a backup file to move it to another browser.</p><div class="btnrow"><button class="btn small" type="button" id="btn-export">Export Backup</button><label class="btn small" for="imp">Import Backup</label><input id="imp" type="file" accept="application/json,.json" class="sr-only"><button class="btn small ghost" type="button" id="btn-clear">Clear Personal Data</button></div><p class="small muted">Accessibility: keyboard shortcuts, high contrast and reduced motion are supported. <button class="btn small ghost" type="button" id="btn-contrast">Toggle high contrast</button></p></section>
</div></div>`,
  });

  return { urls };
}
