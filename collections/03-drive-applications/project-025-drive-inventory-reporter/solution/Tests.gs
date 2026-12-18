/**
 * Tests for readSearch(), buildQuery(), quote_(), inventoryRow(), typeName()
 * and summarizeFolders() in Code.gs. They use plain values and never touch
 * Drive. Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const S = (rows) => [["Setting", "Value"]].concat(rows);
  const now = new Date(2026, 2, 16, 9, 0);
  const results = [
    test_("empty filters search every file that is not trashed", () => {
      assertEqual_(buildQuery(readSearch(S([]))), "trashed = false");
    }),
    test_("name and type become query terms; the folder is not part of the query", () => {
      const q = buildQuery(readSearch(S([["Name Contains", "invoice"], ["Type", "PDF"], ["Folder ID", "abc"]])));
      assertEqual_(q, "trashed = false and title contains 'invoice' and mimeType = 'application/pdf'");
    }),
    test_("quotes in a value are escaped", () => {
      assertEqual_(quote_("Lakeside's plan"), "Lakeside\\'s plan");
    }),
    test_("an unknown type stops with a message", () => {
      let message = "";
      try { readSearch(S([["Type", "Spreadsheet"]])); } catch (e) { message = e.message; }
      assertEqual_(message.indexOf("Inventory Search: unknown Type \"Spreadsheet\"") === 0, true);
    }),
    test_("files older than the stale limit are Stale", () => {
      const row = inventoryRow({ name: "a", mimeType: "application/pdf", folder: "My Drive", owner: "", updated: new Date(2025, 8, 1), size: 2048, url: "u", id: "i" }, now, 180);
      assertEqual_([row[1], row[3], row[5], row[6], row[7]], ["PDF", "(shared drive)", 2, 196, "Stale"]);
    }),
    test_("unknown MIME types are shown as they are", () => {
      assertEqual_(typeName("application/zip"), "application/zip");
    }),
    test_("folders are summarized with stale counts, empty folders too", () => {
      assertEqual_(summarizeFolders([["a", "", "B", "", "", 1.5, 0, "Active"], ["b", "", "A", "", "", 1, 0, "Stale"], ["c", "", "B", "", "", 2, 0, "Stale"]], ["C"]), [["A", 1, 1, 1], ["B", 2, 1, 3.5], ["C", 0, 0, 0]]);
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
