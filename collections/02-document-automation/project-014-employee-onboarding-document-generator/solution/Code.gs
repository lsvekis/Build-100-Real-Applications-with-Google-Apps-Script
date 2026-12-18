/**
 * Project 14 — Employee Onboarding Document Generator
 * Creates a welcome pack for every new employee from the Onboarding Template.
 * Department details (buddy and first-week checklist) come from the
 * Departments sheet; the checklist becomes a numbered list, and the
 * "Remote setup" section is removed for people who work in an office.
 * Employees records the status and the document link. The template is never changed.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const people = readTable_(ss, ONB_CONFIG.employeesSheet);
  const cols = findColumns(people[0], ONB_CONFIG.employeeColumns, ONB_CONFIG.employeesSheet);
  const departments = readDepartments(readTable_(ss, ONB_CONFIG.departmentsSheet));
  const template = DriveApp.getFileById(requireProperty_(ONB_CONFIG.templateProperty));
  const folder = DriveApp.getFolderById(requireProperty_(ONB_CONFIG.folderProperty));

  const out = [];
  const counts = { created: 0, skipped: 0, done: 0 };
  for (let i = 1; i < people.length; i++) {
    const row = people[i];
    const keep = [row[cols.Status], row[cols["Document URL"]]];
    if (row.every(v => v === "")) { out.push(keep); continue; }
    if (row[cols.Status] === ONB_CONFIG.doneStatus) { counts.done++; out.push(keep); continue; }

    const name = String(row[cols.Name]).trim();
    const dept = departments.get(String(row[cols.Department]).trim());
    const start = row[cols["Start Date"]];
    if (!name || !dept || !(start instanceof Date)) {
      counts.skipped++;
      out.push(["Skipped: " + (!name ? "missing name" : !dept ? "unknown department" : "invalid start date"), ""]);
      continue;
    }
    const fields = {
      "First Name": firstName(name), Name: name, Role: String(row[cols.Role]).trim(), Department: dept.name,
      Manager: String(row[cols.Manager]).trim(), Buddy: dept.buddy,
      "Start Date": Utilities.formatDate(start, tz, ONB_CONFIG.dateFormat),
      "Ship By": Utilities.formatDate(addDays_(start, -ONB_CONFIG.shipDaysBefore, tz), tz, ONB_CONFIG.dateFormat)
    };
    const remote = String(row[cols.Location]).trim().toLowerCase() === "remote";
    const doc = createOnboardingDoc_(template, folder, fields, dept.checklist, remote);
    counts.created++;
    out.push([ONB_CONFIG.doneStatus, doc.getUrl()]);
  }

  if (out.length) {
    ss.getSheetByName(ONB_CONFIG.employeesSheet).getRange(2, cols.Status + 1, out.length, 2).setValues(out);
  }
  console.log("Created " + counts.created + ", skipped " + counts.skipped + ", already created " + counts.done);
  return counts;
}

/** Departments sheet → Map { "Engineering" → { name, buddy, checklist: [...] } }. */
function readDepartments(values) {
  const cols = findColumns(values[0], ONB_CONFIG.departmentColumns, ONB_CONFIG.departmentsSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const name = String(row[cols.Department]).trim();
    if (name) map.set(name, { name, buddy: String(row[cols.Buddy]).trim(), checklist: checklistItems(row[cols.Checklist]) });
  });
  return map;
}

/** "A; B\nC" → ["A", "B", "C"]. Items can be separated by semicolons or line breaks. */
function checklistItems(text) {
  return String(text).split(/[;\n]/).map(s => s.trim()).filter(Boolean);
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
  const copy = template.makeCopy("Onboarding - " + fields.Name, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  insertChecklist_(body, checklist.length ? checklist : [ONB_CONFIG.defaultChecklist]);
  if (!remote) {
    removeSection_(body, ONB_CONFIG.remoteSection);
  }
  doc.saveAndClose();
  return doc;
}

/** Replaces the paragraph holding {{CHECKLIST}} with one numbered list item per entry, in order. */
function insertChecklist_(body, items) {
  const hit = body.findText(ONB_CONFIG.checklistMarker.replace(/[{}]/g, "\\$&"));
  if (!hit) return 0;
  const para = hit.getElement().getParent();
  const index = body.getChildIndex(para);
  items.forEach((item, n) => {
    body.insertListItem(index + n, item).setGlyphType(DocumentApp.GlyphType.NUMBER);
  });
  para.removeFromParent();
  return items.length;
}

/** Removes a heading with this text and everything up to the next heading. Returns the number of elements removed. */
function removeSection_(body, title) {
  const children = [];
  for (let i = 0; i < body.getNumChildren(); i++) {
    children.push(body.getChild(i));
  }
  const start = children.findIndex(el => isHeading_(el) && el.asParagraph().getText().trim() === title);
  if (start < 0) return 0;
  let end = start + 1;
  while (end < children.length && !isHeading_(children[end])) {
    end++;
  }
  children.slice(start, end).forEach(el => el.removeFromParent());
  return end - start;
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
