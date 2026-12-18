// Versioned local storage on IndexedDB (falls back to localStorage). Nothing leaves the browser.
// Keys are namespaced: "learner:p001:code", "demo:p001:state", "production:p001", "studio:draft" ...
const DB = "as100-academy", STORE = "kv", VERSION = 1, FORMAT = 1;
let dbp = null;
function open() {
  if (dbp) return dbp;
  dbp = new Promise(resolve => {
    try {
      const r = indexedDB.open(DB, VERSION);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
  return dbp;
}
const LS = "as100:";
function encode(v) { return JSON.stringify(v, function (k, x) { const raw = this[k]; return raw instanceof Date ? { __date: raw.toISOString() } : x; }); }
function decode(s) { return JSON.parse(s, (k, x) => (x && typeof x === "object" && x.__date ? new Date(x.__date) : x)); }

export async function get(key, fallback = null) {
  const db = await open();
  if (!db) { const s = localStorage.getItem(LS + key); return s ? decode(s).data : fallback; }
  return new Promise(resolve => {
    const r = db.transaction(STORE).objectStore(STORE).get(key);
    r.onsuccess = () => resolve(r.result && r.result.f === FORMAT ? r.result.data : fallback);
    r.onerror = () => resolve(fallback);
  });
}
export async function set(key, data) {
  const db = await open();
  if (!db) { try { localStorage.setItem(LS + key, encode({ f: FORMAT, data })); } catch (e) { /* quota */ } return; }
  return new Promise(resolve => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).put({ f: FORMAT, data, t: Date.now() }, key); tx.oncomplete = () => resolve(); tx.onerror = () => resolve(); });
}
export async function del(key) {
  const db = await open();
  if (!db) { localStorage.removeItem(LS + key); return; }
  return new Promise(resolve => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).delete(key); tx.oncomplete = () => resolve(); });
}
export async function keys(prefix = "") {
  const db = await open();
  if (!db) return Object.keys(localStorage).filter(k => k.startsWith(LS + prefix)).map(k => k.slice(LS.length));
  return new Promise(resolve => { const r = db.transaction(STORE).objectStore(STORE).getAllKeys(); r.onsuccess = () => resolve(r.result.filter(k => String(k).startsWith(prefix))); r.onerror = () => resolve([]); });
}
export async function exportBackup() {
  const out = { app: "apps-script-100-projects", format: FORMAT, exported: new Date().toISOString(), items: {} };
  for (const k of await keys("")) out.items[k] = await get(k);
  return encode(out);
}
export async function importBackup(text) {
  if (text.length > 20 * 1024 * 1024) throw new Error("Backup is larger than 20 MB.");
  const data = decode(text);
  if (!data || data.app !== "apps-script-100-projects" || typeof data.items !== "object") throw new Error("This file is not an Apps Script 100 Applications backup.");
  let n = 0;
  for (const [k, v] of Object.entries(data.items)) { if (typeof k === "string" && /^[a-z]+:[\w:.-]+$/i.test(k)) { await set(k, v); n++; } }
  return n;
}
export async function clearPrefix(prefix) { for (const k of await keys(prefix)) await del(k); }
