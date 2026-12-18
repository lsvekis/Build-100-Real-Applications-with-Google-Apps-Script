/**
 * Project 14 — Employee Onboarding Document Generator (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const ONB_CONFIG = {
  employeesSheet: "Employees",
  departmentsSheet: "Departments",
  employeeColumns: ["Name", "Email", "Department", "Role", "Manager", "Start Date", "Location", "Status", "Document URL"],
  departmentColumns: ["Department", "Buddy", "Checklist"],
  templateProperty: "TEMPLATE_ID",
  folderProperty: "ONBOARDING_FOLDER_ID",
  doneStatus: "Created",
  remoteSection: "Remote setup",
  checklistMarker: "{{CHECKLIST}}",
  defaultChecklist: "Your manager will share your checklist on your first day.",
  shipDaysBefore: 7,
  dateFormat: "EEEE, MMMM d, yyyy"
};

function generateOnboardingDocs() {
  // TODO Step 2: read Employees and Departments.
  // TODO Step 3: build the fields for each new employee and copy the template.
  // TODO Step 4: insert the checklist and remove the remote section for office staff.
  // TODO Step 5: write Status and Document URL back to Employees.
}

/** Departments sheet → Map { "Engineering" → { name, buddy, checklist: [...] } }. */
function readDepartments(values) {
  // TODO
  return new Map();
}

/** "A; B\nC" → ["A", "B", "C"]. Items can be separated by semicolons or line breaks. */
function checklistItems(text) {
  // TODO
  return [];
}

function firstName(name) {
  return String(name).trim().split(/\s+/)[0];
}

/** Adds whole days to a date, counted in the given time zone. */
function addDays_(date, days, tz) {
  const [y, m, d] = Utilities.formatDate(date, tz, "yyyy-M-d").split("-").map(Number);
  return new Date(y, m - 1, d + days);
}

/** Copies the template, fills the fields, inserts the checklist and removes the remote section when not needed. */
function createOnboardingDoc_(template, folder, fields, checklist, remote) {
  // TODO
  return null;
}

/** Replaces the paragraph holding {{CHECKLIST}} with one numbered list item per entry, in order. */
function insertChecklist_(body, items) {
  // TODO
  return 0;
}

/** Removes a heading with this text and everything up to the next heading. Returns the number of elements removed. */
function removeSection_(body, title) {
  // TODO
  return 0;
}

function isHeading_(el) {
  return el.getType() === DocumentApp.ElementType.PARAGRAPH &&
    el.asParagraph().getHeading() !== DocumentApp.ParagraphHeading.NORMAL;
}

function findColumns(headers, names, sheetName) {
  const cols = {};
  const clean = headers.map(h => String(h).trim());
  names.forEach(name => {
    const i = clean.indexOf(name);
    if (i < 0) {
      throw new Error("Missing column in " + sheetName + ": " + name);
    }
    cols[name] = i;
  });
  return cols;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupOnboarding() first.");
  }
  return value;
}
