/**
 * Optional setup for Project 16. Creates, only if missing: two proposal
 * templates (Standard and Enterprise), a "Proposals" folder, and the
 * Proposals, Services and Templates sheets with sample data. The folder ID is
 * saved in Script Properties; template IDs are written to the Templates sheet.
 * Nothing is deleted, shared or sent.
 */
function setupProposals() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];

  if (!exists_(props.getProperty("PROPOSALS_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    props.setProperty("PROPOSALS_FOLDER_ID", DriveApp.createFolder("Proposals").getId());
    created.push("folder");
  }
  if (!ss.getSheetByName("Templates")) {
    const standard = createTemplate_("Proposal Template - Standard", []);
    const enterprise = createTemplate_("Proposal Template - Enterprise", [["Service levels", "A dedicated account manager and a 4-hour response time on business days."]]);
    ss.insertSheet("Templates").getRange(1, 1, 3, 2).setValues([["Template", "Document ID"], ["Standard", standard], ["Enterprise", enterprise]]);
    created.push("templates", "Templates sheet");
  }
  const sheets = {
    "Services": [
      ["Code", "Service", "Description", "Price"],
      ["WEB", "Website redesign", "A responsive five-page website with your branding, contact form and analytics.", 4800],
      ["SEO", "Search optimization", "Keyword research and on-page improvements for up to 20 pages.", 1250],
      ["ADS", "Ad campaign setup", "One search campaign with three ad groups, conversion tracking and a launch report.", 900]
    ],
    "Proposals": [
      ["Proposal ID", "Client", "Contact", "Template", "Services", "Discount", "Status", "Proposal URL"],
      ["P-101", "Northwind Traders", "Ana Silva", "Standard", "WEB; SEO", 0.1, "", ""],
      ["P-102", "Blue Harbor Clinic", "Ben Okafor", "Enterprise", "WEB; SEO; ADS", 0, "", ""]
    ]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder, templates and sheets already exist.");
  return created.length ? "created" : "skipped";
}

/** Creates a proposal template with optional extra sections before Investment; returns its ID. */
function createTemplate_(name, extraSections) {
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  const H1 = DocumentApp.ParagraphHeading.HEADING1;
  body.getParagraphs()[0].setText("Proposal for {{Client}}").setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph("Prepared for {{Contact}} · Proposal {{Proposal ID}} · {{Date}}");
  body.appendParagraph("Our understanding").setHeading(H1);
  body.appendParagraph("{{Client}} wants to reach more customers online and measure the results.");
  body.appendParagraph("Services").setHeading(H1);
  body.appendParagraph("{{SERVICES}}");
  extraSections.forEach(([title, text]) => {
    body.appendParagraph(title).setHeading(H1);
    body.appendParagraph(text);
  });
  body.appendParagraph("Investment").setHeading(H1);
  body.appendParagraph("{{PRICING}}");
  body.appendParagraph("Total investment: {{Total}}. This proposal is valid until {{Valid Until}}.");
  doc.saveAndClose();
  return doc.getId();
}

function exists_(id, open) {
  if (!id) return false;
  try {
    open(id);
    return true;
  } catch (e) {
    return false;
  }
}
