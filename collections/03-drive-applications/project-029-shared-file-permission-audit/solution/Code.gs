/**
 * Project 29 — Shared File and Permission Audit Reporter
 * auditSharing(): reads every file below the folder in AUDIT_FOLDER_ID and
 * reports, for each, its owner, link sharing, editors and viewers, the people
 * outside the company domain, and a risk level with the reasons. A second
 * sheet lists each outside person and what they can open. It only reads:
 * nothing is unshared or changed, and appsscript.json asks for read-only
 * Drive access. Where the person running the script may only view a file,
 * Drive does not reveal its editors and viewers, and the report says so.
 */
const AUDIT_CONFIG = {
  settingsSheet: "Audit Settings",
  sheet: "Sharing Audit",
  peopleSheet: "People Outside",
  headers: ["File", "Folder", "Owner", "Link Sharing", "Link Permission", "Editors", "Viewers", "Outside People", "Risk", "Findings", "Link", "ID"],
  folderProperty: "AUDIT_FOLDER_ID",
  maxFiles: 2000
};

const RISK_ORDER = ["High", "Medium", "Low", "OK"];

function auditSharing() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readAuditSettings(readTable_(ss, AUDIT_CONFIG.settingsSheet));
  const root = DriveApp.getFolderById(requireProperty_(AUDIT_CONFIG.folderProperty));

  const rows = [];
  const outside = new Map();
  listFiles_(root).forEach(({ file, path }) => {
    const info = sharingInfo_(file);
    const result = assessSharing(info, settings);
    const people = outsidePeople(info, settings.domain);
    people.forEach(p => {
      const entry = outside.get(p.email) || { access: "View", files: [] };
      if (p.access === "Edit") entry.access = "Edit";
      entry.files.push(file.getName());
      outside.set(p.email, entry);
    });
    rows.push([
      file.getName(), path, info.owner || "(shared drive)", info.access, info.access === "PRIVATE" ? "" : info.permission,
      info.canSeeSharing ? info.editors.join(", ") : "(not visible)", info.canSeeSharing ? info.viewers.join(", ") : "(not visible)",
      people.map(p => p.email).join(", "), result.risk, result.findings.join(" · "), file.getUrl(), file.getId()
    ]);
  });
  rows.sort((a, b) => RISK_ORDER.indexOf(a[8]) - RISK_ORDER.indexOf(b[8]) || (a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1));

  const sheet = ss.getSheetByName(AUDIT_CONFIG.sheet) || ss.insertSheet(AUDIT_CONFIG.sheet);
  sheet.clearContents();
  const out = [AUDIT_CONFIG.headers].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
  sheet.setFrozenRows(1);

  const peopleRows = [["Email", "Access", "Files", "File Names"]].concat(
    Array.from(outside, ([email, e]) => [email, e.access, e.files.length, e.files.join(", ")])
      .sort((a, b) => a[0] < b[0] ? -1 : 1));
  const peopleSheet = ss.getSheetByName(AUDIT_CONFIG.peopleSheet) || ss.insertSheet(AUDIT_CONFIG.peopleSheet);
  peopleSheet.clearContents();
  peopleSheet.getRange(1, 1, peopleRows.length, 4).setValues(peopleRows);

  const count = (risk) => rows.filter(r => r[8] === risk).length;
  console.log("Audited " + rows.length + " files: " + count("High") + " high, " + count("Medium") + " medium, " + count("Low") + " low, " + count("OK") + " OK · " + outside.size + " people outside " + settings.domain + ". Nothing was changed.");
  return { files: rows.length, high: count("High") };
}

/** Audit Settings (Setting | Value) → { domain, maxEditors }. */
function readAuditSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const domain = String(map["Company Domain"] || "").trim().toLowerCase().replace(/^@/, "");
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
    throw new Error("Audit Settings: Company Domain must look like example.com.");
  }
  const maxEditors = map["Max Editors"] === "" || map["Max Editors"] === undefined ? 10 : Number(map["Max Editors"]);
  if (!(maxEditors >= 1)) {
    throw new Error("Audit Settings: Max Editors must be a number of 1 or more.");
  }
  return { domain: domain, maxEditors: maxEditors };
}

/**
 * Risk and reasons from plain sharing information, so it can be tested without Drive.
 * High: public on the web, or anyone with the link can edit. Medium: link sharing,
 * or people outside the domain. Low: owned outside the domain, many editors, or
 * sharing details hidden from the person running the audit.
 */
function assessSharing(info, settings) {
  const findings = [];
  let level = 3;
  const raise = (to, text) => { findings.push(text); level = Math.min(level, to); };
  if (info.access === "ANYONE") raise(0, "Public on the web");
  if (info.access === "ANYONE_WITH_LINK") raise(info.permission === "EDIT" ? 0 : 1, info.permission === "EDIT" ? "Anyone with the link can edit" : "Anyone with the link can " + info.permission.toLowerCase());
  const people = outsidePeople(info, settings.domain);
  const outsideEditors = people.filter(p => p.access === "Edit").length;
  if (outsideEditors) raise(1, outsideEditors + " editor(s) outside " + settings.domain);
  if (people.length > outsideEditors) raise(1, (people.length - outsideEditors) + " viewer(s) outside " + settings.domain);
  if (info.owner && domainOf(info.owner) !== settings.domain) raise(2, "Owned outside " + settings.domain);
  if (info.editors.length > settings.maxEditors) raise(2, info.editors.length + " editors (more than " + settings.maxEditors + ")");
  if (!info.canSeeSharing) raise(2, "Editors and viewers not visible: you can only view this file");
  return { risk: RISK_ORDER[level], findings: findings };
}

/** Editors and viewers whose email is not in the company domain. Editors come first. */
function outsidePeople(info, domain) {
  const people = [];
  info.editors.forEach(e => { if (domainOf(e) !== domain) people.push({ email: e, access: "Edit" }); });
  info.viewers.forEach(v => { if (domainOf(v) !== domain) people.push({ email: v, access: "View" }); });
  return people;
}

function domainOf(email) {
  return String(email).split("@").pop().toLowerCase();
}

/**
 * Reads sharing information. Drive returns empty editor and viewer lists when
 * the person running the script cannot edit the file, so canSeeSharing records
 * whether the lists can be trusted: the runner must be the owner or an editor.
 */
function sharingInfo_(file) {
  const me = Session.getEffectiveUser().getEmail();
  const owner = file.getOwner();
  const editors = file.getEditors().map(u => u.getEmail());
  const viewers = file.getViewers().map(u => u.getEmail());
  const ownerEmail = owner ? owner.getEmail() : "";
  return {
    owner: ownerEmail,
    access: String(file.getSharingAccess()),
    permission: String(file.getSharingPermission()),
    editors: editors,
    viewers: viewers,
    canSeeSharing: !owner || ownerEmail === me || editors.indexOf(me) >= 0
  };
}

/** Every file in the folder tree with its folder path. */
function listFiles_(root) {
  const files = [];
  const queue = [{ folder: root, path: root.getName() }];
  while (queue.length && files.length < AUDIT_CONFIG.maxFiles) {
    const next = queue.shift();
    const it = next.folder.getFiles();
    while (it.hasNext() && files.length < AUDIT_CONFIG.maxFiles) files.push({ file: it.next(), path: next.path });
    const subs = next.folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      queue.push({ folder: sub, path: next.path + " / " + sub.getName() });
    }
  }
  return files;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found. Run setupAudit() first.");
  }
  return sheet.getDataRange().getValues();
}

function requireProperty_(key) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value) {
    throw new Error("Script Property " + key + " is missing. Run setupAudit() first.");
  }
  return value;
}
