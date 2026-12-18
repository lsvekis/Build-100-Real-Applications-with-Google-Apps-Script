# Project 65 — Public Website Metadata Inspector

An inspector for public pages you are allowed to check: for each address in a Pages sheet it reads the page's title, meta description, canonical link and H1 headings and reports common problems such as a missing description or a title that is too long. It reads each site's robots.txt first and skips any address the site asks crawlers to avoid, inspects at most 20 pages per run, and pauses between requests. The lesson uses sample pages on the reserved example.com and example.org domains.

Part of **Google Apps Script — 100 Applications Project Academy**, External APIs and Data Integration (Collection 7), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/65-website-metadata-inspector/

## Application overview

**Problem.** A small organization's pages show poorly in search results and link previews. Nobody knows which pages have no description or two main headings, and checking each page's source by hand is slow.

**Who uses it.** Site owners, marketers and web editors who maintain a modest site.

**Value.** One sheet lists every checked page with its title, description length and problems, so fixes can be shared and tracked.

Difficulty: Intermediate · Learning time: 55 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Fetch public pages responsibly: robots.txt, a page limit and pauses.
- Parse robots.txt Allow and Disallow rules and apply the longest-match rule.
- Extract title, meta description and canonical link from HTML text.
- Report problems as plain-language issues people can act on.
- Handle non-HTML responses and error codes without stopping the run.
- Explain why HTML should not be parsed with regular expressions in general, and when it is acceptable.

## Required services

- UrlFetchApp
- Utilities
- SpreadsheetApp
- Ui (menu)

## Files

- `solution/Code.gs` — Addresses, robots.txt, HTML extraction and issues
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates Pages
- `solution/appsscript.json` — Manifest: scopes (add urlFetchWhitelist for your own domain)
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
2. Prepare the data: Run setupPages() once and replace the example addresses with pages of a site you own or may inspect.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **inspectPages (or Inspector → Inspect pages after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Page Report has one row per address with its title, lengths and issues.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Pages**

```csv
URL
https://www.example.com/
https://www.example.com/about
https://www.example.com/private/report
https://shop.example.org/products
```

## Expected output

**Page Report after inspectPages** (`inspectPages()` on the sample data)

```csv
URL,Status,Title,Title length,Description length,Canonical,H1 count,Issues
https://www.example.com/,OK 200,Northwind Studio & Friends,26,98,https://www.example.com/,1,
https://www.example.com/about,OK 200,About Northwind Studio,22,0,https://www.example.com/about,2,No meta description; 2 H1 headings
https://www.example.com/private/report,Skipped (robots.txt),,,,,,
https://shop.example.org/products,OK 200,Shop all products - Tailspin Toys outlet store - free shipping on orders over $50,81,77,,0,Title longer than 60 characters; No H1 heading
```

Execution log:

```
Inspected 3 page(s), skipped 1 (robots.txt), 4 issue(s) found.
```

**Execution log of inspectPages** (`inspectPages()` on the sample data)

Execution log:

```
Inspected 3 page(s), skipped 1 (robots.txt), 4 issue(s) found.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The report is right — locally verified in the academy simulator
- robots.txt once per site, no request for the disallowed page — locally verified in the academy simulator
- Pauses between pages — locally verified in the academy simulator
- Invalid address and unavailable robots.txt — locally verified in the academy simulator
- Larger: Allow, long description, 404 and PDF — locally verified in the academy simulator
- Too many addresses stop before any request — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real pages: your own site — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each run rewrites Page Report with the current state of the pages; running twice gives the same report if the pages have not changed.
- **data is missing:** Invalid addresses, error codes and non-HTML responses become report rows; missing tags become issues.
- **a service fails:** A page that fails is reported and the run continues; a site whose robots.txt fails with a server error is skipped.
- **permissions:** The current spreadsheet and external requests. Add urlFetchWhitelist with your own site's address to limit where it can connect.
- **resources created or modified:** Rewrites Page Report. Sends only GET requests to the listed sites; no spreadsheet data is sent.
- **recovery:** Fix the address or wait for the site, then run again.

## Exercises

See `exercises/README.md`: Read the requests; A longer pause; A language check; Test a tie; Duplicate titles.

## AI prompts

See `prompts/README.md`: Plan website metadata inspector for your data; Explain the website metadata inspector code; Grow the inspector; Debug the website metadata inspector; Refactor the website metadata inspector for production.

## Troubleshooting

- **Skipped (robots.txt)** — The site asks automated tools not to visit that address. Respect it; if it is your site, change your robots.txt deliberately.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Page Report and Pages sheets.

## Extension idea

**Link previews.** Add Open Graph checks (og:title, og:description, og:image) so you can see how pages will look when shared.

- Read property="og:…" meta tags.
- Report a missing og:image.
- Keep robots.txt, the limit and the pause.

## Official documentation

- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)
- [HTTPResponse](https://developers.google.com/apps-script/reference/url-fetch/http-response)
- [Utilities.sleep](https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer))
- [RFC 9309: Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
