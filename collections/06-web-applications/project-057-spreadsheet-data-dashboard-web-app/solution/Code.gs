/**
 * Project 57 — Spreadsheet-Powered Data Dashboard
 * A responsive web dashboard for the Sales sheet: four KPI tiles and bar
 * charts by region, month and product, with region and month filters.
 * The server reads and totals the data; the browser only draws what it gets.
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
  const f = filters || {};
  const tz = Session.getScriptTimeZone();
  const read = readSales_();
  const region = String(f.region || "").trim().toLowerCase();
  const month = String(f.month || "").trim();
  const rows = read.rows.filter(r =>
    (!region || r.region.toLowerCase() === region) &&
    (!month || monthKey(r.date, tz) === month));
  return {
    kpis: summarize(rows),
    byRegion: groupTotals(rows, r => r.region, k => k).sort((a, b) => b.value - a.value),
    byMonth: groupTotals(rows, r => monthKey(r.date, tz), k => monthLabel(k, tz)).sort((a, b) => a.key.localeCompare(b.key)),
    byProduct: groupTotals(rows, r => r.product, k => k).sort((a, b) => b.value - a.value).slice(0, DB.topProducts),
    regions: unique(read.rows.map(r => r.region)),
    months: unique(read.rows.map(r => monthKey(r.date, tz))).map(k => ({ key: k, label: monthLabel(k, tz) })),
    skipped: read.skipped,
    asOf: Utilities.formatDate(new Date(), tz, "d MMM yyyy HH:mm"),
  };
}

/** Revenue, units, orders and the average order, formatted for the tiles. */
function summarize(rows) {
  const revenue = rows.reduce((s, r) => s + r.revenue, 0);
  const units = rows.reduce((s, r) => s + r.units, 0);
  return {
    revenue: money(revenue),
    units: units,
    orders: rows.length,
    average: rows.length ? money(revenue / rows.length) : money(0),
  };
}

/** Totals of revenue per key, each with a bar length in percent of the largest total. */
function groupTotals(rows, keyFn, labelFn) {
  const totals = {};
  rows.forEach(r => { const k = keyFn(r); totals[k] = (totals[k] || 0) + r.revenue; });
  const max = Math.max.apply(null, Object.keys(totals).map(k => totals[k]).concat([0]));
  return Object.keys(totals).map(k => ({
    key: k,
    label: labelFn(k),
    value: totals[k],
    text: money(totals[k]),
    pct: max ? Math.round(totals[k] / max * 100) : 0,
  }));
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
