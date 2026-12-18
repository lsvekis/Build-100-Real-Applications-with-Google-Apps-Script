// Simulated HtmlService preview: shows a sidebar, dialog or web app page in a sandboxed frame.
// Browser-side code in the page runs in the frame; google.script.run calls are sent to the
// virtual Workspace, which runs the named server-side function and returns its value asynchronously.
import { h } from "../core/ui.js";

const SHIM = (url, query) => `<script>(function () {
  var URL0 = ${JSON.stringify(url)}.split("?")[0], seq = 0, pend = {};
  function plain(a) {
    if (a && a.tagName === "FORM") {
      var o = {};
      Array.prototype.forEach.call(a.elements, function (el) {
        if (!el.name || el.disabled || el.type === "file" || el.type === "submit" || el.type === "button") return;
        if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
        var v = el.value;
        if (el.tagName === "SELECT" && el.multiple) v = Array.prototype.filter.call(el.options, function (x) { return x.selected; }).map(function (x) { return x.value; });
        if (o[el.name] !== undefined) o[el.name] = [].concat(o[el.name], v); else o[el.name] = v;
      });
      return o;
    }
    return a;
  }
  function runner(ok, fail, user) {
    return new Proxy({}, { get: function (t, name) {
      if (name === "withSuccessHandler") return function (f) { return runner(f, fail, user); };
      if (name === "withFailureHandler") return function (f) { return runner(ok, f, user); };
      if (name === "withUserObject") return function (u) { return runner(ok, fail, u); };
      if (typeof name !== "string") return undefined;
      return function () {
        var id = ++seq, args;
        try { args = JSON.parse(JSON.stringify(Array.prototype.map.call(arguments, plain))); }
        catch (e) { args = null; }
        pend[id] = { ok: ok, fail: fail, user: user };
        parent.postMessage({ __as100: "run", id: id, fn: name, args: args }, "*");
      };
    } });
  }
  window.addEventListener("message", function (e) {
    var d = e.data; if (!d || d.__as100 !== "result") return;
    var p = pend[d.id]; delete pend[d.id]; if (!p) return;
    if (d.ok) { if (p.ok) p.ok(d.value, p.user); }
    else { var err = new Error(d.message); err.name = d.name || "ScriptError"; if (p.fail) p.fail(err, p.user); else console.warn("Uncaught server error: " + d.message); }
  });
  var q = ${JSON.stringify(query || "")}, parameter = {}, parameters = {};
  q.split("&").filter(Boolean).forEach(function (pair) { var i = pair.indexOf("="), k = decodeURIComponent(i < 0 ? pair : pair.slice(0, i)), v = i < 0 ? "" : decodeURIComponent(pair.slice(i + 1)); if (!(k in parameter)) parameter[k] = v; (parameters[k] = parameters[k] || []).push(v); });
  window.google = { script: {
    run: runner(null, null, undefined),
    host: { close: function () { parent.postMessage({ __as100: "close" }, "*"); }, setHeight: function () {}, setWidth: function () {}, editor: { focus: function () {} } },
    url: { getLocation: function (cb) { cb({ parameter: parameter, parameters: parameters, hash: "" }); } }
  } };
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null; if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf(URL0) === 0 || href.charAt(0) === "?") { e.preventDefault(); parent.postMessage({ __as100: "navigate", query: href.split("?")[1] || "" }, "*"); }
  }, true);
})();<\/script>`;

const KIND = { sidebar: "Simulated sidebar", dialog: "Simulated dialog", webapp: "Simulated web app" };

export class AppPreview {
  /** opts: { call(fn, args) → Promise<{ ok, value, error }>, navigate(query) → Promise, onClose() } */
  constructor(host, opts) {
    this.host = host; this.opts = opts; this.frame = null; this.view = null;
    window.addEventListener("message", (e) => this.onMessage(e));
  }
  show(view, query) {
    this.view = view; this.query = query || "";
    const shim = SHIM(view.url || "https://script.google.com/macros/s/VIRTUAL-DEPLOYMENT/exec", this.query);
    const doc = /<head[^>]*>/i.test(view.html) ? view.html.replace(/<head[^>]*>/i, m => m + shim) : shim + view.html;
    const width = view.kind === "sidebar" ? 300 : view.kind === "dialog" ? Math.min(view.width || 600, 900) : null;
    const height = view.kind === "dialog" ? Math.max(200, view.height || 400) : view.kind === "sidebar" ? 520 : 560;
    this.frame = h("iframe.app-frame", { title: (KIND[view.kind] || "Preview") + ": " + view.title, sandbox: "allow-scripts allow-forms", srcdoc: doc, style: (width ? "width:" + width + "px;" : "width:100%;") + "height:" + height + "px" });
    this.status = h("span.small.muted", { "aria-live": "polite" }, "");
    const bar = view.kind === "webapp"
      ? h("form.app-address", { onsubmit: (e) => { e.preventDefault(); this.opts.navigate(this.addr.value.split("?")[1] || ""); } },
          h("label.small", { for: "app-addr" }, "Address"),
          this.addr = h("input", { id: "app-addr", value: view.url || "", "aria-label": "Simulated web app address" }),
          h("button.btn.small", { type: "submit" }, "Go"))
      : null;
    this.host.hidden = false;
    this.host.replaceChildren(h("div.app-preview." + view.kind,
      h("div.app-head", h("b", (KIND[view.kind] || "Preview") + ": " + view.title), " ", this.status,
        h("button.btn.small.ghost", { type: "button", onclick: () => this.hide() }, "Close preview")),
      h("p.small.muted", "Your HTML runs in a sandboxed frame. Browser-side JavaScript runs here; each google.script.run call runs a server-side function in the virtual Workspace and returns asynchronously. Nothing is published or deployed."),
      bar, h("div.app-stage", this.frame)));
  }
  hide() { this.host.hidden = true; this.host.replaceChildren(); this.frame = null; if (this.opts.onClose) this.opts.onClose(); }
  async onMessage(e) {
    if (!this.frame || e.source !== this.frame.contentWindow) return;
    const d = e.data || {};
    if (d.__as100 === "close") { this.hide(); return; }
    if (d.__as100 === "navigate") { this.opts.navigate(d.query || ""); return; }
    if (d.__as100 !== "run") return;
    const frame = this.frame; // answer only the page that asked: after a navigation the old page's calls are dropped
    const reply = (msg) => { if (this.frame === frame && frame.contentWindow) frame.contentWindow.postMessage(Object.assign({ __as100: "result", id: d.id }, msg), "*"); };
    if (d.args === null) { reply({ ok: false, name: "Error", message: "Invalid argument: only numbers, strings, booleans, null, objects, arrays and forms can be sent to the server." }); return; }
    if (/_$/.test(d.fn)) { reply({ ok: false, name: "ScriptError", message: "Script function not found: " + d.fn + " (functions whose names end in _ are private and cannot be called from the browser)" }); return; }
    this.status.textContent = "Waiting for " + d.fn + "() on the server…";
    await new Promise(r => setTimeout(r, 120));
    try {
      const r = await this.opts.call(d.fn, d.args);
      this.status.textContent = r.ok ? "" : "Server error in " + d.fn + "()";
      reply(r.ok ? { ok: true, value: r.value } : { ok: false, name: r.error.name, message: r.error.message });
    } catch (err) { this.status.textContent = "Server error"; reply({ ok: false, name: "Error", message: err.message }); }
  }
}
