# Project 65 — Public Website Metadata Inspector

An inspector for public pages you are allowed to check: for each address in a Pages sheet it reads the page's title, meta description, canonical link and H1 headings and reports common problems such as a missing description or a title that is too long. It reads each site's robots.txt first and skips any address the site asks crawlers to avoid, inspects at most 20 pages per run, and pauses between requests. The lesson uses sample pages on the reserved example.com and example.org domains.

## Architecture

- **Read the addresses** — Invalid addresses are reported, not fetched. (input: Pages; output: { url, origin, path })
- **Ask robots.txt** — Once per site; longest rule wins. (input: Origin; output: Rules)
- **Fetch politely** — Pause, then fetch; codes and types checked. (input: Allowed address; output: HTML)
- **Extract and report** — Plain-language issues. (input: HTML; output: Page Report)

## Code walkthrough

### 1. Addresses split, not fetched blindly (Code.gs lines 52–59)

```javascript
function readPages(values) {
  const urls = values.slice(1).map(r => String(r[0]).trim()).filter(Boolean);
  if (!urls.length) throw new Error("Pages: list at least one address in column A.");
  if (urls.length > INSPECT.maxPages) throw new Error("Pages: at most " + INSPECT.maxPages + " addresses per run.");
  return urls.map(url => {
    const m = url.match(/^(https:\/\/[^\/?#]+)(\/[^#]*)?$/i);
    if (!m) return { url, error: "Invalid address (use a full https address)" };
    return { url, origin: m[1].toLowerCase(), path: m[2] || "/" };
```

Each address must start with https:// and is split into its origin (scheme and host) and its path. An address that does not match becomes a report row with an error instead of a request. More than maxPages addresses stops the run before anything is fetched.

- **Why:** The origin decides which robots.txt applies; the path is what its rules are compared with.
- **Input:** https://Shop.example.org/a?b=1
- **Output:** origin https://shop.example.org, path /a?b=1
- **Watch out:** A long list of addresses on someone else's site is crawling; keep the limit.
- **Modify it:** Allow up to 50 pages for your own site.

### 2. robots.txt: the longest rule wins (Code.gs lines 94–100)

```javascript
function isAllowed(rules, path) {
  let best = null;
  rules.forEach(r => {
    if (path.indexOf(r.path) !== 0) return;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  });
  return !best || best.allow;
```

parseRobots() keeps the Allow and Disallow lines of the group for all crawlers (User-agent: *). isAllowed() finds every rule whose path is a prefix of the page's path and picks the longest; Allow wins a tie, and no matching rule means the page is allowed. /private/press/kit matches both /private/ (Disallow) and /private/press/ (Allow); the longer Allow wins.

- **Why:** This is the matching rule described in the Robots Exclusion Protocol (RFC 9309); following it is how a well-behaved tool respects the site owner's wishes.
- **Input:** /private/report
- **Output:** false (Disallow: /private/)
- **Watch out:** robots.txt is a request, not security; but ignoring it is impolite and can break a site's terms.
- **Modify it:** Support * inside paths.

### 3. Reading the head of the page (Code.gs lines 104–118)

```javascript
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
```

The title is captured between <title> and </title>. Every <meta> and <link> tag is split into attributes with attributes(), so the order of name and content does not matter. H1 headings are counted, and &amp; and similar entities are decoded so the length is the length people see.

- **Why:** Apps Script has no HTML parser for arbitrary pages; for these few, well-known tags, careful regular expressions are enough.
- **Input:** <meta content="Toys…" name="description">
- **Output:** description "Toys…"
- **Watch out:** Tags inside comments or scripts can confuse regular expressions; that is why this is limited to the head tags.
- **Modify it:** Read og:title too.

### 4. Issues people can act on (Code.gs lines 136–143)

```javascript
function findIssues(meta) {
  const issues = [];
  if (!meta.title) issues.push("No title");
  else if (meta.title.length > INSPECT.titleMax) issues.push("Title longer than " + INSPECT.titleMax + " characters");
  if (!meta.description) issues.push("No meta description");
  else if (meta.description.length > INSPECT.descriptionMax) issues.push("Description longer than " + INSPECT.descriptionMax + " characters");
  if (meta.h1Count === 0) issues.push("No H1 heading");
  else if (meta.h1Count > 1) issues.push(meta.h1Count + " H1 headings");
```

Each check adds a short sentence: no title or a title over 60 characters, no description or one over 160, no H1 or more than one. The limits are common guidelines, kept in INSPECT so you can change them.

- **Why:** A list of sentences is something an editor can fix; raw numbers need interpretation.
- **Input:** about page
- **Output:** No meta description; 2 H1 headings
- **Watch out:** Guidelines are not rules of search engines; present them as suggestions.
- **Modify it:** Flag a missing lang attribute.

### 5. Polite, resilient fetching (Code.gs lines 23–39)

```javascript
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
```

robots.txt is fetched once per site and kept in robotsCache. Disallowed and unavailable pages are skipped. Between page requests the script waits delayMs. A code other than 200 or a Content-Type that is not HTML becomes a row in the report and the run continues.

- **Why:** A report should describe every page, including the broken ones; one 404 should not hide the rest.
- **Input:** /missing answers 404
- **Output:** Row: HTTP 404
- **Watch out:** Removing the pause and the limit turns an inspector into a crawler.
- **Modify it:** Change delayMs.

## Guided build

1. **Look at the addresses** — Open Pages and the Requests tab. Expected: Which path does robots.txt disallow? Checkpoint: Pages are loaded
2. **Read the head** — Write extractMeta(). Click Check Step: it inspects the three public pages. Expected: Titles, lengths and H1 counts. Checkpoint: Meta is extracted
3. **Respect robots.txt** — Write parseRobots() and isAllowed(). Click Check Step: it includes the disallowed address. Expected: /private/report is skipped. Checkpoint: Disallowed pages are skipped
4. **Issues** — Write findIssues(). Click Check Step. Expected: Four issues. Checkpoint: The report is right

## Reflection

- Which pages of your site matter most?
- Who may you inspect, and what do their terms say?
- What does your own robots.txt ask?
- Which issues would you fix first?
- How often should the check run?

