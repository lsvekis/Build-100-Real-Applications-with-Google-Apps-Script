/**
 * Tests for typeLabel(), sizeKb(), describeFile() and summarizeTypes() in
 * Code.gs. They use plain values and never read Drive.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const results = [
    test_("known MIME types get a friendly name", () => {
      assertEqual_(typeLabel("application/pdf"), "PDF");
    }),
    test_("unknown MIME types are shown as they are", () => {
      assertEqual_(typeLabel("video/mp4"), "video/mp4");
    }),
    test_("bytes become kilobytes with one decimal", () => {
      assertEqual_(sizeKb(153600), 150);
      assertEqual_(sizeKb(1300), 1.3);
    }),
    test_("Google files report 0 KB", () => {
      assertEqual_(sizeKb(0), 0);
    }),
    test_("a row has path, name, type, size, date, owner and ID", () => {
      const row = describeFile({ name: "a.csv", mimeType: "text/csv", size: 2048, updated: new Date(2026, 2, 12, 14, 5), owner: "ana@example.com", id: "x1" }, "Root", "America/Toronto");
      assertEqual_(row, ["Root", "a.csv", "CSV", 2, "2026-03-12 14:05", "ana@example.com", "x1"]);
    }),
    test_("folders have no size and items without an owner are marked", () => {
      const row = describeFile({ name: "Team", mimeType: "application/vnd.google-apps.folder", size: null, updated: new Date(2026, 0, 5), owner: "", id: "f1" }, "Root", "America/Toronto");
      assertEqual_([row[2], row[3], row[5]], ["Folder", "", "(shared drive)"]);
    }),
    test_("types are counted without folders, most files first", () => {
      const rows = [["R", "a", "PDF", 10, "", "", ""], ["R", "F", "Folder", "", "", "", ""], ["R", "b", "Word", 5, "", "", ""], ["R", "c", "PDF", 2.5, "", "", ""]];
      assertEqual_(summarizeTypes(rows), [["PDF", 2, 12.5], ["Word", 1, 5]]);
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
