# Project 41 — Automated Google Form Builder

A form factory in a spreadsheet: each row of a Questions sheet becomes a Google Forms question, with its type, choices, scale, help text and required flag. Every row is checked and explained first; the form is built only when all of them pass, and its ID is written back so it is built exactly once.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/41-automated-google-form-builder/

## Application overview

**Problem.** Building a long survey by clicking in the Forms editor is slow, easy to get wrong, and impossible to review. Two people end up with two slightly different copies of the same form.

**Who uses it.** Trainers, HR and operations teams, teachers and anyone who builds the same kind of form again and again.

**Value.** Questions live in a table that anyone can review, copy and reuse; the form is built in seconds and matches the table exactly.

Difficulty: Intermediate · Learning time: 50 min · Video: 8 min quick / 20 min complete

## Learning objectives

- Describe a form as data: one row per question with type, choices, required flag and help text.
- Map the words people type to Google Forms item types with a lookup object.
- Validate every question and explain each problem before anything is created.
- Create a form and add text, choice, scale, date and section items with FormApp.
- Write the form's ID back to the sheet so a second run never builds a copy.

## Required services

- FormApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Checks, item types and the builder
- `solution/Tests.gs` — Unit tests for types, choices, scales and checks
- `setup/Setup.gs` — Optional: creates the sheets with a three-question survey
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.
2. Prepare the data: Run setupFormBuilder() once: it creates Form Settings and Questions with a three-question practice survey. Replace them with your own questions when you are ready.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewForm, then buildForm (or use the Form Builder menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Form Preview says OK on every row; Form Settings has a Form ID and links; the form opens from the Edit URL.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Form Settings**

```csv
Setting,Value
Title,Customer Feedback Survey
Description,Tell us how we're doing. It takes about two minutes.
Confirmation Message,Thank you! Your answers help us improve.
Collect Email,No
Form ID,
Edit URL,
Published URL,
```

**Questions**

```csv
Question,Type,Choices,Required,Help Text
About you,Section,,,A few quick questions first.
Your name,Short answer,,Yes,
How did you hear about us?,Multiple choice,Search; Friend; Social media; Event,Yes,
Which products do you use?,Checkboxes,Billing; Scheduling; Reports,No,Choose all that apply.
How satisfied are you overall?,Linear scale,1-5,Yes,"1 = not at all, 5 = very"
Best day to contact you,Dropdown,Monday; Tuesday; Wednesday; Thursday; Friday,No,
Anything else?,Paragraph,,No,
```

## Expected output

**Form Preview after previewForm** (`previewForm()` on the sample data)

```csv
#,Question,Type,Choices,Required,Check
1,About you,SECTION_HEADER,,No,OK
2,Your name,TEXT,,Yes,OK
3,How did you hear about us?,MULTIPLE_CHOICE,Search / Friend / Social media / Event,Yes,OK
4,Which products do you use?,CHECKBOX,Billing / Scheduling / Reports,No,OK
5,How satisfied are you overall?,SCALE,1-5,Yes,OK
6,Best day to contact you,LIST,Monday / Tuesday / Wednesday / Thursday / Friday,No,OK
7,Anything else?,PARAGRAPH_TEXT,,No,OK
```

Execution log:

```
"Customer Feedback Survey": 7 question(s) ready, 0 with problems. Nothing was created.
```

**Execution log of buildForm** (`buildForm()` on the sample data)

Execution log:

```
Built "Customer Feedback Survey" with 7 item(s): https://docs.google.com/forms/d/virtual-form-0001/edit
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview explains every question — locally verified in the academy simulator
- The form matches the table — locally verified in the academy simulator
- Building twice makes one form — locally verified in the academy simulator
- Invalid questions stop the build — locally verified in the academy simulator
- The preview lists every problem — locally verified in the academy simulator
- Larger data: spaces, capitals, lines, a date and 0–10 — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Forms: build a practice survey — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Form ID in Form Settings means a second run only logs the existing form; Form Log shows every form built.
- **data is missing:** Missing sheets or columns, an empty title, unknown types, too few or repeated choices, invalid scales and repeated or empty questions are reported; the build stops before anything is created.
- **a service fails:** If Forms fails part-way, the form may exist without Form ID in the sheet. Check Drive for the title and paste its ID into Form Settings before running again.
- **permissions:** The current spreadsheet and Google Forms (https://www.googleapis.com/auth/forms) to create the form.
- **resources created or modified:** Writes Form Preview, Form Log and three cells of Form Settings; creates one form. Never deletes or shares forms.
- **recovery:** To rebuild, delete the form in Google Drive yourself and clear Form ID, Edit URL and Published URL.

## Exercises

See `exercises/README.md`: Read the builder; Rating means scale; Question summary; Choices on separate lines; Build it closed.

## AI prompts

See `prompts/README.md`: Plan form builder for your data; Explain the form builder code; Grow the form builder; Debug the form builder; Refactor the form builder for production.

## Troubleshooting

- **Fix N question(s) first …** — Open Form Preview: each row says what is wrong. Fix the table and run again.
- **Already built: form …** — That is the protection against duplicates. Clear Form ID, Edit URL and Published URL to build a new form on purpose.
- **Script function not found: previewForm** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the practice form in Google Drive and clear Form ID, Edit URL and Published URL in Form Settings.

## Extension idea

**Quiz mode.** Add a Correct Answer and Points column. When Form Settings says Quiz: Yes, the form is built as a quiz and multiple-choice questions get their correct answer and points.

- Form.setIsQuiz(true) when Quiz is Yes.
- Choices created with createChoice(value, isCorrect).
- Points with setPoints().
- The correct answer must be one of the choices; otherwise the preview reports it.

## Official documentation

- [FormApp.create()](https://developers.google.com/apps-script/reference/forms/form-app#create(String))
- [Form class](https://developers.google.com/apps-script/reference/forms/form)
- [ScaleItem.setBounds()](https://developers.google.com/apps-script/reference/forms/scale-item#setBounds(Integer,Integer))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
