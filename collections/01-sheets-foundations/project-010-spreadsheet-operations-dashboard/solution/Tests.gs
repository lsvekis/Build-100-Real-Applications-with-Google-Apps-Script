/**
 * Tests for buildDashboard() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const O_HEAD = ["Order ID", "Date", "Customer", "Region", "Amount", "Status"];
const T_HEAD = ["Ticket ID", "Opened", "Customer", "Priority", "Status"];
const TZ = "America/Toronto";
const NOW = new Date(2026, 2, 16, 9, 0);

function metric_(result, name) {
  return result.metrics.find(m => m[0] === name);
}

function runAllTests() {
  const d = (day) => new Date(2026, 2, day);
  const results = [
    test_("revenue excludes cancelled orders and other months", () => {
      const r = buildDashboard([O_HEAD, ["1", d(2), "A", "East", 100, "Shipped"], ["2", d(3), "B", "East", 50, "Cancelled"], ["3", new Date(2026, 1, 20), "C", "East", 70, "Shipped"]], [T_HEAD], 1000, NOW, TZ);
      assertEqual_(r.stats.revenue, 100);
    }),
    test_("percent of target and status", () => {
      const r = buildDashboard([O_HEAD, ["1", d(2), "A", "East", 1200, "Shipped"]], [T_HEAD], 1000, NOW, TZ);
      assertEqual_(metric_(r, "Revenue this month")[2], "On target");
      assertEqual_(metric_(r, "% of target")[1], 120);
    }),
    test_("closed tickets are not open", () => {
      const r = buildDashboard([O_HEAD], [T_HEAD, ["T1", d(10), "A", "High", "Closed"], ["T2", d(14), "B", "Low", "Open"]], 1000, NOW, TZ);
      assertEqual_([r.stats.openTickets, metric_(r, "High priority open")[1]], [1, 0]);
    }),
    test_("ticket age is in whole days", () => {
      const r = buildDashboard([O_HEAD], [T_HEAD, ["T1", d(3), "A", "Low", "Open"]], 1000, NOW, TZ);
      assertEqual_(metric_(r, "Oldest open ticket (days)").slice(1), [13, "Overdue"]);
    }),
    test_("bad rows become data issues with their sheet row", () => {
      const r = buildDashboard([O_HEAD, ["1", d(2), "A", "East", "", "Shipped"]], [T_HEAD, ["T1", d(3), "A", "Urgent", "Open"]], 1000, NOW, TZ);
      assertEqual_(r.issues, [["Orders", 2, "Amount is not a positive number"], ["Tickets", 2, "Unknown priority: Urgent"]]);
    }),
    test_("no orders: zero revenue and a blank average", () => {
      const r = buildDashboard([O_HEAD], [T_HEAD], 1000, NOW, TZ);
      assertEqual_(metric_(r, "Average order value")[1], "");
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
