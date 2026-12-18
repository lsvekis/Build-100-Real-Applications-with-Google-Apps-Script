// Small, dependency-free syntax highlighter for Apps Script / JavaScript, HTML and JSON.
// Used by the build (static pages) and in the browser. Returns HTML for one string.

const KW = new Set("break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new of return super switch this throw try typeof var void while with yield async await static get set".split(" "));
const LIT = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const SERVICES = /^(SpreadsheetApp|DocumentApp|DriveApp|GmailApp|MailApp|FormApp|CalendarApp|Tasks|UrlFetchApp|HtmlService|PropertiesService|CacheService|LockService|ScriptApp|Utilities|Session|Logger|ContentService|CardService|console|Math|JSON|Object|Array|Map|Set|Number|String|Date|Error|Promise|RegExp|Symbol|Boolean)$/;

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Tokenizes and highlights one source string. State (open block comment / template) is
// carried across lines by highlighting the whole file and splitting afterwards.
export function highlightJs(src) {
  let out = "";
  let i = 0;
  const n = src.length;
  const span = (cls, text) => '<span class="tk-' + cls + '">' + esc(text) + "</span>";
  let prevSignificant = "";
  while (i < n) {
    const ch = src[i];
    const rest = src.slice(i);
    let m;
    if (ch === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); const end = e < 0 ? n : e + 2; out += span("com", src.slice(i, end)); i = end; continue; }
    if (ch === "/" && src[i + 1] === "/") { const e = src.indexOf("\n", i); const end = e < 0 ? n : e; out += span("com", src.slice(i, end)); i = end; continue; }
    if (ch === '"' || ch === "'") { let j = i + 1; while (j < n && src[j] !== ch && src[j] !== "\n") { if (src[j] === "\\") j++; j++; } out += span("str", src.slice(i, j + 1)); i = j + 1; prevSignificant = "str"; continue; }
    if (ch === "`") { let j = i + 1; while (j < n && src[j] !== "`") { if (src[j] === "\\") j++; j++; } out += span("str", src.slice(i, j + 1)); i = j + 1; prevSignificant = "str"; continue; }
    if (ch === "/" && /[=(,:;!&|?{}[+\-*%<>~^]$|^$/.test(prevSignificant) && (m = /^\/(?![*/])(?:\\.|\[(?:\\.|[^\]])*\]|[^/\\\n])+\/[gimsuy]*/.exec(rest))) { out += span("re", m[0]); i += m[0].length; prevSignificant = "re"; continue; }
    if ((m = /^(?:0x[\da-f]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)/i.exec(rest))) { out += span("num", m[0]); i += m[0].length; prevSignificant = "num"; continue; }
    if ((m = /^[A-Za-z_$][\w$]*/.exec(rest))) {
      const w = m[0];
      const after = src.slice(i + w.length).match(/^\s*\(/);
      const before = out.endsWith(".") || /\.<\/span>$/.test(out) || src[i - 1] === ".";
      if (KW.has(w)) out += span("kw", w);
      else if (LIT.has(w)) out += span("lit", w);
      else if (SERVICES.test(w) && !before) out += span("svc", w);
      else if (after) out += span(before ? "mth" : "fn", w);
      else if (before) out += span("prop", w);
      else out += esc(w);
      i += w.length; prevSignificant = KW.has(w) && w !== "this" ? "(" : "id"; continue;
    }
    if (/\s/.test(ch)) { out += ch === "\n" ? "\n" : esc(ch); i++; continue; }
    out += span("pun", ch);
    prevSignificant = ch;
    i++;
  }
  return out;
}

export function highlightJson(src) {
  return esc(src)
    .replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)/g, '<span class="tk-prop">$1</span>$2')
    .replace(/:\s*(&quot;(?:[^&]|&(?!quot;))*?&quot;)/g, (m, s) => m.replace(s, '<span class="tk-str">' + s + "</span>"))
    .replace(/\b(-?\d+(?:\.\d+)?)\b/g, '<span class="tk-num">$1</span>')
    .replace(/\b(true|false|null)\b/g, '<span class="tk-lit">$1</span>');
}

export function highlightFor(name, src) {
  if (/\.json$/i.test(name)) return highlightJson(src);
  if (/\.html?$/i.test(name)) return esc(src).replace(/(&lt;\/?[a-z][\w-]*)/gi, '<span class="tk-kw">$1</span>');
  if (/\.(md|csv|txt)$/i.test(name)) return esc(src);
  return highlightJs(src);
}

// Splits highlighted HTML into lines while keeping spans balanced on every line.
export function splitHighlighted(html) {
  const lines = [];
  let open = [];
  let cur = "";
  const re = /(<span class="[^"]+">)|(<\/span>)|(\n)|([^<\n]+|<)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) { open.push(m[1]); cur += m[1]; }
    else if (m[2]) { open.pop(); cur += m[2]; }
    else if (m[3]) { cur += "</span>".repeat(open.length); lines.push(cur); cur = open.join(""); }
    else cur += m[4];
  }
  lines.push(cur);
  return lines;
}

// Returns fold regions [{start, end}] (1-based lines) for blocks spanning 3+ lines.
export function foldRegions(src) {
  const lines = String(src).split("\n");
  const stack = [];
  const regions = [];
  let inBlock = false;
  lines.forEach((line, idx) => {
    let s = line;
    if (inBlock) { const e = s.indexOf("*/"); if (e < 0) return; s = s.slice(e + 2); inBlock = false; }
    s = s.replace(/\/\*.*?\*\//g, "").replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
    const bc = s.indexOf("/*"); if (bc >= 0) { inBlock = true; s = s.slice(0, bc); }
    s = s.replace(/\/\/.*$/, "");
    for (const ch of s) {
      if (ch === "{" || ch === "[") stack.push(idx + 1);
      else if ((ch === "}" || ch === "]") && stack.length) { const st = stack.pop(); if (idx + 1 - st >= 2) regions.push({ start: st, end: idx + 1 }); }
    }
  });
  const seen = new Set();
  return regions.filter(r => (seen.has(r.start) ? false : seen.add(r.start))).sort((a, b) => a.start - b.start);
}
