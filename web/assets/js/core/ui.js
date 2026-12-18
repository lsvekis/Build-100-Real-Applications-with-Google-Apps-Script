// Shared DOM helpers, theme, navigation, toasts, dialogs, clipboard and downloads.
// replaceChildren/append ignore null, undefined and false so optional parts can be written inline.
for (const proto of [Element.prototype, DocumentFragment.prototype]) {
  for (const m of ["replaceChildren", "append"]) {
    const orig = proto[m];
    proto[m] = function (...kids) { return orig.apply(this, kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false)); };
  }
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

// h("button.btn.small", { onclick, type: "button" }, "Text", child)
export function h(spec, attrs, ...kids) {
  const [tag, ...cls] = spec.split(".");
  const el = document.createElement(tag || "div");
  if (cls.length) el.className = cls.join(" ");
  if (attrs && (typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v;
    else if (k === "dataset") Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  kids.flat(Infinity).forEach(k => { if (k === null || k === undefined || k === false) return; el.append(k instanceof Node ? k : document.createTextNode(String(k))); });
  return el;
}

export function toast(msg, ms = 3200) {
  let t = $(".toaster");
  if (!t) { t = h("div.toaster", { role: "status", "aria-live": "polite" }); document.body.append(t); }
  const el = h("div.toast", msg);
  t.append(el);
  setTimeout(() => el.remove(), ms);
}

export function confirmDialog(message, okLabel = "Continue") {
  return new Promise(resolve => {
    const d = h("dialog", { "aria-labelledby": "cdlg-t" },
      h("h2#cdlg-t", { id: "cdlg-t", style: "font-size:1.15rem;margin-top:0" }, "Please confirm"),
      h("p", message),
      h("div.btnrow", h("button.btn.primary", { type: "button", value: "ok" }, okLabel), h("button.btn", { type: "button", value: "cancel" }, "Cancel")));
    document.body.append(d);
    d.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { d.close(b.value); } });
    d.addEventListener("close", () => { resolve(d.returnValue === "ok"); d.remove(); });
    d.showModal();
    d.querySelector("button").focus();
  });
}

/** In-page text prompt used to answer a simulated Ui.prompt(). Resolves to the text, or null on Cancel. */
export function promptDialog(message, value = "", okLabel = "OK") {
  return new Promise(resolve => {
    const input = h("input", { type: "text", id: "pdlg-in", value, "aria-labelledby": "pdlg-t" });
    const d = h("dialog", { "aria-labelledby": "pdlg-t" },
      h("h2#pdlg-t", { id: "pdlg-t", style: "font-size:1.15rem;margin-top:0" }, "Simulated dialog"),
      h("p", message), input,
      h("p.small.muted", "This answers the script's Ui.prompt() in the virtual spreadsheet."),
      h("div.btnrow", h("button.btn.primary", { type: "button", value: "ok" }, okLabel), h("button.btn", { type: "button", value: "cancel" }, "Cancel")));
    document.body.append(d);
    d.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { d.close(b.value); } });
    d.addEventListener("keydown", e => { if (e.key === "Enter" && e.target === input) { e.preventDefault(); d.close("ok"); } });
    d.addEventListener("close", () => { resolve(d.returnValue === "ok" ? input.value : null); d.remove(); });
    d.showModal();
    input.focus();
  });
}

export async function copyText(text, label = "Copied") {
  try { await navigator.clipboard.writeText(text); toast(label + " to the clipboard."); return true; }
  catch (e) {
    const ta = h("textarea", { style: "position:fixed;left:-9999px" }); ta.value = text; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    ta.remove(); toast(ok ? label + " to the clipboard." : "Copy failed: select the text and copy it manually."); return ok;
  }
}

export function download(name, content, type = "text/plain") {
  const blob = content instanceof Blob ? content : new Blob([content], { type: type + ";charset=utf-8" });
  const a = h("a", { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

export function initChrome() {
  document.documentElement.classList.remove("no-js");
  const saved = localStorage.getItem("as100-theme");
  const theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  const tb = $("#theme-toggle");
  if (tb) {
    const label = () => { tb.textContent = document.documentElement.dataset.theme === "dark" ? "Light theme" : "Dark theme"; };
    label();
    tb.addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; localStorage.setItem("as100-theme", t); label(); });
  }
  const nt = $("#nav-toggle"), nav = $("#mainnav");
  if (nt && nav) nt.addEventListener("click", () => { const open = nav.classList.toggle("open"); nt.setAttribute("aria-expanded", String(open)); });
}

// Accessible tabs: roving tabindex, arrow keys, hash deep links.
export function initTabs(root, onChange) {
  const tabs = $$('[role="tab"]', root);
  const select = (tab, focus) => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; const p = document.getElementById(t.getAttribute("aria-controls")); if (p) p.hidden = !on; });
    if (focus) tab.focus();
    if (onChange) onChange(tab.dataset.tab);
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { select(t); history.replaceState(null, "", "#" + t.dataset.tab); });
    t.addEventListener("keydown", e => {
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length; else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length; else if (e.key === "Home") j = 0; else if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); history.replaceState(null, "", "#" + tabs[j].dataset.tab); }
    });
  });
  const fromHash = () => { const id = location.hash.slice(1).split("/")[0]; const t = tabs.find(x => x.dataset.tab === id); select(t || tabs[0]); };
  fromHash();
  window.addEventListener("hashchange", fromHash);
  return { select: (id) => { const t = tabs.find(x => x.dataset.tab === id); if (t) { select(t); history.replaceState(null, "", "#" + id); } } };
}

export function fmtValue(v) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object" && v !== null) { try { return JSON.stringify(v); } catch (e) { return String(v); } }
  return String(v);
}

export function base() { return document.documentElement.dataset.base || "/apps-script-100-projects/"; }
