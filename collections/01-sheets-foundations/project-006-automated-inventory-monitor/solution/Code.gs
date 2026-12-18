/**
 * Project 06 — Automated Inventory Monitor
 * Calculates current stock from opening stock plus IN/OUT movements,
 * days of cover, a status (OK, Reorder, Out of stock) and a reorder quantity,
 * then writes a color-coded Stock Status sheet.
 * Products and Movements are never changed.
 *
 * @OnlyCurrentDoc
 */
const INVENTORY_CONFIG = {
  productsSheet: "Products",
  movementsSheet: "Movements",
  outputSheet: "Stock Status"
};

const STATUS_COLORS = {
  "OK": "#d9ead3",
  "Reorder": "#fff2cc",
  "Out of stock": "#f4cccc"
};

function updateStockStatus() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const products = readTable_(ss, INVENTORY_CONFIG.productsSheet);
  const movements = readTable_(ss, INVENTORY_CONFIG.movementsSheet);

  const result = calculateStock(products, movements);
  const output = [["SKU", "Product", "Current Stock", "Days of Cover", "Status", "Reorder Qty"]].concat(result.rows);

  const sheet = ss.getSheetByName(INVENTORY_CONFIG.outputSheet) || ss.insertSheet(INVENTORY_CONFIG.outputSheet);
  sheet.clear();
  sheet.getRange(1, 1, output.length, output[0].length).setValues(output);
  if (result.rows.length) {
    const colors = result.rows.map(row => [STATUS_COLORS[row[4]]]);
    sheet.getRange(2, 5, colors.length, 1).setBackgrounds(colors);
  }

  console.log(JSON.stringify(result.stats));
}

/**
 * Pure calculation. products and movements are 2D arrays including their header rows.
 * Returns { rows, stats } with one output row per product.
 */
function calculateStock(products, movements) {
  const stock = new Map();
  const info = [];

  for (const [sku, name, opening, reorderPoint, target, dailyUsage] of products.slice(1)) {
    if (!sku) continue;
    if (stock.has(sku)) {
      throw new Error("Duplicate SKU in Products: " + sku);
    }
    stock.set(sku, Number(opening) || 0);
    info.push({ sku, name, reorderPoint, target, dailyUsage });
  }

  let skippedMovements = 0;
  for (const [date, sku, type, qty] of movements.slice(1)) {
    const kind = String(type).trim().toUpperCase();
    if (!stock.has(sku) || (kind !== "IN" && kind !== "OUT") || typeof qty !== "number" || qty <= 0) {
      skippedMovements++;
      continue;
    }
    stock.set(sku, stock.get(sku) + (kind === "IN" ? qty : -qty));
  }

  const stats = { products: info.length, reorder: 0, outOfStock: 0, skippedMovements };
  const rows = info.map(p => {
    const current = stock.get(p.sku);
    const status = statusFor(current, p.reorderPoint);
    if (status === "Reorder") stats.reorder++;
    if (status === "Out of stock") stats.outOfStock++;
    const cover = p.dailyUsage > 0 ? Math.round(current / p.dailyUsage * 10) / 10 : "";
    const reorderQty = status === "OK" ? 0 : Math.max(p.target - current, 0);
    return [p.sku, p.name, current, cover, status, reorderQty];
  });

  return { rows, stats };
}

function statusFor(current, reorderPoint) {
  if (current <= 0) return "Out of stock";
  if (current <= reorderPoint) return "Reorder";
  return "OK";
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
