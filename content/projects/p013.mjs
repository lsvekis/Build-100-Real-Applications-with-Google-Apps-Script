// Project 13 — Certificate Generation Application. Authored lesson content.
// Source code lives in collections/02-document-automation/project-013-certificate-generation-application/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-013-certificate-generation-application/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p013 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITE_BACK = between(SRC, "  if (out.length) {\n", "  }\n");
const CREATE = between(SRC, "    const folder = getOrCreateFolder_(root, course.name);\n", "    out.push([id, CERT_CONFIG.doneStatus, pdf.getUrl()]);\n");
const STAGE4 = swap(SRC, WRITE_BACK, "");
const STAGE3 = swap(swap(STAGE4, CREATE, "    counts.issued++;\n    console.log(name + \": eligible \" + id);\n"), "console.log(\"Issued \" + counts.issued", "console.log(\"Eligible \" + counts.issued");
const MAIN = between(SRC, "function issueCertificates() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function issueCertificates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = readTable_(ss, CERT_CONFIG.participantsSheet);
  findColumns(people[0], CERT_CONFIG.participantColumns, CERT_CONFIG.participantsSheet);
  const courses = readCourses(readTable_(ss, CERT_CONFIG.coursesSheet));
  console.log((people.length - 1) + " participants · courses: " + Array.from(courses.keys()).join(", "));
}
`);

const TEMPLATE = "! Certificate of Completion\nThis certifies that\n{{Name}}\nhas successfully completed\n{{Course}}\n({{Hours}} hours) on {{Completed On}}\nInstructor: {{Instructor}}\nCertificate ID: {{Certificate ID}}";
const HEAD = ["Name", "Email", "Course", "Completed On", "Attendance", "Score", "Certificate ID", "Status", "PDF URL"];
const PEOPLE = [HEAD,
  ["Ana Silva", "ana@example.com", "Apps Script Basics", "2026-03-13", 0.95, 88, "", "", ""],
  ["Ben Okafor", "ben@example.com", "Apps Script Basics", "2026-03-13", 0.75, 91, "", "", ""],
  ["Cara Nguyen", "cara@example.com", "Sheets for Teams", "2026-03-12", 100, 72, "", "", ""],
  ["Dev Patel", "dev@example.com", "Sheets for Teams", "2026-03-12", 0.9, 84, "SFT-20260312-EARLY", "Issued", "virtual://drive/earlier-dev-patel"],
  ["Eve Martin", "eve@example.com", "Docs Automation", "2026-03-14", 0.9, 80, "", "", ""],
  ["Fay Ortiz", "fay@example.com", "Apps Script Basics", "2026-03-13", 0.85, 70, "", "", ""]];
const COURSES = [["Course", "Hours", "Instructor"], ["Apps Script Basics", 6, "Maya Chen"], ["Sheets for Teams", 4, "Omar Haddad"]];
const LARGER = PEOPLE.concat([
  ["", "", "", "", "", "", "", "", ""],
  ["Gus Lee", "gus@example.com", "Apps Script Basics", "2026-03-13", 0.9, 77, "ASB-20260313-KEEP1", "", ""],
  ["", "hana@example.com", "Sheets for Teams", "2026-03-12", 1, 90, "", "", ""],
  ["Ivan Ross", "ivan@example.com", "Sheets for Teams", "next week", 1, 90, "", "", ""],
  ["Jo Park", "jo@example.com", "Apps Script Basics", "2026-03-13", "90%", 85, "", "", ""]]);
const PROPS = { TEMPLATE_ID: "virtual-template-certificate", CERTIFICATES_FOLDER_ID: "virtual-folder-certificates" };
const DRIVE = { folders: [{ id: "virtual-folder-certificates", name: "Certificates" }, { id: "virtual-folder-sft", name: "Sheets for Teams", parent: "virtual-folder-certificates" }], files: [{ id: "virtual-template-certificate", name: "Certificate Template", doc: TEMPLATE }] };
const ds = (label, s, extra = {}) => Object.assign({ label, sheets: s, props: PROPS, drive: DRIVE }, extra);
const ANA_PDF = "Certificate - Ana Silva - Apps Script Basics.pdf";
const ANA = "Certificate of Completion\nThis certifies that\nAna Silva\nhas successfully completed\nApps Script Basics\n(6 hours) on March 13, 2026\nInstructor: Maya Chen\nCertificate ID: ASB-20260313-X2RYY";
const STATUS = [["Certificate ID", "Status", "PDF URL"], ["ASB-20260313-X2RYY", "Issued", "virtual://drive/virtual-pdf-0003"], ["", "Not eligible: attendance 75% < 80%", ""], ["SFT-20260312-ICLPW", "Issued", "virtual://drive/virtual-pdf-0005"], ["SFT-20260312-EARLY", "Issued", "virtual://drive/earlier-dev-patel"], ["", "Skipped: unknown course", ""], ["ASB-20260313-AFDVI", "Issued", "virtual://drive/virtual-pdf-0007"]];
const LOG = "Issued 3, not eligible 1, skipped 1, already issued 1";
const folderCount = name => `state.drive.items.filter(i => i.name === ${JSON.stringify(name)} && i.mimeType === "application/vnd.google-apps.folder").length === 1`;
const STYLE = `(() => { const d = state.drive.items.find(i => i.name === "Certificate - Ana Silva - Apps Script Basics"); if (!d) return false; const ps = d.doc.body.filter(e => e.t === "p"); const name = ps.find(e => e.text === "Ana Silva"); return ps.every(e => e.align === "CENTER") && name && name.attrs && name.attrs.FontSize === 28 && name.attrs.Bold === true; })()`;
const SUMMARY_FN = `/** Counts Issued, Not eligible and other statuses per course in a Course Summary sheet. */
function writeCourseSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = readTable_(ss, CERT_CONFIG.participantsSheet);
  const cols = findColumns(people[0], CERT_CONFIG.participantColumns, CERT_CONFIG.participantsSheet);
  const byCourse = new Map();
  people.slice(1).forEach(row => {
    const course = String(row[cols.Course]).trim();
    if (!course) return;
    const c = byCourse.get(course) || [0, 0, 0];
    const status = String(row[cols.Status]);
    if (status === CERT_CONFIG.doneStatus) c[0]++;
    else if (status.indexOf("Not eligible") === 0) c[1]++;
    else c[2]++;
    byCourse.set(course, c);
  });
  const rows = Array.from(byCourse, ([course, c]) => [course].concat(c)).sort((a, b) => a[0] < b[0] ? -1 : 1);
  let sheet = ss.getSheetByName("Course Summary");
  if (!sheet) sheet = ss.insertSheet("Course Summary");
  sheet.clearContents();
  const out = [["Course", "Issued", "Not eligible", "Other"]].concat(rows);
  sheet.getRange(1, 1, out.length, 4).setValues(out);
}`;

export default {
  number: 13,
  difficulty: "Beginner",
  learningMinutes: 60,
  quickVideoMinutes: 8,
  completeVideoMinutes: 19,
  description: "Issue certificates only to participants who meet the attendance and score rules: give each one a repeatable verification ID, fill and style a Google Docs certificate, export it as a PDF into a folder per course (reusing folders that already exist) and record the ID, status and link in the sheet.",
  problem: "After every course someone checks attendance and scores by hand, types names into a certificate, saves a PDF and files it. People who did not qualify sometimes get one, names are misspelled, files end up in random folders and there is no ID to verify a certificate later.",
  audience: "Trainers, teachers, workshop organizers and HR learning teams.",
  value: "Eligibility rules are applied the same way for everyone, every certificate carries an ID that can be checked against the sheet, and files are organized by course automatically.",
  preview: "With the sample data, three PDFs are issued: Ana Silva and Fay Ortiz in a new Apps Script Basics folder, Cara Nguyen in the existing Sheets for Teams folder. Ben Okafor is not eligible (attendance 75% < 80%), Eve Martin's course is unknown and Dev Patel was issued earlier.",
  prerequisites: ["Projects 11 and 12 (templates and PDF export)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities"],
  learningObjectives: [
    "Apply eligibility rules and report the first rule that is not met.",
    "Accept the same value in two forms (0.95 and 95) and normalize it.",
    "Generate a repeatable verification ID from the course, date and email.",
    "Find a child folder with getFoldersByName() and create it only when it is missing.",
    "Style document text with setAlignment(), setFontSize() and setBold().",
    "Keep an existing ID when a certificate is issued again.",
  ],
  concepts: {
    js: [
      { name: "Guard clauses", text: "eligibility() returns as soon as one rule fails, with the reason as text." },
      { name: "Normalizing input", text: "attendance <= 1 ? attendance × 100 : attendance accepts both 0.95 and 95." },
      { name: "Hashing", text: "shortHash_() turns an email into the same 5-character code every time." },
      { name: "Ternary chains", text: "!name ? … : !course ? … : … picks the first reason that applies." },
      { name: "|| as a fallback", text: "An existing Certificate ID is kept; only an empty one is generated." },
    ],
    services: [
      { name: "DriveApp", text: "Folder.getFoldersByName() and createFolder() organize certificates by course." },
      { name: "DocumentApp", text: "Paragraph.setAlignment() centres the text; Text.setFontSize() and setBold() highlight the name." },
      { name: "Utilities", text: "formatDate() for the completion date and the ID." },
    ],
    classes: [
      { name: "FolderIterator", text: "What getFoldersByName() returns; hasNext() and next() read it." },
      { name: "Text", text: "The text element inside a paragraph; formatting methods live here." },
    ],
    methods: [
      { name: "Folder.getFoldersByName(name)", returns: "FolderIterator", params: "String", text: "Finds child folders with this name.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
      { name: "Folder.createFolder(name)", returns: "Folder", params: "String", text: "Creates a child folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder#createFolder(String)" },
      { name: "FolderIterator.hasNext()", returns: "Boolean", params: "none", text: "True if there is another folder to read.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/folder-iterator#hasNext()" },
      { name: "Paragraph.setAlignment(alignment)", returns: "Paragraph", params: "DocumentApp.HorizontalAlignment", text: "Centres each paragraph of the certificate.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/paragraph#setAlignment(HorizontalAlignment)" },
      { name: "Text.setFontSize(size)", returns: "Text", params: "Number", text: "Makes the participant's name large.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/text#setFontSize(Number)" },
      { name: "Text.setBold(bold)", returns: "Text", params: "Boolean", text: "Makes the name bold.", context: "Any", doc: "https://developers.google.com/apps-script/reference/document/text#setBold(Boolean)" },
    ],
    mistakes: [
      "Comparing 0.95 with 80: attendance stored as a fraction looks like 0.95%, so nobody qualifies.",
      "Creating a course folder on every run, which leaves many folders with the same name.",
      "Generating a new random ID each run, so a printed certificate no longer matches the sheet.",
      "Searching for a name containing a dot or bracket with findText() without escaping it.",
      "Treating text such as \"90%\" as a number.",
    ],
    limitations: [
      "The certificate layout is text-based; images, borders and landscape pages are set in the template.",
      "The ID proves a certificate is in the sheet; it is not a cryptographic signature.",
      "Two people with the same email in the same course and date get the same ID; emails are assumed unique.",
      "In the simulator, styling is stored and shown in the preview; real fonts and page layout come from Google Docs.",
    ],
  },
  requirements: [
    "Read Participants (Name, Email, Course, Completed On, Attendance, Score, Certificate ID, Status, PDF URL) and Courses (Course, Hours, Instructor).",
    "Skip blank rows and rows already Issued; skip rows with no name, an unknown course or an invalid completion date, with the reason in Status.",
    "Eligible means attendance ≥ 80% (0.8 or 80) and score ≥ 70; otherwise Status is \"Not eligible: …\" with the first rule not met.",
    "Certificate ID = course initials + completion date (yyyyMMdd) + a 5-character code from the email; keep an ID that is already in the sheet.",
    "Fill the Certificate Template, centre every paragraph, make the name 28 pt bold, export a PDF into Certificates/<course>, creating the course folder only if missing.",
    "Write Certificate ID, Status and PDF URL in one setValues() and never change the template.",
  ],
  entry: "issueCertificates",
  functions: [
    { name: "issueCertificates", label: "Issue certificates to eligible participants", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupCertificates", label: "Create the template, folder and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Eligibility, IDs, folders per course, certificate PDFs" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for eligibility, IDs and courses" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Certificate Template, Certificates folder, sheets and Script Properties" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Participants",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (6 participants, 2 courses)", { Participants: PEOPLE, Courses: COURSES }),
    larger: ds("Larger (11 rows: blank, kept ID, missing name, text date, 90% as text)", { Participants: LARGER, Courses: COURSES }),
    invalid: ds("Invalid Courses sheet (Instructor column missing)", { Participants: PEOPLE, Courses: COURSES.map(r => r.slice(0, 2)) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Certificate for Ana Silva (simulated PDF)", dataset: "sample", run: "issueCertificates", doc: ANA_PDF, expect: [{ type: "docText", doc: ANA_PDF, equals: ANA }] },
    { label: "Participants after the run", dataset: "sample", run: "issueCertificates", table: STATUS, expect: [{ type: "sheetValues", sheet: "Participants", range: "G1:I7", values: STATUS }] },
    { label: "Execution log", dataset: "sample", run: "issueCertificates", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Participants (input and status)", "Courses (hours and instructor)"],
    values: [{ key: "CERT_CONFIG.minAttendance", value: "80", note: "percent; 0.8 or 80 in the sheet" }, { key: "CERT_CONFIG.minScore", value: "70", note: "inclusive" }, { key: "CERT_CONFIG.doneStatus", value: "Issued", note: "rows with this status are skipped" }],
    scriptProperties: [{ key: "TEMPLATE_ID", value: "ID of the Certificate Template", note: "set by setupCertificates()" }, { key: "CERTIFICATES_FOLDER_ID", value: "ID of the Certificates folder", note: "course folders are created inside it" }],
    templateIds: [{ key: "TEMPLATE_ID", note: "Script Property" }],
    folderIds: [{ key: "CERTIFICATES_FOLDER_ID", note: "Script Property; one subfolder per course" }],
    api: "None. Docs and Drive are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Participants and courses", kind: "data", highlight: "h1", input: "Participants, Courses", output: "Rows and a Map of courses", methods: ["getValues()", "Map"], text: "Courses are looked up by name.", errors: "Missing column in Courses: Instructor" },
      { id: "rules", label: "Eligibility", kind: "validate", highlight: "h2", input: "Attendance, Score", output: "\"\" or a reason", methods: ["typeof", "Math.round()"], text: "Rules applied identically to everyone.", errors: "attendance 75% < 80%" },
      { id: "id", label: "Verification ID", kind: "process", highlight: "h3", input: "Course, date, email", output: "ASB-20260313-X2RYY", methods: ["Utilities.formatDate()", "charCodeAt()"], text: "Same inputs, same ID, every time.", errors: "" },
      { id: "folder", label: "Course folder", kind: "process", highlight: "h5", input: "Certificates folder, course name", output: "Existing or new course folder", methods: ["getFoldersByName()", "createFolder()"], text: "Reuse before you create.", errors: "Duplicate folders" },
      { id: "pdf", label: "Certificate PDF", kind: "output", highlight: "h6", input: "Template, fields", output: "Styled certificate PDF", methods: ["replaceText()", "setAlignment()", "setFontSize()", "getAs()"], text: "Fill, style, export.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Courses as a lookup", file: "Code.gs", start: "function readCourses(values) {", end: "  return map;",
      explain: "The Courses sheet becomes a Map from course name to { name, hours, instructor }. Names are trimmed, and empty rows are ignored. The participant loop then asks courses.get(name); undefined means the course is unknown.",
      why: "Hours and instructor are typed once per course instead of on every participant row.",
      input: "[[\"Course\", \"Hours\", \"Instructor\"], [\"Apps Script Basics\", 6, \"Maya Chen\"], …]", output: "Map { \"Apps Script Basics\" → { name, hours: 6, instructor: \"Maya Chen\" }, … }",
      methods: ["Map.prototype.set()", "String.prototype.trim()"], concepts: ["lookup tables", "normalizing keys"],
      risks: "A course typed with a trailing space would be unknown without trim().",
      modify: "Add a Template column so each course can use its own certificate design." },
    { id: "h2", title: "Eligibility rules with a reason", file: "Code.gs", start: "function eligibility(attendance, score) {", end: "  return \"\";",
      explain: "Both values must be numbers: \"90%\" typed as text is not. Attendance of 1 or less is treated as a fraction (0.95 → 95). The rules are checked in order and the first one that fails is returned as readable text, such as \"attendance 75% < 80%\". An empty string means eligible. Both limits are inclusive: 80% and 70 qualify.",
      why: "Participants and managers can see exactly why a certificate was not issued.",
      input: "attendance 0.75, score 91", output: "\"attendance 75% < 80%\"",
      methods: ["typeof", "Math.round()"], concepts: ["business rules", "normalization", "inclusive limits"],
      risks: "Without the fraction check, 0.95 is compared with 80 and nobody qualifies.",
      modify: "Add a rule: the course must be completed within the last 90 days." },
    { id: "h3", title: "A repeatable verification ID", file: "Code.gs", start: "function certificateId(course, date, email, tz) {", end: "  return h.toString(36)",
      explain: "The ID has three parts: the course initials (Apps Script Basics → ASB), the completion date as yyyyMMdd and a short code calculated from the lower-case email. shortHash_() multiplies and adds character codes (the djb2 method), keeps the result within a fixed range and writes it in base 36. The same inputs always give the same ID, so reissuing a certificate gives the same number.",
      why: "Anyone holding a certificate can quote its ID; the sheet confirms it.",
      input: "\"Apps Script Basics\", March 13, 2026, ana@example.com", output: "ASB-20260313-X2RYY",
      methods: ["String.prototype.split()", "String.prototype.charCodeAt()", "Number.prototype.toString(36)"], concepts: ["deterministic IDs", "hashing"],
      risks: "Utilities.getUuid() would also be unique, but a different value on every run.",
      modify: "Add the instructor's initials to the ID." },
    { id: "h4", title: "Skip, check, then issue", file: "Code.gs", start: "    const course = courses.get(", end: "      out.push([\"\", \"Not eligible: \" + reason, \"\"]);",
      explain: "Missing data comes first: no name, an unknown course or a completion date that is not a real date skip the row with a reason. Then eligibility() decides. Only rows that pass both reach the ID and the certificate. The counts distinguish skipped (data problem) from not eligible (rule not met).",
      why: "A data problem needs fixing in the sheet; a rule not met does not. Separate statuses send people to the right action.",
      input: "Eve Martin, course \"Docs Automation\"", output: "Skipped: unknown course",
      methods: ["Map.prototype.get()", "instanceof Date"], concepts: ["validation order", "status messages"],
      risks: "Issuing before checking the date would print \"Invalid Date\" on a certificate.",
      modify: "Skip participants whose Email is blank." },
    { id: "h5", title: "Reuse the course folder", file: "Code.gs", start: "function getOrCreateFolder_(parent, name) {", end: "  return found.hasNext()",
      explain: "getFoldersByName() returns an iterator over the child folders with that name. If there is one, next() returns it; otherwise createFolder() makes it. With the sample data, Sheets for Teams already exists and is reused; Apps Script Basics is created on the first run and reused by every later certificate.",
      why: "Drive allows many folders with the same name. Checking first keeps one folder per course.",
      input: "Certificates, \"Sheets for Teams\"", output: "The existing Sheets for Teams folder",
      methods: ["Folder.getFoldersByName()", "FolderIterator.hasNext()", "FolderIterator.next()", "Folder.createFolder()"], concepts: ["get or create", "iterators"],
      risks: "Calling createFolder() every time creates a new folder per certificate (investigation 2).",
      modify: "Create a subfolder per completion month inside each course folder." },
    { id: "h6", title: "Fill, style and export", file: "Code.gs", start: "function createCertificate_(template, folder, fields) {", end: "  return folder.createFile(doc.getAs(MimeType.PDF));",
      explain: "The template is copied into the course folder and filled. Every paragraph is centred. findText() locates the participant's name (escaped, because names can contain dots) and the Text element is set to 28 pt bold. After saveAndClose() the document is exported as a PDF into the same folder.",
      why: "Formatting in code means a template can stay simple and every certificate looks the same.",
      input: "fields for Ana Silva", output: "Certificate - Ana Silva - Apps Script Basics.pdf",
      methods: ["Paragraph.setAlignment()", "Body.findText()", "Text.setFontSize()", "Text.setBold()", "Document.getAs()"], concepts: ["document formatting", "PDF export"],
      risks: "findText(\"Ana M. Silva\") without escaping treats the dot as \"any character\".",
      modify: "Colour the course name with setForegroundColor()." },
    { id: "h7", title: "Record IDs, status and links", file: "Code.gs", start: "  if (out.length) {", end: "  console.log(\"Issued \"",
      explain: "The three output columns sit next to each other, so one setValues() writes Certificate ID, Status and PDF URL for every row. Rows that were skipped keep an empty ID; rows issued earlier keep everything they had.",
      why: "The sheet is the register used to verify certificates later.",
      input: "out: 6 rows × 3 values", output: "Participants G2:I7 updated",
      methods: ["Range.setValues()"], concepts: ["batch writes", "register"],
      risks: "Writing the ID only after the PDF fails would lose track of what was issued; here both are written together at the end.",
      modify: "Add an Issued On column." },
  ],
  buildSteps: [
    { title: "Load participants and courses", action: "Open the Data tab and click Load Sample Data. Look at the Certificate Template and the existing Sheets for Teams folder in the Drive and Docs tab.", control: "Load Sample Data", data: "6 participants, 2 courses, a template and a Certificates folder.", expected: "Participants and Courses sheets.", explain: "Who do you expect to qualify?", checkpoint: { label: "Data and template are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Participants", rows: 7 }, { type: "docText", doc: "Certificate Template", includes: "Certificate ID: {{Certificate ID}}" }] } },
    { title: "Read participants and courses", action: "Read both sheets and build the courses Map. Click Check Step.", control: "Check Step", code: STAGE2, expected: "6 participants · courses: Apps Script Basics, Sheets for Teams.", explain: "Courses become a lookup.", checkpoint: { label: "Sheets are read", cases: [{ dataset: "sample", run: "issueCertificates", expect: [{ type: "log", equals: "6 participants · courses: Apps Script Basics, Sheets for Teams" }] }, { dataset: "invalid", run: "issueCertificates", expect: [{ type: "throws", message: "Missing column in Courses: Instructor" }] }] } },
    { title: "Apply the rules and make IDs", action: "Write eligibility() and certificateId(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Ana, Cara and Fay eligible with IDs; Ben not eligible; Eve skipped.", explain: "Decide before you create files.", checkpoint: { label: "Eligibility and IDs are correct", cases: [{ dataset: "sample", run: "issueCertificates", expect: [{ type: "log", includes: ["Ana Silva: eligible ASB-20260313-X2RYY", "Fay Ortiz: eligible ASB-20260313-AFDVI", "Eligible 3, not eligible 1, skipped 1, already issued 1"] }, { type: "fileCount", folder: "Certificates", count: 0 }] }] } },
    { title: "Create the certificates", action: "Add getOrCreateFolder_() and createCertificate_(). Click Check Step.", control: "Check Step", code: STAGE4, expected: "Two PDFs in Apps Script Basics, one in the existing Sheets for Teams folder.", explain: "Get or create, then fill, style and export.", checkpoint: { label: "PDFs are in the right folders", cases: [{ dataset: "sample", run: "issueCertificates", expect: [{ type: "fileCount", folder: "Apps Script Basics", mime: "pdf", count: 2 }, { type: "fileCount", folder: "Sheets for Teams", mime: "pdf", count: 1 }, { type: "js", expr: folderCount("Sheets for Teams"), label: "Sheets for Teams folder reused" }, { type: "docText", doc: ANA_PDF, equals: ANA }] }] } },
    { title: "Record the register", action: "Write Certificate ID, Status and PDF URL. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "IDs and statuses recorded; the second run issues nothing.", explain: "The sheet is the register.", checkpoint: { label: "Register written and reruns are safe", cases: [{ dataset: "sample", run: "issueCertificates", expect: [{ type: "sheetValues", sheet: "Participants", range: "G1:I7", values: STATUS }] }, { dataset: "sample", runs: ["issueCertificates", "issueCertificates"], expect: [{ type: "fileCount", folder: "Apps Script Basics", mime: "pdf", count: 2 }, { type: "log", equals: "Issued 0, not eligible 1, skipped 1, already issued 4" }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets.Participants || [], C = sheets.Courses || [];
  const courses = C.slice(1).map(r => String(r[0]).trim());
  const steps = [{ label: "Rules", detail: "attendance ≥ 80% and score ≥ 70", state: "courses: " + courses.join(", ") }];
  let issued = 0;
  P.slice(1).forEach(r => {
    const name = String(r[0]).trim() || "(no name)";
    let why = "";
    if (r[7] === "Issued") why = "already issued";
    else if (!courses.includes(String(r[2]).trim())) why = "skipped: unknown course " + r[2];
    else if (typeof r[4] !== "number" || typeof r[5] !== "number") why = "not eligible: not numbers";
    else { const pct = r[4] <= 1 ? Math.round(r[4] * 100) : r[4]; if (pct < 80) why = "not eligible: attendance " + pct + "%"; else if (r[5] < 70) why = "not eligible: score " + r[5]; }
    if (!why) issued++;
    steps.push({ label: name + " · " + r[2], detail: why ? "✗ " + why : "✓ certificate", state: issued + " issued" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Relax the attendance rule", start: "sample", predict: { question: "Lower minAttendance to 75. Does Ben get a certificate?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set CERT_CONFIG.minAttendance to 75.", patches: [{ file: "Code.gs", find: "  minAttendance: 80,", replace: "  minAttendance: 75," }], run: "issueCertificates", expected: "Ben's certificate appears in Apps Script Basics (75% now meets the rule).", expect: [{ type: "docExists", doc: "Certificate - Ben Okafor - Apps Script Basics.pdf", folder: "Apps Script Basics" }], explain: "The limit is inclusive: 75 ≥ 75." },
    { id: "e2", title: "Add a course", start: "sample", predict: { question: "Add Docs Automation to Courses. What happens in Drive?", choices: ["A Docs Automation folder is created with Eve's certificate", "Eve's certificate goes in Certificates", "Nothing"], answer: "A Docs Automation folder is created with Eve's certificate" }, change: "Append Docs Automation | 3 | Lena Fischer to Courses.", ops: [{ op: "appendRow", sheet: "Courses", row: ["Docs Automation", 3, "Lena Fischer"] }], run: "issueCertificates", expected: "Certificates/Docs Automation with one PDF.", expect: [{ type: "fileCount", folder: "Docs Automation", mime: "pdf", count: 1 }], explain: "Folders follow the data: a new course creates its folder on first use." },
    { id: "e3", title: "Raise the pass mark", start: "sample", predict: { question: "Raise minScore to 75. What does Fay's Status say?", choices: ["Not eligible: score 70 < 75", "Issued", "Skipped: invalid score"], answer: "Not eligible: score 70 < 75" }, change: "Set CERT_CONFIG.minScore to 75.", patches: [{ file: "Code.gs", find: "  minScore: 70,", replace: "  minScore: 75," }], run: "issueCertificates", expected: "Fay is not eligible; the reason shows her score and the limit.", expect: [{ type: "cell", sheet: "Participants", a1: "H7", value: "Not eligible: score 70 < 75" }], explain: "The message is built from the actual values, so it stays correct when the rules change." },
    { id: "e4", title: "Change an instructor", start: "sample", predict: { question: "Change Apps Script Basics' instructor to Sam Rivera. What does Ana's certificate say?", choices: ["Instructor: Sam Rivera", "Instructor: Maya Chen"], answer: "Instructor: Sam Rivera" }, change: "Set Courses!C2 to Sam Rivera.", ops: [{ op: "setCell", sheet: "Courses", a1: "C2", value: "Sam Rivera" }], run: "issueCertificates", expected: "Instructor: Sam Rivera.", expect: [{ type: "docText", doc: ANA_PDF, includes: "Instructor: Sam Rivera" }], explain: "Course details live in one place, the Courses sheet." },
    { id: "e5", title: "A name with a dot", start: "sample", predict: { question: "Change Ana's name to Ana M. Silva. Is her certificate still created and styled?", choices: ["Yes", "No, findText fails"], answer: "Yes" }, change: "Set Participants!A2 to Ana M. Silva.", ops: [{ op: "setCell", sheet: "Participants", a1: "A2", value: "Ana M. Silva" }], run: "issueCertificates", expected: "Certificate - Ana M. Silva - Apps Script Basics.pdf with the name on its own line.", expect: [{ type: "docText", doc: "Certificate - Ana M. Silva - Apps Script Basics.pdf", includes: "\nAna M. Silva\n" }], explain: "escapeRegex_() makes the dot literal before findText() searches for the name." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the certificate generator", objective: "Follow the rules for the sample data.", instructions: "Use the trace, the Drive tree and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the ✓ rows in the trace.", "Ben's attendance is 0.75.", "Which Folder method looks for an existing folder?"], verify: { answers: [{ q: "How many certificates are issued with the sample data?", accept: ["3", "three"] }, { q: "Why is Ben not eligible?", accept: ["attendance", "attendance 75%", "attendance is 75%", "low attendance", "attendance below 80%", "attendance 75% < 80%"] }, { q: "Which method finds an existing course folder?", accept: ["getFoldersByName", "getFoldersByName()", "folder.getFoldersByName"] }] }, solution: { text: "3; attendance 75% is below 80%; Folder.getFoldersByName()." }, explanation: "The trace applies the same rules as eligibility()." },
    { id: "x2", kind: "modify", title: "Day-first dates", objective: "Change how dates appear on certificates.", instructions: "Show completion dates as \"13 March 2026\".", starter: { dataset: "sample", code: "solution" }, expected: "\"(6 hours) on 13 March 2026\".", hints: ["Dates are formatted with CERT_CONFIG.dateFormat.", "d is the day, MMMM the month name, yyyy the year.", "\"d MMMM yyyy\"."], verify: { cases: [{ dataset: "sample", run: "issueCertificates", expect: [{ type: "docText", doc: ANA_PDF, includes: "(6 hours) on 13 March 2026" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"MMMM d, yyyy\"", replace: "  dateFormat: \"d MMMM yyyy\"" }] }, explanation: "One pattern controls every printed date." },
    { id: "x3", kind: "build", title: "Add a distinction line", objective: "Add a computed field.", instructions: "Provide {{Distinction}}: \"With distinction\" when the score is 85 or more, otherwise empty. Verify adds a {{Distinction}} line to the template and checks Ana (88) and Cara (72).", starter: { dataset: "sample", code: "solution" }, expected: "Ana's certificate says With distinction; Cara's has no placeholder left.", hints: ["The fields object is built in issueCertificates().", "Add Distinction after \"Certificate ID\".", "row[cols.Score] >= 85 ? \"With distinction\" : \"\""], verify: { cases: [{ dataset: "sample", ops: [{ op: "setDoc", doc: "Certificate Template", text: TEMPLATE.replace("Instructor:", "{{Distinction}}\nInstructor:") }], run: "issueCertificates", expect: [{ type: "docText", doc: ANA_PDF, includes: "With distinction" }, { type: "docText", doc: "Certificate - Cara Nguyen - Sheets for Teams.pdf", notIncludes: "{{" }] }] }, solution: { patches: [{ file: "Code.gs", find: "\"Certificate ID\": id\n    };", replace: "\"Certificate ID\": id,\n      Distinction: row[cols.Score] >= 85 ? \"With distinction\" : \"\"\n    };" }] }, explanation: "Computed fields keep rules in code and wording in the template." },
    { id: "x4", kind: "test", title: "Test a score typed as text", objective: "Protect the number check with a unit test.", instructions: "Add a test: eligibility(0.9, \"85\") returns \"attendance and score must be numbers\". Verify runs your tests on the real code and on a version without the typeof check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version without the check fails.", hints: ["Copy \"a low score is reported\".", "Pass the score as the string \"85\".", "Expect \"attendance and score must be numbers\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (typeof attendance !== \"number\" || typeof score !== \"number\") return \"attendance and score must be numbers\";\n", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing number check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a low score is reported\"", replace: "    test_(\"a score typed as text is rejected\", () => {\n      assertEqual_(eligibility(0.9, \"85\"), \"attendance and score must be numbers\");\n    }),\n    test_(\"a low score is reported\"" }] }, explanation: "\"85\" < 70 is false in JavaScript, so without the check text would quietly pass the rule." },
    { id: "x5", kind: "extend", title: "Course summary", objective: "Report results per course.", instructions: "Add writeCourseSummary(): one row per course with counts of Issued, Not eligible and Other statuses, sorted by course name, in a Course Summary sheet.", starter: { dataset: "sample", code: "solution" }, expected: "After issueCertificates: Apps Script Basics 2/1/0, Docs Automation 0/0/1, Sheets for Teams 2/0/0.", hints: ["Read Participants with readTable_() and findColumns().", "A Map from course to [issued, notEligible, other].", "status.indexOf(\"Not eligible\") === 0 checks the prefix."], verify: { cases: [{ dataset: "sample", runs: ["issueCertificates", "writeCourseSummary"], expect: [{ type: "sheetValues", sheet: "Course Summary", values: [["Course", "Issued", "Not eligible", "Other"], ["Apps Script Basics", 2, 1, 0], ["Docs Automation", 0, 0, 1], ["Sheets for Teams", 2, 0, 0]] }] }] }, solution: { patches: [{ file: "Code.gs", append: SUMMARY_FN }] }, explanation: "The register already holds every outcome; a summary is a grouping over it." },
  ],
  investigations: [
    { id: "d1", title: "Ana is not eligible", scenario: "Ana attended almost every session, but after a colleague retyped her attendance she is marked not eligible.", start: "sample", ops: [{ op: "setCell", sheet: "Participants", a1: "E2", value: "95%" }], expected: "Ana is issued a certificate.", actual: "Ran without an error, but Ana's Status says \"Not eligible: attendance and score must be numbers\".", symptoms: ["Only Ana's row changed", "Her attendance looks like 95%", "The value is left-aligned"], objective: "Find why Ana's attendance and score are not accepted as numbers although they look like numbers.", hints: ["Look at Participants!E2.", "Is \"95%\" a number or text here?", "Type 0.95 (or 95)."], cause: { question: "What is the cause?", options: ["Attendance was typed as the text \"95%\" instead of a number", "The minimum attendance is too high", "Her course is unknown", "The template is wrong"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Participants", a1: "E2", value: 0.95 }] }, verify: { cases: [{ useCurrentState: true, run: "issueCertificates", expect: [{ type: "cell", sheet: "Participants", a1: "H2", value: "Issued" }] }] }, explanation: "eligibility() refuses text on purpose; \"95%\" compared as text would give unpredictable results.", prevention: "Format the Attendance column as a percentage so typed values are stored as numbers." },
    { id: "d2", title: "A folder for every certificate", scenario: "Drive now shows two Sheets for Teams folders and a separate Apps Script Basics folder for each certificate.", start: "sample", patches: [{ file: "Code.gs", find: "  return found.hasNext() ? found.next() : parent.createFolder(name);", replace: "  return parent.createFolder(name);" }], expected: "One folder per course.", actual: "Ran without an error, but a new folder is created for every certificate, even when the course folder exists.", symptoms: ["Duplicate folder names in Certificates", "Each folder holds one certificate", "Nothing is wrong in the sheet"], objective: "Find why the existing course folder is not found, so a new folder is created for every certificate.", hints: ["Look at the Drive tree.", "Read getOrCreateFolder_().", "Is getFoldersByName()'s result used?"], cause: { question: "What is the cause?", options: ["The function always creates a folder instead of reusing the one it found", "Drive renames folders", "The course names have spaces", "The Certificates folder ID is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "issueCertificates", expect: [{ type: "js", expr: folderCount("Sheets for Teams"), label: "One Sheets for Teams folder" }, { type: "js", expr: folderCount("Apps Script Basics"), label: "One Apps Script Basics folder" }] }] }, explanation: "Drive does not stop duplicate names. Get-or-create must look before it creates.", prevention: "Test the folder count after a run (test t3)." },
    { id: "d3", title: "Gus's ID changed", scenario: "Gus Lee was given certificate ID ASB-20260313-KEEP1 by email. After the latest run the sheet shows a different ID.", start: "larger", patches: [{ file: "Code.gs", find: "    const id = String(row[cols[\"Certificate ID\"]]).trim() || certificateId(", replace: "    const id = certificateId(" }], expected: "Gus keeps ASB-20260313-KEEP1.", actual: "Ran without an error, but Gus's Certificate ID was replaced with a newly calculated one.", symptoms: ["Only rows that already had an ID change", "New rows look correct", "The printed certificate shows the new ID"], objective: "Find why a verification ID changes between runs when it must stay the same.", hints: ["Compare G9 before and after the run.", "Where does id come from?", "An existing ID should win."], cause: { question: "What is the cause?", options: ["The code always calculates a new ID instead of keeping the one in the sheet", "shortHash_() is random", "Gus's email changed", "The date format changed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "issueCertificates", expect: [{ type: "cell", sheet: "Participants", a1: "G9", value: "ASB-20260313-KEEP1" }] }] }, explanation: "An ID that has been given to someone must never change. existing || generated keeps it.", prevention: "Include a row with an existing ID in your test data (the larger dataset)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the certificate ID not use Utilities.getUuid()?", options: ["A UUID would be different on every run, so a reissued certificate would get a new ID", "UUIDs are too short", "getUuid() is not available", "UUIDs contain the email"], answer: 0, explain: "certificateId() gives the same ID for the same course, date and email.", misconception: "Unique is not enough; it must also be repeatable.", codeRef: "h3", concept: "Deterministic IDs" },
    { id: "q2", category: "concept", type: "mc", q: "What is the difference between \"Skipped\" and \"Not eligible\"?", options: ["Skipped means the data is incomplete; Not eligible means a rule was not met", "There is no difference", "Not eligible rows are deleted", "Skipped rows get a certificate later automatically"], answer: 0, explain: "Fix data for Skipped rows; Not eligible is an outcome.", misconception: "Both block a certificate, for different reasons.", codeRef: "h4", concept: "Status meaning" },
    { id: "q3", category: "method", type: "mc", q: "What does parent.getFoldersByName(\"Sheets for Teams\") return?", options: ["A FolderIterator over matching child folders", "A Folder", "true or false", "An array of names"], answer: 0, explain: "Use hasNext() and next() to read it.", misconception: "Drive can have several folders with the same name, so it returns an iterator.", codeRef: "h5", concept: "Iterators" },
    { id: "q4", category: "method", type: "mc", q: "Which object has setFontSize() in hit.getElement().setFontSize(28)?", options: ["Text, the element findText() matched", "Body", "Document", "Paragraph heading"], answer: 0, explain: "findText() returns a RangeElement; getElement() gives the Text.", misconception: "Formatting is applied to text elements.", codeRef: "h6", concept: "Document elements" },
    { id: "q5", category: "prediction", type: "predict", q: "Fay has attendance 0.85 and score 70. What is her Status after the run?", answer: "Issued", accept: ["issued"], explain: "Both limits are inclusive.", misconception: "70 is not below 70.", codeRef: "h2", concept: "Inclusive limits" },
    { id: "q6", category: "prediction", type: "predict", q: "How many folders named Apps Script Basics exist after two runs?", answer: "1", accept: ["1", "one"], explain: "The first run creates it; later runs find it.", misconception: "Get-or-create never duplicates.", codeRef: "h5", concept: "Get or create" },
    { id: "q7", category: "debugging", type: "error", q: "Status says \"Skipped: invalid completion date\". What do you check?", options: ["That Completed On holds a real date, not text", "The template", "The Courses sheet", "The attendance"], answer: 0, explain: "instanceof Date failed for that cell.", misconception: "Text that looks like a date is not a date.", codeRef: "h4", concept: "Dates as values" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are hours and instructor in a Courses sheet instead of on each participant row?", options: ["They are facts about the course, typed once and looked up", "Apps Script cannot read more columns", "To save Drive space", "Certificates need two sheets"], answer: 0, explain: "One change in Courses updates every new certificate (experiment 4).", misconception: "Repeating course details invites inconsistencies.", codeRef: "h1", concept: "Normalized data" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line that centres a paragraph: p.____(DocumentApp.HorizontalAlignment.CENTER);", answer: "setAlignment", accept: ["setalignment", "setAlignment"], explain: "Paragraph.setAlignment().", misconception: "setAlign() and center() do not exist.", codeRef: "h6", concept: "Paragraph formatting" },
    { id: "q10", category: "transfer", type: "short", q: "What else could be issued only when rules are met, with an ID people can quote?", answer: "Membership cards, safety training records, volunteer hour letters, exam result letters, permits, warranty registrations.", rubric: ["Names a document with eligibility rules", "States the rules", "Explains how the ID would be verified"], explain: "Rules, an ID and a register are a reusable pattern.", misconception: "The register sheet matters as much as the document.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Certificate generator", focus: "how eligibility is decided and why the certificate ID is repeatable",
    planVars: { DOCUMENT: "completion certificates for workshop participants" },
    planTask: "I want a Google Apps Script that issues {{DOCUMENT}} only to people who meet attendance and score rules, with a verification ID, a PDF per person and one folder per course.",
    modifyVars: { FEATURES: "A per-course template; an Issued On column; a 90-day completion window" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More certificate rules", modifyWhen: "When different courses need different designs or rules.",
    symptom: "A participant's certificate ID changed after the script ran again",
    constraints: "Never change an ID already in the sheet; never create duplicate course folders; never change the template",
  }),
  tests: [
    { id: "t1", name: "Ana's certificate has the exact expected text", kind: "local", dataset: "sample", run: "issueCertificates", expect: [{ type: "docText", doc: ANA_PDF, equals: ANA }], explain: "Fields, date and ID." },
    { id: "t2", name: "Certificate ID, Status and PDF URL are recorded", kind: "local", dataset: "sample", run: "issueCertificates", expect: [{ type: "sheetValues", sheet: "Participants", range: "G1:I7", values: STATUS }, { type: "log", equals: LOG }], explain: "Issued, not eligible, skipped and already issued." },
    { id: "t3", name: "One folder per course; existing folders are reused", kind: "local", dataset: "sample", run: "issueCertificates", expect: [{ type: "js", expr: folderCount("Sheets for Teams"), label: "Sheets for Teams reused" }, { type: "js", expr: folderCount("Apps Script Basics"), label: "Apps Script Basics created once" }, { type: "fileCount", folder: "Apps Script Basics", mime: "pdf", count: 2 }], explain: "Get or create." },
    { id: "t4", name: "Paragraphs are centred and the name is 28 pt bold", kind: "local", dataset: "sample", run: "issueCertificates", expect: [{ type: "js", expr: STYLE, label: "Certificate styling" }], explain: "setAlignment(), setFontSize(), setBold()." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "issueCertificates", expect: [{ type: "throws", message: "Missing column in Courses: Instructor" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice issues nothing new", kind: "local", dataset: "sample", runs: ["issueCertificates", "issueCertificates"], expect: [{ type: "fileCount", folder: "Apps Script Basics", mime: "pdf", count: 2 }, { type: "log", equals: "Issued 0, not eligible 1, skipped 1, already issued 4" }], explain: "Idempotency." },
    { id: "t7", name: "The template is never modified", kind: "local", dataset: "sample", run: "issueCertificates", expect: [{ type: "docUnchanged", doc: "Certificate Template" }], explain: "Copy then fill." },
    { id: "t8", name: "Larger data: kept ID, missing name, text date and 90% as text", kind: "local", dataset: "larger", run: "issueCertificates", expect: [{ type: "log", equals: "Issued 4, not eligible 2, skipped 3, already issued 1" }, { type: "cell", sheet: "Participants", a1: "G9", value: "ASB-20260313-KEEP1" }, { type: "cell", sheet: "Participants", a1: "H11", value: "Skipped: invalid completion date" }, { type: "cell", sheet: "Participants", a1: "H12", value: "Not eligible: attendance and score must be numbers" }], explain: "Validation order and kept IDs." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates everything once", kind: "local", dataset: "empty", runs: ["setupCertificates", "setupCertificates"], expect: [{ type: "return", value: "skipped" }, { type: "docText", doc: "Certificate Template", includes: ["{{Name}}", "{{Certificate ID}}"] }, { type: "rowCount", sheet: "Participants", rows: 5 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Docs: certificate layout", kind: "manual", manual: "Install the script, run setupCertificates and issueCertificates, open Certificates/Apps Script Basics in Drive and open Ana Silva's PDF. Confirm the text is centred, the name is large and bold, and the ID matches the sheet.", explain: "Fonts and page layout can only be checked in real Google Docs." },
  ],
  extension: {
    title: "Verification page data",
    brief: "Write a public-safe Verification sheet (Certificate ID, Name initials, Course, Completed On) that a web page could check, without emails or scores.",
    requirements: ["Only Issued rows are listed.", "Names are shortened to first name and last initial.", "No email, attendance or score columns.", "The sheet is rebuilt on every run."],
    acceptance: ["The sample data gives three rows: ASB-…X2RYY Ana S., SFT-…ICLPW Cara N., ASB-…AFDVI Fay O., plus Dev's earlier ID.", "Running twice gives the same rows.", "All existing tests still pass."],
    hints: ["Filter rows by Status.", "name.split(\" \") gives first and last name.", "Clear the sheet before writing."],
  },
  reflection: ["Which rules decide who receives a certificate in your context?", "Who should be able to change those rules?", "How would someone verify a certificate you issued last year?", "What personal data should never appear on a certificate?", "What should happen if a participant's name was misspelled?"],
  reliability: {
    runTwice: "Issued rows are skipped and course folders are reused (tests t3 and t6).",
    missingData: "Missing sheets, columns or Script Properties stop the run. Rows with no name, an unknown course or an invalid date are skipped; text instead of numbers makes a row not eligible, with the reason in Status.",
    serviceFails: "If a run stops part-way, certificates already created exist in Drive but the register is not written yet; the next run would create them again. Check the course folders before rerunning.",
    permissions: "Spreadsheets, Google Docs and Google Drive access. It never deletes, shares or emails files.",
    resources: "Creates course folders (only if missing), one Google Doc and one PDF per issued certificate, and writes Certificate ID, Status and PDF URL.",
    recovery: "Fix the data named in Status and run again. To reissue, clear Status but keep the Certificate ID.",
  },
  install: docsInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupCertificates() once: it creates the Participants and Courses sheets with sample data, a Certificate Template document and a Certificates folder, and saves their IDs in Script Properties.",
    run: "issueCertificates",
    verify: "Certificates/Apps Script Basics holds Ana's and Fay's certificates and Certificates/Sheets for Teams holds Cara's; Participants shows IDs, statuses and links.",
    troubleshoot: [
      { problem: "Everyone is \"Not eligible: attendance …\"", fix: "Check the Attendance values are numbers: 0.95, 95 or 95% formatted as a percentage." },
      { problem: "Status says Skipped: unknown course", fix: "The Course must match a row in Courses exactly (spaces at the ends are ignored)." },
      { problem: "Duplicate course folders", fix: "Rename or merge them in Drive; the script reuses the first folder it finds." },
    ],
    reset: "Clear Status and PDF URL to reissue (keep Certificate ID so it stays the same). The script never deletes certificates.",
  }),
  recording: {
    hook: "In this lesson we'll build a certificate generator in Google Apps Script that checks eligibility rules, gives every certificate a verification ID and files the PDFs by course.",
    objectives: ["Apply eligibility rules with clear reasons", "Generate repeatable IDs", "Get or create course folders", "Style and export certificates"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Checking scores and typing certificates by hand.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the data", show: "Participants and Courses.", click: "Data tab → Participants", type: "", highlight: "", explain: "Attendance as 0.95 and as 100.", expected: "Six participants.", action: { tab: "data", sheet: "Participants" } },
      { title: "The rules", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "First failed rule becomes the reason.", expected: "eligibility highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: who qualifies? (Ana, Cara, Fay)", expected: "✓ and ✗ rows.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "The ID", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Same inputs, same ID.", expected: "certificateId highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Get or create", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "Look for the folder before creating it.", expected: "getOrCreateFolder_ highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Open Ana's certificate.", expected: "Two course folders with PDFs.", action: { tab: "run", run: "issueCertificates", sheet: "@drive" } },
      { title: "The register", show: "Participants.", click: "Participants tab", type: "", highlight: "h7", explain: "IDs, statuses and links.", expected: "Issued, Not eligible, Skipped.", action: { tab: "run", sheet: "Participants" } },
      { title: "Change a rule", show: "Experiment 1.", click: "Experiments → Relax the attendance rule", type: "", highlight: "", explain: "Ben qualifies at 75%.", expected: "Ben's certificate appears.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More certificate rules", type: "", highlight: "", explain: "Per-course templates, verified by tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a certificate generator that applies rules fairly, issues IDs people can verify and keeps Drive organized by course. Adapt the rules and template to your own programs.",
    optional: "Show investigation 3: why an issued ID must never be recalculated.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupCertificates and complete the authorization (Sheets, Docs and Drive).", "Show the Certificate Template.", "Run issueCertificates.", "Open Certificates in Drive and show one folder per course.", "Open Ana Silva's PDF and point out the ID.", "Return to Participants and show the register."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Generate Certificates with Eligibility Rules and Verification IDs",
    alt: "Automated Course Certificates from Google Sheets with Apps Script",
    thumbnail: "A certificate PDF with a highlighted ID next to a participants sheet, text \"Certificates you can verify\".",
    chapters: ["Certificates by hand", "Participants and courses", "Eligibility rules", "Verification IDs", "Get or create folders", "Fill and style", "Export the PDF", "The register", "Debug changing IDs", "Extend with AI"],
  },
  officialReferences: [
    { label: "Folder.getFoldersByName()", url: "https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String)" },
    { label: "Paragraph.setAlignment()", url: "https://developers.google.com/apps-script/reference/document/paragraph#setAlignment(HorizontalAlignment)" },
    { label: "Text class", url: "https://developers.google.com/apps-script/reference/document/text" },
    { label: "Document.getAs()", url: "https://developers.google.com/apps-script/reference/document/document#getAs(String)" },
  ],
  glossary: [
    ["Eligibility rule", "A condition a person must meet, such as attendance of at least 80%."],
    ["Verification ID", "A code printed on a document that can be checked against a register."],
    ["Deterministic", "Always giving the same output for the same input."],
    ["Hash", "A short value calculated from longer text."],
    ["Get or create", "Look for an existing resource first and create it only if it is missing."],
    ["Iterator", "An object read one item at a time with hasNext() and next()."],
    ["Register", "The sheet that records every certificate that was issued."],
    ["Inclusive limit", "A limit that the value itself meets, such as 70 for a pass mark of 70."],
  ],
};
