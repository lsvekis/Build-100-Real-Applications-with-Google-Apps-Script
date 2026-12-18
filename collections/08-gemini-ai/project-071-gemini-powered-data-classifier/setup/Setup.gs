/**
 * Optional setup for Project 71. Creates Categories and Messages with
 * practice messages. It never stores a key: add GEMINI_API_KEY and
 * GEMINI_MODEL yourself in Project Settings → Script Properties, or leave
 * the key out to use the AI Exchange sheet with any AI assistant.
 */
function setupClassifier() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Messages")) {
    console.log("Setup skipped: Messages already exists.");
    return 0;
  }
  ss.insertSheet("Categories").getRange(1, 1, 6, 2).setValues([
    ["Category", "Description"],
    ["Billing", "Invoices, payments, prices and refunds"],
    ["Technical", "Errors, sign-in problems and bugs"],
    ["Account", "Profile, address and plan changes"],
    ["Praise", "Thanks and positive feedback"],
    ["Other", "Anything else"],
  ]);
  const sh = ss.insertSheet("Messages");
  sh.getRange(1, 1, 3, 7).setValues([
    ["ID", "Received", "Message", "Category", "Confidence", "Reason", "Status"],
    ["M-1", new Date(), "I was charged twice this month. Please refund one payment.", "", "", "", ""],
    ["M-2", new Date(), "The export button does nothing when I click it.", "", "", "", ""],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Categories and Messages. Use practice messages only: classifying sends the message text to the AI you use.");
  return 1;
}
