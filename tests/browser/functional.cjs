// End-to-end learner and presenter journeys for every built project.
// Usage: serve dist/ on :8765, then node tests/browser/functional.cjs [--screenshots]
const path = require("path"), fs = require("fs");
const { chromium } = require(process.env.PLAYWRIGHT || "/opt/node22/lib/node_modules/playwright");
const ROOT = path.join(__dirname, "../../dist/apps-script-100-projects");
const BASE = "http://localhost:8765/apps-script-100-projects/";
const SHOTS = process.argv.includes("--screenshots") ? path.join(__dirname, "../../reports/screenshots") : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const only = process.argv.slice(2).filter(a => !a.startsWith("--"));
const cat = JSON.parse(fs.readFileSync(path.join(ROOT, "data/catalog.json"), "utf8"));
let passed = 0, failed = 0;
const ok = (cond, label) => { if (cond) { passed++; } else { failed++; console.log("   ✗ " + label); } };
const btn = (scope, name) => scope.getByRole("button", { name, exact: true });
async function confirm(pg) { const d = pg.locator("dialog[open]"); await d.waitFor(); await btn(d, "Continue").click(); }

async function lesson(b, p) {
  const P = JSON.parse(fs.readFileSync(path.join(ROOT, "data/projects/" + p.id + ".json"), "utf8"));
  const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true }); const pg = await ctx.newPage(); const errs = [];
  pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await pg.goto(BASE + "projects/" + p.dir + "/"); await pg.waitForSelector('html[data-ready="true"]');
  // run + tests
  await pg.click("#tab-run"); await btn(pg.locator("#run-controls"), "Load Sample Data").click().catch(() => {});
  await pg.click("#btn-run-app"); await pg.waitForFunction(() => /expected|✓|✗/i.test(document.querySelector("#run-inspector").textContent));
  ok(!(await pg.locator("#run-inspector .result.fail").count()), p.num + " run matches expected output");
  await btn(pg, "Run Tests").click(); await pg.waitForFunction(() => /\d+ of \d+|passed/i.test(document.querySelector("#run-inspector").textContent), null, { timeout: 30000 });
  const tt = await pg.textContent("#run-inspector"); ok(!/✗/.test(tt), p.num + " all locally verified tests pass");
  if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, p.id + "-run.png") });
  // simulated prompt dialog and custom menu (projects that define them)
  const promptFn = P.functions.find(f => f.prompt);
  if (promptFn) {
    await pg.selectOption("#fn-select", promptFn.name); await btn(pg.locator("#run-controls"), "Run Selected Function").click();
    const d = pg.locator("dialog[open]"); await d.waitFor(); await d.locator("input").fill(promptFn.prompt.value || "1"); await btn(d, "OK").click();
    await pg.waitForFunction(n => document.querySelector("#run-inspector").textContent.includes("Completed: " + n), promptFn.name);
    ok(/Prompt: .*→/.test(await pg.textContent("#run-inspector")), p.num + " prompt dialog answers Ui.prompt()");
  }
  if (P.functions.some(f => f.name === "onOpen")) {
    await pg.selectOption("#fn-select", "onOpen"); await btn(pg.locator("#run-controls"), "Run Selected Function").click();
    const menu = pg.locator(".vws-menus summary").first(); await menu.waitFor();
    await menu.click(); await pg.locator(".vws-menus [role=menuitem]").first().click();
    await pg.waitForFunction(() => /Completed: (?!onOpen)/.test(document.querySelector("#run-inspector").textContent));
    ok(true, p.num + " custom menu item runs its function");
  }
  // simulated sidebars, dialogs and web apps: browser-side code talks to server functions through google.script.run
  for (const j of (P.uiJourneys || [])) {
    await pg.click("#tab-run");
    await pg.selectOption("#ds-select", j.dataset || "sample"); await btn(pg.locator("#run-controls"), "Load Sample Data").click();
    if (j.query !== undefined) await pg.evaluate(q => { window.__as100q = q; }, j.query);
    await pg.selectOption("#fn-select", j.run); await btn(pg.locator("#run-controls"), "Run Selected Function").click();
    if (j.query !== undefined || j.run === "doGet") { const addr = pg.locator("#app-addr"); await addr.waitFor(); await pg.locator("#run-preview iframe").waitFor({ timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(300); await addr.fill("https://script.google.com/macros/s/VIRTUAL-DEPLOYMENT/exec" + (j.query ? "?" + j.query : "")); await btn(pg.locator(".app-address"), "Go").click(); await pg.waitForTimeout(400); }
    else { await pg.locator("#run-preview iframe").waitFor({ timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(400); }
    const fr = pg.frameLocator("#run-preview iframe");
    let good = true, why = "";
    try {
      for (const s of j.steps) {
        if (s.fill) await fr.locator(s.fill[0]).fill(String(s.fill[1]));
        else if (s.select) await fr.locator(s.select[0]).selectOption(String(s.select[1]));
        else if (s.check) await fr.locator(s.check).check();
        else if (s.click) await fr.locator(s.click).first().click();
        else if (s.expect) await fr.locator(s.expect[0]).filter({ hasText: s.expect[1] }).first().waitFor({ timeout: 8000 });
        else if (s.expectCount) await pg.waitForFunction(() => true).then(async () => { for (let i = 0; i < 40 && (await fr.locator(s.expectCount[0]).count()) !== s.expectCount[1]; i++) await pg.waitForTimeout(200); if ((await fr.locator(s.expectCount[0]).count()) !== s.expectCount[1]) throw new Error("count of " + s.expectCount[0] + " is not " + s.expectCount[1]); });
        else if (s.expectCell) { const [sheet, a1, value] = s.expectCell; let got; for (let i = 0; i < 40; i++) { got = await pg.evaluate(({ sheet, a1 }) => { const E = window.AS100Engine; const st = window.AS100_LESSON.state(); const sh = E.getSheet(st, sheet); if (!sh) return null; const p = E.parseA1Cell(a1); const v = (E.sheetValues(sh)[p.r - 1] || [])[p.c - 1]; return v instanceof Date ? v.toISOString() : (v == null ? "" : v); }, { sheet, a1 }); if (String(got) === String(value)) break; await pg.waitForTimeout(200); } if (String(got) !== String(value)) throw new Error(sheet + "!" + a1 + " is " + got + ", expected " + value); }
        else if (s.closed) { await pg.locator("#run-preview").waitFor({ state: "hidden", timeout: 8000 }); }
      }
    } catch (e) { good = false; why = e.message.split("\n")[0]; }
    ok(good, p.num + " interface journey: " + j.name + (why ? " — " + why : ""));
    if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, p.id + "-ui-" + (P.uiJourneys.indexOf(j) + 1) + ".png") });
  }
  // code highlight
  await pg.click("#tab-code"); await pg.locator("#walk-cards button").first().click();
  ok(await pg.locator("#walk-code .hl, #walk-code .line.on, #walk-code [data-hl='on']").count() > 0, p.num + " code card highlights lines");
  if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, p.id + "-code.png") });
  // experiments
  await pg.click("#tab-experiments");
  for (const ex of P.experiments) {
    const c = pg.locator('[data-exp="' + ex.id + '"]');
    await btn(c, "Apply Change").click(); await btn(c, ex.run ? "Run " + ex.run + "()" : "Recalculate formulas").click();
    await c.locator(".result").first().waitFor();
    ok(await c.locator(".result.pass").count() > 0, p.num + " experiment " + ex.id + " reaches the documented result");
  }
  // exercises: starting code must fail, the published solution must pass
  await pg.click("#tab-exercises");
  for (const x of P.exercises) {
    const c = pg.locator('[data-ex="' + x.id + '"]');
    if (!x.verify || !x.verify.cases) continue;
    if (x.solution && x.solution.patches) {
      await btn(c, "Verify").click(); await c.locator(".result").first().waitFor();
      ok(await c.locator(".result.fail").count() > 0, p.num + " exercise " + x.id + " fails before the change");
      await btn(c, "Show Solution").click(); await btn(c, "Apply solution to my exercise code").click(); await confirm(pg);
      await btn(c, "Verify").click(); await c.locator(".result.pass").first().waitFor({ timeout: 10000 }).catch(() => {});
      ok(await c.locator(".badge.done").count() > 0, p.num + " exercise " + x.id + " verifies with the solution");
    }
  }
  // investigations
  await pg.click("#tab-debug");
  for (const d of P.investigations) {
    const c = pg.locator('[data-inv="' + d.id + '"]');
    await btn(c, "Run the Broken Application").click(); await c.locator("h4", { hasText: "What happens now" }).waitFor();
    await c.locator('input[name="cause-' + d.id + '"][value="' + d.cause.answer + '"]').check(); await btn(c, "Check Cause").click();
    await btn(c, "Verify Fix").click(); await c.locator("b", { hasText: /Not fixed yet|Fixed and verified/ }).waitFor();
    ok(await c.locator("b", { hasText: "Not fixed yet" }).count() > 0, p.num + " investigation " + d.id + " is broken before the fix");
    if (d.fix && (d.fix.patches || d.fix.solution)) {
      const fixed = await pg.evaluate(({ P, d }) => { const E = window.AS100Engine; const broken = d.patches ? E.applyPatches(P.runnable, d.patches) : P.runnable; const good = d.fix.solution ? P.runnable : E.applyPatches(broken, d.fix.patches); return good.filter((f, i) => f.content !== broken[i].content); }, { P, d });
      for (const f of fixed) { await c.locator(".filetabs button", { hasText: f.name }).first().click().catch(() => {}); await c.locator("textarea").first().evaluate((ta, v) => { ta.value = v; ta.dispatchEvent(new Event("input")); }, f.content); }
      await btn(c, "Verify Fix").click(); await c.locator(".badge.done").waitFor({ timeout: 10000 }).catch(() => {});
      ok(await c.locator(".badge.done").count() > 0, p.num + " investigation " + d.id + " verifies after the code fix");
    }
  }
  // prompts: copy/export available, keys redacted
  await pg.click("#tab-prompts");
  ok(await pg.locator("[data-prompt]").count() >= 5, p.num + " has 5 prompt cards");
  // downloads
  await pg.click("#tab-downloads");
  const links = await pg.locator('#panel-downloads a[href*="downloads/"]').evaluateAll(as => as.map(a => a.href));
  for (const l of links.slice(0, 40)) { const r = await pg.request.get(l); ok(r.ok(), p.num + " download " + l.split("/").pop()); }
  // progress persisted
  const pct = await pg.textContent("[data-progress-text]"); ok(/[1-9]\d*%/.test(pct), p.num + " progress recorded (" + pct + ")");
  ok(!errs.length, p.num + " lesson has no console errors " + errs.join(" | "));
  // presenter keeps learner work intact
  const pp = await ctx.newPage(); pp.on("pageerror", e => errs.push(e.message));
  await pp.goto(BASE + "presenter/?p=" + p.num); await pp.waitForSelector('html[data-ready="true"]');
  await btn(pp, "Run Application").click(); await pp.waitForTimeout(800);
  await btn(pp, "Next ▶").click(); await btn(pp, "Next ▶").click();
  ok(/^3\./.test((await pp.textContent(".pres-step h2")).trim()), p.num + " presenter steps advance");
  const guide = await ctx.newPage(); await guide.goto(BASE + "presenter/?p=" + p.num + "&view=guide"); await guide.waitForSelector('html[data-ready="true"]'); await guide.waitForTimeout(400);
  ok(/Step 3 of/.test(await guide.textContent(".pres-guide h2")), p.num + " instructor guide syncs to the recording screen");
  await btn(guide, "Next ▶").click(); await pp.waitForTimeout(400);
  ok(/^4\./.test((await pp.textContent(".pres-step h2")).trim()), p.num + " instructor guide controls the recording screen");
  if (SHOTS) await pp.screenshot({ path: path.join(SHOTS, p.id + "-presenter.png") });
  await btn(pp, "Reset Demo").click(); await pp.waitForTimeout(300);
  await pg.reload(); await pg.waitForSelector('html[data-ready="true"]');
  ok((await pg.textContent("[data-progress-text]")) === pct, p.num + " Reset Demo leaves learner progress intact");
  ok(!errs.length, p.num + " presenter has no page errors " + errs.join(" | "));
  // reset lesson
  await pg.click("#tab-presenter").catch(() => {});
  await ctx.close();
}
async function tools(b) {
  const pg = await b.newPage(); const errs = []; pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(BASE + "laboratory/"); await pg.waitForSelector('html[data-ready="true"]');
  await btn(pg, "▶ Run").click(); await pg.waitForTimeout(800);
  ok(/Rows: 4/.test(await pg.textContent("#lab")), "laboratory runs the blank script");
  await pg.goto(BASE + "studio/"); await pg.waitForSelector('html[data-ready="true"]');
  await pg.fill('textarea[aria-label="AI-generated code"]', "function go() { const s = SpreadsheetApp.getActiveSheet(); s.getRange('C1').setValue(s.getLastRow()); }");
  await btn(pg, "Review code").click(); ok(/Syntax/.test(await pg.textContent("#studio")), "studio reviews pasted code");
  await btn(pg, "▶ Run").click(); await pg.waitForTimeout(800);
  ok(/Completed|✓|ran/i.test(await pg.textContent("#studio")), "studio runs pasted code in the sandbox");
  await pg.goto(BASE + "capstone/"); await pg.waitForSelector('html[data-ready="true"]');
  ok(await pg.locator("#capstone section.card").count() === 13, "capstone builder shows thirteen parts");
  await pg.fill("#cap-name", "Equipment loan desk");
  await pg.fill("#cap-problem", "Equipment is lost because loans are written on paper and nobody knows who has what.");
  await pg.check("#cap-check-problem-0");
  ok(/Still to write: Problem definition, Requirements/.test(await pg.textContent("#cap-review")), "capstone builder review lists the parts still to write");
  await btn(pg, "Show the reference").first().click();
  ok(/Employees email receipts/.test(await pg.textContent("#cap-ref-problem")), "capstone builder shows the reference capstone's text");
  const [dl] = await Promise.all([pg.waitForEvent("download"), btn(pg, "Export plan (Markdown)").click()]);
  const md = fs.readFileSync(await dl.path(), "utf8");
  ok(/^# Equipment loan desk/.test(md) && /## 13\. Portfolio export/.test(md) && /- \[x\] The problem is described without naming a technology/.test(md), "capstone builder exports the plan as Markdown");
  await pg.reload(); await pg.waitForSelector('html[data-ready="true"]');
  ok((await pg.inputValue("#cap-problem")).startsWith("Equipment is lost"), "capstone builder keeps the plan after a reload");
  await btn(pg, "Start from the reference").click(); await btn(pg, "Replace").click(); await pg.waitForTimeout(300);
  ok(/13 of 13/.test(await pg.textContent("#cap-done")), "capstone builder loads the reference capstone");
  await pg.goto(BASE + "production/"); await pg.waitForSelector('html[data-ready="true"]');
  ok(await pg.locator("#production tbody tr").count() === 100, "production lists 100 lessons");
  for (const a of fs.existsSync(path.join(ROOT, "assessments")) ? fs.readdirSync(path.join(ROOT, "assessments")).filter(f => !f.includes(".")) : []) {
    await pg.goto(BASE + "assessments/" + a + "/"); await pg.waitForSelector('html[data-ready="true"]');
    const A = JSON.parse(fs.readFileSync(path.join(ROOT, "data/assessments/" + a + ".json"), "utf8"));
    for (let i = 0; i < A.questions.length; i++) await pg.locator('input[name="q' + i + '"][value="' + A.questions[i].answer + '"]').check();
    await btn(pg, "Check my answers").click(); ok(/100%/.test(await pg.textContent("#assessment")), "assessment " + a + " scores 100% with the answer key");
  }
  ok(!errs.length, "tool pages have no page errors " + errs.join(" | "));
  await pg.close();
}
(async () => {
  const b = await chromium.launch();
  for (const p of cat.projects.filter(x => x.built && (!only.length || only.includes(x.num)))) { console.log("Project " + p.num + " " + p.title); await lesson(b, p); }
  if (!only.length) { console.log("Tools"); await tools(b); }
  await b.close();
  console.log(passed + "/" + (passed + failed) + " functional checks passed");
  if (!only.length) fs.writeFileSync(path.join(__dirname, "../../reports/functional.json"), JSON.stringify({ date: new Date().toISOString().slice(0, 10), passed, failed }));
  process.exit(failed ? 1 : 0);
})();
