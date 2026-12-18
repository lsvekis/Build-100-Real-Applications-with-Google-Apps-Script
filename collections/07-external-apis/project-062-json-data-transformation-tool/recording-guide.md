# Project 62 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll explore an unfamiliar JSON response with Apps Script and turn it into clean spreadsheet records with a mapping sheet.

**Learning objectives**

- Explore JSON paths
- Map fields to columns
- Convert values safely
- Check mappings first

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 62
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data, Explore paths writes 15 paths from JSONPlaceholder's /users into JSON Paths, from id to company.bs. Transform records uses four mapping rows and writes a Contacts sheet: name, email domain, the city in capitals and the latitude as a number.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Nested JSON, guessed fields. Expected: The preview paragraph.
2. **Explore** — Show: Run tab. Click: Function menu → Explore paths → Run. Highlight: card 2. Explain: 15 paths. Expected: JSON Paths.
3. **The walk** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Recursion. Expected: collectPaths highlighted.
4. **Mapping** — Show: Mapping sheet. Click: Run tab → Mapping. Highlight: card 3. Explain: Title, path, transform. Expected: Four rows.
5. **Transform** — Show: Run tab. Click: Function menu → Transform records → Run. Highlight: card 4. Explain: Contacts. Expected: Contacts.
6. **Transforms** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: number, domain, yesno. Expected: applyTransform highlighted.
7. **Requests** — Show: Requests tab. Click: Run tab → Requests. Explain: One GET. Expected: The request list.
8. **Debug** — Show: Investigation 1. Click: Debugging → The City column is empty. Highlight: card 3. Explain: A silent typo. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the transformer. Explain: Initials and filters. Expected: The prompt with your code.

**Closing takeaway.** We can read any JSON now. Next, we'll build a weather dashboard from a real public API.

**Optional extension.** Show the larger dataset: todos with Yes and No.

## Complete project lesson (21 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll explore an unfamiliar JSON response with Apps Script and turn it into clean spreadsheet records with a mapping sheet.
- Problem: API responses are nested and full of fields nobody needs. People guess at field names, copy the wrong ones, and end up with text where numbers should be.
- Who uses it: Analysts and developers who receive JSON from an API and need tidy spreadsheet records from it.

### Architecture — Learn tab, about 2 min

- Click the Fetch the JSON stage: Checked status and JSON, as in Project 61.
- Click the Explore the paths stage: Every leaf path with a type and an example.
- Click the Read the mapping stage: Checked before the request.
- Click the Transform and write stage: One row per record.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Mapping sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.
- Data: Run setupTransform() once: it creates Transform Settings for https://jsonplaceholder.typicode.com/users and a four-row Mapping.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the settings: Open Transform Settings and Mapping. Expected: Which path holds the latitude?
- Step 2 — Explore the paths: Write collectPaths(). Click Check Step: it runs exploreJson. Expected: JSON Paths lists 15 paths.
- Step 3 — One row per record: Write transformRecord(). Click Check Step: it transforms with text-only mapping rows. Expected: Names and emails.
- Step 4 — Transforms: Write applyTransform(). Click Check Step. Expected: Domains, capitals and numbers.

### Code explanation — Code tab, about 4 min

- Card 1 One checked request (Code.gs lines 137–144): Both menu items depend on the response being real JSON; checking it once in a helper keeps them consistent.
- Card 2 Walking the JSON (Code.gs lines 70–81): Reading raw JSON by eye is slow and error-prone. A list of paths is exactly what the mapping needs.
- Card 3 The mapping is checked first (Code.gs lines 57–65): transformJson() reads the mapping before calling the API, so a typo costs no request and changes no data.
- Card 4 Named transforms (Code.gs lines 106–119): APIs send numbers as text and flags as true/false; the sheet needs values people can sort, filter and calculate with.
- Card 5 Transform: mapping first, then the request (Code.gs lines 33–39): The order means a bad mapping never triggers a request and never clears the output sheet.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Explore paths writes 15 paths from JSONPlaceholder's /users into JSON Paths, from id to company.bs. Transform records uses four mapping rows and writes a Contacts sheet: name, email domain, the city in capitals and the latitude as a number.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Contacts is right — Four transforms.
- Explore lists 15 paths — In order of first appearance.
- One GET per run — No extra calls.
- An unknown transform stops before any request — Fail fast.

### Debugging — Debug tab, about 2 min

- Open The City column is empty. Scenario: After someone retyped the mapping, Contacts still has five people but no cities. There is no error.
- Click Run the Broken Application. Actual: C2 to C6 are empty
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Copy paths from JSON Paths instead of typing them.

### Independent extension — Overview tab, about 1 min

- Lists become rows: Add an Explode Path setting: when a record holds a list (for example a list of items), write one row per list item, repeating the record's other mapped fields.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupTransform, exploreJson and transformJson, and allow access.
6. Add a mapping row from JSON Paths and transform again.

## Publication resources

**Video title:** Google Apps Script Tutorial — Explore and Transform JSON into Google Sheets

**Alternative title:** Turn Nested JSON into Clean Spreadsheet Rows with Apps Script (Paths and Mappings)

**Thumbnail concept:** A JSON tree with highlighted paths, arrows into neat columns, text "JSON → Rows".

**YouTube description:**

```text
A two-step tool for unfamiliar JSON. Explore lists every field path in the first records of an API response, with its type and an example, so you can see the shape of the data before you use it. Transform reads a Mapping sheet (Title | Path | Transform) and turns each record into a clean row: numbers become numbers, email addresses become domains, true and false become Yes and No. The practice API is JSONPlaceholder, a free fake REST API with fictional data that needs no key.

In this lesson you will:
• Explore JSON paths
• Map fields to columns
• Convert values safely
• Check mappings first

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/62-json-data-transformation-tool/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/07-external-apis/project-062-json-data-transformation-tool

Chapters (add timestamps after recording):
00:00 Nested JSON
00:00 Fetching once
00:00 Walking the tree
00:00 Paths, types, examples
00:00 A mapping sheet
00:00 Named transforms
00:00 Checking first
00:00 Debug a silent typo
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: JSON Data Exploration and Transformation Tool. API responses are nested and full of fields nobody needs. In about 9 minutes you will explore JSON paths and check mappings first. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/62-json-data-transformation-tool/ #GoogleAppsScript #Automation
```

