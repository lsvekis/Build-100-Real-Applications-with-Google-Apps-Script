// Prepared Gemini answers for Collection 8. The request and answer follow the documented
// shape of the Gemini Interactions API (POST /v1beta/interactions, checked 17 December 2026):
// { id, object, model, status, created, steps: [{ type: "model_output", content: [{ type: "text", text }] }], usage }.
// The answers themselves are sample answers written for the academy: no model ran.
export const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
export const MODEL = "gemini-3.8-flash";
export const KEY = "practice-gemini-key-not-real";
export const AI_PROPS = { GEMINI_API_KEY: KEY, GEMINI_MODEL: MODEL };
export const GEMINI_GS = new URL("./gs/Gemini.gs", import.meta.url);

const idOf = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return "v1_lesson_" + h.toString(36); };

/** A prepared answer chosen when the request body contains every text in match. */
export function ai(match, answer, opts) {
  const o = opts || {};
  const text = typeof answer === "string" ? answer : JSON.stringify(answer);
  const inTok = o.input || 420, outTok = o.output || Math.ceil(text.length / 4);
  const body = {
    id: idOf([].concat(match || []).join("|") + text), object: "interaction", model: MODEL, status: "completed", created: "2026-03-16T13:00:00Z",
    steps: [{ type: "model_output", content: [{ type: "text", text }] }],
    usage: { total_input_tokens: inTok, total_output_tokens: outTok, total_tokens: inTok + outTok },
  };
  const f = { url: GEMINI_URL, method: "POST", body, note: o.note || "Prepared Gemini answer (written for the lesson; no model ran)" };
  if (match) f.payloadIncludes = match;
  return f;
}

/** A prepared Gemini error in the standard Google API error format. */
export function aiError(match, status, opts) {
  const o = opts || {};
  const names = { 400: "INVALID_ARGUMENT", 403: "PERMISSION_DENIED", 429: "RESOURCE_EXHAUSTED", 500: "INTERNAL", 503: "UNAVAILABLE" };
  const msg = o.message || { 400: "Request contains an invalid argument.", 403: "The caller does not have permission.", 429: "Resource has been exhausted (e.g. check quota).", 500: "An internal error has occurred.", 503: "The model is overloaded. Please try again later." }[status];
  const f = { url: GEMINI_URL, method: "POST", status, body: { error: { code: status, message: msg, status: names[status] } }, note: o.note || "Prepared Gemini error " + status };
  if (match) f.payloadIncludes = match;
  return f;
}

import { apiInstall } from "./common.mjs";
import fs from "node:fs";

/** Runs the project's .gs files in a plain sandbox (no Workspace services) and returns the named functions. */
export function gsFunctions(urls, names) {
  const src = urls.map(u => fs.readFileSync(u, "utf8")).join("\n");
  return new Function(src + "\nreturn { " + names.join(", ") + " };")();
}

export const GEMINI_API = { name: "Gemini API (Interactions)", docs: "https://ai.google.dev/gemini-api/docs", endpoint: GEMINI_URL,
  key: "Live mode needs your own Gemini API key in Script Properties (GEMINI_API_KEY). The lesson and bring-your-own-AI mode need no key.",
  terms: "Free and paid tiers with rate limits. Check current pricing, limits, the model list and how your tier may use the data you send before sending anything real; never send personal or confidential data you are not allowed to share." };

export const AI_PROPS_TEXT = "GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.";

/** Install guide for a Collection 8 project (Gemini through UrlFetchApp). */
export function aiInstall({ files, data, run, verify, troubleshoot = [], reset, permissions = [], resourceIds, triggers = false }) {
  const base = apiInstall({ files, data, run, verify, troubleshoot: troubleshoot.concat([
    { problem: "Gemini answered 400: … model …", fix: "GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties." },
    { problem: "Gemini answered 403 or 401", fix: "The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties." },
    { problem: "The answer for … does not follow the schema", fix: "The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange." },
    { problem: "Waiting for a pasted answer", fix: "No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again." },
  ]), reset, apis: [GEMINI_API], triggers, scriptProperties: AI_PROPS_TEXT });
  base.projectType = "Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).";
  if (resourceIds) base.resourceIds = resourceIds;
  base.permissions = base.permissions.concat(permissions);
  return base;
}
