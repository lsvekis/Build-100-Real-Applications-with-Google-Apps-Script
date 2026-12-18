/**
 * Project 72 — AI Spreadsheet Insights Generator.
 *
 * Turns a sales table into a short list of written insights you can check.
 * The script calculates the facts itself (totals, shares, changes) and
 * writes them to a Facts sheet with IDs. Only those facts, never the raw
 * rows, are sent to Gemini, which must cite the fact IDs behind each
 * insight. Every insight is checked: unknown fact IDs are rejected, and
 * numbers that do not appear in the cited facts are flagged. When the facts
 * have not changed, no request is sent. Gemini.gs holds the shared client.
 */
const INSIGHTS = {
  dataSheet: "Sales",
  factsSheet: "Facts",
  insightsSheet: "Insights",
  maxInsights: 5,
  instructions: [
    "You are a careful business analyst. Write 3 to 5 short insights about the facts below.",
    "Use only these facts. Every number you mention must appear in a fact you cite.",
    "List the IDs of the facts each insight relies on in evidence.",
    "kind is one of trend, comparison, risk or opportunity.",
  ].join("\n"),
};

/** Menu: calculate the facts and ask for insights when the facts changed. */
function generateInsights() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = readSales(ss.getSheetByName(INSIGHTS.dataSheet).getDataRange().getValues());
  const facts = buildFacts(rows);
  writeFacts_(ss, facts);
  const factsText = facts.map(f => f.id + ": " + f.label + " = " + f.value).join("\n");
  if (factsUnchanged_(ss, factsText)) {
    console.log("Insights are up to date: the facts have not changed since the last run.");
    return 0;
  }
  const answer = askGemini_(buildPrompt_(INSIGHTS.instructions, factsText), insightSchema(), "insights on " + facts.length + " facts");
  if (!answer) {
    console.log("Waiting for a pasted answer: open AI Exchange, paste the JSON answer into Response, then run again.");
    return 0;
  }
  const byId = {};
  facts.forEach(f => { byId[f.id] = f; });
  const checked = answer.data.insights.map(i => Object.assign({}, i, { status: checkInsight(i, byId) }));
  writeInsights_(ss, checked);
  PropertiesService.getScriptProperties().setProperty("insightsFacts", promptId_(factsText));
  const supported = checked.filter(c => c.status === "Supported").length;
  console.log("Wrote " + checked.length + " insight(s) from " + facts.length + " facts: " + supported + " supported, " + (checked.length - supported) + " to check (" + answer.tokens + " tokens, " + answer.source + ").");
  return checked.length;
}

/** Month | Region | Product | Units | Revenue rows, checked before anything is calculated. */
function readSales(values) {
  const rows = [];
  values.slice(1).forEach((r, i) => {
    if (r.every(v => String(v).trim() === "")) return;
    const where = "Sales row " + (i + 2) + ": ";
    const month = String(r[0]).trim(), region = String(r[1]).trim(), product = String(r[2]).trim();
    if (!month || !region || !product) throw new Error(where + "Month, Region and Product are required.");
    if (typeof r[3] !== "number" || r[3] < 0) throw new Error(where + "Units is not a number. Fix the data before asking for insights.");
    if (typeof r[4] !== "number" || r[4] < 0) throw new Error(where + "Revenue is not a number. Fix the data before asking for insights.");
    rows.push({ month, region, product, units: r[3], revenue: r[4] });
  });
  if (!rows.length) throw new Error("Sales has no rows.");
  return rows;
}

/** The facts, calculated by the script: [{ id, label, value }]. */
function buildFacts(rows) {
  const facts = [];
  const add = (label, value) => facts.push({ id: "F" + (facts.length + 1), label, value: String(value) });
  const sum = (list) => Math.round(list.reduce((n, r) => n + r.revenue, 0) * 100) / 100;
  const keys = (key) => rows.map(r => r[key]).filter((v, i, a) => a.indexOf(v) === i);
  const total = sum(rows);
  const months = keys("month").sort();
  const ranked = (key) => keys(key).map(k => ({ k, v: sum(rows.filter(r => r[key] === k)) })).sort((a, b) => b.v - a.v);
  add("Total revenue (all months)", total);
  add("Revenue by month", months.map(m => m + ": " + sum(rows.filter(r => r.month === m))).join("; "));
  if (months.length > 1) {
    const a = months[months.length - 2], b = months[months.length - 1];
    add("Change from " + a + " to " + b, change(sum(rows.filter(r => r.month === a)), sum(rows.filter(r => r.month === b))));
  }
  add("Revenue by region (share of total)", ranked("region").map(x => x.k + ": " + x.v + " (" + round1(x.v / total * 100) + "%)").join("; "));
  add("Revenue by product (share of total)", ranked("product").map(x => x.k + ": " + x.v + " (" + round1(x.v / total * 100) + "%)").join("; "));
  add("Total units", rows.reduce((n, r) => n + r.units, 0));
  if (months.length > 1) {
    const first = months[0], last = months[months.length - 1];
    add("Change by region from " + first + " to " + last, keys("region").map(k => k + ": " + change(
      sum(rows.filter(r => r.region === k && r.month === first)), sum(rows.filter(r => r.region === k && r.month === last)))).join("; "));
  }
  return facts;
}

/** "+14.1%", "-25.6%", or "new" when the starting value is 0. */
function change(from, to) {
  if (!from) return "new";
  const p = round1((to - from) / from * 100);
  return (p >= 0 ? "+" : "") + p + "%";
}

function round1(x) {
  return Math.round(x * 10) / 10;
}

/** The JSON shape the answer must have. */
function insightSchema() {
  return {
    type: "object",
    required: ["insights"],
    properties: {
      insights: {
        type: "array",
        minItems: 1,
        maxItems: INSIGHTS.maxInsights,
        items: {
          type: "object",
          required: ["kind", "title", "text", "evidence"],
          properties: {
            kind: { type: "string", enum: ["trend", "comparison", "risk", "opportunity"] },
            title: { type: "string", maxLength: 60 },
            text: { type: "string", maxLength: 300 },
            evidence: { type: "array", minItems: 1, items: { type: "string" } },
          },
        },
      },
    },
  };
}

/** Supported, Check (a number is not in the cited facts) or Rejected (unknown fact). */
function checkInsight(insight, byId) {
  const unknown = insight.evidence.filter(id => !byId[id]);
  if (unknown.length) return "Rejected: cites unknown fact " + unknown.join(", ");
  const source = numbersIn(insight.evidence.map(id => byId[id].label + " " + byId[id].value).join(" "));
  const missing = numbersIn(insight.text).filter(n => source.indexOf(n) < 0);
  if (missing.length) return "Check: " + missing.join(", ") + " not found in " + insight.evidence.join(", ");
  return "Supported";
}

/** The numbers in a text, without thousands separators: "18,450 (46.1%)" → ["18450", "46.1"]. */
function numbersIn(text) {
  return (String(text).match(/\d+(?:[.,]\d+)*/g) || []).map(s => s.replace(/,(?=\d{3}\b)/g, ""));
}

/** True when the facts are the same as when the current insights were written. */
function factsUnchanged_(ss, factsText) {
  const last = PropertiesService.getScriptProperties().getProperty("insightsFacts");
  return !!last && last === promptId_(factsText) && !!ss.getSheetByName(INSIGHTS.insightsSheet);
}

function writeFacts_(ss, facts) {
  const sh = ss.getSheetByName(INSIGHTS.factsSheet) || ss.insertSheet(INSIGHTS.factsSheet);
  sh.clearContents();
  const table = [["ID", "Fact", "Value"]].concat(facts.map(f => [f.id, f.label, f.value]));
  sh.getRange(1, 1, table.length, 3).setNumberFormat("@").setValues(table);
  sh.setFrozenRows(1);
}

function writeInsights_(ss, list) {
  const sh = ss.getSheetByName(INSIGHTS.insightsSheet) || ss.insertSheet(INSIGHTS.insightsSheet);
  sh.clearContents();
  const table = [["#", "Kind", "Title", "Insight", "Evidence", "Status"]].concat(list.map((i, n) => [n + 1, i.kind, i.title, i.text, i.evidence.join(", "), i.status]));
  sh.getRange(1, 1, table.length, 6).setValues(table);
  sh.setFrozenRows(1);
}

/** Menu: forget the last facts so the next run asks again. */
function refreshInsights() {
  PropertiesService.getScriptProperties().deleteProperty("insightsFacts");
  return generateInsights();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Insights")
    .addItem("Generate insights", "generateInsights")
    .addItem("Ask again (ignore saved facts)", "refreshInsights")
    .addToUi();
}
