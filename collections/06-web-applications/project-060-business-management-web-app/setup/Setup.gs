/**
 * Optional setup for Project 60: creates the Users (you as admin), Settings,
 * Products and Orders sheets if they do not exist yet. Add colleagues to Users
 * with the role admin, staff or viewer before sharing the web app.
 */
function setupBusiness() {
  const ss = SpreadsheetApp.getActive();
  const make = (name, rows) => {
    if (ss.getSheetByName(name)) return 0;
    const sh = ss.insertSheet(name);
    sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    sh.setFrozenRows(1);
    return 1;
  };
  let created = 0;
  created += make("Users", [["Email", "Role"], [Session.getActiveUser().getEmail(), "admin"]]);
  created += make("Settings", [["Key", "Value"], ["businessName", "My Studio"], ["taxRate", 0.13], ["currency", "$"]]);
  created += make("Products", [["Code", "Name", "Price", "Active"], ["P-100", "Logo design", 450, "Yes"], ["P-200", "Website audit", 300, "Yes"], ["P-300", "Social media pack", 120, "Yes"]]);
  created += make("Orders", [["Order", "Date", "Customer", "Product", "Qty", "Unit price", "Subtotal", "Tax", "Total", "Status", "By"]]);
  console.log(created ? "Created " + created + " sheet(s). Deploy for your organization and open the /exec URL." : "Setup skipped: all four sheets already exist.");
  return created;
}
