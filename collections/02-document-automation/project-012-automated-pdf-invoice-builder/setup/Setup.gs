/**
 * Optional setup for Project 12. Creates, only if missing: an "Invoice Template"
 * document, an "Invoices" folder, and the Invoices, Line Items and Invoice
 * Settings sheets with sample data. IDs are saved in Script Properties.
 * Nothing is deleted or shared.
 */
function setupInvoiceBuilder() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];

  if (!exists_(props.getProperty("TEMPLATE_ID"), id => DriveApp.getFileById(id))) {
    const doc = DocumentApp.create("Invoice Template");
    const body = doc.getBody();
    body.getParagraphs()[0].setText("INVOICE").setHeading(DocumentApp.ParagraphHeading.TITLE);
    ["{{Business}}", "Invoice number: {{Invoice}}", "Billed to: {{Client}}", "Issue date: {{Issue Date}}", "Due date: {{Due Date}}", "{{ITEMS}}",
      "Subtotal: {{Subtotal}}", "{{Tax Label}} ({{Tax Rate}}): {{Tax}}", "Total due: {{Total}}", "Thank you for your business."]
      .forEach(text => body.appendParagraph(text));
    doc.saveAndClose();
    props.setProperty("TEMPLATE_ID", doc.getId());
    created.push("template");
  }
  if (!exists_(props.getProperty("INVOICE_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    props.setProperty("INVOICE_FOLDER_ID", DriveApp.createFolder("Invoices").getId());
    created.push("folder");
  }
  const d = (month, day) => new Date(2026, month - 1, day);
  const sheets = {
    "Invoices": [
      ["Invoice #", "Client", "Issue Date", "Due Days", "Total", "Status", "PDF URL"],
      ["INV-1001", "Acme Co", d(3, 2), 30, "", "", ""],
      ["INV-1002", "Birch Ltd", d(3, 9), 14, "", "", ""],
      ["INV-1003", "Cedar Inc", d(3, 10), 30, "", "", ""],
      ["INV-1005", "Echo Arts", d(3, 16), 7, "", "", ""]
    ],
    "Line Items": [
      ["Invoice #", "Description", "Qty", "Unit Price"],
      ["INV-1001", "Website design", 1, 1200],
      ["INV-1001", "Hosting (months)", 12, 15],
      ["INV-1002", "Logo refresh", 1, 450],
      ["INV-1002", "Business cards (boxes)", 3, 39.99],
      ["INV-1005", "Workshop", 1, 800],
      ["INV-1005", "Travel", 1, 86.5]
    ],
    "Invoice Settings": [
      ["Setting", "Value"],
      ["Business Name", "Northwind Studio"],
      ["Tax Rate", 0.13],
      ["Tax Label", "HST"],
      ["Currency", "$"]
    ]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the template, folder and sheets already exist.");
  return created.length ? "created" : "skipped";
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
