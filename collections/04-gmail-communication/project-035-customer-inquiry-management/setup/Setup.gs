/**
 * Optional setup for Project 35. Creates, only if missing, the Gmail label
 * Inquiries and the Inquiries, Inquiry Settings and Inquiry Rules sheets.
 * Add the label to a few customer emails in Gmail, then run
 * previewInquiries. Nothing is sent or deleted.
 */
function setupInquiries() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  if (!GmailApp.getUserLabelByName("Inquiries")) {
    GmailApp.createLabel("Inquiries");
    created.push("Gmail label Inquiries");
  }
  const sheets = {
    "Inquiries": [["Received", "Customer", "Email", "Subject", "Category", "Priority", "Order #", "Summary", "Status", "Owner", "Thread ID"]],
    "Inquiry Settings": [["Setting", "Value"], ["Search", "label:Inquiries"], ["Urgent Words", "urgent, asap, immediately"], ["Max Threads", 50]],
    "Inquiry Rules": [["Keyword", "Category", "Priority"], ["refund", "Returns & refunds", "High"], ["exchange", "Returns & refunds", "Normal"], ["charged", "Billing", "High"], ["invoice", "Billing", "Normal"], ["delivery", "Shipping", "Normal"], ["quote", "Sales", "High"], ["size", "Product question", "Normal"]]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
