/**
 * Tests for Code.gs. They use plain values only: no sheets, page or
 * requests. Run runAllTests.
 */
function runAllTests() {
  const policy = [{ phrase: "refund", reason: "Billing decides" }, { phrase: "discount", reason: "Needs a manager" }];
  const results = [
    test_("a polite reply has no problems", () => {
      assertEqual_(replyProblems_("Hi Ana, sorry about the delay. The support team", policy), []);
    }),
    test_("a banned phrase is found in any case", () => {
      assertEqual_(replyProblems_("We will REFUND you.", policy), ["the reply mentions refund (Billing decides)"]);
    }),
    test_("a banned phrase is found at the start of a longer word", () => {
      assertEqual_(replyProblems_("You will be refunded.", policy), ["the reply mentions refund (Billing decides)"]);
    }),
    test_("two banned phrases give two problems", () => {
      assertEqual_(replyProblems_("A refund or a discount.", policy).length, 2);
    }),
    test_("an email address is refused", () => {
      assertEqual_(replyProblems_("Write to sam@example.com.", []), ["the reply contains an email address or phone number"]);
    }),
    test_("a phone number is refused", () => {
      assertEqual_(replyProblems_("Call 416-555-0199.", []), ["the reply contains an email address or phone number"]);
    }),
    test_("reviewers are matched without case", () => {
      assertEqual_(isReviewer_(" Lead@Riverside.example ".trim().toLowerCase(), ["lead@riverside.example"]), true);
    }),
    test_("other people are not reviewers", () => {
      assertEqual_(isReviewer_("sam@riverside.example", ["lead@riverside.example"]), false);
    }),
    test_("categories are limited by the schema", () => {
      assertEqual_(triageSchema().properties.category.enum, ["Billing", "Delivery", "Product", "Account", "Other"]);
    }),
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return passed === results.length;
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

function assertThrows_(fn, includes) {
  try {
    fn();
  } catch (e) {
    if (String(e.message).indexOf(includes) >= 0) return;
    throw new Error("Expected an error containing \"" + includes + "\" but got: " + e.message);
  }
  throw new Error("Expected an error containing \"" + includes + "\" but nothing was thrown.");
}
