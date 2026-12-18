// Loads every page of the built site and fails on console errors, page errors or pages that never become ready.
// Usage: serve dist/ on :8765, then node tests/browser/smoke.cjs
const path = require("path"), fs = require("fs");
const { chromium } = require(process.env.PLAYWRIGHT || "/opt/node22/lib/node_modules/playwright");
const ROOT = path.join(__dirname, "../../dist/apps-script-100-projects");
const BASE = "http://localhost:8765/apps-script-100-projects/";
function pages(dir, rel = "") { let out = []; for (const f of fs.readdirSync(dir, { withFileTypes: true })) { if (f.isDirectory()) { if (!["assets", "downloads", "data"].includes(f.name)) out = out.concat(pages(path.join(dir, f.name), rel + f.name + "/")); } else if (f.name === "index.html") out.push(rel); } return out; }
(async () => {
  const urls = pages(ROOT).concat(["presenter/?p=01", "presenter/?p=01&view=guide", "presenter/?p=01&step=5"]);
  const b = await chromium.launch(); let fail = 0;
  for (const u of urls) {
    const pg = await b.newPage(); const errs = [];
    pg.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    pg.on("pageerror", e => errs.push("pageerror: " + e.message));
    await pg.goto(BASE + u);
    await pg.waitForSelector('html[data-ready="true"]', { timeout: 15000 }).catch(() => errs.push("never ready"));
    const text = (await pg.textContent("body")).toLowerCase();
    const html = await pg.content();
    if (/\bplanned\b/.test(text)) errs.push('contains the word "planned"');
    if (/\[object object\]/i.test(text) || /(?<!tk-lit")>(null|undefined)</.test(html)) errs.push("contains a stray null/undefined/[object Object]");
    console.log((errs.length ? "✗ " : "✓ ") + u + (errs.length ? " — " + errs.join(" | ") : ""));
    if (errs.length) fail++;
    await pg.close();
  }
  await b.close();
  console.log((urls.length - fail) + "/" + urls.length + " pages passed");
  require("fs").writeFileSync(require("path").join(__dirname, "../../reports/smoke.json"), JSON.stringify({ date: new Date().toISOString().slice(0, 10), pages: urls.length, failed: fail }));
  process.exit(fail ? 1 : 0);
})();
