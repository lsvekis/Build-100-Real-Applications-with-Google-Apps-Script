# Project 65 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll check titles and descriptions of web pages from Google Sheets with Apps Script, politely: robots.txt first, a page limit and pauses.

**Learning objectives**

- Respect robots.txt
- Fetch politely
- Extract head tags
- Report issues

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 65
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data, Inspect pages reads www.example.com's robots.txt (which disallows /private/), skips /private/report, and inspects three pages. The about page has no description and two H1 headings; the shop page's title is 81 characters long and it has no H1. The log reports four issues.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Poor previews, unknown causes. Expected: The preview paragraph.
2. **Addresses** — Show: Pages. Click: Run tab → Pages. Highlight: card 1. Explain: Two sites. Expected: Four addresses.
3. **robots.txt** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Longest rule wins. Expected: isAllowed highlighted.
4. **Inspect** — Show: Run tab. Click: Function menu → Inspect pages → Run. Highlight: card 5. Explain: One skipped, four issues. Expected: Page Report.
5. **Requests** — Show: Requests tab. Click: Run tab → Requests. Explain: No request to /private/. Expected: Five requests.
6. **Head tags** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Attributes in any order. Expected: extractMeta highlighted.
7. **Press kit** — Show: Experiment 2. Click: Experiments → The press kit. Highlight: card 2. Explain: Allow beats Disallow. Expected: OK 200.
8. **Debug** — Show: Investigation 3. Click: Debugging → The private report was fetched. Highlight: card 2. Explain: An inverted rule. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the inspector. Explain: lang and og tags. Expected: The prompt with your code.

**Closing takeaway.** We inspect pages politely now. Next, we'll combine several APIs into one report.

**Optional extension.** Show the larger dataset: a 404, a PDF and the press kit.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll check titles and descriptions of web pages from Google Sheets with Apps Script, politely: robots.txt first, a page limit and pauses.
- Problem: A small organization's pages show poorly in search results and link previews. Nobody knows which pages have no description or two main headings, and checking each page's source by hand is slow.
- Who uses it: Site owners, marketers and web editors who maintain a modest site.

### Architecture — Learn tab, about 2 min

- Click the Read the addresses stage: Invalid addresses are reported, not fetched.
- Click the Ask robots.txt stage: Once per site; longest rule wins.
- Click the Fetch politely stage: Pause, then fetch; codes and types checked.
- Click the Extract and report stage: Plain-language issues.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Pages sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupPages() once and replace the example addresses with pages of a site you own or may inspect.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the addresses: Open Pages and the Requests tab. Expected: Which path does robots.txt disallow?
- Step 2 — Read the head: Write extractMeta(). Click Check Step: it inspects the three public pages. Expected: Titles, lengths and H1 counts.
- Step 3 — Respect robots.txt: Write parseRobots() and isAllowed(). Click Check Step: it includes the disallowed address. Expected: /private/report is skipped.
- Step 4 — Issues: Write findIssues(). Click Check Step. Expected: Four issues.

### Code explanation — Code tab, about 4 min

- Card 1 Addresses split, not fetched blindly (Code.gs lines 52–59): The origin decides which robots.txt applies; the path is what its rules are compared with.
- Card 2 robots.txt: the longest rule wins (Code.gs lines 94–100): This is the matching rule described in the Robots Exclusion Protocol (RFC 9309); following it is how a well-behaved tool respects the site owner's wishes.
- Card 3 Reading the head of the page (Code.gs lines 104–118): Apps Script has no HTML parser for arbitrary pages; for these few, well-known tags, careful regular expressions are enough.
- Card 4 Issues people can act on (Code.gs lines 136–143): A list of sentences is something an editor can fix; raw numbers need interpretation.
- Card 5 Polite, resilient fetching (Code.gs lines 23–39): A report should describe every page, including the broken ones; one 404 should not hide the rest.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Inspect pages reads www.example.com's robots.txt (which disallows /private/), skips /private/report, and inspects three pages. The about page has no description and two H1 headings; the shop page's title is 81 characters long and it has no H1. The log reports four issues.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The report is right — Three pages, one skipped.
- robots.txt once per site, no request for the disallowed page — Polite.
- Pauses between pages — Utilities.sleep.
- Invalid address and unavailable robots.txt — Reported, not fetched.

### Debugging — Debug tab, about 3 min

- Open Two rows say Invalid address. Scenario: A colleague pasted addresses from a document. One row says Invalid address and the other was skipped.
- Click Run the Broken Application. Actual: Row 2: Invalid address (use a full https address); row 3: Skipped (robots.txt unavailable)
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Paste full addresses; try a skipped site again later.

### Independent extension — Overview tab, about 1 min

- Link previews: Add Open Graph checks (og:title, og:description, og:image) so you can see how pages will look when shared.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest and add your site to urlFetchWhitelist.
5. Run setupPages and enter your own pages.
6. Run inspectPages and allow access.
7. Compare with View page source.

## Publication resources

**Video title:** Google Apps Script Tutorial — Check Page Titles and Meta Descriptions from Google Sheets

**Alternative title:** A Polite SEO Metadata Inspector in Apps Script (robots.txt, Titles, Descriptions, H1)

**Thumbnail concept:** A page with its head tags highlighted next to a sheet of issues, text "Polite page checks".

**YouTube description:**

```text
An inspector for public pages you are allowed to check: for each address in a Pages sheet it reads the page's title, meta description, canonical link and H1 headings and reports common problems such as a missing description or a title that is too long. It reads each site's robots.txt first and skips any address the site asks crawlers to avoid, inspects at most 20 pages per run, and pauses between requests. The lesson uses sample pages on the reserved example.com and example.org domains.

In this lesson you will:
• Respect robots.txt
• Fetch politely
• Extract head tags
• Report issues

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/65-website-metadata-inspector/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-065-website-metadata-inspector

Chapters (add timestamps after recording):
00:00 Poor previews
00:00 Permission and terms
00:00 robots.txt
00:00 Longest rule wins
00:00 Fetching politely
00:00 Reading head tags
00:00 Issues in words
00:00 Errors as rows
00:00 Debug an inverted rule
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Public Website Metadata Inspector. A small organization's pages show poorly in search results and link previews. In about 9 minutes you will respect robots.txt and report issues. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/65-website-metadata-inspector/ #GoogleAppsScript #Automation
```

