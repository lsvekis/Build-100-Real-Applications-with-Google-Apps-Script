/**
 * Project 06 — Automated Inventory Monitor (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // TODO Step 2: read Products and Movements with readTable_().
  // TODO Step 5: write the Stock Status sheet and color the Status column.
}

function calculateStock(products, movements) {
  // TODO Step 3: put each product's opening stock in a Map by SKU.
  // TODO Step 3: apply IN and OUT movements, skipping invalid ones.
  // TODO Step 4: work out status, days of cover and reorder quantity per product.
  return { rows: [], stats: {} };
}

function statusFor(current, reorderPoint) {
  // TODO Step 4: "Out of stock" at 0 or below, "Reorder" at or below the reorder point, else "OK".
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
