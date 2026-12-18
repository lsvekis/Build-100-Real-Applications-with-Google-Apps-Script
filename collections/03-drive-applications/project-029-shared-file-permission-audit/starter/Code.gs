/**
 * Project 29 — Shared File and Permission Audit Reporter (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: read Audit Settings, list the files and log each file's sharing from sharingInfo_().
  // Step 3: write Sharing Audit with assessSharing() and outsidePeople(), highest risk first.
  // Step 4: write People Outside and the totals. Never change sharing.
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
  // Step 3: High for public or link-edit, Medium for link sharing or outside people,
  //         Low for outside owners, many editors or hidden details.
  return { risk: "OK", findings: [] };
}

/** Editors and viewers whose email is not in the company domain. Editors come first. */
function outsidePeople(info, domain) {
  // Step 3: editors, then viewers, whose domain is not the company domain.
  return [];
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
