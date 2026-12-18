/**
 * Tests for findVariables(), auditTemplate(), renderTemplate() and
 * readVariables() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const vars = readVariables([["Variable", "Source Column", "Default", "Format"], ["first_name", "Name", "there", "first word"], ["company", "Company", "your team", "text"], ["due", "Due", "", "date"], ["agent", "", "Maya", "text"]]);
  const t = (name, subject, body) => ({ row: 2, name: name, subject: subject, body: body, status: "Active" });
  const results = [
    test_("variables are listed once, in order of use", () => {
      assertEqual_(findVariables("{{a}} {{ b }} {{a}}"), ["a", "b"]);
    }),
    test_("a variable missing from the Variables sheet is an issue", () => {
      assertEqual_(auditTemplate(t("A", "Hi", "{{amount}}"), vars, []), ["unknown variable {{amount}}"]);
    }),
    test_("unbalanced braces are an issue", () => {
      assertEqual_(auditTemplate(t("B", "Hi {{first_name}", "x"), vars, []), ["unbalanced braces"]);
    }),
    test_("first word format", () => {
      assertEqual_(renderTemplate("Hi {{first_name}}", { Name: "Ana Silva" }, vars, tz).text, "Hi Ana");
    }),
    test_("an empty cell uses the default and is reported", () => {
      assertEqual_(renderTemplate("for {{company}}", { Company: "" }, vars, tz), { text: "for your team", defaults: ["company"] });
    }),
    test_("a variable without a source column is fixed text", () => {
      assertEqual_(renderTemplate("{{agent}}", {}, vars, tz), { text: "Maya", defaults: [] });
    }),
    test_("dates use the date format", () => {
      assertEqual_(renderTemplate("{{due}}", { Due: new Date(2026, 3, 15) }, vars, tz).text, "April 15, 2026");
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
