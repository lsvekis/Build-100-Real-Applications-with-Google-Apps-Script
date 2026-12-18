/**
 * Project 64 — Currency Exchange Data Tracker.
 *
 * Records daily reference exchange rates from the Frankfurter API
 * (https://frankfurter.dev), which publishes rates from central banks such
 * as the European Central Bank. Each run adds only the rates that are not
 * in Rate History yet, so running twice (or on a weekend, when no new rates
 * are published) never creates duplicates. A summary shows the latest rate,
 * the change since the previous day, and the low and high.
 *
 * These are reference rates for information, not prices you can trade at.
 */
const FX = {
  settingsSheet: "FX Settings",
  historySheet: "Rate History",
  summarySheet: "Rate Summary",
  api: "https://api.frankfurter.dev/v1",
  timezone: "America/Toronto",
  triggerHour: 12,
  maxBackfillDays: 31,
};

/** Menu (and daily trigger): record the latest published rates. */
function recordRates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = readFxSettings(ss.getSheetByName(FX.settingsSheet).getDataRange().getValues());
  const data = fetchJson_(FX.api + "/latest?" + query_({ base: s.base, symbols: s.symbols.join(",") }));
  const result = appendNew_(ss, ratesToRows(data.date, data.base, data.rates, s.symbols));
  const message = "Recorded " + result.added + " new rate(s) for " + data.date + " (" + result.skipped + " already recorded).";
  console.log(message);
  return result.added;
}

/** Menu: fill Rate History for the Backfill Start … Backfill End range. */
function backfillRates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = readFxSettings(ss.getSheetByName(FX.settingsSheet).getDataRange().getValues());
  if (!s.start || !s.end) throw new Error("FX Settings: set Backfill Start and Backfill End (yyyy-MM-dd).");
  const days = (new Date(s.end + "T00:00:00Z") - new Date(s.start + "T00:00:00Z")) / 86400000;
  if (days < 0) throw new Error("FX Settings: Backfill End is before Backfill Start.");
  if (days > FX.maxBackfillDays) throw new Error("FX Settings: backfill at most " + FX.maxBackfillDays + " days at a time.");
  const data = fetchJson_(FX.api + "/" + s.start + ".." + s.end + "?" + query_({ base: s.base, symbols: s.symbols.join(",") }));
  if (!data.rates || typeof data.rates !== "object") throw new Error("The response has no rates.");
  const dates = Object.keys(data.rates).sort();
  let rows = [];
  dates.forEach(d => { rows = rows.concat(ratesToRows(d, data.base, data.rates[d], s.symbols)); });
  const result = appendNew_(ss, rows);
  const message = "Backfilled " + result.added + " new rate(s) for " + dates.length + " day(s) from " + s.start + " to " + s.end + " (" + result.skipped + " already recorded).";
  console.log(message);
  return result.added;
}

/** Menu: latest, previous, change, low and high for each currency. */
function buildSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = readFxSettings(ss.getSheetByName(FX.settingsSheet).getDataRange().getValues());
  const sh = ss.getSheetByName(FX.historySheet);
  const history = sh ? sh.getDataRange().getValues().slice(1) : [];
  const table = [["Currency", "Latest date", "Latest", "Previous", "Change %", "Low", "High", "Days"]];
  s.symbols.forEach(cur => {
    const points = history.filter(r => r[1] === s.base && r[2] === cur).map(r => ({ date: toIsoDate(r[0]), rate: r[3] }))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    if (!points.length) return;
    const last = points[points.length - 1], prev = points.length > 1 ? points[points.length - 2] : null;
    const rates = points.map(p => p.rate);
    table.push([cur, last.date, last.rate, prev ? prev.rate : "", prev ? changePercent(last.rate, prev.rate) : "", Math.min.apply(null, rates), Math.max.apply(null, rates), points.length]);
  });
  if (table.length === 1) throw new Error("Rate History has no rates for " + s.base + " yet. Record or backfill rates first.");
  const out = ss.getSheetByName(FX.summarySheet) || ss.insertSheet(FX.summarySheet);
  out.clearContents();
  out.getRange(1, 2, table.length, 1).setNumberFormat("@");
  out.getRange(1, 1, table.length, table[0].length).setValues(table);
  const message = "Summary for " + (table.length - 1) + " currency(ies) against " + s.base + ".";
  console.log(message);
  return table.length - 1;
}

/** Base, Symbols and the optional backfill range, checked before any request. */
function readFxSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = r[1]; });
  const base = String(map["Base"] || "").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(base)) throw new Error("FX Settings: Base must be a three-letter currency code such as CAD.");
  const symbols = String(map["Symbols"] || "").split(",").map(c => c.trim().toUpperCase()).filter(Boolean);
  if (!symbols.length) throw new Error("FX Settings: list at least one currency in Symbols.");
  symbols.forEach(c => {
    if (!/^[A-Z]{3}$/.test(c)) throw new Error("FX Settings: " + c + " is not a three-letter currency code.");
    if (c === base) throw new Error("FX Settings: " + c + " is the base currency.");
  });
  const start = map["Backfill Start"] ? toIsoDate(map["Backfill Start"]) : "";
  const end = map["Backfill End"] ? toIsoDate(map["Backfill End"]) : "";
  return { base, symbols, start, end };
}

/** One row per currency: Date | Base | Currency | Rate. */
function ratesToRows(date, base, rates, symbols) {
  if (!rates || typeof rates !== "object") throw new Error("The response has no rates.");
  return symbols.map(cur => {
    if (typeof rates[cur] !== "number") throw new Error("The response has no rate for " + cur + " on " + date + ".");
    return [date, base, cur, rates[cur]];
  });
}

/** Adds only rows whose Date, Base and Currency are not in Rate History yet. */
function appendNew_(ss, rows) {
  const sh = historySheet_(ss);
  const seen = {};
  sh.getDataRange().getValues().slice(1).forEach(r => { seen[rowKey(r)] = true; });
  const fresh = rows.filter(r => {
    const k = rowKey(r);
    if (seen[k]) return false;
    seen[k] = true;
    return true;
  });
  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);
  return { added: fresh.length, skipped: rows.length - fresh.length };
}

/** "2026-03-13|CAD|USD": the identity of one recorded rate. */
function rowKey(r) {
  return toIsoDate(r[0]) + "|" + r[1] + "|" + r[2];
}

/** Percentage change rounded to two decimals. */
function changePercent(latest, previous) {
  return Math.round((latest - previous) / previous * 10000) / 100;
}

/** Menu: one daily trigger for recordRates (never a second one). */
function installDailyTrigger() {
  const existing = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "recordRates");
  if (existing.length) {
    console.log("A daily trigger for recordRates already exists.");
    return 0;
  }
  ScriptApp.newTrigger("recordRates").timeBased().everyDays(1).atHour(FX.triggerHour).create();
  console.log("Installed a daily trigger: recordRates around " + FX.triggerHour + ":00.");
  return 1;
}

/** Menu: remove the daily trigger. */
function removeDailyTrigger() {
  let removed = 0;
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === "recordRates") { ScriptApp.deleteTrigger(t); removed++; }
  });
  console.log("Removed " + removed + " trigger(s).");
  return removed;
}

/** yyyy-MM-dd from a date cell or text. */
function toIsoDate(v) {
  const s = v instanceof Date ? Utilities.formatDate(v, FX.timezone, "yyyy-MM-dd") : String(v).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error("Not a date in yyyy-MM-dd form: " + s);
  return s;
}

function query_(params) {
  return Object.keys(params).map(k => k + "=" + encodeURIComponent(params[k])).join("&");
}

function historySheet_(ss) {
  let sh = ss.getSheetByName(FX.historySheet);
  if (!sh) {
    sh = ss.insertSheet(FX.historySheet);
    sh.getRange(1, 1, 1, 4).setValues([["Date", "Base", "Currency", "Rate"]]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Calls the API and returns the parsed JSON, or stops with a clear reason. */
function fetchJson_(url) {
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error("The rates API answered " + code + ". Nothing was recorded.");
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    throw new Error("The rates API sent text that is not JSON. Nothing was recorded.");
  }
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Exchange Rates")
    .addItem("Record latest rates", "recordRates")
    .addItem("Backfill history", "backfillRates")
    .addItem("Build summary", "buildSummary")
    .addSeparator()
    .addItem("Install daily trigger", "installDailyTrigger")
    .addItem("Remove daily trigger", "removeDailyTrigger")
    .addToUi();
}
