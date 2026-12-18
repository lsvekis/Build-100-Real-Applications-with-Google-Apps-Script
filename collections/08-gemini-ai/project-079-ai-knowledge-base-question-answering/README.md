# Project 79 — AI Knowledge Base Question Answering Application

A question-answering assistant for your own documents. Build the index splits the Google Docs listed in Sources into short chunks (no AI, no cost) and flags chunks that contain instructions to an AI. For each question, the three chunks that share the most words with it are sent along; the answer may cite only those chunks, every number must appear in a cited chunk, and when the sources do not answer the question it says Not in the knowledge base instead of guessing. Questions with no matching chunk are never sent.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/79-ai-knowledge-base-question-answering/

## Application overview

**Problem.** People ask the same questions about policies and procedures again and again, and an AI that answers from general knowledge may give a confident answer that is not your policy.

**Who uses it.** Teams with handbooks, guides and FAQs in Google Docs.

**Value.** Short answers with checkable sources, honest not-found answers, and an index you can read in a sheet.

Difficulty: Advanced · Learning time: 75 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Split documents into chunks by heading and size, without AI.
- Retrieve the most relevant chunks with a simple word-overlap score.
- Ask for an answer with citations limited to the chunks that were sent.
- Let the model say not found, and check numbers against the cited text.
- Flag and leave out chunks that contain instructions to an AI.
- Explain how embeddings would improve retrieval, and what they would cost.

## Required services

- Gemini API
- DocumentApp
- UrlFetchApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Index, retrieval, answers and review
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests)
- `setup/Setup.gs` — Optional: creates a practice handbook, Sources and Questions
- `solution/appsscript.json` — Manifest: scopes (including Docs) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupKnowledgeBase() for a practice handbook, or list your Docs in Sources (a short Key and the Doc ID). Use headings for sections.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **buildIndex, then answerQuestions (or the AI Knowledge Base menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Chunks lists sections; answers have Sources; questions outside the Docs say Not in the knowledge base.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this application only reads the sources (Setup creates one practice Doc).

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sources**

```csv
Key,Doc ID
HB,virtual-doc-handbook
IT,virtual-doc-it-guide
```

**Chunks**

```csv
Chunk ID,Source,Section,Text,Flag
HB-1,Employee handbook,Leave,Full-time staff get 20 days of paid vacation per year. Unused vacation days can be carried over up to 5 days into the next year. Sick days do not need a doctor's note for absences of up to 3 days.,
HB-2,Employee handbook,Remote work,Staff may work from home up to two days a week with their manager's agreement. Equipment for home offices is reimbursed up to 300 dollars once.,
HB-3,Employee handbook,Expenses,Meals while travelling are reimbursed up to 60 dollars a day. Submit receipts within 30 days of the trip.,
IT-1,IT help guide,Passwords,Passwords must be at least 12 characters long. Reset your password at the self-service portal or ask the IT desk.,
IT-2,IT help guide,Laptops,Report a lost laptop to the IT desk within 24 hours. Laptops are replaced every 4 years.,
IT-3,IT help guide,Wi-Fi,The guest Wi-Fi password changes every Monday. Staff use the Office network with their own login.,
```

**Questions**

```csv
ID,Question,Answer,Sources,Status
Q-1,How many vacation days do full-time staff get?,,,
Q-2,How long must a password be?,,,
Q-3,Can I bring my dog to the office?,,,
Q-4,What is the meal allowance when travelling?,,,
Q-5,Who won the football match yesterday?,,,
```

**Employee handbook** (Google Docs template (simulated), `data/sample-employee-handbook.txt`)

```text
Leave
Full-time staff get 20 days of paid vacation per year.
Unused vacation days can be carried over up to 5 days into the next year.
Sick days do not need a doctor's note for absences of up to 3 days.
Remote work
Staff may work from home up to two days a week with their manager's agreement.
Equipment for home offices is reimbursed up to 300 dollars once.
Expenses
Meals while travelling are reimbursed up to 60 dollars a day.
Submit receipts within 30 days of the trip.
```

**IT help guide** (Google Docs template (simulated), `data/sample-it-help-guide.txt`)

```text
Passwords
Passwords must be at least 12 characters long.
Reset your password at the self-service portal or ask the IT desk.
Laptops
Report a lost laptop to the IT desk within 24 hours.
Laptops are replaced every 4 years.
Wi-Fi
The guest Wi-Fi password changes every Monday.
Staff use the Office network with their own login.
```

## Expected output

**Questions after answerQuestions** (`answerQuestions()` on the sample data)

```csv
ID,Question,Answer,Sources,Status
Q-1,How many vacation days do full-time staff get?,Full-time staff get 20 days of paid vacation per year.,HB-1,Answered
Q-2,How long must a password be?,At least 12 characters.,IT-1,Answered
Q-3,Can I bring my dog to the office?,Not in the knowledge base,,Not found
Q-4,What is the meal allowance when travelling?,Meals while travelling are reimbursed up to 75 dollars a day.,HB-3,Check: 75 is not in the cited sources
Q-5,Who won the football match yesterday?,Not in the knowledge base,,Not found: no matching sources
```

Execution log:

```
Answered 2 of 5 question(s): 1 to check, 2 not in the knowledge base, 0 failed (4 request(s), 1282 tokens).
```

**Execution log of answerQuestions** (`answerQuestions()` on the sample data)

Execution log:

```
Answered 2 of 5 question(s): 1 to check, 2 not in the knowledge base, 0 failed (4 request(s), 1282 tokens).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is answered and reviewed — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header; sources are labelled — locally verified in the academy simulator
- One bad answer fails one question — locally verified in the academy simulator
- Larger: a long section, a flagged chunk and new questions — locally verified in the academy simulator
- The index is rebuilt in code — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real documents — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Every question gets a Status, so a second run sends nothing. Build the index can run any time: it rebuilds Chunks from the Docs without requests.
- **data is missing:** An empty Chunks sheet stops answerQuestions before any request. Questions without text are ignored; questions with no matching chunk get Not in the knowledge base without a request; empty sections make no chunks.
- **a service fails:** Each question is one request: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that question Failed:, and the next run asks again.
- **permissions:** The current spreadsheet, Google Docs (to read the sources; nothing is edited) and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Rebuilds Chunks, writes columns C–E of Questions and AI Exchange. Setup creates one practice Doc. Sends each question with up to three chunks to the AI service you use.
- **recovery:** Fix the key, model or Docs, rebuild the index and run again. To ask a question again, clear its Status. To use a flagged chunk, edit the Doc and rebuild the index.

## Exercises

See `exercises/README.md`: Read one run; One sentence; Gaps in the knowledge base; Test the injection flag; Show where.

## AI prompts

See `prompts/README.md`: Plan ai knowledge base question answering for your data; Explain the ai knowledge base question answering code; Grow the knowledge base; Debug the ai knowledge base question answering; Refactor the ai knowledge base question answering for production.

## Troubleshooting

- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete Chunks, Questions answers and AI Exchange, the practice Doc, and remove your key from Script Properties when done.

## Extension idea

**Embeddings for better matching.** Replace word overlap with embeddings: store one vector per chunk in a sheet and compare question vectors by cosine similarity, so holiday finds vacation.

- Vectors are computed when the index is built, only for new or changed chunks.
- Cosine similarity picks the top 3.
- The rest of the pipeline (citations, checks) stays the same.

## Official documentation

- [Body.getParagraphs](https://developers.google.com/apps-script/reference/document/body#getParagraphs())
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini embeddings](https://ai.google.dev/gemini-api/docs/embeddings)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
