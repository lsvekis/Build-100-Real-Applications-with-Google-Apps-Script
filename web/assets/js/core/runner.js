// Runs code in a dedicated Web Worker with a timeout. A runaway loop is stopped by terminating the worker.
import { base } from "./ui.js";
const TIMEOUT_MS = 5000;
let worker = null, seq = 0;
const pending = new Map();
function spawn() {
  worker = new Worker(base() + "assets/js/engine/worker.js");
  worker.onmessage = (e) => { const p = pending.get(e.data.id); if (!p) return; clearTimeout(p.timer); pending.delete(e.data.id); e.data.ok ? p.resolve(e.data.out) : p.reject(Object.assign(new Error(e.data.error.message), { name: e.data.error.name })); };
  worker.onerror = (e) => { pending.forEach(p => { clearTimeout(p.timer); p.reject(new Error("The sandbox stopped: " + (e.message || "worker error"))); }); pending.clear(); worker = null; };
}
export function call(type, payload, timeout = TIMEOUT_MS) {
  if (!worker) spawn();
  const id = ++seq;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      try { worker.terminate(); } catch (e) { /* ignore */ }
      worker = null;
      pending.forEach(p => { clearTimeout(p.timer); p.reject(new Error("Stopped: the sandbox was restarted.")); }); pending.clear();
      reject(Object.assign(new Error("Execution stopped after " + (timeout / 1000) + " seconds. Check for an infinite loop. (Real Apps Script allows up to 6 minutes per execution.)"), { name: "Timeout" }));
    }, timeout);
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, type, payload });
  });
}
export const execute = (state, files, fn, opts) => call("execute", { state, files, fn, opts });
export const runCase = (def, env) => call("runCase", { def, env });
export const recalc = (state, files) => call("recalc", { state, files });
export const trace = (code, sheets) => call("trace", { code, sheets });
