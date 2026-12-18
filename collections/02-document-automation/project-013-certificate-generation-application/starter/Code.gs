/**
 * Project 13 — Certificate Generation Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read Participants and Courses.
  // TODO Step 3: check each participant with eligibility() and make a certificate ID.
  // TODO Step 4: create the certificate PDF in the course's folder.
  // TODO Step 5: write Certificate ID, Status and PDF URL back.
}

function readCourses(values) {
  // TODO Step 2: return a Map from course name to { name, hours, instructor }.
  return new Map();
}

function eligibility(attendance, score) {
  // TODO Step 3: return "" or the reason, e.g. "attendance 75% < 80%".
  return "";
}

function certificateId(course, date, email, tz) {
  // TODO Step 3: course initials + "-" + yyyyMMdd + "-" + shortHash_(email).
  return "";
}

function shortHash_(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = (h * 33 + text.charCodeAt(i)) % 2147483647;
  }
  return h.toString(36).toUpperCase().padStart(5, "0").slice(-5);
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
