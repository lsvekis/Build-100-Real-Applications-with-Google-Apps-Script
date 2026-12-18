/**
 * Project 23 — Automated Project Folder Creator
 * For every project marked Ready in the Projects sheet, creates a folder
 * named "P-101 Website Redesign" inside the Projects root folder, with the
 * subfolders its template lists in Folder Templates and a README.txt. A
 * folder that already exists is reused and only missing subfolders are
 * added, so running it again never creates duplicates. Nothing is deleted.
 */
const FOLDER_CONFIG = {
  projectsSheet: "Projects",
  templatesSheet: "Folder Templates",
  projectColumns: ["Project Code", "Project Name", "Client", "Template", "Status", "Folder URL", "Created"],
  templateColumns: ["Template", "Path"],
  rootProperty: "PROJECTS_ROOT_ID",
  readyStatus: "Ready",
  codePattern: /^P-\d{3}$/,
  readmeName: "README.txt",
  dateFormat: "yyyy-MM-dd HH:mm"
};

function createProjectFolders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const values = readTable_(ss, FOLDER_CONFIG.projectsSheet);
  const cols = findColumns(values[0], FOLDER_CONFIG.projectColumns, FOLDER_CONFIG.projectsSheet);
  const templates = parseTemplates(readTable_(ss, FOLDER_CONFIG.templatesSheet));
  const root = DriveApp.getFolderById(requireProperty_(FOLDER_CONFIG.rootProperty));
  const stamp = Utilities.formatDate(new Date(), tz, FOLDER_CONFIG.dateFormat);
  const counts = { created: 0, linked: 0, invalid: 0, other: 0, subfolders: 0 };
  const out = values.slice(1).map(r => [r[cols.Status], r[cols["Folder URL"]], r[cols.Created]]);

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row[cols.Status] !== FOLDER_CONFIG.readyStatus || row[cols["Folder URL"]]) { counts.other++; continue; }
    const problem = validateProject(row[cols["Project Code"]], row[cols["Project Name"]], row[cols.Template], templates);
    if (problem) {
      out[i - 1][0] = "Invalid: " + problem;
      counts.invalid++;
      continue;
    }
    const name = folderName(row[cols["Project Code"]], row[cols["Project Name"]]);
    const existing = root.getFoldersByName(name);
    const isNew = !existing.hasNext();
    const folder = isNew ? root.createFolder(name) : existing.next();
    let added = 0;
    buildTree(templates.get(String(row[cols.Template]).trim())).forEach(path => { added += ensurePath_(folder, path); });
    if (!folder.getFilesByName(FOLDER_CONFIG.readmeName).hasNext()) {
      folder.createFile(FOLDER_CONFIG.readmeName, readmeText(row, cols, stamp), MimeType.PLAIN_TEXT);
    }
    counts.subfolders += added;
    if (isNew) counts.created++; else counts.linked++;
    out[i - 1] = [isNew ? "Created" : "Linked existing folder (" + added + " subfolders added)", folder.getUrl(), stamp];
  }

  if (out.length) {
    ss.getSheetByName(FOLDER_CONFIG.projectsSheet).getRange(2, cols.Status + 1, out.length, 3).setValues(out);
  }
  console.log("Created " + counts.created + ", linked " + counts.linked + ", invalid " + counts.invalid + ", not ready or done " + counts.other + " · " + counts.subfolders + " subfolders created");
  return counts;
}

/** Folder Templates → Map { "Standard" → ["01 Admin", "02 Design/Drafts", …] }. */
function parseTemplates(values) {
  const cols = findColumns(values[0], FOLDER_CONFIG.templateColumns, FOLDER_CONFIG.templatesSheet);
  const map = new Map();
  values.slice(1).forEach(r => {
    const name = String(r[cols.Template]).trim();
    const path = String(r[cols.Path]).split("/").map(p => p.trim()).filter(Boolean).join("/");
    if (!name || !path) return;
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(path);
  });
  return map;
}

/** Every folder the paths need, parents first, without duplicates: "a/b" also needs "a". */
function buildTree(paths) {
  const all = new Set();
  paths.forEach(path => {
    const parts = path.split("/");
    for (let i = 1; i <= parts.length; i++) all.add(parts.slice(0, i).join("/"));
  });
  return Array.from(all).sort();
}

/** "" when the row can be created, otherwise the reason. */
function validateProject(code, name, template, templates) {
  if (!FOLDER_CONFIG.codePattern.test(String(code).trim())) return "code must look like P-123";
  if (!String(name).trim()) return "project name is empty";
  if (!templates.has(String(template).trim())) return "unknown template " + template;
  return "";
}

function folderName(code, name) {
  return String(code).trim() + " " + String(name).trim().replace(/[\\/]/g, "-");
}

function readmeText(row, cols, stamp) {
  return [folderName(row[cols["Project Code"]], row[cols["Project Name"]]), "Client: " + row[cols.Client], "Template: " + row[cols.Template], "Folder created " + stamp + " by the Project Folder Creator."].join("\n");
}

/** Creates the missing folders along one path below parent. Returns how many were created. */
function ensurePath_(parent, path) {
  let folder = parent, created = 0;
  path.split("/").forEach(part => {
    const found = folder.getFoldersByName(part);
    if (found.hasNext()) {
      folder = found.next();
    } else {
      folder = folder.createFolder(part);
      created++;
    }
  });
  return created;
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
    throw new Error("Script Property " + key + " is missing. Run setupProjectFolders() first.");
  }
  return value;
}
