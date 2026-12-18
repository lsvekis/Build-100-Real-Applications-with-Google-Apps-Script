/**
 * Project 57 — Spreadsheet-Powered Data Dashboard (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const DB = {
  title: "Sales dashboard",
  sheet: "Sales",
  currency: "$",
  monthFormat: "MMM yyyy",
  topProducts: 3,
};
// Columns of Sales (0-based).
const SL = { date: 0, region: 1, product: 2, units: 3, revenue: 4 };

/** Runs when someone opens the web app. ?region=North starts with that region selected. */
function doGet(e) {
  const template = HtmlService.createTemplateFromFile("Dashboard");
  template.title = DB.title;
  template.region = String((e && e.parameter && e.parameter.region) || "").trim();
  return template.evaluate()
    .setTitle(DB.title)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Server: the contents of another HTML file, for <?!= include("DashboardJs") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** Called from the page: KPIs and chart data for the chosen filters, as plain values. */
function getDashboardData(filters) {
  // Step 4: filter readSales_().rows by f.region (any capitals) and f.month ("yyyy-MM"), then return kpis, byRegion
  // (largest first), byMonth (in time order), byProduct (top DB.topProducts), regions, months, skipped and asOf.
  return null;
}

/** Revenue, units, orders and the average order, formatted for the tiles. */
function summarize(rows) {
  // Step 2: total revenue (money), total units, number of orders and the average order (money; $0 when there are none).
  return { revenue: money(0), units: 0, orders: 0, average: money(0) };
}

/** Totals of revenue per key, each with a bar length in percent of the largest total. */
function groupTotals(rows, keyFn, labelFn) {
  // Step 3: revenue per keyFn(r), each { key, label: labelFn(key), value, text: money(value), pct } where pct is
  // the whole-number percent of the largest total (0 when there is none).
  return [];
}

/** 3580 → "$3,580" (whole currency units). */
function money(n) {
  return DB.currency + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function monthKey(date, tz) {
  return Utilities.formatDate(date, tz, "yyyy-MM");
}

function monthLabel(key, tz) {
  const p = key.split("-");
  return Utilities.formatDate(new Date(Number(p[0]), Number(p[1]) - 1, 1), tz, DB.monthFormat);
}

function unique(values) {
  return Array.from(new Set(values)).sort();
}

/** Valid sale rows as objects; rows without a date or with a non-numeric revenue are counted as skipped. */
function readSales_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(DB.sheet);
  if (!sh) throw new Error("Missing sheet " + DB.sheet + ". Run setupSales() first.");
  const rows = [];
  let skipped = 0;
  sh.getDataRange().getValues().slice(1).forEach(r => {
    if (r.every(v => v === "")) return;
    const revenue = Number(r[SL.revenue]);
    if (!(r[SL.date] instanceof Date) || r[SL.revenue] === "" || isNaN(revenue)) { skipped++; return; }
    rows.push({
      date: r[SL.date],
      region: String(r[SL.region]).trim() || "(none)",
      product: String(r[SL.product]).trim() || "(none)",
      units: Number(r[SL.units]) || 0,
      revenue: revenue,
    });
  });
  return { rows: rows, skipped: skipped };
}
