// Loads the curriculum, authored lesson content and canonical source files into one model per project.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { ACADEMY, COLLECTIONS, LEVELS, PROJECTS, PATHWAYS } from "../../curriculum/curriculum.mjs";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const require = createRequire(import.meta.url);
export const Engine = require(path.join(ROOT, "web/assets/js/engine/workspace-engine.js"));
export { ACADEMY, COLLECTIONS, LEVELS, PROJECTS, PATHWAYS };

export function readText(p) { return fs.readFileSync(p, "utf8"); }

export function resolveAnchor(content, h) {
  const lines = content.split("\n");
  const from = h.after ? lines.findIndex(l => l.includes(h.after)) : 0;
  const s = lines.findIndex((l, i) => i >= Math.max(from, 0) && l.includes(h.start));
  if (s < 0) return null;
  const e = lines.findIndex((l, i) => i >= s && l.includes(h.end));
  if (e < 0) return null;
  return { startLine: s + 1, endLine: e + 1, code: lines.slice(s, e + 1).join("\n") };
}

export async function loadProject(meta) {
  const file = path.join(ROOT, "content/projects", meta.id + ".mjs");
  if (!fs.existsSync(file)) return null;
  const mod = await import(pathToFileURL(file).href + "?t=" + Date.now());
  const c = mod.default;
  const dir = path.join(ROOT, meta.repoPath);
  const files = c.files.map(f => ({ name: f.name, path: f.path, role: f.role, runnable: f.runnable !== false, content: readText(path.join(dir, f.path)) }));
  const starter = c.starterFiles.map(f => ({ name: f.name, path: f.path, content: readText(path.join(dir, f.path)) }));
  const runnable = files.filter(f => f.runnable && /\.(gs|html)$/.test(f.name)).map(f => ({ name: f.name, content: f.content }));
  const highlights = c.codeHighlights.map(h => {
    const f = files.find(x => x.name === h.file);
    const a = f ? resolveAnchor(f.content, h) : null;
    return Object.assign({}, h, a ? { startLine: a.startLine, endLine: a.endLine, code: a.code } : { broken: true });
  });
  return Object.assign({}, meta, c, { dirAbs: dir, sourceFiles: files, starter, runnable, codeHighlights: highlights });
}

export async function loadAll() {
  const out = [];
  for (const m of PROJECTS) { const p = await loadProject(m); if (p) out.push(p); }
  return out;
}

// Files for a case: solution files, optionally with a stage's code replacing Code.gs.
export function filesFor(p, code) {
  if (!code || code === "solution" || code === "@solution") return p.runnable;
  if (code === "starter") return p.runnable.map(f => f.name === "Code.gs" ? { name: "Code.gs", content: p.starter[0].content } : f);
  return p.runnable.map(f => f.name === "Code.gs" ? { name: "Code.gs", content: code } : f);
}

export function runCase(p, def, files) {
  return Engine.runCase(def, { files: files || p.runnable, datasets: p.datasets });
}

export function toCsv(rows) {
  return rows.map(r => r.map(v => { if (v && typeof v === "object" && v.__date) v = new Date(v.__date); const s = v instanceof Date ? Engine.displayCell(v) : String(v === null || v === undefined ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\n") + "\n";
}
