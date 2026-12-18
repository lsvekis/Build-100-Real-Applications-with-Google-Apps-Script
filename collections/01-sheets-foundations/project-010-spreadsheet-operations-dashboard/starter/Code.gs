/**
 * Project 10 — Spreadsheet Operations Management Dashboard (starter)
 * Follow the Build tab. Each TODO matches one build step.
 *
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
  // TODO Step 2: add an Operations menu with Refresh dashboard, Set revenue target… and Show last refresh.
}

function refreshDashboard() {
  // TODO Step 2: take the script lock, read Orders and Tickets and the target from Script Properties.
  // TODO Step 5: write the Dashboard and Data Issues sheets, save LAST_REFRESH and show a toast.
}

function buildDashboard(orders, tickets, target, now, tz) {
  // TODO Step 3: order metrics for this month, revenue by region and order data issues.
  // TODO Step 4: ticket metrics and ticket data issues.
  return { metrics: [], regions: [], issues: [], stats: {} };
}

function setRevenueTarget() {
  // TODO Step 6: prompt for a positive number and save it as REVENUE_TARGET.
}

function showLastRefresh() {
  // TODO Step 6: alert the LAST_REFRESH property, or say the dashboard was never refreshed.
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
