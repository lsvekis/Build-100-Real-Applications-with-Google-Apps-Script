/**
 * Tests for readFields(), summarize(), extractFields() and convertValue() in
 * Code.gs. They use plain records and never open documents.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const fields = [{ field: "Client", label: "client", type: "text" }, { field: "Value", label: "contract value", type: "number" }];
  const results = [
    test_("labels match in any case and values are trimmed", () => {
      const r = extractFields([{ type: "PARAGRAPH", text: "CLIENT:   Blue Harbor Clinic" }], [fields[0]]);
      assertEqual_(r.values.Client, "Blue Harbor Clinic");
    }),
    test_("a two-column table row is a label and value", () => {
      const r = extractFields([{ type: "TABLE", rows: [["Item", "Amount"], ["Contract value", "$12,000.00"]] }], [fields[1]]);
      assertEqual_(r.values.Value, 12000);
    }),
    test_("a field that is not found is reported", () => {
      assertEqual_(extractFields([{ type: "PARAGRAPH", text: "Hello" }], [fields[0]]).issues, ["Client not found"]);
    }),
    test_("numbers lose currency signs and thousands separators", () => {
      assertEqual_(convertValue("€ 4,800.50", "number"), 4800.5);
    }),
    test_("dates must be written yyyy-mm-dd", () => {
      assertEqual_(convertValue("April 15 2026", "date"), null);
    }),
    test_("the title is the TITLE paragraph and table cells count as words", () => {
      const s = summarize([{ type: "PARAGRAPH", heading: "NORMAL", text: "Draft" }, { type: "PARAGRAPH", heading: "TITLE", text: "Service Agreement" }, { type: "TABLE", rows: [["a b", "c"]] }]);
      assertEqual_(s, { title: "Service Agreement", words: 6, tables: 1 });
    }),
    test_("fields are read with lower-case labels and a default type", () => {
      assertEqual_(readFields([["Field", "Label", "Type"], ["Owner", " Account Owner ", ""]]), [{ field: "Owner", label: "account owner", type: "text" }]);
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
