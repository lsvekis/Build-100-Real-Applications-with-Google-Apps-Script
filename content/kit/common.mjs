// Shared builders for authored lesson content. Each project still supplies its own specifics;
// these only remove repeated boilerplate (manifest, test helpers, install and prompt scaffolds).

export const TEST_HELPERS = `
function test_(name, fn) {
  try {
    fn();
    console.log("PASS " + name);
    return true;
  } catch (e) {
    console.log("FAIL " + name + ": " + e.message);
    return false;
  }
}

function assertEqual_(actual, expected) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error("expected " + b + " but got " + a);
  }
}
`;

const AUTH = "The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show \"Google hasn't verified this app\"; choose Advanced, then Go to (your project name), because you are the developer of this script.";
const SCOPE_CURRENT = "View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.";

/** Install guide for a container-bound Sheets script. */
export function boundInstall({ files, data, run, verify, troubleshoot, reset, scriptProperties = "None.", extraPermissions = [] }) {
  return {
    projectType: "Container-bound script (created from the Google Sheet with Extensions → Apps Script).",
    files, data,
    resourceIds: "None. The script uses the spreadsheet it is bound to.",
    scriptProperties, advancedServices: "None.", run,
    permissions: [SCOPE_CURRENT, ...extraPermissions],
    authorization: AUTH, verify,
    troubleshoot: troubleshoot.concat([{ problem: "Script function not found: " + run, fix: "Save the project (Ctrl+S / Cmd+S) and choose " + run + " in the function menu before clicking Run." }]),
    reset,
  };
}

const SCOPE_DOCS = "See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.";
const SCOPE_DRIVE = "See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.";
const SCOPE_SHEETS = "See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).";

/**
 * Install guide for a Sheets-bound script that also creates Google Docs and Drive files.
 * Removing @OnlyCurrentDoc is required, because the script opens documents other than its spreadsheet.
 */
export function docsInstall({ files, data, run, verify, troubleshoot, reset, resourceIds, scriptProperties, drive = true }) {
  return {
    projectType: "Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs" + (drive ? " and Drive files" : "") + ".",
    files, data,
    resourceIds: resourceIds || "The setup function creates the template document and output folder in your Drive and stores their IDs in Script Properties. You can paste your own IDs there instead.",
    scriptProperties: scriptProperties || "Set by the setup function (see Configuration).", advancedServices: "None.", run,
    permissions: [SCOPE_SHEETS, SCOPE_DOCS].concat(drive ? [SCOPE_DRIVE] : []),
    authorization: AUTH + " Because the script opens other files, Google lists Docs" + (drive ? " and Drive" : "") + " access. Read the list before you allow it.",
    verify,
    troubleshoot: troubleshoot.concat([
      { problem: "Exception: No item with the given ID could be found…", fix: "The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit)." },
      { problem: "Script function not found: " + run, fix: "Save the project (Ctrl+S / Cmd+S) and choose " + run + " in the function menu before clicking Run." },
    ]),
    reset,
  };
}

/** Real-Workspace recording steps for a bound Sheets script. */
export function realSteps(sheet, run, inspect) {
  return ["Create a Google Sheet.", "Paste the provided CSV data into a tab named " + sheet + ".", "Open Extensions → Apps Script.", "Paste the complete source files (Code.gs first).", "Save the project.", "Select " + run + " in the function menu.", "Click Run.", "Complete the required authorization.", "Return to Google Sheets.", inspect];
}

/**
 * The five standard prompt kinds, filled with project specifics.
 * s: { app, goal, data, planVars, planTask, focus, modifyVars, modifyTask, symptom, constraints }
 */
export function prompts(s) {
  return [
    { kind: "plan", title: "Plan " + s.app.toLowerCase() + " for your data", objective: "Turn the need into requirements, examples and acceptance criteria before any code exists.", when: "Before you build a similar tool for your own spreadsheet.", vars: s.planVars,
      task: s.planTask + "\n\nBefore writing any code, help me plan it:\n1. List the requirements, including how blank, invalid and unexpected values are handled.\n2. Show a small example input table and the exact output table it should produce.\n3. Name the Apps Script services and methods needed and why each is needed.\n4. Describe the processing stages from input to output.\n5. Write 5 acceptance criteria I can check by hand.",
      deliverables: ["Requirements list", "Example input and output tables", "Services and methods with reasons", "Processing stages", "Five acceptance criteria"],
      verify: ["Every method named exists in the official Apps Script reference.", "The plan says what happens to invalid input and when the input sheet is missing.", "The example output can be worked out by hand from the example input."],
      followUp: "Turn each acceptance criterion into a test case with input rows and expected output." },
    { kind: "understand", title: "Explain the " + s.app.toLowerCase() + " code", objective: "Get a beginner-friendly explanation of the actual source, checked against the lesson walkthrough.", when: "When a line of the code is unclear.", vars: { FOCUS: s.focus },
      task: "Explain this Google Apps Script to a beginner. Focus on {{FOCUS}}.\n\n[CURRENT SOURCE CODE]\n\nFor each section explain what it does, what data goes in, what comes out and which Apps Script or JavaScript feature it uses. Use this sample data to show the actual values at each step:\n\n[CURRENT DATASET]",
      deliverables: ["Section-by-section explanation", "Actual values for the sample data at each step", "The one line most likely to break and why"],
      verify: ["The values match what the lesson's Step Through Example shows.", "No method is described that is not in the code.", "Ask a follow-up about any step that skips over a line."],
      followUp: "Ask it to quiz you with three prediction questions about this code, then check your answers by running the lesson." },
    { kind: "modify", title: s.modifyTitle || "Extend the " + s.app.toLowerCase(), objective: "Direct AI to implement a new requirement while preserving existing behavior.", when: s.modifyWhen || "When you need a new rule or output.", vars: s.modifyVars,
      task: "Act as a professional Google Apps Script developer. Review this application:\n\n[CURRENT SOURCE CODE]\n\nSample spreadsheet data:\n\n[CURRENT DATASET]\n\n" + s.modifyTask + "\n\nBefore writing code:\n1. Explain the required changes.\n2. Identify which functions change.\n3. Keep every existing output identical for the sample data.\n4. Show the complete updated code.\n5. Give the expected output for the sample data so I can verify it.",
      deliverables: ["Change plan", "Complete updated code", "Expected output for the sample data", "A new test for the new behavior"],
      verify: ["Run the lesson tests: all existing tests still pass.", "The new output matches the expected values it gave you.", "It did not add services or permissions you did not ask for."],
      followUp: "Ask for a test in Tests.gs that fails on the old code and passes on the new code." },
    { kind: "debug", title: "Debug the " + s.app.toLowerCase(), objective: "Investigate an error or wrong result with evidence instead of guessing.", when: "When the run throws or the output looks wrong.", vars: { SYMPTOM: s.symptom },
      task: "My Google Apps Script has a problem: {{SYMPTOM}}.\n\nCode:\n[CURRENT SOURCE CODE]\n\nData:\n[CURRENT DATASET]\n\nExecution errors and log:\n[EXECUTION ERRORS]\n\nDo not rewrite the whole program. First list the possible causes ranked by likelihood with the evidence for each, then tell me exactly what to log or check to confirm the cause. Then propose the smallest fix and a test case that would have caught it.",
      deliverables: ["Ranked causes with evidence", "What to log to confirm", "Smallest fix", "Regression test"],
      verify: ["The fix changes as little as possible.", "The regression test fails before the fix and passes after it.", "The explanation matches the actual error text."],
      followUp: "Ask how to make the error message itself clearer for the next person who sees it." },
    { kind: "refactor", title: "Refactor the " + s.app.toLowerCase() + " for production", objective: "Improve maintainability, safety and testability without changing results.", when: "Before you use it on a shared, real spreadsheet.", vars: { CONSTRAINTS: s.constraints },
      task: "Refactor this Apps Script for production use.\n\n[CURRENT SOURCE CODE]\n\nConstraints: {{CONSTRAINTS}}.\n\nGoals: keep configuration in one constant object; keep pure calculation functions separate from spreadsheet reads and writes so they can be unit tested; report skipped or invalid rows; never change cells the script does not own; keep one getValues() and one setValues() per sheet; add clear error messages.\n\nReturn the refactored code, a list of every behavior change (there should be none for valid data), and unit tests for the pure functions.",
      deliverables: ["Refactored code", "List of behavior changes", "Unit tests"],
      verify: ["Outputs for the sample data are identical before and after.", "All lesson tests pass.", "No new permissions or services were added."],
      followUp: "Ask which part of the refactored code is still hardest to test, and why." },
  ];
}

const SCOPE_DRIVE_RO = "See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.";
const SCOPE_CURRENT_EXPLICIT = "View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.";

/**
 * Install guide for a Sheets-bound script that works with Google Drive files and folders.
 * readOnly: appsscript.json declares spreadsheets.currentonly + drive.readonly explicitly.
 * advanced: the advanced Drive service (v3) is enabled in appsscript.json.
 */
export function driveInstall({ files, data, run, verify, troubleshoot, reset, resourceIds, scriptProperties, readOnly = false, advanced = false }) {
  return {
    projectType: "Container-bound script (created from the Google Sheet with Extensions → Apps Script) that " + (readOnly ? "reads Google Drive without changing it" : "works with Google Drive files and folders") + ".",
    files, data,
    resourceIds: resourceIds || "The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.",
    scriptProperties: scriptProperties || "Set by the setup function (see Configuration).",
    advancedServices: advanced ? "Drive API (advanced service, version v3). In the editor choose Services (+), select Drive API, keep the identifier Drive and the version v3, and click Add. The provided appsscript.json already lists it under dependencies.enabledAdvancedServices." : "None.",
    run,
    permissions: readOnly ? [SCOPE_CURRENT_EXPLICIT, SCOPE_DRIVE_RO] : [SCOPE_SHEETS, "See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files."],
    authorization: AUTH + (readOnly ? " Because appsscript.json lists the scopes, Google asks only for read-only Drive access." : " Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first."),
    verify,
    troubleshoot: troubleshoot.concat([
      { problem: "Exception: No item with the given ID could be found…", fix: "The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/)." },
      { problem: "Script function not found: " + run, fix: "Save the project (Ctrl+S / Cmd+S) and choose " + run + " in the function menu before clicking Run." },
    ].concat(readOnly ? [{ problem: "The script asks for more access than read-only Drive", fix: "Check that appsscript.json in the editor (Project Settings → Show \"appsscript.json\" manifest file) contains the oauthScopes list from the lesson." }] : [])),
    reset,
  };
}

const SCOPE_GMAIL = "Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.";

/** Install guide for a container-bound script that uses GmailApp (draft-first). */
export function gmailInstall({ files, data, run, verify, troubleshoot, reset, resourceIds, scriptProperties, drive = false, sends = false }) {
  return {
    projectType: "Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts" + (drive ? " and saves files to Google Drive" : "") + ".",
    files, data,
    resourceIds: resourceIds || "None. The script works with the Gmail account of the person who runs it.",
    scriptProperties: scriptProperties || "None.",
    advancedServices: "None.",
    run,
    permissions: [SCOPE_SHEETS, SCOPE_GMAIL].concat(drive ? [SCOPE_DRIVE] : []),
    authorization: AUTH + " Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.",
    verify,
    troubleshoot: troubleshoot.concat([
      { problem: "Exception: Invalid email: …", fix: "A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft." },
      { problem: "Service invoked too many times for one day: gmail", fix: "Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day." },
      { problem: "Script function not found: " + run, fix: "Save the project (Ctrl+S / Cmd+S) and choose " + run + " in the function menu before clicking Run." },
    ]),
    reset,
  };
}

/** Returns src with the bodies of the named functions replaced (for Build tab stages). */
export function stubFunctions(src, stubs) {
  let s = src;
  Object.entries(stubs).forEach(([name, body]) => {
    const m = new RegExp("\\nfunction " + name + "\\([^)]*\\) \\{").exec(s);
    if (!m) throw new Error("stubFunctions: no function " + name);
    let i = m.index + m[0].length, depth = 1, ins = null;
    while (depth) {
      const ch = s[i];
      if (ins) { if (ch === "\\") i++; else if (ch === ins) ins = null; }
      else if (ch === '"' || ch === "'" || ch === "`") ins = ch;
      else if (ch === "/" && s[i + 1] === "/") { i = s.indexOf("\n", i) - 1; }
      else if (ch === "/" && s[i + 1] !== "/" && /[(,=:[!&|?{};]\s*$/.test(s.slice(Math.max(0, i - 20), i))) { // regex literal
        i++; let cls = false; while (s[i] !== "/" || cls) { if (s[i] === "\\") i++; else if (s[i] === "[") cls = true; else if (s[i] === "]") cls = false; i++; }
      }
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      i++;
    }
    s = s.slice(0, m.index + m[0].length) + "\n" + body.replace(/\s+$/, "") + "\n" + s.slice(i - 1);
  });
  return s;
}

const SCOPE_FORMS = "View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.";
const SCOPE_CALENDAR = "See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.";
const SCOPE_TASKS = "Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.";
const SCOPE_TRIGGERS = "Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.";
const SCOPE_DOCS_FULL = "See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.";

/** Install guide for Forms, Calendar and Tasks projects (container-bound to a Google Sheet). */
export function workInstall({ files, data, run, verify, troubleshoot, reset, resourceIds, scriptProperties, forms = false, calendar = false, tasks = false, gmail = false, drive = false, docs = false, triggers = false }) {
  const what = [forms && "Google Forms", calendar && "Google Calendar", tasks && "Google Tasks", gmail && "Gmail drafts", drive && "Google Drive", docs && "Google Docs"].filter(Boolean);
  return {
    projectType: "Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with " + what.join(", ").replace(/, ([^,]*)$/, " and $1") + ".",
    files, data,
    resourceIds: resourceIds || "None. The script works with the account of the person who runs it.",
    scriptProperties: scriptProperties || "None.",
    advancedServices: tasks ? "Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks." : "None.",
    run,
    permissions: [SCOPE_SHEETS].concat(forms ? [SCOPE_FORMS] : [], calendar ? [SCOPE_CALENDAR] : [], tasks ? [SCOPE_TASKS] : [], gmail ? [SCOPE_GMAIL] : [], drive ? [SCOPE_DRIVE] : [], docs ? [SCOPE_DOCS_FULL] : [], triggers ? [SCOPE_TRIGGERS] : []),
    authorization: AUTH + " Use a test account or a test calendar and form first." + (calendar ? " Events are created without invitations; guests are only notified if you later choose to in Google Calendar." : "") + (gmail ? " Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself." : ""),
    verify,
    troubleshoot: troubleshoot.concat([
      { problem: "Script function not found: " + run.split(/[ ,]/)[0], fix: "Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run." },
    ].concat(tasks ? [{ problem: "ReferenceError: \"Tasks\" is not defined", fix: "Add the Google Tasks API under Services in the editor (identifier Tasks), then run again." }] : [])),
    reset,
  };
}

const SCOPE_EMAIL = "See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().";
const SCOPE_UI = "Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.";
/**
 * Install guide for Collection 6: a Sheets-bound script with menus, sidebars, dialogs or a doGet() web app.
 * webApp: { executeAs: "me" | "user", access: "…", notes } adds the deployment section.
 */
export function webInstall({ files, data, run, verify, troubleshoot, reset, webApp = null, ui = true, email = false, scriptProperties = "None.", extraPermissions = [] }) {
  const deployment = webApp ? {
    steps: [
      "Save the project, then click Deploy → New deployment.",
      "Click the gear next to Select type and choose Web app.",
      "Description: for example \"First version\".",
      "Execute as: " + (webApp.executeAs === "user" ? "User accessing the web app (each person authorizes with their own account)." : "Me (the script runs with your permissions; visitors never see the spreadsheet itself)."),
      "Who has access: " + (webApp.access || "Only myself while you test; later Anyone within your organization."),
      "Click Deploy, authorize, and copy the Web app URL ending in /exec.",
    ],
    executeAs: webApp.executeAs === "user"
      ? "User accessing the web app: the code runs as each visitor, so they need access to the spreadsheet and Session.getActiveUser() always returns their address."
      : "Me: the code runs as you, so visitors can only do what the server functions allow. Session.getActiveUser() returns a visitor's address only when they are in the same Google Workspace domain; otherwise it is empty, so the app treats an empty address as \"not signed in\".",
    access: webApp.access || "Only myself, Anyone within your organization, Anyone with a Google account or Anyone. Choose the smallest group that needs the app.",
    testing: "Deploy → Test deployments gives a URL ending in /dev that always runs your latest saved code. Only people with edit access to the script can open it. Use it while you develop; share only the /exec URL.",
    updating: "Saving code does not change the /exec URL's version. Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy publishes your changes and keeps the same URL.",
    security: "Every server function a page can call with google.script.run is reachable by anyone who can open the app, so each one checks its inputs and the user's permission itself; functions whose names end in _ cannot be called from the browser. Never put secrets in HTML files. " + (webApp.notes || ""),
  } : null;
  return {
    projectType: webApp ? "Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app." : "Container-bound script (created from the Google Sheet with Extensions → Apps Script).",
    files, data,
    resourceIds: "None. The script uses the spreadsheet it is bound to.",
    scriptProperties, advancedServices: "None.", run,
    permissions: [SCOPE_CURRENT_EXPLICIT].concat(ui ? [SCOPE_UI] : [], email ? [SCOPE_EMAIL] : [], extraPermissions),
    authorization: AUTH,
    verify,
    troubleshoot: troubleshoot.concat([
      { problem: "Script function not found", fix: "Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html." },
    ]),
    reset,
    deployment,
  };
}

const SCOPE_EXTERNAL = "Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.";
/**
 * Install guide for Collection 7: a Sheets-bound script that calls external HTTP APIs with UrlFetchApp.
 * apis: [{ name, docs, endpoint, key: "none" | text, terms }] describes each service, checked on CHECKED.
 */
export const API_CHECKED = "17 December 2026";
export function apiInstall({ files, data, run, verify, troubleshoot, reset, apis = [], triggers = false, scriptProperties = "None." }) {
  return {
    projectType: "Container-bound script (Extensions → Apps Script in the Google Sheet) that calls external APIs with UrlFetchApp.",
    files, data,
    resourceIds: "None. The script uses the spreadsheet it is bound to.",
    scriptProperties, advancedServices: "None.", run,
    permissions: [SCOPE_CURRENT_EXPLICIT, SCOPE_EXTERNAL].concat(triggers ? [SCOPE_TRIGGERS] : []),
    authorization: AUTH + " The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.",
    externalApis: apis.map(a => ({ name: a.name, docs: a.docs, endpoint: a.endpoint, key: a.key || "No API key is needed.", terms: (a.terms || "Read the provider's terms before relying on it.") + " Checked on " + API_CHECKED + "; free access, limits and terms can change, so check the documentation again before you depend on it." })),
    verify,
    troubleshoot: troubleshoot.concat([
      { problem: "Exception: Request failed for … returned code 429", fix: "The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68)." },
      { problem: "Exception: Address unavailable / DNS error", fix: "Check the address for typos and that the service still exists at that address; the documentation link above shows the current one." },
      { problem: "Exception: … not allowed by the urlFetchWhitelist", fix: "Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing." },
      { problem: "Script function not found", fix: "Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run." },
    ]),
    reset,
  };
}
