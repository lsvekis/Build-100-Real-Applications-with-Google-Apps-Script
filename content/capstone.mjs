// Project 100: the thirteen parts of a professional Apps Script application.
// Used by the capstone builder page (data/capstone.json) and to write the
// reference capstone's CAPSTONE.md. The reference text describes Expense
// Claims, the fully implemented application in Project 100's solution folder.

export const CAPSTONE_REFERENCE = {
  name: "Expense claims",
  folder: "collections/10-professional-capstones/project-100-build-your-own-application/",
};

export const CAPSTONE_SECTIONS = [
  {
    id: "problem", title: "Problem definition",
    why: "A clear problem keeps the application small and lets you prove it helps.",
    fields: [
      { id: "problem", label: "The problem, in two or three sentences", hint: "What is slow, error-prone or invisible today, and for whom?" },
      { id: "users", label: "Who uses it and how often", hint: "Roles, number of people, how often they use it." },
      { id: "success", label: "How you will know it helps", hint: "A measurable result, for example time saved or errors avoided." },
    ],
    checks: ["The problem is described without naming a technology", "The users are named by their roles", "Success can be measured"],
    reference: {
      problem: "Employees email receipts and amounts to finance. Claims arrive in different formats, limits are checked by hand, some claims are paid twice, and nobody can see a claim's status without asking.",
      users: "About 40 employees submit a few claims a month; two approvers in finance decide claims every day.",
      success: "Every claim is in one sheet with a status; no claim breaks the policy or is decided by its own author; finance stops re-typing claims (about 2 hours a week).",
    },
  },
  {
    id: "requirements", title: "Requirements",
    why: "Requirements turn the problem into behaviour you can test.",
    fields: [
      { id: "must", label: "Must have (one per line)", hint: "Each line is something a tester could check." },
      { id: "wont", label: "Will not do (one per line)", hint: "What is out of scope, so the application stays small and safe." },
      { id: "acceptance", label: "Acceptance criteria (one per line)", hint: "Given … when … then …, using your sample data." },
    ],
    checks: ["Every must-have can be tested", "Out-of-scope items are listed", "Acceptance criteria use sample data"],
    reference: {
      must: "Employees submit a claim with date, category, amount, description and a receipt link.\nThe Policy sheet's limits and receipt amounts are checked on the server.\nA double click or retry never creates a second claim.\nOnly approvers decide claims, never their own.\nA rejection needs a note.\nEach decision prepares an email draft to the employee.\nEvery submission and decision is in the Audit Log.",
      wont: "Pay claims or connect to the bank.\nSend email automatically.\nStore receipt images (people link to a file they already keep).\nLet employees edit the sheet directly.",
      acceptance: "Given the sample data, when I submit Meals 18.50 for 2026-03-12, then C-6 is Submitted.\nGiven Meals is limited to 60.00, when I submit 75.00, then it is refused with the limit.\nGiven C-1 was submitted by Ana, when I approve it, then C-1 is Approved by me and a draft to Ana exists.\nGiven C-4 is my own claim, when I approve it, then it is refused.",
    },
  },
  {
    id: "architecture", title: "Architecture",
    why: "Naming the parts and how data moves between them shows where each rule lives.",
    fields: [
      { id: "parts", label: "Parts of the application", hint: "For example: web page, server functions, sheets, triggers, external services." },
      { id: "flow", label: "How data moves (one step per line)", hint: "From the first input to the last output." },
    ],
    checks: ["Every rule has one place where it is enforced", "The flow starts with an input and ends with an output", "Side effects (email, files) are named"],
    reference: {
      parts: "Claims.html (the page, text only) → Code.gs server functions (myView, submitClaim, decide) → four sheets (Claims, Policy, Approvers, Audit Log) → Gmail drafts in the owner's mailbox.",
      flow: "The page loads myView(): my claims and, for approvers, the queue.\nsubmitClaim(form) checks the claim against Policy, then under a lock either returns the claim with the same key or appends a new row.\ndecide(id, decision, note) checks the approver and the status under a lock, writes the decision and prepares a draft.\nEvery write adds an Audit Log row.",
    },
  },
  {
    id: "data", title: "Data model",
    why: "Sheets are your database: fixed columns, one row per thing and an ID make everything else simpler.",
    fields: [
      { id: "sheets", label: "Sheets and columns", hint: "Sheet name: Column | Column | … for each sheet." },
      { id: "ids", label: "IDs, keys and statuses", hint: "How rows are identified and which statuses exist." },
    ],
    checks: ["Every record has an ID", "Statuses are a fixed list", "Configuration is in its own sheet, not in code"],
    reference: {
      sheets: "Claims: ID | Submitted | Employee | Spent on | Category | Amount | Description | Receipt | Status | Reviewer | Note | Key\nPolicy: Category | Limit | Receipt over\nApprovers: Email | Name\nAudit Log: Time | User | Action | Claim | Result",
      ids: "IDs are C-1, C-2 … (next after the highest). Key is the form's submission key, used to make submissions idempotent. Status is Submitted, Approved or Rejected.",
    },
  },
  {
    id: "services", title: "Service selection",
    why: "Each service you add brings scopes, quotas and failure modes, so choose the fewest that do the job.",
    fields: [
      { id: "chosen", label: "Services and why each is needed", hint: "Service: what it does here." },
      { id: "rejected", label: "Services you chose not to use, and why", hint: "Shows you considered the alternatives." },
      { id: "scopes", label: "Scopes in appsscript.json", hint: "List each one and what needs it." },
    ],
    checks: ["Every service is needed by a requirement", "Every scope is listed with its reason", "Quotas and limits are noted"],
    reference: {
      chosen: "HtmlService: the web page.\nSpreadsheetApp: the four sheets.\nLockService: one submission or decision at a time.\nSession: who is signed in.\nGmailApp.createDraft: decision emails as drafts.",
      rejected: "Google Forms: no server-side policy checks before a row is written.\nMailApp: it can only send, and this application never sends.\nDrive uploads: receipts stay where people already keep them.",
      scopes: "spreadsheets.currentonly (the bound spreadsheet), https://mail.google.com/ (GmailApp needs this one broad scope; the code only creates drafts), userinfo.email (Session.getActiveUser).",
    },
  },
  {
    id: "implementation", title: "Implementation",
    why: "Build in stages that each run, so you always have something working.",
    fields: [
      { id: "stages", label: "Build stages (one per line)", hint: "Each stage ends with something you can run." },
      { id: "functions", label: "Main functions and what each does", hint: "name(): one line each. End private helpers with _." },
    ],
    checks: ["Each stage can be run and checked", "Configuration lives in one object or sheet", "Functions the page must not call end with _"],
    reference: {
      stages: "1. Sheets and sample data.\n2. claimProblems_ with tests.\n3. submitClaim with the key and the lock.\n4. myView and the page.\n5. decide with approver and own-claim checks, drafts and the audit.",
      functions: "doGet(): serves Claims.html.\nmyView(): the signed-in person's claims and queue.\nsubmitClaim(form): checks and records a claim once per key.\nclaimProblems_(claim, policy, today): every rule a claim breaks.\ndecide(id, decision, note): approves or rejects, prepares a draft.\nnextId_, dayKey_, daysBetween_, readPolicy_, readApprovers_, audit_: helpers.",
    },
  },
  {
    id: "testing", title: "Testing",
    why: "Tests are how you, and the next developer, know the rules still hold after a change.",
    fields: [
      { id: "unit", label: "Unit tests (one per line)", hint: "Pure functions with plain values: no sheets or email." },
      { id: "scenarios", label: "Scenario tests (one per line)", hint: "Whole actions on sample data, with the expected sheet result." },
      { id: "manual", label: "Manual checks in a real test copy", hint: "What you will click through before anyone else uses it." },
    ],
    checks: ["Every rule has a test that fails when the rule is removed", "Running twice is tested", "A test copy with fictional data is used, never real data"],
    reference: {
      unit: "A claim within the rules has no problems.\nUnknown category, over the limit, missing receipt, zero amount, future date and older than 60 days are refused.\nThe next ID follows the highest number.\nApprovers are matched without case.\nDays are counted between date keys.",
      scenarios: "Submitting the same key twice gives one row.\nApproving C-1 writes Approved, the reviewer, a draft and an audit row.\nApproving your own claim is refused.\nRejecting without a note is refused.\nRejecting C-3, which is already Approved, is refused and names who approved it.",
      manual: "Deploy a test copy, submit a claim as yourself, ask a colleague to approve it, read the draft, check the Audit Log.",
    },
  },
  {
    id: "security", title: "Security review",
    why: "Every function a page can call is public to everyone who can open the app.",
    fields: [
      { id: "threats", label: "What could go wrong (one per line)", hint: "Misuse, mistakes and data exposure." },
      { id: "controls", label: "How the code prevents each one", hint: "Match each threat to a check in the code." },
    ],
    checks: ["Every server function checks its inputs and the user's permission", "No secrets in code or HTML", "Personal data is kept to what is needed", "The deployment's access is the smallest group that needs it"],
    reference: {
      threats: "Someone edits the page to skip the limits.\nAn employee approves their own claim.\nA double click creates two claims.\nSomeone outside the organization opens the app.\nA description contains HTML.\nEmployees edit the sheet directly.",
      controls: "claimProblems_ runs on the server for every submission.\ndecide() refuses claims whose Employee is the approver.\nThe submission key returns the existing claim.\nAccess is Anyone within your organization, and an empty email is refused.\nThe page writes text with textContent only.\nThe app executes as its owner, so employees need no access to the spreadsheet.",
    },
  },
  {
    id: "documentation", title: "Documentation",
    why: "Documentation lets someone else run, change and hand over the application.",
    fields: [
      { id: "readme", label: "What the README covers", hint: "Setup, configuration, how to run, how to test, known limits." },
      { id: "limits", label: "Known limitations (one per line)", hint: "Be honest about what it does not do." },
    ],
    checks: ["Setup steps work in a new spreadsheet", "Every configuration value is explained", "Limitations are written down"],
    reference: {
      readme: "Setup (setupClaims, deploy), the Policy and Approvers sheets, how to run the tests, how to change a limit, who to contact.",
      limits: "Receipts are links; the application does not read them.\nDrafts are created in the owner's mailbox; finance sends them.\nSession.getActiveUser() only returns emails within the same Google Workspace organization.\nThere is no payment step.",
    },
  },
  {
    id: "deployment", title: "Deployment plan",
    why: "A plan for testing, releasing, updating and retiring the application avoids surprises for its users.",
    fields: [
      { id: "steps", label: "Deployment steps (one per line)", hint: "Test deployment, who tests, then the versioned deployment." },
      { id: "access", label: "Execute as and who has access", hint: "And why." },
      { id: "rollback", label: "Updates, rollback and retirement", hint: "How you publish changes and go back if needed." },
    ],
    checks: ["A test deployment is used before sharing", "Access is the smallest group that needs it", "There is a way back to the previous version"],
    reference: {
      steps: "Copy the spreadsheet with fictional data.\nDeploy → Test deployments, try every acceptance criterion.\nDeploy → New deployment (Web app), share the /exec URL with one team first.\nAfter a week, share with everyone.",
      access: "Execute as: Me (the finance account), so employees never need the spreadsheet. Who has access: Anyone within your organization.",
      rollback: "Manage deployments → edit → New version for each release; select the previous version to roll back. To retire: archive the deployment and keep the sheet as the record.",
    },
  },
  {
    id: "ai", title: "AI-assisted development",
    why: "AI can speed up planning, code and tests, but you stay responsible for every line.",
    fields: [
      { id: "used", label: "Where you used an AI assistant", hint: "Planning, code, tests, documentation, reviews." },
      { id: "checked", label: "How you checked what it produced", hint: "Method names in the reference, tests, reading every line." },
      { id: "never", label: "What you never gave it", hint: "Keys, real personal data, private documents." },
    ],
    checks: ["Every Apps Script method was checked in the official reference", "AI-written code has tests", "No keys or personal data went into a prompt"],
    reference: {
      used: "The AI Studio prompt for a first plan; asking for edge cases for claimProblems_; a first draft of the README.",
      checked: "Every method looked up in the Apps Script reference; each rule given a failing test first; the page reviewed for innerHTML.",
      never: "API keys, real employee names or amounts, real receipt links.",
    },
  },
  {
    id: "demo", title: "Demonstration",
    why: "A short, rehearsed demonstration shows the problem, the solution and the safeguards.",
    fields: [
      { id: "script", label: "Demonstration script (one step per line)", hint: "Five to eight steps, under five minutes." },
      { id: "data", label: "Demonstration data", hint: "Fictional data only." },
    ],
    checks: ["The demonstration uses fictional data", "It shows at least one refusal", "It ends with the audit or the result"],
    reference: {
      script: "Show the problem: claims in emails.\nSubmit a meal claim: C-6 Submitted.\nClick Submit again: already received, no second row.\nSubmit 75.00 for Meals: refused with the limit.\nAs an approver, approve C-1: a draft to Ana appears.\nTry to approve your own claim: refused.\nOpen the Audit Log.",
      data: "The sample Claims, Policy and Approvers sheets with fictional people at riverside.example.",
    },
  },
  {
    id: "portfolio", title: "Portfolio export",
    why: "A portfolio entry tells employers or clients what you built, why, and how you know it works.",
    fields: [
      { id: "summary", label: "Portfolio summary (3–5 sentences)", hint: "Problem, solution, your role, result." },
      { id: "evidence", label: "Evidence (one per line)", hint: "Test results, screenshots with fictional data, the repository link once it exists." },
    ],
    checks: ["The summary names the problem and the result", "Evidence uses fictional data only", "No claim is made that has not been verified"],
    reference: {
      summary: "Expense Claims replaces emailed claims with a web app on Google Sheets. Policy limits are checked on the server, each submission is recorded once, approvers can never decide their own claims, and every action is audited. Decisions prepare email drafts instead of sending.",
      evidence: "Tests.gs: 10 passed in the lesson's simulator.\nScreenshot of the page with fictional data.\nCAPSTONE.md (this document).",
    },
  },
];

/** CAPSTONE.md for a filled plan (used for the reference capstone and by the builder's export). */
export function capstoneMarkdown(name, values, checks, intro) {
  const lines = ["# " + name, ""];
  if (intro) lines.push(intro, "");
  CAPSTONE_SECTIONS.forEach((s, i) => {
    lines.push("## " + (i + 1) + ". " + s.title, "");
    s.fields.forEach(f => {
      const v = String(values[f.id] || "").trim();
      lines.push("**" + f.label + "**", "");
      if (!v) lines.push("_Not written yet._", "");
      else if (v.indexOf("\n") >= 0) { v.split("\n").filter(Boolean).forEach(l => lines.push("- " + l.trim())); lines.push(""); }
      else lines.push(v, "");
    });
    lines.push("Checklist:", "");
    s.checks.forEach((c, j) => lines.push("- [" + (checks && checks[s.id + ":" + j] ? "x" : " ") + "] " + c));
    lines.push("");
  });
  return lines.join("\n");
}
