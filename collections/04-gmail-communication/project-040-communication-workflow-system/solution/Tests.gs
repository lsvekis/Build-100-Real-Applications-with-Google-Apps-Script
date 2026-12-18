/**
 * Tests for placeholders(), render(), campaignProblem(), recipientsFor() and
 * fullName() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const fields = ["Email", "First Name", "Last Name", "Company", "Segment", "Opted Out"];
  const t = { subject: "News for {{Company}}", body: "Hi {{First Name}}", approved: true };
  const contact = (email, first, out) => ({ Email: email, "First Name": first, "Last Name": "Doe", Company: "Acme", Segment: "Customers", "Opted Out": out || "" });
  const camp = { id: "C1", template: "T1", segment: "Customers", approvedBy: "Dana" };
  const results = [
    test_("placeholders are listed once each", () => {
      assertEqual_(placeholders("{{A}} and {{B}} and {{A}}"), ["A", "B"]);
    }),
    test_("render fills placeholders from the contact", () => {
      assertEqual_(render("Hi {{First Name}} at {{Company}}", contact("a@x.example", "Ana")), "Hi Ana at Acme");
    }),
    test_("an unapproved template blocks the campaign", () => {
      assertEqual_(campaignProblem(camp, { T1: { subject: "x", body: "y", approved: false } }, fields), "template T1 is not approved");
    }),
    test_("an unknown placeholder blocks the campaign", () => {
      assertEqual_(campaignProblem(camp, { T1: { subject: "{{Nickname}}", body: "", approved: true } }, fields), "template T1 uses unknown {{Nickname}}");
    }),
    test_("opted-out, prepared and incomplete contacts are skipped", () => {
      const list = recipientsFor(camp, t, [contact("a@x.example", "Ana", "Yes"), contact("b@x.example", "Ben"), contact("c@x.example", "")], { "C1|b@x.example": true });
      assertEqual_(list.map(x => x.check), ["Skipped: opted out", "Skipped: already prepared", "Skipped: missing First Name"]);
    }),
    test_("a ready contact gets a rendered subject", () => {
      assertEqual_(recipientsFor(camp, t, [contact("d@x.example", "Dee")], {})[0], { contact: contact("d@x.example", "Dee"), subject: "News for Acme", check: "Ready" });
    }),
    test_("names work without a first name", () => {
      assertEqual_([fullName({ "First Name": "Ana", "Last Name": "Silva" }), fullName({ "First Name": "", "Last Name": "Nair" })], ["Ana Silva", "Nair"]);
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
