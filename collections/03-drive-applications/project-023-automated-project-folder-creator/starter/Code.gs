/**
 * Project 23 — Automated Project Folder Creator (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read Projects and Folder Templates, skip rows that are not Ready, mark invalid rows.
  // TODO Step 3: create or reuse a folder per valid project and write Status, Folder URL and Created.
  // TODO Step 4: add the template's subfolders with buildTree() and ensurePath_(), and a README.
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
  // TODO Step 4
  return [];
}

/** "" when the row can be created, otherwise the reason. */
function validateProject(code, name, template, templates) {
  // TODO Step 2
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
  // TODO Step 4
  return 0;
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
