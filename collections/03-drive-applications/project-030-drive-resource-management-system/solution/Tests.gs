/**
 * Tests for readCategories(), categorize(), searchRows(), dashboardRows() and
 * typeName() in Code.gs. They use plain values and never touch Drive. Run
 * runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const H = ["Category", "Type", "Name Contains", "Target Folder"];
  const cats = readCategories([H, ["Invoices", "PDF", "invoice", "Library/Finance/ Invoices"], ["Images", "Image", "", "Library / Images"], ["Sheets", "Google Sheets", "", "Library / Finance"]]);
  const file = (name, mimeType) => ({ name: name, mimeType: mimeType });
  const IH = ["Name", "Type", "Folder", "Modified", "Size (KB)", "Category", "Target Folder", "In Place", "ID"];
  const inv = [IH, ["Invoice NW.pdf", "PDF", "W / Inbox", "", 1, "Invoices", "L", "No", "a"], ["Logo.png", "Image", "W / Northwind", "", 1, "Images", "L", "No", "b"], ["Notes", "Google Docs", "W", "", 0, "Uncategorized", "", "", "c"]];
  const results = [
    test_("target folders are normalized to Name / Name", () => {
      assertEqual_(cats[0].target, "Library / Finance / Invoices");
    }),
    test_("the first matching category wins", () => {
      assertEqual_(categorize(file("Invoice 7.pdf", "application/pdf"), cats).name, "Invoices");
    }),
    test_("Image matches every image type", () => {
      assertEqual_(categorize(file("photo.jpg", "image/jpeg"), cats).name, "Images");
    }),
    test_("files that match nothing are null", () => {
      assertEqual_(categorize(file("Brochure.pdf", "application/pdf"), cats), null);
    }),
    test_("search looks at names and folders, ignoring capitals", () => {
      assertEqual_(searchRows(inv, "NORTHWIND", "").map(r => r[8]), ["b"]);
    }),
    test_("search can be limited to a category", () => {
      assertEqual_(searchRows(inv, "", "Invoices").map(r => r[8]), ["a"]);
    }),
    test_("the dashboard counts per category and in total", () => {
      assertEqual_(dashboardRows(inv.slice(1), cats).slice(-2), [["Uncategorized", 1, 0, 0], ["Total", 3, 0, 2]]);
    })
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return { passed, failed: results.length - passed };
}

function test_(name, fn) {
  try {
    fn();
    console.log("PASS " + name);
    return true;
  } catch (e) {
    console.log("FAIL " + name + ": " + e.message);
    return false;
  }
}

function assertEqual_(actual, expected) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error("expected " + b + " but got " + a);
  }
}
