/* Isolated execution worker: runs learner and project code against the virtual Workspace.
 * No DOM, no parent page state. Network and storage globals are removed before any code runs. */
importScripts("workspace-engine.js");
(function lockDown() {
  ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "indexedDB", "caches", "BroadcastChannel", "Worker", "SharedWorker"].forEach(k => {
    try { Object.defineProperty(self, k, { value: undefined, configurable: false, writable: false }); } catch (e) { try { self[k] = undefined; } catch (e2) { /* ignore */ } }
  });
  self.importScripts = function () { throw new Error("importScripts is disabled in the learning sandbox."); };
})();
const E = self.AS100Engine;
self.onmessage = function (ev) {
  const { id, type, payload } = ev.data || {};
  try {
    let out;
    if (type === "execute") out = E.execute(payload.state, payload.files, payload.fn, payload.opts || {});
    else if (type === "runCase") out = E.runCase(payload.def, payload.env);
    else if (type === "recalc") { const st = E.cloneDeep(payload.state); const info = E.recalc(st, payload.files); out = { state: st, info }; }
    else if (type === "trace") { const f = new Function("return (" + payload.code + ")")(); out = f(payload.sheets); }
    else if (type === "functions") out = E.listFunctions(payload.files);
    else throw new Error("Unknown request " + type);
    self.postMessage({ id, ok: true, out });
  } catch (e) {
    self.postMessage({ id, ok: false, error: { name: e && e.name, message: e && e.message ? e.message : String(e) } });
  }
};
