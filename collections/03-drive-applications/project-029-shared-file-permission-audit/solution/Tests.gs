/**
 * Tests for readAuditSettings(), assessSharing(), outsidePeople() and
 * domainOf() in Code.gs. They use plain values and never touch Drive. Run
 * runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const settings = readAuditSettings([["Setting", "Value"], ["Company Domain", "@Example.com"], ["Max Editors", 3]]);
  const info = (o) => Object.assign({ owner: "me@example.com", access: "PRIVATE", permission: "NONE", editors: [], viewers: [], canSeeSharing: true }, o);
  const results = [
    test_("the domain is cleaned up", () => {
      assertEqual_(settings, { domain: "example.com", maxEditors: 3 });
    }),
    test_("anyone with the link can edit is high risk", () => {
      assertEqual_(assessSharing(info({ access: "ANYONE_WITH_LINK", permission: "EDIT" }), settings), { risk: "High", findings: ["Anyone with the link can edit"] });
    }),
    test_("link viewing is medium risk", () => {
      assertEqual_(assessSharing(info({ access: "ANYONE_WITH_LINK", permission: "VIEW" }), settings).risk, "Medium");
    }),
    test_("people outside the domain are found, editors first", () => {
      assertEqual_(outsidePeople(info({ editors: ["a@example.com", "x@other.org"], viewers: ["y@other.org"] }), "example.com"), [{ email: "x@other.org", access: "Edit" }, { email: "y@other.org", access: "View" }]);
    }),
    test_("domain link sharing alone is OK", () => {
      assertEqual_(assessSharing(info({ access: "DOMAIN_WITH_LINK", permission: "VIEW" }), settings), { risk: "OK", findings: [] });
    }),
    test_("hidden sharing details are reported", () => {
      assertEqual_(assessSharing(info({ owner: "p@partner.com", canSeeSharing: false }), settings).findings, ["Owned outside example.com", "Editors and viewers not visible: you can only view this file"]);
    }),
    test_("a domain must look like example.com", () => {
      let message = "";
      try { readAuditSettings([["Setting", "Value"], ["Company Domain", "our company"]]); } catch (e) { message = e.message; }
      assertEqual_(message, "Audit Settings: Company Domain must look like example.com.");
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
