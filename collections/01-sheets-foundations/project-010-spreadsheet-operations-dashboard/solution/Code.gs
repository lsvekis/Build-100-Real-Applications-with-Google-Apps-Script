/**
 * Project 10 — Spreadsheet Operations Management Dashboard
 * Combines Orders and Tickets into a Dashboard with revenue against a target,
 * order and ticket metrics, revenue by region and a Data Issues list.
 * Adds an Operations menu; the revenue target and last refresh time are kept
 * in Script Properties. Orders and Tickets are never changed.
 *
 * @OnlyCurrentDoc
 */
const DASHBOARD_CONFIG = {
  ordersSheet: "Orders",
  ticketsSheet: "Tickets",
  dashboardSheet: "Dashboard",
  issuesSheet: "Data Issues",
  defaultTarget: 10000,
  maxTicketAgeDays: 7,
  orderStatuses: ["Shipped", "Processing", "Cancelled"],
  priorities: ["Low", "Medium", "High"],
  targetProperty: "REVENUE_TARGET",
  refreshProperty: "LAST_REFRESH"
};

// Status → background color in the Dashboard's Status column.
const STATUS_COLORS = { "On target": "#d9ead3", "OK": "#d9ead3", "Behind": "#fff2cc", "Attention": "#fff2cc", "Overdue": "#f4cccc", "Review": "#f4cccc" };

const DAY_MS = 24 * 60 * 60 * 1000;

/** Runs when the spreadsheet opens: adds the Operations menu. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Operations")
    .addItem("Refresh dashboard", "refreshDashboard")
    .addItem("Set revenue target…", "setRevenueTarget")
    .addSeparator()
    .addItem("Show last refresh", "showLastRefresh")
    .addToUi();
}

function refreshDashboard() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error("Another refresh is running. Try again in a moment.");
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const props = PropertiesService.getScriptProperties();
    const orders = readTable_(ss, DASHBOARD_CONFIG.ordersSheet);
    const tickets = readTable_(ss, DASHBOARD_CONFIG.ticketsSheet);
    const target = Number(props.getProperty(DASHBOARD_CONFIG.targetProperty)) || DASHBOARD_CONFIG.defaultTarget;
    const tz = ss.getSpreadsheetTimeZone();
    const now = new Date();

    const result = buildDashboard(orders, tickets, target, now, tz);
    const refreshed = Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm");
    writeDashboard_(ss, result, refreshed);
    writeIssues_(ss, result.issues);

    props.setProperty(DASHBOARD_CONFIG.refreshProperty, refreshed);
    ss.toast("Revenue " + result.stats.revenue + " of " + target + "; " + result.stats.issues + " data issues.", "Dashboard refreshed");
    console.log(JSON.stringify(result.stats));
  } finally {
    lock.releaseLock();
  }
}

/**
 * Pure calculation. orders and tickets include their header rows.
 * Returns { metrics, regions, issues, stats }.
 */
function buildDashboard(orders, tickets, target, now, tz) {
  const month = Utilities.formatDate(now, tz, "yyyy-MM");
  const issues = [];

  // Orders: Order ID, Date, Customer, Region, Amount, Status
  let revenue = 0, orderCount = 0, processing = 0;
  const byRegion = new Map();
  for (let i = 1; i < orders.length; i++) {
    const [id, date, customer, region, amount, status] = orders[i];
    const row = i + 1; // sheet row number
    if (!id) continue;
    if (!(date instanceof Date)) { issues.push(["Orders", row, "Date is not a date"]); continue; }
    if (typeof amount !== "number" || amount <= 0) { issues.push(["Orders", row, "Amount is not a positive number"]); continue; }
    if (!DASHBOARD_CONFIG.orderStatuses.includes(status)) { issues.push(["Orders", row, "Unknown status: " + status]); continue; }
    if (status === "Cancelled" || Utilities.formatDate(date, tz, "yyyy-MM") !== month) continue;
    revenue = round2_(revenue + amount);
    orderCount++;
    if (status === "Processing") processing++;
    byRegion.set(region, round2_((byRegion.get(region) || 0) + amount));
  }

  // Tickets: Ticket ID, Opened, Customer, Priority, Status
  let open = 0, highOpen = 0, oldest = 0;
  for (let i = 1; i < tickets.length; i++) {
    const [id, opened, customer, priority, status] = tickets[i];
    const row = i + 1;
    if (!id) continue;
    if (!(opened instanceof Date)) { issues.push(["Tickets", row, "Opened is not a date"]); continue; }
    if (!DASHBOARD_CONFIG.priorities.includes(priority)) { issues.push(["Tickets", row, "Unknown priority: " + priority]); continue; }
    if (status === "Closed") continue;
    open++;
    if (priority === "High") highOpen++;
    oldest = Math.max(oldest, Math.floor((now - opened) / DAY_MS));
  }

  const percent = Math.round(revenue / target * 1000) / 10;
  const metrics = [
    ["Revenue this month", revenue, percent >= 100 ? "On target" : "Behind"],
    ["Target", target, ""],
    ["% of target", percent, ""],
    ["Orders this month", orderCount, ""],
    ["Average order value", orderCount ? round2_(revenue / orderCount) : "", ""],
    ["Orders processing", processing, ""],
    ["Open tickets", open, ""],
    ["High priority open", highOpen, highOpen > 0 ? "Attention" : "OK"],
    ["Oldest open ticket (days)", oldest, oldest > DASHBOARD_CONFIG.maxTicketAgeDays ? "Overdue" : "OK"],
    ["Data issues", issues.length, issues.length ? "Review" : "OK"]
  ];
  const regions = Array.from(byRegion).sort((a, b) => b[1] - a[1]);

  return { metrics, regions, issues, stats: { revenue, target, openTickets: open, issues: issues.length } };
}

/** Menu item: asks for a new monthly revenue target and saves it in Script Properties. */
function setRevenueTarget() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt("Revenue target", "Monthly revenue target (a positive number):", ui.ButtonSet.OK_CANCEL);
  if (response.getSelectedButton() !== ui.Button.OK) return "cancelled";
  const value = Number(String(response.getResponseText()).replace(/[, ]/g, ""));
  if (!(value > 0)) {
    ui.alert("Target not changed", "Please enter a positive number, for example 12000.", ui.ButtonSet.OK);
    return "invalid";
  }
  PropertiesService.getScriptProperties().setProperty(DASHBOARD_CONFIG.targetProperty, String(value));
  ui.alert("Target saved", "The monthly revenue target is now " + value + ". Refresh the dashboard to apply it.", ui.ButtonSet.OK);
  return "saved";
}

/** Menu item: shows when the dashboard was last refreshed. */
function showLastRefresh() {
  const last = PropertiesService.getScriptProperties().getProperty(DASHBOARD_CONFIG.refreshProperty);
  SpreadsheetApp.getUi().alert(last ? "Last refreshed " + last + "." : "The dashboard has not been refreshed yet.");
}

function writeDashboard_(ss, result, refreshed) {
  const sheet = ss.getSheetByName(DASHBOARD_CONFIG.dashboardSheet) || ss.insertSheet(DASHBOARD_CONFIG.dashboardSheet);
  sheet.clear();
  sheet.getRange(1, 1, 1, 2).setValues([["Operations Dashboard", "Refreshed " + refreshed]]);
  sheet.getRange(1, 1).setFontWeight("bold");

  const metrics = [["Metric", "Value", "Status"]].concat(result.metrics);
  sheet.getRange(3, 1, metrics.length, 3).setValues(metrics);
  sheet.getRange(3, 1, 1, 3).setFontWeight("bold");

  const regions = [["Region", "Revenue"]].concat(result.regions.length ? result.regions : [["(none)", 0]]);
  sheet.getRange(3, 5, regions.length, 2).setValues(regions);
  sheet.getRange(3, 5, 1, 2).setFontWeight("bold");

  const colors = result.metrics.map(([name, value, status]) => [STATUS_COLORS[status] || null]);
  sheet.getRange(4, 3, colors.length, 1).setBackgrounds(colors);
}

function writeIssues_(ss, issues) {
  const sheet = ss.getSheetByName(DASHBOARD_CONFIG.issuesSheet) || ss.insertSheet(DASHBOARD_CONFIG.issuesSheet);
  sheet.clearContents();
  const table = [["Sheet", "Row", "Problem"]].concat(issues);
  sheet.getRange(1, 1, table.length, 3).setValues(table);
  sheet.getRange(1, 1, 1, 3).setFontWeight("bold");
}

function round2_(n) {
  return Math.round(n * 100) / 100;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
