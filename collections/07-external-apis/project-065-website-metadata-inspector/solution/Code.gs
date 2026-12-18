/**
 * Project 65 — Public Website Metadata Inspector.
 *
 * Checks the title, meta description, canonical link and H1 headings of
 * public pages you list in the Pages sheet, and reports common problems.
 * It is polite by design: it reads each site's robots.txt first and skips
 * any address the site asks crawlers not to visit, inspects at most
 * INSPECT.maxPages pages per run, and waits between requests.
 *
 * Only inspect sites you own or have permission to check, and respect
 * their terms of use. This is not a crawler: it never follows links.
 */
const INSPECT = {
  pagesSheet: "Pages",
  reportSheet: "Page Report",
  maxPages: 20,
  delayMs: 500,
  titleMax: 60,
  descriptionMax: 160,
};

/** Menu: inspect every listed page and rebuild the report. */
function inspectPages() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pages = readPages(ss.getSheetByName(INSPECT.pagesSheet).getDataRange().getValues());
  const robotsCache = {};
  let inspected = 0, skipped = 0, issues = 0;
  const rows = pages.map((page, i) => {
    if (page.error) return [page.url, page.error, "", "", "", "", "", ""];
    const robots = robotsCache[page.origin] || (robotsCache[page.origin] = robotsFor_(page.origin));
    if (robots.unavailable) { skipped++; return [page.url, "Skipped (robots.txt unavailable)", "", "", "", "", "", ""]; }
    if (!isAllowed(robots.rules, page.path)) { skipped++; return [page.url, "Skipped (robots.txt)", "", "", "", "", "", ""]; }
    if (i > 0) Utilities.sleep(INSPECT.delayMs);
    const response = UrlFetchApp.fetch(page.url, { muteHttpExceptions: true });
    const code = response.getResponseCode();
    if (code !== 200) return [page.url, "HTTP " + code, "", "", "", "", "", ""];
    const type = headerValue(response.getHeaders(), "Content-Type");
    if (type && type.indexOf("text/html") < 0) return [page.url, "Not HTML (" + type.split(";")[0] + ")", "", "", "", "", "", ""];
    const meta = extractMeta(response.getContentText());
    const found = findIssues(meta);
    inspected++;
    issues += found.length;
    return [page.url, "OK 200", meta.title, meta.title.length, meta.description.length, meta.canonical, meta.h1Count, found.join("; ")];
  });
  writeReport_(ss, rows);
  const message = "Inspected " + inspected + " page(s), skipped " + skipped + " (robots.txt), " + issues + " issue(s) found.";
  console.log(message);
  return issues;
}

/** One entry per non-empty URL cell in column A, at most maxPages. */
function readPages(values) {
  const urls = values.slice(1).map(r => String(r[0]).trim()).filter(Boolean);
  if (!urls.length) throw new Error("Pages: list at least one address in column A.");
  if (urls.length > INSPECT.maxPages) throw new Error("Pages: at most " + INSPECT.maxPages + " addresses per run.");
  return urls.map(url => {
    const m = url.match(/^(https:\/\/[^\/?#]+)(\/[^#]*)?$/i);
    if (!m) return { url, error: "Invalid address (use a full https address)" };
    return { url, origin: m[1].toLowerCase(), path: m[2] || "/" };
  });
}

/** Reads /robots.txt once per site. 4xx: no rules. Other failures: treat the site as unavailable. */
function robotsFor_(origin) {
  const response = UrlFetchApp.fetch(origin + "/robots.txt", { muteHttpExceptions: true });
  const code = response.getResponseCode();
  if (code === 200) return { rules: parseRobots(response.getContentText()) };
  if (code >= 400 && code < 500) return { rules: [] };
  return { unavailable: true, rules: [] };
}

/** Allow/Disallow rules from the group for all crawlers (User-agent: *). */
function parseRobots(text) {
  const rules = [];
  let inStar = false, lastWasAgent = false;
  String(text).split(/\r?\n/).forEach(raw => {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) return;
    const field = m[1].toLowerCase(), value = m[2].trim();
    if (field === "user-agent") {
      if (!lastWasAgent) inStar = false;
      if (value === "*") inStar = true;
      lastWasAgent = true;
      return;
    }
    lastWasAgent = false;
    if (inStar && (field === "allow" || field === "disallow") && value) rules.push({ allow: field === "allow", path: value });
  });
  return rules;
}

/** The longest matching rule wins; Allow wins a tie; no match means allowed. */
function isAllowed(rules, path) {
  let best = null;
  rules.forEach(r => {
    if (path.indexOf(r.path) !== 0) return;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  });
  return !best || best.allow;
}

/** Title, description, canonical, H1 count and language from the HTML. */
function extractMeta(html) {
  const text = String(html);
  const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  let description = "", canonical = "";
  (text.match(/<meta\b[^>]*>/gi) || []).forEach(tag => {
    const a = attributes(tag);
    if ((a.name || "").toLowerCase() === "description") description = a.content || "";
  });
  (text.match(/<link\b[^>]*>/gi) || []).forEach(tag => {
    const a = attributes(tag);
    if ((a.rel || "").toLowerCase() === "canonical") canonical = a.href || "";
  });
  const h1Count = (text.match(/<h1[\s>]/gi) || []).length;
  const lang = attributes((text.match(/<html\b[^>]*>/i) || [""])[0]).lang || "";
  return { title: decodeEntities(title || "").replace(/\s+/g, " ").trim(), description: decodeEntities(description).trim(), canonical, h1Count, lang };
}

/** name="value" pairs of one tag (double or single quotes). */
function attributes(tag) {
  const out = {};
  const re = /([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(tag)) !== null) out[m[1].toLowerCase()] = m[3] !== undefined ? m[3] : m[4];
  return out;
}

/** The common HTML entities found in titles and descriptions. */
function decodeEntities(s) {
  return String(s).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
}

/** Problems worth fixing, in words. */
function findIssues(meta) {
  const issues = [];
  if (!meta.title) issues.push("No title");
  else if (meta.title.length > INSPECT.titleMax) issues.push("Title longer than " + INSPECT.titleMax + " characters");
  if (!meta.description) issues.push("No meta description");
  else if (meta.description.length > INSPECT.descriptionMax) issues.push("Description longer than " + INSPECT.descriptionMax + " characters");
  if (meta.h1Count === 0) issues.push("No H1 heading");
  else if (meta.h1Count > 1) issues.push(meta.h1Count + " H1 headings");
  return issues;
}

/** Header names can arrive in any letter case. */
function headerValue(headers, name) {
  const key = Object.keys(headers || {}).filter(k => k.toLowerCase() === name.toLowerCase())[0];
  return key ? String(headers[key]) : "";
}

function writeReport_(ss, rows) {
  const sh = ss.getSheetByName(INSPECT.reportSheet) || ss.insertSheet(INSPECT.reportSheet);
  sh.clearContents();
  const table = [["URL", "Status", "Title", "Title length", "Description length", "Canonical", "H1 count", "Issues"]].concat(rows);
  sh.getRange(1, 1, table.length, 8).setValues(table);
  sh.setFrozenRows(1);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Inspector")
    .addItem("Inspect pages", "inspectPages")
    .addToUi();
}
