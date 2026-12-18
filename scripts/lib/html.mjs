// Page layout and small HTML helpers for the static build.
import { ACADEMY } from "../../curriculum/curriculum.mjs";
export { highlightJs, highlightFor, esc } from "../../web/assets/js/components/highlight.js";
import { esc } from "../../web/assets/js/components/highlight.js";

export const B = ACADEMY.path; // "/apps-script-100-projects/"
export const ABS = ACADEMY.base;
export const OG_IMAGE = "https://discoveryvip.com/images/og-default.png";
export const ASSET_V = "20261211";

const NAV = [
  ["projects/", "Projects"], ["collections/", "Collections"], ["pathways/", "Pathways"], ["laboratory/", "Laboratory"],
  ["studio/", "AI Studio"], ["presenter/", "Presenter"], ["production/", "Production"], ["reference/", "Reference"], ["help/", "Help"],
];

export function attr(s) { return esc(s); }
export function md(s) {
  // Minimal inline formatting for authored strings: `code` only. Everything else is escaped.
  return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
}

export function layout({ path, title, description, body, crumbs = [], scripts = [], jsonld = [], bodyClass = "", head = "", type = "website", noindex = false }) {
  const url = ABS + path;
  const fullTitle = title.includes("DiscoveryVIP") ? title : title + " | DiscoveryVIP";
  const crumbList = [["", "DiscoveryVIP", "https://discoveryvip.com/"], ["", "Apps Script 100 Applications", ABS], ...crumbs.map(c => ["", c[0], c[1] ? ABS + c[1] : null])];
  const bc = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: crumbList.map((c, i) => Object.assign({ "@type": "ListItem", position: i + 1, name: c[1] }, c[2] ? { item: c[2] } : {})),
  };
  const nav = NAV.map(([p, l]) => `<a href="${B}${p}"${path.startsWith(p) ? ' aria-current="page"' : ""}>${l}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="en" class="no-js" data-base="${B}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex">\n' : ""}<meta property="og:type" content="${type}">
<meta property="og:site_name" content="DiscoveryVIP">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="author" content="${ACADEMY.author}">
<link rel="stylesheet" href="${B}assets/css/academy.css?v=${ASSET_V}">
<script>(function(){try{var t=localStorage.getItem("as100-theme");if(!t&&matchMedia("(prefers-color-scheme: dark)").matches)t="dark";document.documentElement.dataset.theme=t||"light";if(localStorage.getItem("as100-contrast")==="high")document.documentElement.dataset.contrast="high";}catch(e){}})();</script>
<script type="application/ld+json">${JSON.stringify([bc, ...jsonld]).replace(/</g, "\\u003c")}</script>
${head}</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="topbar"><div class="wrap">
<a class="brand" href="${B}"><span class="brand-mark" aria-hidden="true">100</span><span>Apps Script 100 Applications</span></a>
<button class="iconbtn navtoggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="mainnav">Menu</button>
<nav class="mainnav" id="mainnav" aria-label="Academy">${nav}<button class="iconbtn" id="theme-toggle" type="button">Dark theme</button></nav>
</div></header>
<div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbList.map((c, i) => `<li>${c[2] && i < crumbList.length - 1 ? `<a href="${c[2]}">${esc(c[1])}</a>` : `<span${i === crumbList.length - 1 ? ' aria-current="page"' : ""}>${esc(c[1])}</span>`}</li>`).join("")}</ol></nav>
</div>
<main id="main" class="wrap">
${body}
</main>
<footer class="site"><div class="wrap cols">
<div><h2>${esc(ACADEMY.shortTitle)}</h2><p>${esc(ACADEMY.subtitle)}</p><p>By ${ACADEMY.author}, ${esc(ACADEMY.authorBio)}</p></div>
<div><h2>Learn</h2><ul><li><a href="${B}projects/01-automated-sales-dashboard/">Start Project 01</a></li><li><a href="${B}projects/">All 100 applications</a></li><li><a href="${B}pathways/">Learning pathways</a></li><li><a href="${B}reference/">Methods and concepts</a></li><li><a href="${B}reference/glossary/">Glossary</a></li></ul></div>
<div><h2>Build and teach</h2><ul><li><a href="${B}laboratory/">Interactive laboratory</a></li><li><a href="${B}studio/">AI development studio</a></li><li><a href="${B}presenter/">Presenter Mode</a></li><li><a href="${B}production/">Video production dashboard</a></li><li><a href="${B}workshops/">Workshop plans</a></li></ul></div>
<div><h2>DiscoveryVIP</h2><ul><li><a href="https://discoveryvip.com/">Home</a></li><li><a href="https://discoveryvip.com/guides.php">All guides</a></li><li><a href="https://discoveryvip.com/ai-workshop/">Hands-On AI Workshop</a></li><li><a href="https://discoveryvip.com/javascript-professional-academy/">JavaScript Professional Academy</a></li><li><a href="https://vibelearning.ca/">Vibe Learning</a></li><li><a href="${B}portfolio/">My portfolio</a> · <a href="${B}help/">Help</a></li></ul></div>
</div></footer>
<script src="${B}assets/js/engine/workspace-engine.js?v=${ASSET_V}"></script>
${scripts.map(s => `<script type="module" src="${B}assets/js/${s}?v=${ASSET_V}"></script>`).join("\n")}
${scripts.length ? "" : `<script type="module">import { initChrome } from "${B}assets/js/core/ui.js?v=${ASSET_V}"; initChrome(); document.documentElement.dataset.ready = "true";</script>`}
</body>
</html>
`;
}

export function table(rows, { head = true, numeric = true, caption = "" } = {}) {
  if (!rows || !rows.length) return "";
  const cell = (v, tag) => { const n = numeric && typeof v === "number"; return `<${tag}${n ? ' class="n"' : ""}>${esc(v instanceof Date ? v.toISOString().slice(0, 10) : (v && typeof v === "object" && v.__date ? String(v.__date).slice(0, 10) : v))}</${tag}>`; };
  const [first, ...rest] = rows;
  return `<div class="tablewrap"><table>${caption ? `<caption class="sr-only">${esc(caption)}</caption>` : ""}${head ? `<thead><tr>${first.map(v => cell(v, "th")).join("")}</tr></thead>` : ""}<tbody>${(head ? rest : rows).map(r => `<tr>${r.map(v => cell(v, "td")).join("")}</tr>`).join("")}</tbody></table></div>`;
}

export function list(items, cls = "") { return `<ul${cls ? ` class="${cls}"` : ""}>${items.map(i => `<li>${md(i)}</li>`).join("")}</ul>`; }
export function ol(items, cls = "") { return `<ol${cls ? ` class="${cls}"` : ""}>${items.map(i => `<li>${md(i)}</li>`).join("")}</ol>`; }
export function dl(pairs, cls = "kv") { return `<dl class="${cls}">${pairs.filter(p => p[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl>`; }
export function pre(code, name = "Code.gs") { return `<pre class="code"><code>${name.endsWith(".csv") || name.endsWith(".txt") ? esc(code) : highlightForName(name, code)}</code></pre>`; }
import { highlightFor as hf } from "../../web/assets/js/components/highlight.js";
function highlightForName(n, c) { return hf(n, c); }
