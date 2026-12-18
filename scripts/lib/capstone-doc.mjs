// Writes Project 100's CAPSTONE.md (the reference capstone in thirteen parts) from content/capstone.mjs.
import fs from "node:fs";
import path from "node:path";
import { CAPSTONE_SECTIONS, CAPSTONE_REFERENCE, capstoneMarkdown } from "../../content/capstone.mjs";

export function capstoneDoc() {
  const values = {}, checks = {};
  CAPSTONE_SECTIONS.forEach(s => { Object.assign(values, s.reference); s.checks.forEach((c, j) => { checks[s.id + ":" + j] = true; }); });
  return capstoneMarkdown("Reference capstone: " + CAPSTONE_REFERENCE.name, values, checks,
    "Project 100 of the Google Apps Script 100 Applications Project Academy. This document describes the Expense Claims application in this folder (Code.gs, Claims.html, Tests.gs, Setup.gs, appsscript.json) in the thirteen parts of a professional application. The people, email addresses and receipt links are fictional. Use the capstone builder on the academy site to write the same document for your own application.");
}

export function writeCapstoneDoc(root) {
  const f = path.join(root, CAPSTONE_REFERENCE.folder, "solution/CAPSTONE.md");
  const text = capstoneDoc();
  if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== text) fs.writeFileSync(f, text);
  return text;
}

export function capstoneData() {
  return { reference: CAPSTONE_REFERENCE.name, sections: CAPSTONE_SECTIONS };
}
