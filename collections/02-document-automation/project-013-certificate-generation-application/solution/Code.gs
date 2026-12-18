/**
 * Project 13 — Certificate Generation Application
 * Issues a certificate to every participant who meets the attendance and
 * score rules. Each certificate gets a verification ID, is filled from the
 * Certificate Template, styled, and exported as a PDF into a folder per course
 * (created when missing, reused when present). Participants records the ID,
 * status and PDF link. The template is never changed.
 */
const CERT_CONFIG = {
  participantsSheet: "Participants",
  coursesSheet: "Courses",
  participantColumns: ["Name", "Email", "Course", "Completed On", "Attendance", "Score", "Certificate ID", "Status", "PDF URL"],
  courseColumns: ["Course", "Hours", "Instructor"],
  minAttendance: 80,
  minScore: 70,
  templateProperty: "TEMPLATE_ID",
  folderProperty: "CERTIFICATES_FOLDER_ID",
  doneStatus: "Issued",
  dateFormat: "MMMM d, yyyy"
};

function issueCertificates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const people = readTable_(ss, CERT_CONFIG.participantsSheet);
  const cols = findColumns(people[0], CERT_CONFIG.participantColumns, CERT_CONFIG.participantsSheet);
  const courses = readCourses(readTable_(ss, CERT_CONFIG.coursesSheet));
  const template = DriveApp.getFileById(requireProperty_(CERT_CONFIG.templateProperty));
  const root = DriveApp.getFolderById(requireProperty_(CERT_CONFIG.folderProperty));

  const out = [];
  const counts = { issued: 0, notEligible: 0, skipped: 0, done: 0 };
  for (let i = 1; i < people.length; i++) {
    const row = people[i];
    const keep = [row[cols["Certificate ID"]], row[cols.Status], row[cols["PDF URL"]]];
    if (row.every(v => v === "")) { out.push(keep); continue; }
    if (row[cols.Status] === CERT_CONFIG.doneStatus) { counts.done++; out.push(keep); continue; }

    const course = courses.get(String(row[cols.Course]).trim());
    const name = String(row[cols.Name]).trim();
    if (!name || !course || !(row[cols["Completed On"]] instanceof Date)) {
      counts.skipped++;
      out.push(["", "Skipped: " + (!name ? "missing name" : !course ? "unknown course" : "invalid completion date"), ""]);
      continue;
    }
    const reason = eligibility(row[cols.Attendance], row[cols.Score]);
    if (reason) {
      counts.notEligible++;
      out.push(["", "Not eligible: " + reason, ""]);
      continue;
    }
    const id = String(row[cols["Certificate ID"]]).trim() || certificateId(course.name, row[cols["Completed On"]], row[cols.Email], tz);
    const fields = {
      Name: name, Course: course.name, Hours: String(course.hours), Instructor: course.instructor,
      "Completed On": Utilities.formatDate(row[cols["Completed On"]], tz, CERT_CONFIG.dateFormat), "Certificate ID": id
    };
    const folder = getOrCreateFolder_(root, course.name);
    const pdf = createCertificate_(template, folder, fields);
    counts.issued++;
    out.push([id, CERT_CONFIG.doneStatus, pdf.getUrl()]);
  }

  if (out.length) {
    ss.getSheetByName(CERT_CONFIG.participantsSheet).getRange(2, cols["Certificate ID"] + 1, out.length, 3).setValues(out);
  }
  console.log("Issued " + counts.issued + ", not eligible " + counts.notEligible + ", skipped " + counts.skipped + ", already issued " + counts.done);
  return counts;
}

/** Courses sheet → Map { "Apps Script Basics" → { name, hours, instructor } }. */
function readCourses(values) {
  const cols = findColumns(values[0], CERT_CONFIG.courseColumns, CERT_CONFIG.coursesSheet);
  const map = new Map();
  values.slice(1).forEach(row => {
    const name = String(row[cols.Course]).trim();
    if (name) map.set(name, { name, hours: row[cols.Hours], instructor: String(row[cols.Instructor]).trim() });
  });
  return map;
}

/** Returns "" when eligible, otherwise the first rule that is not met. Accepts 0.95 or 95 for attendance. */
function eligibility(attendance, score) {
  if (typeof attendance !== "number" || typeof score !== "number") return "attendance and score must be numbers";
  const percent = attendance <= 1 ? Math.round(attendance * 100) : attendance;
  if (percent < CERT_CONFIG.minAttendance) return "attendance " + percent + "% < " + CERT_CONFIG.minAttendance + "%";
  if (score < CERT_CONFIG.minScore) return "score " + score + " < " + CERT_CONFIG.minScore;
  return "";
}

/** A repeatable verification ID: course initials, completion date and a short code from the email. */
function certificateId(course, date, email, tz) {
  const initials = String(course).split(/\s+/).map(w => w.charAt(0).toUpperCase()).join("");
  return initials + "-" + Utilities.formatDate(date, tz, "yyyyMMdd") + "-" + shortHash_(String(email).trim().toLowerCase());
}

function shortHash_(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = (h * 33 + text.charCodeAt(i)) % 2147483647;
  }
  return h.toString(36).toUpperCase().padStart(5, "0").slice(-5);
}

/** Returns the child folder with this name, creating it only if it does not exist. */
function getOrCreateFolder_(parent, name) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

/** Copies the template into the folder, fills it, makes the name stand out and exports a PDF. */
function createCertificate_(template, folder, fields) {
  const copy = template.makeCopy("Certificate - " + fields.Name + " - " + fields.Course, folder);
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  body.getParagraphs().forEach(p => p.setAlignment(DocumentApp.HorizontalAlignment.CENTER));
  const hit = body.findText(escapeRegex_(fields.Name));
  if (hit) {
    hit.getElement().setFontSize(28).setBold(true);
  }
  doc.saveAndClose();
  return folder.createFile(doc.getAs(MimeType.PDF));
}

function escapeRegex_(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
    throw new Error("Script Property " + key + " is missing. Run setupCertificates() first.");
  }
  return value;
}
