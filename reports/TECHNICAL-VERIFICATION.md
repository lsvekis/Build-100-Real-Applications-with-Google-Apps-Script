# Technical verification (2026-12-18)

| Area | How it was checked |
|---|---|
| Spreadsheet, Document, Drive, Gmail, Forms, Calendar and Tasks service methods used in the built projects | Checked against developers.google.com/apps-script/reference |
| Custom function rules (30 s limit, read-only Spreadsheet access, no authorization services, private names ending in _) | Checked against the Custom Functions guide |
| Simple triggers (onOpen menus, 30 s limit, no authorization) | Checked against the Triggers guide |
| @OnlyCurrentDoc and authorization scopes | Checked against the Authorization guide |
| UrlFetchApp, CacheService, LockService and time-based trigger methods used in Collection 7; urlFetchWhitelist format | Checked against developers.google.com/apps-script/reference and the URL allowlist guide |
| API documentation for JSONPlaceholder, Open-Meteo (forecast and geocoding) and Frankfurter, including terms of use | Checked against each provider's documentation; responses in lessons are prepared samples in the documented format |
| Gemini API Interactions endpoint, structured output with a JSON schema, the x-goog-api-key and Api-Revision headers, and error codes used in Collection 8 | Checked against the Gemini API documentation at ai.google.dev; model names change often, so every project reads the model from the GEMINI_MODEL Script Property; responses in lessons are prepared samples |
| LockService (getScriptLock, tryLock, releaseLock), ScriptApp time-based triggers (everyHours, everyDays, onWeekDay, atHour), GmailThread.createDraftReply, the Tasks advanced service and HtmlService sidebars used in Collection 9 | Checked against developers.google.com/apps-script/reference and the Tasks API reference; in the lessons the lock is always granted and triggers are recorded but never run, so concurrency and schedules are confirmed with each project's manual test |
| CardService builders (cards, sections, widgets, actions, navigation and notifications), Gmail add-on manifests, contextual triggers and add-on scopes, Session.getActiveUser() in web apps that execute as the owner, and GmailApp.createDraft used in Collection 10 | Checked against developers.google.com/apps-script/reference, the Google Workspace add-ons guides and the scopes reference; in the lessons cards are shown as data and add-ons are never deployed or published, so each project's manual test confirms real behavior |
| Engine behavior (setValues dimension errors, getSheetByName null, insertSheet duplicates) | Error texts modeled on real Apps Script messages; confirm in a live project |

Services used by the built projects: SpreadsheetApp, SpreadsheetApp (only in insertToolkitExamples), Utilities, PropertiesService, LockService, DocumentApp, DriveApp, ScriptApp (trigger, real Apps Script only), Drive (advanced service, v3), Session, GmailApp, FormApp, ScriptApp (optional trigger), CalendarApp, Tasks (advanced service), Ui (menus, prompts, alerts), HtmlService, Ui (sidebar), google.script.run (browser side), Ui (modal dialog), google.script.run and google.script.host (browser side), ScriptApp (web app URL), UrlFetchApp, Ui (menu), ScriptApp (triggers), UrlFetchApp (fetch and fetchAll), UrlFetchApp (fetchAll), CacheService, Gemini API, GmailApp (read only), GmailApp (drafts only), GmailApp (read and drafts), Utilities.sleep, ScriptApp, CardService.

Live Google Apps Script verification has not been performed by this build. Each project has a manual test (“Requires manual verification”) that lists what to check in a real spreadsheet.
