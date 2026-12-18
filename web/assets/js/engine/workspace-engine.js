/*
 * Google Apps Script — 100 Applications Project Academy
 * Virtual Workspace engine (workspace-engine.js)
 *
 * A documented SUBSET of Google Apps Script services written in plain JavaScript, so each
 * project's real Apps Script source (Code.gs, Tests.gs, ...) can run unchanged against
 * fictional data in the browser (inside a Web Worker) and in Node (automated tests).
 *
 * This is NOT Google Apps Script and nothing here talks to Google. Every result is a local
 * simulation. Services that are not simulated in this build throw a clear message instead
 * of pretending to work.
 */
(function (root) {
  "use strict";

  const VERSION = "1.8.0";
  const DEFAULT_TZ = "America/Toronto";
  const DEFAULT_CLOCK = "2026-03-16T13:00:00Z"; // Monday 16 March 2026, 09:00 in Toronto

  const SUPPORTED = {
    SpreadsheetApp: ["getActiveSpreadsheet", "getActive", "getActiveSheet", "getUi", "flush"],
    Spreadsheet: ["getSheetByName", "getSheets", "insertSheet", "deleteSheet", "getActiveSheet", "setActiveSheet", "getRange", "getName", "getId", "getUrl", "getSpreadsheetTimeZone", "toast"],
    Sheet: ["getName", "setName", "getRange", "getDataRange", "getLastRow", "getLastColumn", "getMaxRows", "getMaxColumns", "clear", "clearContents", "clearFormats", "appendRow", "deleteRow", "deleteRows", "insertRowAfter", "setFrozenRows", "getFrozenRows", "activate", "autoResizeColumns", "setColumnWidth", "getParent", "getIndex"],
    Range: ["getValues", "getValue", "getDisplayValues", "getDisplayValue", "setValues", "setValue", "getFormulas", "getFormula", "setFormula", "setFormulas", "clearContent", "clear", "clearFormat", "getA1Notation", "getRow", "getColumn", "getLastRow", "getLastColumn", "getNumRows", "getNumColumns", "getSheet", "offset", "setBackground", "setBackgrounds", "getBackground", "setFontWeight", "setFontColor", "setFontStyle", "setNumberFormat", "setHorizontalAlignment", "setNote", "getNote", "setWrap"],
    Ui: ["createMenu", "alert", "prompt", "Button", "ButtonSet", "showSidebar", "showModalDialog", "showModelessDialog"],
    HtmlService: ["createHtmlOutput", "createHtmlOutputFromFile", "createTemplate", "createTemplateFromFile", "XFrameOptionsMode", "SandboxMode"],
    HtmlOutput: ["getContent", "setContent", "append", "appendUntrusted", "clear", "getTitle", "setTitle", "getWidth", "setWidth", "getHeight", "setHeight", "addMetaTag", "setXFrameOptionsMode", "setSandboxMode", "setFaviconUrl"],
    HtmlTemplate: ["evaluate", "getRawContent", "any property you set (template.data = …) is a variable in the scriptlets"],
    "Scriptlets": ["<? code ?>", "<?= value ?> (HTML-escaped)", "<?!= value ?> (printed as is)"],
    "google.script.run (browser side)": ["withSuccessHandler", "withFailureHandler", "withUserObject", "any top-level server function", "form elements are sent as { name: value } objects"],
    "google.script.host (browser side)": ["close"],
    ScriptApp: ["getService().getUrl()", "newTrigger (recorded, never run)", "getProjectTriggers", "deleteTrigger", "EventType", "TriggerSource", "WeekDay"],
    "TriggerBuilder": ["timeBased", "forSpreadsheet", "forForm", "everyMinutes (1, 5, 10, 15, 30)", "everyHours (1, 2, 4, 6, 8, 12)", "everyDays", "everyWeeks", "atHour", "nearMinute", "onWeekDay", "after", "at", "onOpen", "onEdit", "onChange", "onFormSubmit", "create"],
    Trigger: ["getHandlerFunction", "getUniqueId", "getEventType", "getTriggerSource", "getTriggerSourceId"],
    UrlFetchApp: ["fetch (prepared responses only; nothing is sent)", "fetchAll", "getRequest"],
    "fetch params": ["method", "headers", "payload", "contentType", "muteHttpExceptions", "followRedirects"],
    HTTPResponse: ["getResponseCode", "getContentText", "getHeaders", "getAllHeaders", "getContent", "getBlob"],
    "doGet(e)": ["e.parameter", "e.parameters", "e.queryString"],
    "CardService (cards are built as data; nothing is shown in Gmail or Docs)": ["newCardBuilder", "newCardHeader", "newCardSection", "newTextParagraph", "newDecoratedText", "newTextInput", "newSelectionInput", "newTextButton", "newButtonSet", "newDivider", "newFixedFooter", "newAction", "newActionResponseBuilder", "newNavigation", "newNotification", "TextButtonStyle", "SelectionInputType"],
    PropertiesService: ["getScriptProperties", "getUserProperties", "getDocumentProperties"],
    Properties: ["getProperty", "setProperty", "getProperties", "setProperties", "deleteProperty", "getKeys", "deleteAllProperties"],
    CacheService: ["getScriptCache", "getUserCache", "getDocumentCache"],
    LockService: ["getScriptLock", "getDocumentLock", "getUserLock"],
    Utilities: ["formatDate", "getUuid", "sleep", "formatString", "newBlob", "parseCsv", "base64Encode", "base64Decode"],
    Session: ["getScriptTimeZone", "getActiveUser", "getEffectiveUser"],
    DocumentApp: ["create", "openById", "openByUrl", "ParagraphHeading", "GlyphType", "HorizontalAlignment", "ElementType", "Attribute"],
    Document: ["getId", "getName", "setName", "getUrl", "getBody", "getHeader", "getFooter", "addHeader", "addFooter", "saveAndClose", "getAs", "getBlob"],
    Body: ["getText", "setText", "clear", "appendParagraph", "insertParagraph", "appendListItem", "insertListItem", "appendTable", "insertTable", "appendHorizontalRule", "appendPageBreak", "getNumChildren", "getChild", "getChildIndex", "removeChild", "getParagraphs", "getListItems", "getTables", "replaceText", "findText", "editAsText"],
    Paragraph: ["getText", "setText", "appendText", "setHeading", "getHeading", "setAlignment", "getAlignment", "editAsText", "replaceText", "findText", "removeFromParent", "setAttributes", "getAttributes", "getType"],
    ListItem: ["getText", "setText", "setGlyphType", "getGlyphType", "setNestingLevel", "getNestingLevel"],
    Table: ["getNumRows", "getRow", "getCell", "appendTableRow", "removeRow", "getText", "replaceText", "setBorderWidth"],
    Text: ["getText", "setText", "appendText", "insertText", "deleteText", "replaceText", "setBold", "setItalic", "setUnderline", "setFontSize", "setForegroundColor", "setBackgroundColor", "setLinkUrl"],
    DriveApp: ["getFileById", "getFolderById", "getRootFolder", "createFile", "createFolder", "getFiles", "getFilesByName", "getFilesByType", "getFolders", "getFoldersByName", "searchFiles", "searchFolders", "Access", "Permission"],
    File: ["getId", "getName", "setName", "getMimeType", "getUrl", "getSize", "getDateCreated", "getLastUpdated", "getDescription", "setDescription", "makeCopy", "moveTo", "getParents", "getBlob", "getAs", "isStarred", "setStarred", "isTrashed", "getOwner", "getEditors", "getViewers", "getSharingAccess", "getSharingPermission"],
    Folder: ["getId", "getName", "setName", "getUrl", "getFiles", "getFilesByName", "getFilesByType", "getFolders", "getFoldersByName", "createFolder", "createFile", "getParents", "getDescription", "setDescription", "moveTo", "searchFiles", "searchFolders", "getOwner", "getEditors", "getViewers", "getSharingAccess", "getSharingPermission"],
    User: ["getEmail", "getName", "getDomain"],
    "Drive (advanced service, v3)": ["Files.copy", "Files.get"],
    Blob: ["getName", "setName", "getContentType", "getDataAsString", "getAs", "getBytes"],
    MimeType: ["GOOGLE_DOCS", "GOOGLE_SHEETS", "GOOGLE_SLIDES", "GOOGLE_FORMS", "FOLDER", "PDF", "PLAIN_TEXT", "CSV", "HTML", "JSON", "MICROSOFT_WORD", "MICROSOFT_EXCEL", "JPEG", "PNG"],
    GmailApp: ["search", "getInboxThreads", "getInboxUnreadCount", "getStarredThreads", "getThreadById", "getMessageById", "getMessagesForThread", "getMessagesForThreads", "createDraft", "getDrafts", "getDraft", "getDraftMessages", "getUserLabels", "getUserLabelByName", "createLabel", "markThreadRead", "markThreadUnread", "markThreadsRead", "moveThreadToArchive", "moveThreadsToArchive", "starMessage", "unstarMessage", "sendEmail (simulated: nothing is sent)", "getAliases"],
    GmailThread: ["getId", "getFirstMessageSubject", "getMessages", "getMessageCount", "getLastMessageDate", "getLabels", "addLabel", "removeLabel", "isUnread", "isImportant", "isInInbox", "isInTrash", "isInSpam", "hasStarredMessages", "markRead", "markUnread", "markImportant", "markUnimportant", "moveToArchive", "moveToInbox", "getPermalink", "createDraftReply", "createDraftReplyAll"],
    GmailMessage: ["getId", "getThread", "getFrom", "getTo", "getCc", "getBcc", "getReplyTo", "getSubject", "getDate", "getPlainBody", "getBody", "getAttachments", "isUnread", "isStarred", "isDraft", "isInInbox", "isInTrash", "markRead", "markUnread", "star", "unstar", "createDraftReply", "createDraftReplyAll"],
    GmailDraft: ["getId", "getMessageId", "getMessage", "update", "send (simulated: nothing is sent)"],
    GmailLabel: ["getName", "getId", "getThreads", "getUnreadCount", "addToThread", "addToThreads", "removeFromThread", "removeFromThreads"],
    GmailAttachment: ["getName", "getContentType", "getSize", "getHash", "getDataAsString", "copyBlob", "getBytes"],
    FormApp: ["create", "openById", "openByUrl", "getActiveForm (null in a spreadsheet script)", "ItemType", "DestinationType"],
    Form: ["getId", "getTitle", "setTitle", "getDescription", "setDescription", "getPublishedUrl", "getEditUrl", "getItems", "getItemById", "deleteItem", "moveItem", "addTextItem", "addParagraphTextItem", "addMultipleChoiceItem", "addCheckboxItem", "addListItem", "addScaleItem", "addDateItem", "addSectionHeaderItem", "getResponses", "getResponse", "setAcceptingResponses", "isAcceptingResponses", "setCollectEmail", "collectsEmail", "setConfirmationMessage", "getConfirmationMessage", "setDestination", "getDestinationId", "getDestinationType"],
    Item: ["getId", "getTitle", "setTitle", "getHelpText", "setHelpText", "getType", "getIndex", "duplicate", "asTextItem", "asParagraphTextItem", "asMultipleChoiceItem", "asCheckboxItem", "asListItem", "asScaleItem", "asDateItem", "asSectionHeaderItem", "setRequired", "isRequired", "setChoiceValues", "setChoices", "getChoices", "createChoice", "showOtherOption", "hasOtherOption", "setBounds", "getLowerBound", "getUpperBound", "setLabels", "getLeftLabel", "getRightLabel"],
    FormResponse: ["getId", "getTimestamp", "getRespondentEmail", "getItemResponses", "getResponseForItem", "getEditResponseUrl"],
    ItemResponse: ["getItem", "getResponse", "getScore"],
    CalendarApp: ["getDefaultCalendar", "getCalendarById", "getCalendarsByName", "getOwnedCalendarsByName", "getAllCalendars", "getAllOwnedCalendars", "getEventById", "getEvents", "getEventsForDay", "createEvent", "createAllDayEvent", "getName", "getId", "getTimeZone", "GuestStatus", "EventColor"],
    Calendar: ["getId", "getName", "getColor", "getTimeZone", "isOwnedByMe", "isMyPrimaryCalendar", "getEvents", "getEventsForDay", "getEventById", "createEvent", "createAllDayEvent"],
    CalendarEvent: ["getId", "getTitle", "setTitle", "getStartTime", "getEndTime", "setTime", "setAllDayDate", "isAllDayEvent", "getAllDayStartDate", "getAllDayEndDate", "getLocation", "setLocation", "getDescription", "setDescription", "getColor", "setColor", "getGuestList", "getGuestByEmail", "addGuest", "removeGuest", "getTag", "setTag", "deleteTag", "getAllTagKeys", "getOriginalCalendarId", "isOwnedByMe", "getCreators", "getDateCreated", "deleteEvent (refused: events are never deleted)"],
    EventGuest: ["getEmail", "getGuestStatus", "getName"],
    "Tasks (advanced service, v1)": ["Tasklists.list", "Tasklists.get", "Tasklists.insert", "Tasks.list", "Tasks.get", "Tasks.insert", "Tasks.patch", "Tasks.update", "Tasks.remove (refused: tasks are never deleted)"],
    Logger: ["log"],
    console: ["log", "info", "warn", "error"],
  };
  const NOT_SIMULATED = ["MailApp", "ScriptApp", "ContentService", "SlidesApp", "Charts", "XmlService", "Maps", "LanguageApp"];

  /* ------------------------------------------------------------ CardService (cards as data) */
  // Builders record what the script sets; build() returns plain data that checks and the lesson can read.
  // Nothing is rendered in Gmail, Docs or Sheets, and no add-on is deployed.
  function createCardRuntime(T) {
    const plain = new WeakMap();
    const toPlain = (v) => (v && typeof v === "object" && plain.has(v)) ? plain.get(v)() : v;
    const builder = (type, setters, adders, extra) => {
      const d = { type };
      const api = {};
      Object.keys(setters).forEach(m => { api[m] = function (v) { if (arguments.length < 1) throw new ScriptError("CardService: " + type + "." + m + "() needs a value."); d[setters[m]] = v; return api; }; });
      Object.keys(adders).forEach(m => { const key = adders[m]; d[key] = []; api[m] = (v) => { if (v === undefined || v === null) throw new ScriptError("CardService: " + type + "." + m + "() needs a value."); d[key].push(v); return api; }; });
      Object.assign(api, (extra || (() => ({})))(d, api));
      api.toString = () => type;
      plain.set(api, () => { const o = {}; Object.keys(d).forEach(k => { const v = d[k]; o[k] = Array.isArray(v) ? v.map(toPlain) : toPlain(v); }); return o; });
      return api;
    };
    const TextButtonStyle = { TEXT: "TEXT", FILLED: "FILLED", OUTLINED: "OUTLINED" };
    const SelectionInputType = { CHECK_BOX: "CHECK_BOX", RADIO_BUTTON: "RADIO_BUTTON", DROPDOWN: "DROPDOWN" };
    const CardService = {
      toString: () => "CardService",
      TextButtonStyle, SelectionInputType,
      newCardBuilder: () => builder("Card", { setHeader: "header", setName: "name", setFixedFooter: "fixedFooter" }, { addSection: "sections" }, (d, api) => ({
        build: () => { if (!d.sections.length) throw new ScriptError("CardService: a card needs at least one section."); const c = plain.get(api)(); T("CardService", "CardBuilder.build", (c.header && c.header.title) || c.name || "card"); return c; },
      })),
      newCardHeader: () => builder("CardHeader", { setTitle: "title", setSubtitle: "subtitle", setImageUrl: "imageUrl" }, {}),
      newCardSection: () => builder("CardSection", { setHeader: "header", setCollapsible: "collapsible" }, { addWidget: "widgets" }),
      newTextParagraph: () => builder("TextParagraph", { setText: "text" }, {}),
      newDecoratedText: () => builder("DecoratedText", { setTopLabel: "topLabel", setText: "text", setBottomLabel: "bottomLabel", setWrapText: "wrapText" }, {}),
      newTextInput: () => builder("TextInput", { setFieldName: "fieldName", setTitle: "title", setValue: "value", setHint: "hint", setMultiline: "multiline" }, {}),
      newSelectionInput: () => builder("SelectionInput", { setType: "inputType", setFieldName: "fieldName", setTitle: "title" }, {}, (d, api) => {
        d.items = [];
        return { addItem: (text, value, selected) => { d.items.push({ text: String(text), value: String(value), selected: !!selected }); return api; } };
      }),
      newTextButton: () => builder("TextButton", { setText: "text", setOnClickAction: "action", setTextButtonStyle: "style", setDisabled: "disabled" }, {}),
      newButtonSet: () => builder("ButtonSet", {}, { addButton: "buttons" }),
      newDivider: () => builder("Divider", {}, {}),
      newFixedFooter: () => builder("FixedFooter", { setPrimaryButton: "primaryButton", setSecondaryButton: "secondaryButton" }, {}),
      newAction: () => builder("Action", { setFunctionName: "functionName", setParameters: "parameters" }, {}),
      newNotification: () => builder("Notification", { setText: "text" }, {}),
      newNavigation: () => builder("Navigation", {}, {}, (d, api) => {
        d.steps = [];
        return {
          pushCard: (c) => { d.steps.push({ op: "pushCard", card: c }); return api; },
          updateCard: (c) => { d.steps.push({ op: "updateCard", card: c }); return api; },
          popCard: () => { d.steps.push({ op: "popCard" }); return api; },
          popToRoot: () => { d.steps.push({ op: "popToRoot" }); return api; },
        };
      }),
      newActionResponseBuilder: () => builder("ActionResponse", { setNavigation: "navigation", setNotification: "notification" }, {}, (d, api) => ({
        build: () => { const r = plain.get(api)(); T("CardService", "ActionResponseBuilder.build", r.notification ? r.notification.text : "navigation"); return r; },
      })),
    };
    return CardService;
  }

  /* ------------------------------------------------------------ values */
  const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
  const NUMBER = /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i;

  const OFFSET_FMT = {};
  function tzOffsetMs(ms, tz) {
    const f = OFFSET_FMT[tz] || (OFFSET_FMT[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    const p = {}; f.formatToParts(new Date(ms)).forEach(x => { p[x.type] = x.value; });
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return asUtc - Math.floor(ms / 1000) * 1000;
  }
  // Midnight of a calendar date in the spreadsheet time zone, as Sheets stores it.
  function zonedDate(y, m, d, tz, hh, mm) {
    const guess = Date.UTC(y, m - 1, d, hh || 0, mm || 0);
    const off = tzOffsetMs(guess, tz);
    return new Date(guess - off);
  }
  function parseCell(v, tz) {
    if (v === null || v === undefined) return "";
    if (v instanceof Date || typeof v === "number" || typeof v === "boolean") return v;
    if (typeof v === "object" && v.__date) return new Date(v.__date);
    if (typeof v !== "string") return String(v);
    if (v.startsWith("'")) return v.slice(1);
    const t = v.trim();
    if (t === "") return v === "" ? "" : v;
    if (NUMBER.test(t)) return Number(t);
    if (/^true$/i.test(t)) return true;
    if (/^false$/i.test(t)) return false;
    const m = ISO_DATE.exec(t);
    if (m) {
      const probe = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
      if (probe.getUTCMonth() === +m[2] - 1) return zonedDate(+m[1], +m[2], +m[3], tz || DEFAULT_TZ);
    }
    return v;
  }
  function pad2(n) { return String(n).padStart(2, "0"); }
  const PARTS_FMT = {};
  function partsInTz(date, tz) {
    const f = PARTS_FMT[tz] || (PARTS_FMT[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    const p = {}; f.formatToParts(date).forEach(x => { p[x.type] = x.value; });
    return { y: +p.year, M: +p.month, d: +p.day, H: +p.hour % 24, m: +p.minute, s: +p.second, E: p.weekday };
  }
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function formatDate(date, tz, pattern) {
    if (!(date instanceof Date) || isNaN(date)) throw new ScriptError("Utilities.formatDate requires a valid Date.");
    const p = partsInTz(date, tz || DEFAULT_TZ);
    return String(pattern).replace(/yyyy|yy|MMMM|MMM|MM|M|dd|d|HH|H|hh|mm|ss|EEEE|EEE|u|a|'[^']*'/g, t => {
      switch (t) {
        case "yyyy": return String(p.y); case "yy": return String(p.y).slice(2);
        case "MMMM": return MONTHS_LONG[p.M - 1]; case "MMM": return MONTHS[p.M - 1];
        case "MM": return pad2(p.M); case "M": return String(p.M);
        case "dd": return pad2(p.d); case "d": return String(p.d);
        case "HH": return pad2(p.H); case "H": return String(p.H);
        case "hh": return pad2(((p.H + 11) % 12) + 1);
        case "mm": return pad2(p.m); case "ss": return pad2(p.s);
        case "EEEE": return { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" }[p.E];
        case "EEE": return p.E; case "u": return String({ Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.E]);
        case "a": return p.H < 12 ? "AM" : "PM";
        default: return t.slice(1, -1);
      }
    });
  }
  function numberText(n) {
    if (!Number.isFinite(n)) return String(n);
    if (Number.isInteger(n)) return String(n);
    return String(Number(n.toPrecision(12)));
  }
  function applyNumberFormat(v, fmt, tz) {
    if (!fmt) return null;
    if (v instanceof Date) {
      const ampm = /am\/pm|a\/p/i.test(fmt);
      let f2 = fmt.replace(/mmmm/g, "MMMM").replace(/mmm/g, "MMM").replace(/(?<![h:])mm(?!:)/g, "MM").replace(/(?<![h:m])m(?![:m])/g, "M");
      if (!ampm) f2 = f2.replace(/h/g, "H");
      return formatDate(v, tz, f2);
    }
    if (typeof v !== "number") return null;
    const pct = /%$/.test(fmt);
    const x = pct ? v * 100 : v;
    const dec = ((fmt.split(".")[1] || "").match(/0/g) || []).length;
    let s = Math.abs(x).toFixed(dec);
    if (/#,##0|0,0/.test(fmt)) { const [a, b] = s.split("."); s = a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b ? "." + b : ""); }
    const cur = (fmt.match(/^[^#0]*?([$€£])/) || [])[1] || "";
    return (x < 0 ? "-" : "") + cur + s + (pct ? "%" : "");
  }
  function displayCell(v, fmt, tz) {
    if (v === null || v === undefined) return "";
    const f = applyNumberFormat(v, fmt, tz);
    if (f !== null) return f;
    if (v instanceof Date) {
      const p = partsInTz(v, tz || DEFAULT_TZ);
      const date = p.y + "-" + pad2(p.M) + "-" + pad2(p.d);
      return p.H || p.m || p.s ? date + " " + pad2(p.H) + ":" + pad2(p.m) + ":" + pad2(p.s) : date;
    }
    if (typeof v === "number") return numberText(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    return String(v);
  }
  function cloneDeep(x) {
    if (x instanceof Date) return new Date(x.getTime());
    if (Array.isArray(x)) return x.map(cloneDeep);
    if (x && typeof x === "object") { const o = {}; for (const k of Object.keys(x)) o[k] = cloneDeep(x[k]); return o; }
    return x;
  }
  function colLetter(c) { let s = ""; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; }
  function colNumber(letters) { let n = 0; for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64); return n; }
  function a1(r, c) { return colLetter(c) + r; }
  function parseA1Cell(ref) {
    const m = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(String(ref).trim());
    return m ? { r: +m[2], c: colNumber(m[1]) } : null;
  }

  class ScriptError extends Error { constructor(msg) { super(msg); this.name = "Exception"; } }

  /* ------------------------------------------------------------- state */
  function newSheet(name, rows, tz) {
    const sh = { name: String(name), values: [], formulas: {}, formats: {}, notes: {}, spill: {}, frozen: 0 };
    (rows || []).forEach((row, i) => {
      sh.values[i] = row.map(v => {
        if (typeof v === "string" && v.startsWith("=")) return v; // formula placeholder, resolved below
        return parseCell(v, tz);
      });
      sh.values[i].forEach((v, j) => { if (typeof v === "string" && v.startsWith("=")) { sh.formulas[(i + 1) + "," + (j + 1)] = v; sh.values[i][j] = ""; } });
    });
    return sh;
  }
  /**
   * dataset: { sheets: { Name: [[...]] } | [{name, rows}], props?, tz?, clock?, name? }
   */
  function createState(dataset) {
    const d = dataset || {};
    const tz = d.tz || DEFAULT_TZ;
    const list = Array.isArray(d.sheets) ? d.sheets : Object.entries(d.sheets || {}).map(([name, rows]) => ({ name, rows }));
    const st = {
      v: 1,
      spreadsheet: { id: "virtual-spreadsheet-001", name: d.name || "Project Spreadsheet", tz, sheets: list.map(s => newSheet(s.name, s.rows, tz)), active: list.length ? list[0].name : null },
      props: { script: Object.assign({}, (d.props || {}).script || d.props || {}), user: {}, document: {} },
      cache: {},
      menus: [],
      toasts: [],
      alerts: [],
      clock: d.clock || DEFAULT_CLOCK,
      seq: 1,
      drive: newDrive(d.drive, d.clock || DEFAULT_CLOCK),
      gmail: d.gmail ? newGmail(d.gmail, d.clock || DEFAULT_CLOCK) : null,
      forms: d.forms ? newForms(d.forms, d.clock || DEFAULT_CLOCK, tz) : null,
      calendar: d.calendar ? newCalendar(d.calendar, d.clock || DEFAULT_CLOCK, tz) : null,
      tasks: d.tasks ? newTasks(d.tasks, d.clock || DEFAULT_CLOCK, tz) : null,
      activeUser: d.activeUser || null,
      http: d.http ? newHttp(d.http) : null,
      triggers: (d.triggers || []).map((t, i) => Object.assign({ id: "trigger-existing-" + (i + 1), type: "CLOCK", source: "CLOCK" }, t)),
    };
    if (!st.spreadsheet.sheets.length) { st.spreadsheet.sheets.push(newSheet("Sheet1", [], tz)); st.spreadsheet.active = "Sheet1"; }
    return st;
  }
  function getSheet(st, name) { return st.spreadsheet.sheets.find(s => s.name === name) || null; }
  function lastRow(sh) { for (let r = sh.values.length; r >= 1; r--) { const row = sh.values[r - 1] || []; if (row.some(v => v !== "" && v !== undefined && v !== null)) return r; } let m = 0; Object.keys(sh.formulas).forEach(k => { m = Math.max(m, +k.split(",")[0]); }); return m; }
  function lastCol(sh) { let m = 0; sh.values.forEach(row => { for (let c = row.length; c >= 1; c--) if (row[c - 1] !== "" && row[c - 1] !== undefined && row[c - 1] !== null) { m = Math.max(m, c); break; } }); Object.keys(sh.formulas).forEach(k => { m = Math.max(m, +k.split(",")[1]); }); return m; }
  function getCell(sh, r, c) { const row = sh.values[r - 1]; const v = row ? row[c - 1] : undefined; return v === undefined || v === null ? "" : v; }
  function putCell(sh, r, c, v) { while (sh.values.length < r) sh.values.push([]); const row = sh.values[r - 1]; while (row.length < c) row.push(""); row[c - 1] = v; }
  function sheetValues(sh) { const R = lastRow(sh), C = lastCol(sh); const out = []; for (let r = 1; r <= R; r++) { const row = []; for (let c = 1; c <= C; c++) row.push(getCell(sh, r, c)); out.push(row); } return out; }
  function sheetDisplay(sh, tz) { const R = lastRow(sh), C = lastCol(sh); const out = []; for (let r = 1; r <= R; r++) { const row = []; for (let c = 1; c <= C; c++) row.push(displayCell(getCell(sh, r, c), (sh.formats[r + "," + c] || {}).numberFormat, tz)); out.push(row); } return out; }

  /* ------------------------------------------------- Docs and Drive (simulated) */
  // A documented subset of DocumentApp, DriveApp, MimeType and Blob. Documents, folders and
  // exported PDFs live in the state object only; nothing is created in a real Google Drive.
  const MIME = {
    GOOGLE_DOCS: "application/vnd.google-apps.document", GOOGLE_SHEETS: "application/vnd.google-apps.spreadsheet",
    FOLDER: "application/vnd.google-apps.folder", PDF: "application/pdf", PLAIN_TEXT: "text/plain", CSV: "text/csv",
    HTML: "text/html", JSON: "application/json", MICROSOFT_WORD: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    MICROSOFT_EXCEL: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", GOOGLE_SLIDES: "application/vnd.google-apps.presentation",
    JPEG: "image/jpeg", PNG: "image/png", RTF: "application/rtf", GOOGLE_FORMS: "application/vnd.google-apps.form",
  };
  const LEARNER = "learner@example.com";
  const ACCESS = enumOfList(["ANYONE", "ANYONE_WITH_LINK", "DOMAIN", "DOMAIN_WITH_LINK", "PRIVATE"]);
  const PERMISSION = enumOfList(["VIEW", "EDIT", "COMMENT", "OWNER", "ORGANIZER", "FILE_ORGANIZER", "NONE"]);
  function enumOfList(list) { const o = {}; list.forEach(k => { o[k] = k; }); return Object.freeze(o); }
  // Conversions the simulated advanced Drive service can perform with Files.copy (source type → Google type).
  const CONVERSIONS = {
    "application/vnd.google-apps.document": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain", "text/html", "application/rtf"],
    "application/vnd.google-apps.spreadsheet": ["text/csv", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  };
  function parseCsv(text) {
    const rows = []; let row = [], cell = "", q = false; const t = String(text || "");
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (ch !== "\r") cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  const HEADINGS = ["NORMAL", "TITLE", "SUBTITLE", "HEADING1", "HEADING2", "HEADING3", "HEADING4", "HEADING5", "HEADING6"];
  const GLYPHS = ["BULLET", "HOLLOW_BULLET", "SQUARE_BULLET", "NUMBER", "LATIN_UPPER", "LATIN_LOWER", "ROMAN_UPPER", "ROMAN_LOWER"];
  const enumOf = list => { const o = {}; list.forEach(k => { o[k] = k; }); return o; };
  const ELEMENT_TYPE = { p: "PARAGRAPH", li: "LIST_ITEM", table: "TABLE", hr: "HORIZONTAL_RULE", pb: "PAGE_BREAK" };

  /** Parses the compact template notation used by datasets into document elements. */
  function parseDocSpec(spec) {
    if (Array.isArray(spec)) return cloneDeep(spec);
    const out = [];
    String(spec || "").split("\n").forEach(line => {
      let m;
      if ((m = /^\|(.*)\|\s*$/.exec(line))) {
        const cells = m[1].split("|").map(c => ({ text: c.trim() }));
        const prev = out[out.length - 1];
        if (prev && prev.t === "table" && prev.open) prev.rows.push(cells); else out.push({ t: "table", rows: [cells], open: true });
        return;
      }
      if (out.length && out[out.length - 1].open) delete out[out.length - 1].open;
      if (line === "---") out.push({ t: "hr" });
      else if (line === "===") out.push({ t: "pb" });
      else if ((m = /^! (.*)$/.exec(line))) out.push({ t: "p", text: m[1], heading: "TITLE" });
      else if ((m = /^(#{1,6}) (.*)$/.exec(line))) out.push({ t: "p", text: m[2], heading: "HEADING" + m[1].length });
      else if ((m = /^- (.*)$/.exec(line))) out.push({ t: "li", text: m[1], glyph: "BULLET", nest: 0 });
      else if ((m = /^\d+\. (.*)$/.exec(line))) out.push({ t: "li", text: m[1], glyph: "NUMBER", nest: 0 });
      else out.push({ t: "p", text: line, heading: "NORMAL" });
    });
    out.forEach(e => { delete e.open; });
    return out.length ? out : [{ t: "p", text: "", heading: "NORMAL" }];
  }
  function elementText(e) {
    if (e.t === "table") return e.rows.map(r => r.map(c => c.text).join("\t")).join("\n");
    if (e.t === "hr" || e.t === "pb") return "";
    return e.text || "";
  }
  function docPlainText(doc) {
    if (!doc) return "";
    return doc.body.map(elementText).join("\n");
  }
  function newDrive(spec, clock) {
    const drv = { seq: 1, items: [{ id: "root", name: "My Drive", mimeType: MIME.FOLDER, parent: null, created: clock, updated: clock, description: "" }] };
    const s = spec || {};
    const meta = (f, item) => {
      ["owner", "editors", "viewers", "access", "permission", "mine", "size", "trashed"].forEach(k => { if (f[k] !== undefined) item[k] = cloneDeep(f[k]); });
      return item;
    };
    (s.folders || []).forEach(f => drv.items.push(meta(f, { id: f.id, name: f.name, mimeType: MIME.FOLDER, parent: f.parent || "root", created: f.created || clock, updated: f.updated || f.created || clock, description: f.description || "" })));
    (s.files || []).forEach(f => {
      const item = { id: f.id, name: f.name, mimeType: f.mimeType || (f.doc !== undefined ? MIME.GOOGLE_DOCS : f.table !== undefined ? MIME.GOOGLE_SHEETS : MIME.PLAIN_TEXT), parent: f.parent || "root", created: f.created || clock, updated: f.updated || f.created || clock, description: f.description || "", starred: !!f.starred };
      if (f.doc !== undefined) item.doc = { body: parseDocSpec(f.doc), header: f.header !== undefined ? parseDocSpec(f.header) : null, footer: f.footer !== undefined ? parseDocSpec(f.footer) : null };
      else if (f.table !== undefined) item.table = cloneDeep(f.table);
      else item.blob = { text: String(f.text || "") };
      drv.items.push(meta(f, item));
    });
    return drv;
  }
  function driveItem(st, id) { return st.drive ? st.drive.items.find(i => i.id === id) || null : null; }
  function driveFind(st, ref) {
    if (!st.drive) return null;
    const byId = driveItem(st, ref); if (byId) return byId;
    const named = st.drive.items.filter(i => i.name === ref && i.mimeType !== MIME.FOLDER);
    return named.length ? named[named.length - 1] : null;
  }
  /** Parses the subset of the Drive API v2 query language that DriveApp.searchFiles() accepts. */
  function parseDriveQuery(q) {
    const bad = (why) => new ScriptError("Invalid argument: q" + (why ? " (" + why + "). The simulator supports title, mimeType, modifiedDate, createdDate, trashed, starred and fullText terms, 'value' in parents / owners / writers / readers, combined with and, or, not and parentheses." : ""));
    const toks = []; const src = String(q || ""); let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "'" || ch === '"') { let j = i + 1, out = ""; while (j < src.length && src[j] !== ch) { if (src[j] === "\\" && j + 1 < src.length) { out += src[j + 1]; j += 2; } else out += src[j++]; } if (j >= src.length) throw bad("unclosed quote"); toks.push({ k: "str", v: out }); i = j + 1; continue; }
      if (ch === "(" || ch === ")") { toks.push({ k: ch }); i++; continue; }
      const m = /^(!=|<=|>=|=|<|>)/.exec(src.slice(i)); if (m) { toks.push({ k: "op", v: m[1] }); i += m[1].length; continue; }
      const w = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)); if (w) { toks.push({ k: "word", v: w[0] }); i += w[0].length; continue; }
      throw bad("unexpected character " + ch);
    }
    let p = 0; const peek = () => toks[p], take = () => toks[p++];
    const isWord = (t, v) => t && t.k === "word" && t.v.toLowerCase() === v;
    function primary() {
      const t = peek(); if (!t) throw bad("query ends too early");
      if (t.k === "(") { take(); const e = orExpr(); if (!peek() || peek().k !== ")") throw bad("missing )"); take(); return e; }
      if (isWord(t, "not")) { take(); const e = primary(); return (it) => !e(it); }
      if (t.k === "str") { take(); if (!isWord(take(), "in")) throw bad("expected in"); const f = take(); if (!f || f.k !== "word") throw bad("expected a collection after in"); const coll = f.v; const val = t.v;
        if (coll === "parents") return (it) => it.parent === val; if (coll === "owners") return (it) => (it.owner || LEARNER) === val;
        if (coll === "writers") return (it) => (it.owner || LEARNER) === val || (it.editors || []).includes(val); if (coll === "readers") return (it) => (it.owner || LEARNER) === val || (it.editors || []).includes(val) || (it.viewers || []).includes(val);
        throw bad("unknown collection " + coll); }
      if (t.k === "word") {
        take(); const field = t.v; let op = take(); if (!op) throw bad("missing operator");
        const opv = op.k === "op" ? op.v : (op.k === "word" && op.v.toLowerCase() === "contains" ? "contains" : null); if (!opv) throw bad("unknown operator");
        const vt = take(); if (!vt) throw bad("missing value");
        const val = vt.k === "str" ? vt.v : vt.v;
        const cmp = (a, b) => opv === "=" ? a === b : opv === "!=" ? a !== b : opv === "<" ? a < b : opv === "<=" ? a <= b : opv === ">" ? a > b : opv === ">=" ? a >= b : false;
        if (field === "title") { if (opv === "contains") return (it) => it.name.toLowerCase().includes(val.toLowerCase()); if (opv === "=" || opv === "!=") return (it) => cmp(it.name, val); throw bad("title supports contains, = and !="); }
        if (field === "mimeType") { if (opv === "=" || opv === "!=") return (it) => cmp(it.mimeType, val); throw bad("mimeType supports = and !="); }
        if (field === "fullText") { if (opv !== "contains") throw bad("fullText supports contains"); return (it) => (it.name + "\n" + (it.description || "") + "\n" + (fileText(it) || "")).toLowerCase().includes(val.toLowerCase()); }
        if (field === "modifiedDate" || field === "createdDate") { const t0 = Date.parse(/T/.test(val) ? (/(Z|[+-]\d\d:?\d\d)$/.test(val) ? val : val + "Z") : val + "T00:00:00Z"); if (isNaN(t0)) throw bad("dates are RFC 3339, for example '2026-01-31'"); if (opv === "contains") throw bad(field + " supports comparisons"); return (it) => cmp(Date.parse(field === "modifiedDate" ? it.updated : it.created), t0); }
        if (field === "trashed" || field === "starred") { if (opv !== "=" && opv !== "!=") throw bad(field + " supports = and !="); const b = String(val).toLowerCase() === "true"; return (it) => cmp(!!it[field], b); }
        throw bad("unknown field " + field);
      }
      throw bad("unexpected token");
    }
    function andExpr() { let e = primary(); while (isWord(peek(), "and")) { take(); const l = e, r = primary(); e = (it) => l(it) && r(it); } return e; }
    function orExpr() { let e = andExpr(); while (isWord(peek(), "or")) { take(); const l = e, r = andExpr(); e = (it) => l(it) || r(it); } return e; }
    if (!toks.length) throw bad("empty query");
    const e = orExpr(); if (p < toks.length) throw bad("unexpected " + (toks[p].v || toks[p].k));
    return e;
  }
  function drivePath(st, item) { const parts = []; let p = item && driveItem(st, item.parent); while (p) { parts.unshift(p.name); p = driveItem(st, p.parent); } return parts.join(" / "); }

  /* ------------------------------------------------------------ Gmail */
  // A documented subset of GmailApp over a fictional mailbox. Nothing is ever sent: sendEmail() and
  // GmailDraft.send() only record a simulated sent message, clearly labelled in the Gmail tab.
  const GMAIL_SYSTEM = ["INBOX", "UNREAD", "STARRED", "IMPORTANT", "TRASH", "SPAM", "SENT", "DRAFT"];
  function emailOf(s) { const m = /<([^>]+)>/.exec(String(s || "")); return (m ? m[1] : String(s || "")).trim().toLowerCase(); }
  function newGmail(spec, clock) {
    const s = spec || {};
    const gm = { me: s.me || LEARNER, seq: 1, dseq: 101, labels: (s.labels || []).slice(), threads: [], drafts: [], sent: [] };
    (s.threads || []).forEach(t => gm.threads.push(gmailThreadFrom(t, gm, clock)));
    (s.threads || []).forEach(t => (t.labels || []).forEach(l => { if (!gm.labels.includes(l)) gm.labels.push(l); }));
    (s.drafts || []).forEach(d => gm.drafts.push({ id: d.id || "r-" + String(gm.dseq++).padStart(4, "0"), msg: gmailMsg(d, gm, d.threadId || null, clock, true) }));
    return gm;
  }
  function gmailMsg(m, gm, threadId, clock, isDraft) {
    return {
      id: m.id || "msg-" + String(gm.seq++).padStart(4, "0"), threadId, from: m.from || gm.me, to: m.to || "", cc: m.cc || "", bcc: m.bcc || "", replyTo: m.replyTo || "",
      subject: m.subject === undefined ? "" : String(m.subject), date: m.date || clock, body: m.body === undefined ? "" : String(m.body), html: m.html || null,
      attachments: (m.attachments || []).map(a => ({ name: a.name, contentType: a.contentType || a.mimeType || MIME.PLAIN_TEXT, text: a.text === undefined ? "" : String(a.text), size: a.size !== undefined ? a.size : String(a.text || "").length, inline: !!a.inline })),
      unread: !!m.unread, starred: !!m.starred, draft: !!isDraft,
    };
  }
  function gmailThreadFrom(t, gm, clock) {
    const id = t.id || "thread-" + String(gm.seq++).padStart(4, "0");
    const th = { id, labels: (t.labels || []).slice(), important: !!t.important, inbox: t.archived ? false : t.inbox !== false, trashed: !!t.trashed, spam: !!t.spam, messages: [] };
    (t.messages || []).forEach((m, i) => th.messages.push(gmailMsg(Object.assign({ id: m.id || id + "-m" + (i + 1) }, m), gm, id, clock)));
    return th;
  }
  function gmailSnapshot(st) {
    const g = st && st.gmail; if (!g) return [];
    return g.threads.map(t => [t.id, t.labels.slice().sort().join(","), t.inbox, t.trashed, t.important, t.messages.map(m => m.id + (m.unread ? "u" : "") + (m.starred ? "s" : "")).join(";")].join("|")).sort().concat(["labels:" + g.labels.slice().sort().join(","), "drafts:" + g.drafts.length, "sent:" + g.sent.length]);
  }
  function sha1Hex(str) {
    const bytes = Array.from(unescape(encodeURIComponent(String(str)))).map(c => c.charCodeAt(0));
    const ml = bytes.length * 8; bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (ml >>> (i * 8)) & 255);
    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
    const rol = (n, b) => (n << b) | (n >>> (32 - b));
    for (let o = 0; o < bytes.length; o += 64) {
      const w = []; for (let i = 0; i < 16; i++) w[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
      for (let i = 16; i < 80; i++) w[i] = rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        const f = i < 20 ? (b & c) | (~b & d) : i < 40 ? b ^ c ^ d : i < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
        const k = i < 20 ? 0x5A827999 : i < 40 ? 0x6ED9EBA1 : i < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
        const t = (rol(a, 5) + f + e + k + w[i]) | 0; e = d; d = c; c = rol(b, 30); b = a; a = t;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  /** Parses the subset of Gmail search operators that the simulator supports into a predicate over (thread, message). */
  function parseGmailQuery(q, ctx) {
    const src = String(q || "").trim();
    const bad = (t) => new ScriptError("The simulator does not support the Gmail search term " + JSON.stringify(t) + ". Supported: from:, to:, cc:, subject:, label:, is:unread / read / starred / important, in:inbox / anywhere / trash / spam / sent, has:attachment, filename:, after:, before:, newer_than:, older_than:, plain words and \"exact phrases\", - to exclude, OR between terms, and { } for a group of alternatives.");
    const toks = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "{" || ch === "}") { toks.push(ch); i++; continue; }
      let neg = false; if (ch === "-" && i + 1 < src.length && !/\s/.test(src[i + 1])) { neg = true; i++; }
      let tok = "";
      while (i < src.length && !/\s/.test(src[i]) && src[i] !== "}" && !(src[i] === "{" && tok === "")) {
        if (src[i] === '"') { const j = src.indexOf('"', i + 1); const end = j < 0 ? src.length : j; tok += src.slice(i, end + 1); i = end + 1; }
        else tok += src[i++];
      }
      toks.push({ neg, tok });
    }
    const unq = (v) => v.replace(/^"|"$/g, "");
    const day = (v) => { const m = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(v); if (!m) throw bad(v); return zonedDate(+m[1], +m[2], +m[3], ctx.tz).getTime(); };
    const ago = (v) => { const m = /^(\d+)([dmy])$/.exec(v); if (!m) throw bad(v); const days = +m[1] * (m[2] === "d" ? 1 : m[2] === "m" ? 30 : 365); return Date.parse(ctx.clock) - days * 86400000; };
    const norm = (s) => String(s).toLowerCase().replace(/[\s/_-]+/g, "-");
    const text = (m) => (m.subject + " " + m.body + " " + m.from + " " + m.to + " " + m.cc).toLowerCase();
    let scope = null;
    const term = (raw) => {
      const k = raw.indexOf(":");
      if (k > 0 && /^[a-z_]+$/.test(raw.slice(0, k))) {
        const op = raw.slice(0, k), v = unq(raw.slice(k + 1)), lv = v.toLowerCase();
        switch (op) {
          case "from": if (lv === "me") return (t, m) => emailOf(m.from) === String(ctx.me || "").toLowerCase(); return (t, m) => m.from.toLowerCase().includes(lv);
          case "to": if (lv === "me") return (t, m) => (m.to + "," + m.cc + "," + m.bcc).toLowerCase().includes(String(ctx.me || "").toLowerCase()); return (t, m) => (m.to + "," + m.cc + "," + m.bcc).toLowerCase().includes(lv);
          case "cc": return (t, m) => m.cc.toLowerCase().includes(lv);
          case "subject": return (t, m) => m.subject.toLowerCase().includes(lv);
          case "label": return (t) => t.labels.some(l => norm(l) === norm(v));
          case "is": if (lv === "unread") return (t, m) => m.unread; if (lv === "read") return (t, m) => !m.unread; if (lv === "starred") return (t, m) => m.starred; if (lv === "important") return (t) => t.important; throw bad(raw);
          case "in": if (["inbox", "anywhere", "trash", "spam", "sent"].includes(lv)) { scope = lv; return () => true; } throw bad(raw);
          case "has": if (lv === "attachment") return (t, m) => m.attachments.some(a => !a.inline); throw bad(raw);
          case "filename": return (t, m) => m.attachments.some(a => a.name.toLowerCase() === lv || a.name.toLowerCase().endsWith("." + lv) || a.name.toLowerCase().includes(lv));
          case "after": { const ms = day(v); return (t, m) => Date.parse(m.date) >= ms; }
          case "before": { const ms = day(v); return (t, m) => Date.parse(m.date) < ms; }
          case "newer_than": { const ms = ago(lv); return (t, m) => Date.parse(m.date) > ms; }
          case "older_than": { const ms = ago(lv); return (t, m) => Date.parse(m.date) < ms; }
          default: throw bad(raw);
        }
      }
      const w = unq(raw).toLowerCase();
      return (t, m) => text(m).includes(w);
    };
    // Build groups: a sequence of clauses (AND), where a clause is a list of alternatives (OR).
    const clauses = []; let k = 0;
    while (k < toks.length) {
      const t = toks[k];
      if (t === "{") { const alts = []; k++; while (k < toks.length && toks[k] !== "}") { const x = toks[k++]; if (x.tok !== "OR") alts.push(x.neg ? ((f) => (a, b) => !f(a, b))(term(x.tok)) : term(x.tok)); } k++; clauses.push(alts); continue; }
      if (t === "}") { k++; continue; }
      if (t.tok === "OR" && clauses.length && k + 1 < toks.length && toks[k + 1] !== "{" && toks[k + 1] !== "}") { const x = toks[++k]; clauses[clauses.length - 1].push(x.neg ? ((f) => (a, b) => !f(a, b))(term(x.tok)) : term(x.tok)); k++; continue; }
      const f = term(t.tok); clauses.push([t.neg ? (a, b) => !f(a, b) : f]); k++;
    }
    const sc = scope;
    return (thread, sentOnly) => {
      if (sc === "trash") { if (!thread.trashed) return false; } else if (sc === "spam") { if (!thread.spam) return false; } else if (sc !== "anywhere" && (thread.trashed || thread.spam)) return false;
      if (sc === "inbox" && !thread.inbox) return false;
      const msgs = thread.messages.filter(m => !m.draft && (sc !== "sent" || emailOf(m.from) === emailOf(ctx.me)));
      // Gmail matches threads that contain at least one message satisfying every term.
      return msgs.some(m => clauses.every(alts => alts.some(f => f(thread, m))));
    };
  }

  function createGmailRuntime(st, T, readOnly, deny, docs) {
    const gm = st.gmail || newGmail(null, st.clock); // attached to the state only when the script uses GmailApp
    const tz = st.spreadsheet.tz;
    const guard = (m) => { if (readOnly) deny("GmailApp." + m); };
    const write = guard;
    const lastDate = (t) => t.messages.filter(m => !m.draft).reduce((mx, m) => Math.max(mx, Date.parse(m.date)), 0);
    const sortThreads = (list) => list.slice().sort((a, b) => lastDate(b) - lastDate(a));
    const page = (list, start, max) => { const s = start || 0; return max === undefined ? list.slice(s) : list.slice(s, s + max); };
    const findThread = (id) => gm.threads.find(t => t.id === id) || null;
    const ensureLabelName = (name) => { if (!gm.labels.includes(name)) throw new ScriptError("Label " + name + " does not exist."); };
    const addrCheck = (list) => { String(list || "").split(",").map(s => s.trim()).filter(Boolean).forEach(a => { if (!/^[^@\s<>]+@[^@\s<>]+$/.test(emailOf(a))) throw new ScriptError("Invalid email: " + a); }); };
    const attachmentsFrom = (opts) => (opts && opts.attachments || []).map(b => { const x = b && b.__blob ? b.__blob : b; if (!x || x.text === undefined) throw new ScriptError("The parameters don't match the method signature for GmailApp.createDraft (attachments must be blobs)."); return { name: x.name || "attachment", contentType: x.contentType || MIME.PLAIN_TEXT, text: String(x.text), size: String(x.text).length, inline: false }; });
    const composeMsg = (to, subject, body, opts, threadId) => {
      addrCheck(to); addrCheck(opts && opts.cc); addrCheck(opts && opts.bcc);
      const o = opts || {};
      return gmailMsg({ from: o.name ? o.name + " <" + gm.me + ">" : gm.me, to: String(to || ""), cc: o.cc || "", bcc: o.bcc || "", replyTo: o.replyTo || "", subject: String(subject), body: String(body), html: o.htmlBody ? String(o.htmlBody) : null, date: st.clock }, gm, threadId || null, st.clock, true);
    };

    function attachmentObj(a) {
      const blob = docs.blobObj({ name: a.name, contentType: a.contentType, text: a.text });
      return Object.assign(blob, { toString: () => "GmailAttachment", getSize: () => a.size, getHash: () => sha1Hex(a.text), copyBlob: () => docs.blobObj({ name: a.name, contentType: a.contentType, text: a.text }), isGoogleType: () => false });
    }
    function labelObj(name) {
      const api = {
        toString: () => "GmailLabel",
        getName: () => name, getId: () => "Label_" + (gm.labels.indexOf(name) + 1),
        getThreads: (start, max) => { guard("GmailLabel.getThreads"); return page(sortThreads(gm.threads.filter(t => !t.trashed && t.labels.includes(name))), start, max).map(threadObj); },
        getUnreadCount: () => gm.threads.filter(t => !t.trashed && t.labels.includes(name) && t.messages.some(m => m.unread)).length,
        addToThread: (th) => { threadOf(th).addLabel(api); return api; },
        addToThreads: (list) => { if (list.length > 100) throw new ScriptError("Too many threads: at most 100 threads per call."); list.forEach(th => api.addToThread(th)); return api; },
        removeFromThread: (th) => { threadOf(th).removeLabel(api); return api; },
        removeFromThreads: (list) => { list.forEach(th => api.removeFromThread(th)); return api; },
        __label: name,
      };
      return api;
    }
    const threadOf = (th) => { if (!th || !th.__thread) throw new ScriptError("The parameters don't match the method signature (expected a GmailThread)."); return th; };
    function messageObj(m) {
      const thread = () => findThread(m.threadId);
      const api = {
        toString: () => "GmailMessage",
        getId: () => m.id, getThread: () => threadObj(thread()),
        getFrom: () => m.from, getTo: () => m.to, getCc: () => m.cc, getBcc: () => m.bcc, getReplyTo: () => m.replyTo || m.from,
        getSubject: () => m.subject, getDate: () => new Date(m.date),
        getPlainBody: () => m.body, getBody: () => m.html !== null && m.html !== undefined ? m.html : m.body.split("\n").join("<br>"),
        getAttachments: (opts) => { const o = opts || {}; return m.attachments.filter(a => (a.inline ? o.includeInlineImages !== false : o.includeAttachments !== false)).map(attachmentObj); },
        isUnread: () => m.unread, isStarred: () => m.starred, isDraft: () => !!m.draft,
        isInInbox: () => { const t = thread(); return !!t && t.inbox && !t.trashed; }, isInTrash: () => { const t = thread(); return !!t && t.trashed; },
        markRead: () => { write("GmailMessage.markRead"); m.unread = false; T("GmailApp", "GmailMessage.markRead", m.subject); return api; },
        markUnread: () => { write("GmailMessage.markUnread"); m.unread = true; T("GmailApp", "GmailMessage.markUnread", m.subject); return api; },
        star: () => { write("GmailMessage.star"); m.starred = true; T("GmailApp", "GmailMessage.star", m.subject); return api; },
        unstar: () => { write("GmailMessage.unstar"); m.starred = false; return api; },
        createDraftReply: (body, opts) => replyDraft(thread(), m, body, opts, false),
        createDraftReplyAll: (body, opts) => replyDraft(thread(), m, body, opts, true),
        __message: m,
      };
      return api;
    }
    function replyDraft(t, m, body, opts, all) {
      write("createDraftReply");
      const to = all ? [m.replyTo || m.from].concat(String(m.to).split(","), String(m.cc).split(",")).map(s => s.trim()).filter(s => s && emailOf(s) !== emailOf(gm.me)).join(", ") : (m.replyTo || m.from);
      const subj = /^re:/i.test(m.subject) ? m.subject : "Re: " + m.subject;
      const msg = composeMsg(to, subj, body === undefined ? "" : body, opts, t ? t.id : null);
      const d = { id: "r-" + String(gm.dseq++).padStart(4, "0"), msg };
      gm.drafts.push(d);
      T("GmailApp", all ? "createDraftReplyAll" : "createDraftReply", "draft to " + to + ' · "' + subj + '" (not sent)');
      return draftObj(d);
    }
    function threadObj(t) {
      if (!t) return null;
      const msgs = () => t.messages.filter(m => !m.draft);
      const api = {
        toString: () => "GmailThread",
        getId: () => t.id, getFirstMessageSubject: () => (msgs()[0] || { subject: "" }).subject,
        getMessages: () => msgs().map(messageObj), getMessageCount: () => msgs().length,
        getLastMessageDate: () => new Date(lastDate(t)),
        getLabels: () => t.labels.map(labelObj),
        addLabel: (label) => { write("GmailThread.addLabel"); const n = label && label.__label; if (!n) throw new ScriptError("The parameters don't match the method signature for GmailApp.GmailThread.addLabel."); ensureLabelName(n); if (!t.labels.includes(n)) t.labels.push(n); T("GmailApp", "GmailThread.addLabel", n + " → " + api.getFirstMessageSubject()); return api; },
        removeLabel: (label) => { write("GmailThread.removeLabel"); const n = label && label.__label; t.labels = t.labels.filter(x => x !== n); T("GmailApp", "GmailThread.removeLabel", n + " ✕ " + api.getFirstMessageSubject()); return api; },
        isUnread: () => msgs().some(m => m.unread), isImportant: () => t.important, isInInbox: () => t.inbox && !t.trashed, isInTrash: () => t.trashed, isInSpam: () => t.spam,
        hasStarredMessages: () => msgs().some(m => m.starred),
        markRead: () => { write("GmailThread.markRead"); msgs().forEach(m => { m.unread = false; }); T("GmailApp", "GmailThread.markRead", api.getFirstMessageSubject()); return api; },
        markUnread: () => { write("GmailThread.markUnread"); msgs().forEach(m => { m.unread = true; }); return api; },
        markImportant: () => { write("GmailThread.markImportant"); t.important = true; return api; },
        markUnimportant: () => { write("GmailThread.markUnimportant"); t.important = false; return api; },
        moveToArchive: () => { write("GmailThread.moveToArchive"); t.inbox = false; T("GmailApp", "GmailThread.moveToArchive", api.getFirstMessageSubject() + " (archived, not deleted)"); return api; },
        moveToInbox: () => { write("GmailThread.moveToInbox"); t.inbox = true; return api; },
        getPermalink: () => "https://mail.google.com/mail/u/0/#all/" + t.id,
        createDraftReply: (body, opts) => replyDraft(t, msgs()[msgs().length - 1], body, opts, false),
        createDraftReplyAll: (body, opts) => replyDraft(t, msgs()[msgs().length - 1], body, opts, true),
        __thread: t,
      };
      return api;
    }
    function draftObj(d) {
      const api = {
        toString: () => "GmailDraft",
        getId: () => d.id, getMessageId: () => d.msg.id, getMessage: () => messageObj(d.msg),
        update: (to, subject, body, opts) => { write("GmailDraft.update"); const keep = d.msg.id, th = d.msg.threadId; d.msg = composeMsg(to, subject, body, opts, th); d.msg.id = keep; T("GmailApp", "GmailDraft.update", "draft to " + to + ' · "' + subject + '" (not sent)'); return api; },
        send: () => { write("GmailDraft.send"); gm.drafts = gm.drafts.filter(x => x !== d); const m = Object.assign({}, d.msg, { draft: false, simulated: true }); gm.sent.push(m); T("GmailApp", "GmailDraft.send", "SIMULATED send to " + m.to + ": nothing left the browser"); return messageObj(m); },
        __draft: d,
      };
      return api;
    }
    const searchThreads = (q, start, max) => {
      guard("search");
      const test = parseGmailQuery(q, { tz, clock: st.clock, me: gm.me });
      const list = sortThreads(gm.threads.filter(t => test(t)));
      T("GmailApp", "search", JSON.stringify(String(q)) + " → " + list.length + " thread(s)");
      return page(list, start, Math.min(max === undefined ? 500 : max, 500)).map(threadObj); // the simulator returns at most 500 threads per call
    };
    const GmailApp = {
      toString: () => "GmailApp",
      setCurrentMessageAccessToken: (token) => { T("GmailApp", "setCurrentMessageAccessToken", token ? "token accepted (the simulator does not check it)" : "no token"); },
      search: searchThreads,
      getInboxThreads: (start, max) => { guard("getInboxThreads"); return page(sortThreads(gm.threads.filter(t => t.inbox && !t.trashed && !t.spam)), start, max).map(threadObj); },
      getInboxUnreadCount: () => { guard("getInboxUnreadCount"); return gm.threads.filter(t => t.inbox && !t.trashed && t.messages.some(m => m.unread)).length; },
      getStarredThreads: (start, max) => { guard("getStarredThreads"); return page(sortThreads(gm.threads.filter(t => !t.trashed && t.messages.some(m => m.starred))), start, max).map(threadObj); },
      getThreadById: (id) => { guard("getThreadById"); return threadObj(findThread(id)); },
      getMessageById: (id) => { guard("getMessageById"); for (const t of gm.threads) { const m = t.messages.find(x => x.id === id); if (m) return messageObj(m); } const d = gm.drafts.find(x => x.msg.id === id); if (d) return messageObj(d.msg); return null; },
      getMessagesForThread: (th) => threadOf(th).getMessages(),
      getMessagesForThreads: (list) => list.map(th => threadOf(th).getMessages()),
      createDraft: (to, subject, body, opts) => {
        write("createDraft");
        if (subject === undefined || body === undefined) throw new ScriptError("The parameters (" + typeof to + ") don't match the method signature for GmailApp.createDraft.");
        const msg = composeMsg(to, subject, body, opts, null);
        msg.attachments = attachmentsFrom(opts);
        const d = { id: "r-" + String(gm.dseq++).padStart(4, "0"), msg };
        gm.drafts.push(d);
        T("GmailApp", "createDraft", "to " + (to || "(no recipient)") + ' · "' + subject + '"' + (msg.attachments.length ? " · " + msg.attachments.length + " attachment(s)" : "") + " (draft, not sent)");
        return draftObj(d);
      },
      getDrafts: () => { guard("getDrafts"); return gm.drafts.map(draftObj); },
      getDraft: (id) => { guard("getDraft"); const d = gm.drafts.find(x => x.id === id); if (!d) throw new ScriptError("Invalid argument: draftId"); return draftObj(d); },
      getDraftMessages: () => { guard("getDraftMessages"); return gm.drafts.map(d => messageObj(d.msg)); },
      getUserLabels: () => { guard("getUserLabels"); return gm.labels.map(labelObj); },
      getUserLabelByName: (name) => { guard("getUserLabelByName"); return gm.labels.includes(String(name)) ? labelObj(String(name)) : null; },
      createLabel: (name) => { write("createLabel"); const n = String(name); if (!gm.labels.includes(n)) { gm.labels.push(n); T("GmailApp", "createLabel", n); } return labelObj(n); },
      markThreadRead: (th) => threadOf(th).markRead(), markThreadUnread: (th) => threadOf(th).markUnread(),
      markThreadsRead: (list) => { list.forEach(th => threadOf(th).markRead()); return GmailApp; },
      moveThreadToArchive: (th) => threadOf(th).moveToArchive(),
      moveThreadsToArchive: (list) => { list.forEach(th => threadOf(th).moveToArchive()); return GmailApp; },
      starMessage: (m) => m.star(), unstarMessage: (m) => m.unstar(),
      sendEmail: (to, subject, body, opts) => {
        write("sendEmail");
        const msg = composeMsg(to, subject, body, opts, null); msg.draft = false; msg.simulated = true; msg.attachments = attachmentsFrom(opts);
        gm.sent.push(msg);
        T("GmailApp", "sendEmail", "SIMULATED send to " + to + ' · "' + subject + '": nothing left the browser');
        return GmailApp;
      },
      getAliases: () => [],
    };
    const known = new Set(Object.keys(GmailApp));
    const proxied = new Proxy(GmailApp, { get: (t, p) => { if (typeof p === "symbol" || p === "toString") return t[p]; if (!st.gmail) st.gmail = gm; if (known.has(p)) return t[p]; throw new ScriptError("GmailApp." + String(p) + " is not simulated. The simulator supports: " + SUPPORTED.GmailApp.join(", ") + "."); } });
    return { GmailApp: proxied };
  }

  /* ------------------------------------------- Forms, Calendar and Tasks */
  // Documented subsets of FormApp, CalendarApp and the Google Tasks advanced service over fictional
  // data kept in the state object. Nothing is created in a real Google account, no invitation is
  // ever sent and nothing is deleted: deleteEvent() and Tasks.Tasks.remove() are refused on purpose.
  const FORM_TYPES = ["TEXT", "PARAGRAPH_TEXT", "MULTIPLE_CHOICE", "CHECKBOX", "LIST", "SCALE", "DATE", "SECTION_HEADER"];
  function localTime(v, tz) {
    if (v === undefined || v === null || v === "") return null;
    if (v instanceof Date) return v.toISOString();
    const s = String(v);
    let m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/.exec(s);
    if (m) return zonedDate(+m[1], +m[2], +m[3], tz, m[4] ? +m[4] : 0, m[5] ? +m[5] : 0).toISOString();
    const ms = Date.parse(s); if (isNaN(ms)) throw new Error("Test setup: cannot read the time " + s);
    return new Date(ms).toISOString();
  }
  function newForms(spec, clock, tz) {
    const fs = { seq: 1, iseq: 1001, rseq: 1, list: [] };
    (spec || []).forEach(f => fs.list.push(formFrom(f, fs, clock, tz)));
    return fs;
  }
  function formItemFrom(it, fs) {
    const type = String(it.type || "TEXT").toUpperCase();
    if (!FORM_TYPES.includes(type)) throw new Error("Test setup: unknown form item type " + it.type);
    return { id: it.id || fs.iseq++, type, title: it.title || "", help: it.help || "", required: !!it.required, choices: (it.choices || []).map(String), other: !!it.other, lower: it.lower === undefined ? 1 : it.lower, upper: it.upper === undefined ? 5 : it.upper, lowLabel: it.lowLabel || "", highLabel: it.highLabel || "" };
  }
  function formFrom(f, fs, clock, tz) {
    const id = f.id || "virtual-form-" + String(fs.seq++).padStart(4, "0");
    const form = { id, title: f.title || "Untitled form", description: f.description || "", accepting: f.accepting !== false, collectEmail: !!f.collectEmail, confirmation: f.confirmation || "", destination: f.destination || null, items: (f.items || []).map(it => formItemFrom(it, fs)), responses: [] };
    (f.responses || []).forEach(r => form.responses.push(formResponseFrom(r, form, fs, clock, tz)));
    return form;
  }
  function formResponseFrom(r, form, fs, clock, tz) {
    const answers = {};
    Object.entries(r.answers || {}).forEach(([k, v]) => {
      const item = form.items.find(i => i.title === k || String(i.id) === String(k));
      if (!item) throw new Error("Test setup: form " + form.title + " has no question " + k);
      answers[item.id] = Array.isArray(v) ? v.map(String) : String(v);
    });
    return { id: r.id || "resp-" + String(fs.rseq++).padStart(4, "0"), timestamp: localTime(r.timestamp || clock, tz), email: r.email || "", answers };
  }
  function formsSnapshot(st) {
    const fs = st && st.forms; if (!fs) return [];
    return fs.list.map(f => [f.id, f.title, f.description, f.accepting, f.collectEmail, f.confirmation, f.items.map(i => [i.id, i.type, i.title, i.required, i.choices.join("/")].join(":")).join(";"), f.responses.length].join("|")).sort();
  }
  function newCalendar(spec, clock, tz) {
    const s = spec || {};
    const cal = { me: s.me || LEARNER, seq: 1, invites: [], calendars: [] };
    const list = s.calendars || [{ id: cal.me, name: "Learner", events: s.events || [] }];
    list.forEach((c, i) => cal.calendars.push({ id: c.id || "virtual-calendar-" + (i + 1), name: c.name || c.id, owned: c.owned !== false, primary: c.primary !== undefined ? !!c.primary : i === 0, color: c.color || "#4285F4", events: [] }));
    list.forEach((c, i) => (c.events || []).forEach(e => cal.calendars[i].events.push(calEventFrom(e, cal, clock, tz))));
    return cal;
  }
  function calEventFrom(e, cal, clock, tz) {
    const allDay = !!e.allDay || (e.date !== undefined && e.start === undefined);
    const start = allDay ? localTime(e.date || e.start, tz) : localTime(e.start, tz);
    let end = allDay ? (e.endDate ? localTime(e.endDate, tz) : new Date(Date.parse(start) + 86400000).toISOString()) : localTime(e.end, tz);
    if (!end) end = new Date(Date.parse(start) + 3600000).toISOString();
    return {
      id: e.id || "ev" + String(cal.seq++).padStart(4, "0") + "@virtual.calendar", title: e.title || "", start, end, allDay,
      location: e.location || "", description: e.description || "",
      guests: (e.guests || []).map(g => typeof g === "string" ? { email: g, status: "INVITED" } : { email: g.email, status: g.status || "INVITED" }),
      tags: Object.assign({}, e.tags || {}), color: e.color || "", created: e.created ? localTime(e.created, tz) : clock, creator: e.creator || cal.me,
    };
  }
  function calendarSnapshot(st) {
    const c = st && st.calendar; if (!c) return [];
    const out = [];
    c.calendars.forEach(k => k.events.forEach(e => out.push([k.id, e.id, e.title, e.start, e.end, e.location, e.description, e.guests.map(g => g.email + ":" + g.status).join(","), JSON.stringify(e.tags), e.color].join("|"))));
    return out.sort().concat(["calendars:" + c.calendars.map(k => k.id).join(","), "invites:" + c.invites.length]);
  }
  function newTasks(spec, clock, tz) {
    const s = spec || {};
    const tk = { seq: 1, lists: [] };
    (s.lists || [{ id: "virtual-tasklist-1", title: "My Tasks", tasks: s.tasks || [] }]).forEach((l, i) => {
      const list = { id: l.id || "virtual-tasklist-" + (i + 1), title: l.title || "My Tasks", updated: clock, tasks: [] };
      (l.tasks || []).forEach(t => list.tasks.push(taskFrom(t, tk, clock)));
      tk.lists.push(list);
    });
    return tk;
  }
  function taskDue(v) {
    if (v === undefined || v === null || v === "") return undefined;
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(v instanceof Date ? v.toISOString() : String(v));
    if (!m) throw new ScriptError("Invalid value for due: " + v + ". Use an RFC 3339 timestamp such as 2026-03-20T00:00:00.000Z.");
    return m[1] + "T00:00:00.000Z"; // the Tasks API keeps only the date part of due
  }
  function taskFrom(t, tk, clock) {
    const status = t.status === "completed" ? "completed" : "needsAction";
    const o = { id: t.id || "virtual-task-" + String(tk.seq++).padStart(4, "0"), title: t.title || "", notes: t.notes === undefined ? undefined : String(t.notes), status, due: taskDue(t.due), updated: t.updated || clock };
    if (status === "completed") o.completed = t.completed || clock;
    if (o.notes === undefined) delete o.notes; if (o.due === undefined) delete o.due;
    return o;
  }
  function tasksSnapshot(st) {
    const t = st && st.tasks; if (!t) return [];
    const out = [];
    t.lists.forEach(l => { out.push("list:" + l.id + ":" + l.title); l.tasks.forEach(x => out.push([l.id, x.id, x.title, x.notes || "", x.status, x.due || ""].join("|"))); });
    return out.sort();
  }

  function createFctRuntime(st, T, readOnly, deny, docs) {
    const tz = st.spreadsheet.tz;
    const guard = (m) => { if (readOnly) deny(m); };
    const bad = (sig) => new ScriptError("The parameters don't match the method signature for " + sig + ".");
    const isDate = (d) => d instanceof Date || (d && typeof d.getTime === "function");
    const iso = (d, sig) => { if (!isDate(d) || isNaN(d.getTime())) throw bad(sig); return new Date(d.getTime()).toISOString(); };
    const fmtWhen = (isoStr) => formatDate(new Date(isoStr), tz, "EEE d MMM yyyy HH:mm");

    /* ---------------- FormApp */
    const fsOf = () => { if (!st.forms) st.forms = newForms(null, st.clock, tz); return st.forms; };
    const ITEM_TYPE = enumOfList(FORM_TYPES.concat(["GRID", "CHECKBOX_GRID", "TIME", "DATETIME", "DURATION", "IMAGE", "PAGE_BREAK", "VIDEO", "FILE_UPLOAD"]));
    const DEST = enumOfList(["SPREADSHEET"]);
    const AS = { TEXT: "asTextItem", PARAGRAPH_TEXT: "asParagraphTextItem", MULTIPLE_CHOICE: "asMultipleChoiceItem", CHECKBOX: "asCheckboxItem", LIST: "asListItem", SCALE: "asScaleItem", DATE: "asDateItem", SECTION_HEADER: "asSectionHeaderItem" };
    const NAME = { TEXT: "TextItem", PARAGRAPH_TEXT: "ParagraphTextItem", MULTIPLE_CHOICE: "MultipleChoiceItem", CHECKBOX: "CheckboxItem", LIST: "ListItem", SCALE: "ScaleItem", DATE: "DateItem", SECTION_HEADER: "SectionHeaderItem" };
    function choiceObj(value) { return { toString: () => "Choice", getValue: () => value, __choice: value }; }
    function itemObj(form, it, typed) {
      const w = (m) => { guard(NAME[it.type] + "." + m); };
      const api = {
        toString: () => typed ? NAME[it.type] : "Item",
        getId: () => it.id, getTitle: () => it.title, getHelpText: () => it.help, getIndex: () => form.items.indexOf(it),
        getType: () => it.type,
        setTitle: (t) => { w("setTitle"); it.title = String(t); return api; },
        setHelpText: (t) => { w("setHelpText"); it.help = String(t); return api; },
        duplicate: () => { w("duplicate"); const c = Object.assign(cloneDeep(it), { id: fsOf().iseq++ }); form.items.splice(form.items.indexOf(it) + 1, 0, c); return itemObj(form, c, true); },
        __item: it, __form: form,
      };
      Object.entries(AS).forEach(([type, fn]) => { api[fn] = () => { if (it.type !== type) throw new ScriptError("Item can't be cast to " + NAME[type] + " (it is a " + NAME[it.type] + ")."); return itemObj(form, it, true); }; });
      if (typed && it.type !== "SECTION_HEADER") {
        api.setRequired = (b) => { w("setRequired"); it.required = !!b; return api; };
        api.isRequired = () => it.required;
      }
      if (typed && ["MULTIPLE_CHOICE", "CHECKBOX", "LIST"].includes(it.type)) {
        api.setChoiceValues = (vals) => { w("setChoiceValues"); if (!Array.isArray(vals)) throw bad(NAME[it.type] + ".setChoiceValues"); it.choices = vals.map(String); return api; };
        api.setChoices = (list) => { w("setChoices"); if (!Array.isArray(list)) throw bad(NAME[it.type] + ".setChoices"); it.choices = list.map(c => c && c.__choice !== undefined ? c.__choice : String(c)); return api; };
        api.getChoices = () => it.choices.map(choiceObj);
        api.createChoice = (v) => choiceObj(String(v));
        if (it.type !== "LIST") api.showOtherOption = (b) => { w("showOtherOption"); it.other = !!b; return api; };
        if (it.type !== "LIST") api.hasOtherOption = () => it.other;
      }
      if (typed && it.type === "SCALE") {
        api.setBounds = (lo, hi) => { w("setBounds"); if (!(lo === 0 || lo === 1) || hi < 3 || hi > 10) throw new ScriptError("Invalid bounds: the lower bound must be 0 or 1 and the upper bound 3 to 10."); it.lower = lo; it.upper = hi; return api; };
        api.getLowerBound = () => it.lower; api.getUpperBound = () => it.upper;
        api.setLabels = (lo, hi) => { w("setLabels"); it.lowLabel = String(lo); it.highLabel = String(hi); return api; };
        api.getLeftLabel = () => it.lowLabel; api.getRightLabel = () => it.highLabel;
      }
      return api;
    }
    function responseObj(form, r) {
      const itemResp = (it) => ({ toString: () => "ItemResponse", getItem: () => itemObj(form, it, false), getResponse: () => Array.isArray(r.answers[it.id]) ? r.answers[it.id].slice() : r.answers[it.id], getScore: () => null });
      return {
        toString: () => "FormResponse",
        getId: () => r.id, getTimestamp: () => new Date(r.timestamp), getRespondentEmail: () => r.email,
        getItemResponses: () => form.items.filter(it => r.answers[it.id] !== undefined && r.answers[it.id] !== "" && !(Array.isArray(r.answers[it.id]) && !r.answers[it.id].length)).map(itemResp),
        getResponseForItem: (item) => { const it = item && item.__item; if (!it) throw bad("FormResponse.getResponseForItem"); return r.answers[it.id] === undefined || r.answers[it.id] === "" ? null : itemResp(it); },
        getEditResponseUrl: () => "https://docs.google.com/forms/d/e/" + form.id + "/viewform?edit2=" + r.id,
      };
    }
    function formObj(form) {
      const w = (m) => guard("Form." + m);
      const add = (type) => () => { w("add" + NAME[type]); const it = formItemFrom({ type }, fsOf()); form.items.push(it); T("FormApp", "Form.add" + NAME[type], form.title); return itemObj(form, it, true); };
      const api = {
        toString: () => "Form",
        getId: () => form.id, getTitle: () => form.title, getDescription: () => form.description,
        setTitle: (t) => { w("setTitle"); form.title = String(t); const d = driveItem(st, form.id); if (d) d.name = form.title; return api; },
        setDescription: (t) => { w("setDescription"); form.description = String(t); return api; },
        getPublishedUrl: () => "https://docs.google.com/forms/d/e/" + form.id + "/viewform",
        getEditUrl: () => "https://docs.google.com/forms/d/" + form.id + "/edit",
        getItems: (type) => form.items.filter(i => type === undefined || i.type === type).map(i => itemObj(form, i, false)),
        getItemById: (id) => { const it = form.items.find(i => String(i.id) === String(id)); return it ? itemObj(form, it, false) : null; },
        deleteItem: (x) => { w("deleteItem"); const i = typeof x === "number" ? x : form.items.indexOf(x && x.__item); if (i < 0 || i >= form.items.length) throw new ScriptError("Index (" + x + ") must be less than the number of items (" + form.items.length + ")."); const [it] = form.items.splice(i, 1); T("FormApp", "Form.deleteItem", it.title); },
        moveItem: (from, to) => { w("moveItem"); const i = typeof from === "number" ? from : form.items.indexOf(from && from.__item); const [it] = form.items.splice(i, 1); form.items.splice(to, 0, it); return itemObj(form, it, false); },
        addTextItem: add("TEXT"), addParagraphTextItem: add("PARAGRAPH_TEXT"), addMultipleChoiceItem: add("MULTIPLE_CHOICE"), addCheckboxItem: add("CHECKBOX"),
        addListItem: add("LIST"), addScaleItem: add("SCALE"), addDateItem: add("DATE"), addSectionHeaderItem: add("SECTION_HEADER"),
        getResponses: (since) => { guard("Form.getResponses"); const ms = since ? since.getTime() : -Infinity; const list = form.responses.filter(r => Date.parse(r.timestamp) >= ms); T("FormApp", "Form.getResponses", form.title + " → " + list.length + " response(s)"); return list.map(r => responseObj(form, r)); },
        getResponse: (id) => { const r = form.responses.find(x => x.id === id); if (!r) throw new ScriptError("No response with ID " + id + " exists for this form."); return responseObj(form, r); },
        setAcceptingResponses: (b) => { w("setAcceptingResponses"); form.accepting = !!b; T("FormApp", "Form.setAcceptingResponses", form.title + " → " + !!b); return api; },
        isAcceptingResponses: () => form.accepting,
        setCollectEmail: (b) => { w("setCollectEmail"); form.collectEmail = !!b; return api; },
        collectsEmail: () => form.collectEmail,
        setConfirmationMessage: (t) => { w("setConfirmationMessage"); form.confirmation = String(t); return api; },
        getConfirmationMessage: () => form.confirmation,
        setDestination: (type, id) => { w("setDestination"); if (type !== "SPREADSHEET") throw bad("Form.setDestination"); form.destination = String(id); T("FormApp", "Form.setDestination", form.title + " → spreadsheet " + id + " (simulated: no responses sheet is created)"); return api; },
        getDestinationId: () => { if (!form.destination) throw new ScriptError("This form does not currently have a response destination."); return form.destination; },
        getDestinationType: () => form.destination ? "SPREADSHEET" : null,
        __form: form,
      };
      return api;
    }
    const findForm = (id) => fsOf().list.find(f => f.id === String(id));
    const FormApp = {
      toString: () => "FormApp",
      ItemType: ITEM_TYPE, DestinationType: DEST,
      create: (title) => {
        guard("FormApp.create");
        if (title === undefined) throw bad("FormApp.create");
        const fs = fsOf(); const form = formFrom({ title: String(title) }, fs, st.clock, tz); fs.list.push(form);
        if (!st.drive) st.drive = newDrive(null, st.clock);
        st.drive.items.push({ id: form.id, name: form.title, mimeType: MIME.GOOGLE_FORMS, parent: "root", created: st.clock, updated: st.clock, description: "", starred: false, blob: { text: "" } });
        T("FormApp", "create", JSON.stringify(form.title) + " → " + form.id + " (simulated form, not in your Google Drive)");
        return formObj(form);
      },
      openById: (id) => { guard("FormApp.openById"); const f = findForm(id); if (!f) throw new ScriptError("No item with the given ID could be found. Possibly because you have not edited this item or you do not have permission to access it."); return formObj(f); },
      openByUrl: (url) => { const m = /\/forms\/d\/(?:e\/)?([^/]+)/.exec(String(url)); return FormApp.openById(m ? m[1] : url); },
      getActiveForm: () => null, // a script bound to a spreadsheet has no active form
    };

    /* ---------------- CalendarApp */
    const calOf = () => { if (!st.calendar) st.calendar = newCalendar({ calendars: [{ id: LEARNER, name: "Learner", events: [] }] }, st.clock, tz); return st.calendar; };
    const GUEST = enumOfList(["INVITED", "YES", "NO", "MAYBE", "OWNER"]);
    const COLORS = { PALE_BLUE: "1", PALE_GREEN: "2", MAUVE: "3", PALE_RED: "4", YELLOW: "5", ORANGE: "6", CYAN: "7", GRAY: "8", BLUE: "9", GREEN: "10", RED: "11" };
    const findEvent = (id) => { for (const k of calOf().calendars) { const e = k.events.find(x => x.id === id); if (e) return { k, e }; } return null; };
    function eventObj(k, e) {
      const w = (m) => { guard("CalendarEvent." + m); if (!k.owned) throw new ScriptError("You do not have permission to edit events in calendar " + k.name + "."); };
      const api = {
        toString: () => "CalendarEvent",
        getId: () => e.id, getTitle: () => e.title, getStartTime: () => new Date(e.start), getEndTime: () => new Date(e.end),
        isAllDayEvent: () => e.allDay,
        getAllDayStartDate: () => { if (!e.allDay) throw new ScriptError("Event is not an all-day event."); return new Date(e.start); },
        getAllDayEndDate: () => { if (!e.allDay) throw new ScriptError("Event is not an all-day event."); return new Date(e.end); },
        getLocation: () => e.location, getDescription: () => e.description, getColor: () => e.color,
        getOriginalCalendarId: () => k.id, isOwnedByMe: () => e.creator === calOf().me, getCreators: () => [e.creator], getDateCreated: () => new Date(e.created),
        getGuestList: (includeOwner) => e.guests.map(g => ({ toString: () => "EventGuest", getEmail: () => g.email, getGuestStatus: () => g.status, getName: () => g.email.split("@")[0] })).concat(includeOwner ? [{ toString: () => "EventGuest", getEmail: () => e.creator, getGuestStatus: () => "OWNER", getName: () => e.creator.split("@")[0] }] : []),
        getGuestByEmail: (em) => { const g = e.guests.find(x => x.email.toLowerCase() === String(em).toLowerCase()); return g ? { toString: () => "EventGuest", getEmail: () => g.email, getGuestStatus: () => g.status, getName: () => g.email.split("@")[0] } : null; },
        getTag: (key) => e.tags[key] === undefined ? null : e.tags[key],
        getAllTagKeys: () => Object.keys(e.tags),
        setTitle: (t) => { w("setTitle"); e.title = String(t); T("CalendarApp", "CalendarEvent.setTitle", e.title); return api; },
        setDescription: (t) => { w("setDescription"); e.description = String(t); return api; },
        setLocation: (t) => { w("setLocation"); e.location = String(t); return api; },
        setColor: (c) => { w("setColor"); e.color = String(c); return api; },
        setAllDayDate: (d) => { w("setAllDayDate"); if (!isDate(d) || isNaN(d.getTime())) throw bad("CalendarEvent.setAllDayDate"); const p = partsInTz(d, tz); const a = zonedDate(p.y, p.M, p.d, tz).toISOString(); e.start = a; e.end = new Date(Date.parse(a) + 86400000).toISOString(); e.allDay = true; T("CalendarApp", "CalendarEvent.setAllDayDate", e.title + " → " + formatDate(new Date(a), tz, "EEE d MMM yyyy") + " (all day)"); return api; },
        setTime: (s, en) => { w("setTime"); const a = iso(s, "CalendarEvent.setTime"), b = iso(en, "CalendarEvent.setTime"); if (Date.parse(b) < Date.parse(a)) throw new ScriptError("Event start date must be before event end date."); e.start = a; e.end = b; e.allDay = false; T("CalendarApp", "CalendarEvent.setTime", e.title + " → " + fmtWhen(a)); return api; },
        setTag: (key, value) => { w("setTag"); e.tags[String(key)] = String(value); return api; },
        deleteTag: (key) => { w("deleteTag"); delete e.tags[String(key)]; return api; },
        addGuest: (em) => { w("addGuest"); const v = String(em).trim(); if (!/^[^@\s]+@[^@\s]+$/.test(v)) throw new ScriptError("Invalid argument: " + v); if (!e.guests.some(g => g.email.toLowerCase() === v.toLowerCase())) e.guests.push({ email: v, status: "INVITED" }); T("CalendarApp", "CalendarEvent.addGuest", v + " → " + e.title + " (simulated: no invitation is sent)"); return api; },
        removeGuest: (em) => { w("removeGuest"); e.guests = e.guests.filter(g => g.email.toLowerCase() !== String(em).toLowerCase()); return api; },
        deleteEvent: () => { throw new ScriptError("Deleting events is not simulated. The academy's applications never delete events; they mark them (for example with setTitle(\"Cancelled: …\") or a tag) for a person to remove."); },
        __event: e,
      };
      return api;
    }
    const overlapping = (k, a, b, opts) => {
      const o = opts || {};
      let list = k.events.filter(e => Date.parse(e.start) < b && Date.parse(e.end) > a);
      if (o.search) { const q = String(o.search).toLowerCase(); list = list.filter(e => (e.title + " " + e.description + " " + e.location).toLowerCase().includes(q)); }
      list = list.slice().sort((x, y) => Date.parse(x.start) - Date.parse(y.start));
      if (o.start) list = list.slice(o.start);
      if (o.max !== undefined) list = list.slice(0, o.max);
      return list;
    };
    function calendarObj(k) {
      const w = (m) => { guard("Calendar." + m); if (!k.owned) throw new ScriptError("You do not have permission to create events in calendar " + k.name + "."); };
      const make = (title, a, b, allDay, opts, sig) => {
        if (title === undefined) throw bad(sig);
        const o = opts || {};
        if (Date.parse(b) < Date.parse(a)) throw new ScriptError("Event start date must be before event end date.");
        const e = calEventFrom({ title: String(title), start: a, end: b, allDay, description: o.description || "", location: o.location || "", guests: String(o.guests || "").split(",").map(s => s.trim()).filter(Boolean) }, calOf(), st.clock, tz);
        e.guests.forEach(g => { if (!/^[^@\s]+@[^@\s]+$/.test(g.email)) throw new ScriptError("Invalid argument: " + g.email); });
        k.events.push(e);
        if (o.sendInvites && e.guests.length) calOf().invites.push({ event: e.id, to: e.guests.map(g => g.email).join(", "), simulated: true });
        T("CalendarApp", sig.split(".")[1], JSON.stringify(e.title) + " · " + (allDay ? formatDate(new Date(a), tz, "EEE d MMM yyyy") + " (all day)" : fmtWhen(a) + "–" + formatDate(new Date(b), tz, "HH:mm")) + (e.guests.length ? " · " + e.guests.length + " guest(s)" + (o.sendInvites ? " · SIMULATED invitations: nothing was sent" : ", no invitations sent") : ""));
        return eventObj(k, e);
      };
      const api = {
        toString: () => "Calendar",
        getId: () => k.id, getName: () => k.name, getColor: () => k.color, getTimeZone: () => tz,
        isOwnedByMe: () => k.owned, isMyPrimaryCalendar: () => k.primary,
        getEvents: (s, en, opts) => { guard("Calendar.getEvents"); const a = Date.parse(iso(s, "Calendar.getEvents")), b = Date.parse(iso(en, "Calendar.getEvents")); const list = overlapping(k, a, b, opts); T("CalendarApp", "Calendar.getEvents", k.name + " · " + fmtWhen(new Date(a).toISOString()) + " to " + fmtWhen(new Date(b).toISOString()) + " → " + list.length + " event(s)"); return list.map(e => eventObj(k, e)); },
        getEventsForDay: (d, opts) => { guard("Calendar.getEventsForDay"); const p = partsInTz(d, tz); const a = zonedDate(+p.y, +p.M, +p.d, tz).getTime(); const nx = new Date(a + 36 * 3600000); const q = partsInTz(nx, tz); const b = zonedDate(+q.y, +q.M, +q.d, tz).getTime(); return overlapping(k, a, b, opts).map(e => eventObj(k, e)); },
        getEventById: (id) => { const e = k.events.find(x => x.id === id); return e ? eventObj(k, e) : null; },
        createEvent: (title, s, en, opts) => { w("createEvent"); return make(title, iso(s, "Calendar.createEvent"), iso(en, "Calendar.createEvent"), false, opts, "Calendar.createEvent"); },
        createAllDayEvent: (title, d, x, y) => {
          w("createAllDayEvent");
          const endGiven = isDate(x);
          const p = partsInTz(d, tz); const a = zonedDate(+p.y, +p.M, +p.d, tz).toISOString();
          let b; if (endGiven) { const q = partsInTz(x, tz); b = zonedDate(+q.y, +q.M, +q.d, tz).toISOString(); } else { const nx = partsInTz(new Date(Date.parse(a) + 36 * 3600000), tz); b = zonedDate(+nx.y, +nx.M, +nx.d, tz).toISOString(); }
          return make(title, a, b, true, endGiven ? y : x, "Calendar.createAllDayEvent");
        },
        __calendar: k,
      };
      return api;
    }
    const CalendarApp = {
      toString: () => "CalendarApp",
      GuestStatus: GUEST, EventColor: Object.freeze(Object.assign({}, COLORS)),
      getDefaultCalendar: () => { guard("CalendarApp.getDefaultCalendar"); const c = calOf(); return calendarObj(c.calendars.find(k => k.primary) || c.calendars[0]); },
      getCalendarById: (id) => { guard("CalendarApp.getCalendarById"); const k = calOf().calendars.find(x => x.id === String(id)); return k ? calendarObj(k) : null; },
      getCalendarsByName: (name) => { guard("CalendarApp.getCalendarsByName"); return calOf().calendars.filter(k => k.name === String(name)).map(calendarObj); },
      getOwnedCalendarsByName: (name) => calOf().calendars.filter(k => k.owned && k.name === String(name)).map(calendarObj),
      getAllCalendars: () => { guard("CalendarApp.getAllCalendars"); return calOf().calendars.map(calendarObj); },
      getAllOwnedCalendars: () => calOf().calendars.filter(k => k.owned).map(calendarObj),
      getEventById: (id) => { guard("CalendarApp.getEventById"); const f = findEvent(String(id)); return f ? eventObj(f.k, f.e) : null; },
      getEvents: (s, en, o) => CalendarApp.getDefaultCalendar().getEvents(s, en, o),
      getEventsForDay: (d, o) => CalendarApp.getDefaultCalendar().getEventsForDay(d, o),
      createEvent: (t, s, en, o) => CalendarApp.getDefaultCalendar().createEvent(t, s, en, o),
      createAllDayEvent: (t, d, x, y) => CalendarApp.getDefaultCalendar().createAllDayEvent(t, d, x, y),
      getName: () => CalendarApp.getDefaultCalendar().getName(),
      getId: () => CalendarApp.getDefaultCalendar().getId(),
      getTimeZone: () => tz,
    };

    /* ---------------- Tasks advanced service (API v1) */
    const tkOf = () => { if (!st.tasks) st.tasks = newTasks(null, st.clock, tz); return st.tasks; };
    const listOf = (id) => { const l = tkOf().lists.find(x => x.id === String(id)); if (!l) throw new ScriptError("API call to tasks.tasks.list failed with error: Not Found (task list " + id + ")"); return l; };
    const plain = (x) => cloneDeep(x);
    const nowIso = () => new Date(Date.parse(st.clock)).toISOString();
    const Tasks = {
      toString: () => "Tasks",
      Tasklists: {
        list: (opts) => { guard("Tasks.Tasklists.list"); const items = tkOf().lists.map(l => ({ kind: "tasks#taskList", id: l.id, title: l.title, updated: l.updated })); T("Tasks", "Tasklists.list", items.length + " task list(s)"); return items.length ? { kind: "tasks#taskLists", items } : { kind: "tasks#taskLists" }; },
        get: (id) => { const l = listOf(id); return { kind: "tasks#taskList", id: l.id, title: l.title, updated: l.updated }; },
        insert: (res) => { guard("Tasks.Tasklists.insert"); if (!res || !res.title) throw new ScriptError("API call to tasks.tasklists.insert failed with error: Missing title."); const tk = tkOf(); const l = { id: "virtual-tasklist-" + (tk.lists.length + 1), title: String(res.title), updated: nowIso(), tasks: [] }; tk.lists.push(l); T("Tasks", "Tasklists.insert", l.title); return { kind: "tasks#taskList", id: l.id, title: l.title, updated: l.updated }; },
      },
      Tasks: {
        list: (listId, opts) => {
          guard("Tasks.Tasks.list");
          const l = listOf(listId), o = opts || {};
          let items = l.tasks.filter(t => (o.showCompleted !== false || t.status !== "completed"));
          if (o.dueMin) items = items.filter(t => t.due && Date.parse(t.due) >= Date.parse(o.dueMin));
          if (o.dueMax) items = items.filter(t => t.due && Date.parse(t.due) < Date.parse(o.dueMax));
          if (o.maxResults) items = items.slice(0, o.maxResults);
          T("Tasks", "Tasks.list", l.title + " → " + items.length + " task(s)");
          return items.length ? { kind: "tasks#tasks", items: items.map(plain) } : { kind: "tasks#tasks" }; // like the real API, items is missing when the list is empty
        },
        get: (listId, taskId) => { const t = listOf(listId).tasks.find(x => x.id === String(taskId)); if (!t) throw new ScriptError("API call to tasks.tasks.get failed with error: Not Found"); return plain(t); },
        insert: (res, listId) => {
          guard("Tasks.Tasks.insert");
          if (!res || typeof res !== "object") throw bad("Tasks.Tasks.insert");
          const l = listOf(listId);
          const t = taskFrom({ title: res.title, notes: res.notes, due: res.due, status: res.status }, tkOf(), nowIso());
          l.tasks.push(t);
          T("Tasks", "Tasks.insert", JSON.stringify(t.title) + (t.due ? " due " + t.due.slice(0, 10) : "") + " → " + l.title);
          return plain(t);
        },
        patch: (res, listId, taskId) => {
          guard("Tasks.Tasks.patch");
          const l = listOf(listId); const t = l.tasks.find(x => x.id === String(taskId));
          if (!t) throw new ScriptError("API call to tasks.tasks.patch failed with error: Not Found");
          if (res.title !== undefined) t.title = String(res.title);
          if (res.notes !== undefined) t.notes = String(res.notes);
          if (res.due !== undefined) { const d = taskDue(res.due); if (d) t.due = d; else delete t.due; }
          if (res.status !== undefined) { t.status = res.status === "completed" ? "completed" : "needsAction"; if (t.status === "completed") t.completed = res.completed || nowIso(); else delete t.completed; }
          t.updated = nowIso();
          T("Tasks", "Tasks.patch", JSON.stringify(t.title) + " · " + Object.keys(res).join(", "));
          return plain(t);
        },
        update: (res, listId, taskId) => Tasks.Tasks.patch(res, listId, taskId),
        remove: () => { throw new ScriptError("Deleting tasks is not simulated. The academy's applications never delete tasks; they mark them completed instead."); },
      },
    };
    const wrap = (name, obj, list) => { const known = new Set(Object.keys(obj)); return new Proxy(obj, { get: (t, p) => { if (typeof p === "symbol" || p === "toString") return t[p]; if (known.has(p)) return t[p]; throw new ScriptError(name + "." + String(p) + " is not simulated. The simulator supports: " + list.join(", ") + "."); } }); };
    return { FormApp: wrap("FormApp", FormApp, SUPPORTED.FormApp), CalendarApp: wrap("CalendarApp", CalendarApp, SUPPORTED.CalendarApp), Tasks: wrap("Tasks", Tasks, ["Tasklists.list", "Tasklists.get", "Tasklists.insert", "Tasks.list", "Tasks.get", "Tasks.insert", "Tasks.patch", "Tasks.update"]) };
  }

  function createDocsRuntime(st, T, readOnly, deny) {
    if (!st.drive) st.drive = newDrive(null, st.clock);
    const drv = st.drive;
    const now = () => st.clock;
    const mustWrite = (m) => { if (readOnly) deny(m); };
    const touch = (item) => { if (item) item.updated = now(); };
    const nextId = (kind) => "virtual-" + kind + "-" + String(drv.seq++).padStart(4, "0");
    const notFound = () => new ScriptError("No item with the given ID could be found. Possibly because you have not edited this item or you do not have permission to access it.");
    const missingDoc = () => new ScriptError("Document is missing (perhaps it was deleted, or you don't have read access?)");
    const iterator = (list, wrap) => { let i = 0; return { hasNext: () => i < list.length, next: () => { if (i >= list.length) throw new ScriptError("Cannot retrieve the next object: iterator has reached the end."); return wrap(list[i++]); }, getContinuationToken: () => null }; };
    const live = (it) => it && !it.trashed;
    function userObj(email) { const e = String(email); return { getEmail: () => e, getName: () => e.split("@")[0].split(/[._-]/).map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(" "), getDomain: () => e.split("@")[1] || "", toString: () => "User" }; }
    function canEdit(it) { if (it && it.mine === "view") throw new ScriptError("Access denied: DriveApp."); }
    // Like Apps Script: when the person running the script cannot edit the item, the lists come back empty.
    function sharingList(it, key) { if (it.mine === "view") return []; return (it[key] || []).map(userObj); }
    const search = (pred, folderOnly, q, parentId) => { const test = parseDriveQuery(q); T("DriveApp", folderOnly ? "searchFolders" : "searchFiles", JSON.stringify(String(q))); return drv.items.filter(i => i.id !== "root" && (folderOnly ? i.mimeType === MIME.FOLDER : i.mimeType !== MIME.FOLDER) && (!parentId || i.parent === parentId) && test(i)); };

    /* ---------- blobs */
    function blobObj(b) {
      const api = {
        toString: () => "Blob",
        __blob: b,
        getName: () => b.name, setName: (n) => { b.name = String(n); return api; },
        getContentType: () => b.contentType, setContentType: (t) => { b.contentType = String(t); return api; },
        getDataAsString: () => b.text,
        getBytes: () => Array.from(String(b.text)).map(ch => ch.charCodeAt(0) & 255),
        getAs: (type) => {
          if (type === b.contentType) return blobObj(Object.assign({}, b));
          if (type === MIME.PDF && b.snapshot) return blobObj(Object.assign({}, b, { contentType: MIME.PDF, name: b.name.replace(/\.[^.]*$/, "") + ".pdf" }));
          throw new ScriptError("Converting from " + b.contentType + " to " + type + " is not supported.");
        },
        isGoogleType: () => false,
      };
      return api;
    }
    function docBlob(item) {
      return { name: item.name + ".pdf", contentType: MIME.PDF, text: docPlainText(item.doc), snapshot: cloneDeep(item.doc), source: item.id, pages: 1 + item.doc.body.filter(e => e.t === "pb").length };
    }

    /* ---------- document elements */
    const wraps = new WeakMap();
    function containerOf(el) {
      for (const it of drv.items) {
        if (!it.doc) continue;
        for (const sec of ["body", "header", "footer"]) {
          const list = it.doc[sec]; if (!list) continue;
          const i = list.indexOf(el); if (i >= 0) return { item: it, list, index: i };
        }
      }
      return null;
    }
    function textApi(target, owner) {
      // target: an object with .text (paragraph, list item or table cell) and optional .attrs/.spans
      const api = {
        toString: () => "Text",
        getText: () => target.text || "",
        setText: (t) => { mustWrite("Text.setText"); target.text = String(t); target.spans = []; return api; },
        appendText: (t) => { mustWrite("Text.appendText"); target.text = (target.text || "") + String(t); return api; },
        insertText: (offset, t) => { mustWrite("Text.insertText"); const s = target.text || ""; target.text = s.slice(0, offset) + String(t) + s.slice(offset); return api; },
        deleteText: (a, b) => { mustWrite("Text.deleteText"); const s = target.text || ""; target.text = s.slice(0, a) + s.slice(b + 1); return api; },
        replaceText: (p, r) => { replaceIn(target, p, r); return api; },
        findText: (p) => findIn([target], p, null, owner),
        getParent: () => owner,
        getType: () => "TEXT",
      };
      const fmt = (key) => (...a) => {
        mustWrite("Text.set" + key);
        if (a.length >= 3) { target.spans = (target.spans || []).concat([{ s: a[0], e: a[1], k: key, v: a[2] }]); }
        else { target.attrs = Object.assign({}, target.attrs, { [key]: a[0] }); }
        return api;
      };
      ["Bold", "Italic", "Underline", "FontSize", "ForegroundColor", "BackgroundColor", "LinkUrl", "FontFamily"].forEach(k => { api["set" + k] = fmt(k); });
      api.isBold = () => !!(target.attrs && target.attrs.Bold);
      api.getFontSize = () => (target.attrs && target.attrs.FontSize) || null;
      return api;
    }
    function compilePattern(p) {
      try { return new RegExp(String(p), "g"); } catch (e) { throw new ScriptError("Invalid regular expression pattern " + p); }
    }
    function replaceIn(target, p, r) {
      mustWrite("replaceText");
      const re = compilePattern(p); const rep = String(r === undefined || r === null ? "" : r);
      const before = target.text || "";
      const after = before.replace(re, () => rep);
      if (after !== before) { target.text = after; target.spans = []; return 1; }
      return 0;
    }
    function textTargets(list) {
      const out = [];
      list.forEach(e => { if (e.t === "p" || e.t === "li") out.push(e); else if (e.t === "table") e.rows.forEach(row => row.forEach(c => out.push(c))); });
      return out;
    }
    function findIn(targets, p, from, owner) {
      const re = compilePattern(p);
      let start = 0, offset = 0;
      if (from && from.__pos) { start = from.__pos.i; offset = from.__pos.end + 1; }
      for (let i = start; i < targets.length; i++) {
        re.lastIndex = i === start ? offset : 0;
        const m = re.exec(targets[i].text || "");
        if (m) {
          const t = targets[i];
          return { toString: () => "RangeElement", __pos: { i, end: m.index + m[0].length - 1 }, getElement: () => textApi(t, owner || elementObj(t)), getStartOffset: () => m.index, getEndOffsetInclusive: () => m.index + m[0].length - 1, isPartial: () => true };
        }
      }
      return null;
    }
    function elementObj(el) {
      if (wraps.has(el)) return wraps.get(el);
      const self = {};
      const typeName = ELEMENT_TYPE[el.t] || "PARAGRAPH";
      Object.assign(self, {
        toString: () => typeName === "LIST_ITEM" ? "ListItem" : typeName === "TABLE" ? "Table" : typeName === "HORIZONTAL_RULE" ? "HorizontalRule" : typeName === "PAGE_BREAK" ? "PageBreak" : "Paragraph",
        getType: () => typeName,
        getText: () => elementText(el),
        editAsText: () => textApi(el, self),
        replaceText: (p, r) => { if (el.t === "table") el.rows.forEach(row => row.forEach(c => replaceIn(c, p, r))); else replaceIn(el, p, r); return self; },
        findText: (p, from) => findIn(textTargets([el]), p, from, null),
        removeFromParent: () => { mustWrite("removeFromParent"); const c = containerOf(el); if (c) { c.list.splice(c.index, 1); touch(c.item); } T("DocumentApp", "removeFromParent", typeName); return self; },
        getParent: () => { const c = containerOf(el); return c ? sectionObj(c.item, c.list === c.item.doc.body ? "body" : c.list === c.item.doc.header ? "header" : "footer") : null; },
        getAttributes: () => Object.assign({}, el.attrs || {}),
        setAttributes: (a) => { mustWrite("setAttributes"); const map = { BOLD: "Bold", ITALIC: "Italic", UNDERLINE: "Underline", FONT_SIZE: "FontSize", FOREGROUND_COLOR: "ForegroundColor", BACKGROUND_COLOR: "BackgroundColor", FONT_FAMILY: "FontFamily", LINK_URL: "LinkUrl" }; Object.keys(a || {}).forEach(k => { el.attrs = Object.assign({}, el.attrs, { [map[k] || k]: a[k] }); }); return self; },
      });
      if (el.t === "p" || el.t === "li") {
        Object.assign(self, {
          setText: (t) => { mustWrite("Paragraph.setText"); el.text = String(t); el.spans = []; return self; },
          appendText: (t) => { mustWrite("Paragraph.appendText"); el.text = (el.text || "") + String(t); return textApi(el, self); },
          setHeading: (hd) => { mustWrite("Paragraph.setHeading"); if (!HEADINGS.includes(hd)) throw new ScriptError("The parameters (" + typeof hd + ") don't match the method signature for DocumentApp.Paragraph.setHeading."); el.heading = hd; return self; },
          getHeading: () => el.heading || "NORMAL",
          setAlignment: (a) => { mustWrite("Paragraph.setAlignment"); el.align = a; return self; },
          getAlignment: () => el.align || "LEFT",
          setSpacingAfter: (n) => { el.spacingAfter = n; return self; },
          setSpacingBefore: (n) => { el.spacingBefore = n; return self; },
          setLineSpacing: (n) => { el.lineSpacing = n; return self; },
          setIndentStart: (n) => { el.indent = n; return self; },
          setLinkUrl: (u) => { el.attrs = Object.assign({}, el.attrs, { LinkUrl: u }); return self; },
          isAtDocumentEnd: () => { const c = containerOf(el); return !!c && c.index === c.list.length - 1; },
          asParagraph: () => self,
        });
      }
      if (el.t === "li") {
        Object.assign(self, {
          setGlyphType: (g) => { if (!GLYPHS.includes(g)) throw new ScriptError("The parameters (" + typeof g + ") don't match the method signature for DocumentApp.ListItem.setGlyphType."); el.glyph = g; return self; },
          getGlyphType: () => el.glyph || "BULLET",
          setNestingLevel: (n) => { el.nest = n; return self; },
          getNestingLevel: () => el.nest || 0,
          asListItem: () => self,
        });
      }
      if (el.t === "table") {
        const cellObj = (cell, row) => {
          const c = {
            toString: () => "TableCell", getType: () => "TABLE_CELL",
            getText: () => cell.text || "",
            setText: (t) => { mustWrite("TableCell.setText"); cell.text = String(t); return c; },
            editAsText: () => textApi(cell, c),
            replaceText: (p, r) => { replaceIn(cell, p, r); return c; },
            setBackgroundColor: (col) => { cell.bg = col; return c; },
            getBackgroundColor: () => cell.bg || null,
            getParentRow: () => rowObj(row),
            getParentTable: () => self,
          };
          return c;
        };
        const rowObj = (row) => {
          const r = {
            toString: () => "TableRow", getType: () => "TABLE_ROW",
            getNumCells: () => row.length,
            getCell: (j) => { if (j < 0 || j >= row.length) throw new ScriptError("Child index (" + j + ") must be less than the number of child elements (" + row.length + ")."); return cellObj(row[j], row); },
            appendTableCell: (t) => { mustWrite("TableRow.appendTableCell"); const cell = { text: t === undefined ? "" : String(t) }; row.push(cell); return cellObj(cell, row); },
            getText: () => row.map(x => x.text).join("\t"),
            editAsText: () => textApi({ get text() { return row.map(x => x.text).join("\t"); }, set text(v) { /* read-only */ } }, r),
            getParentTable: () => self,
          };
          return r;
        };
        Object.assign(self, {
          getNumRows: () => el.rows.length,
          getRow: (i) => { if (i < 0 || i >= el.rows.length) throw new ScriptError("Child index (" + i + ") must be less than the number of child elements (" + el.rows.length + ")."); return rowObj(el.rows[i]); },
          getCell: (i, j) => self.getRow(i).getCell(j),
          appendTableRow: (cells) => { mustWrite("Table.appendTableRow"); const row = (cells || []).map(t => ({ text: String(t) })); el.rows.push(row); return rowObj(row); },
          removeRow: (i) => { mustWrite("Table.removeRow"); const row = el.rows.splice(i, 1)[0]; return rowObj(row || []); },
          setBorderWidth: (w) => { el.border = w; return self; },
          setColumnWidth: () => self,
          getNumChildren: () => el.rows.length,
          asTable: () => self,
        });
      }
      wraps.set(el, self);
      return self;
    }

    /* ---------- sections (body, header, footer) */
    function sectionObj(item, which) {
      const list = () => item.doc[which];
      const add = (el, where) => {
        mustWrite("Body.append");
        const l = list();
        if (where === undefined) l.push(el); else { if (where < 0 || where > l.length) throw new ScriptError("Index (" + where + ") must be less than or equal to the number of child elements (" + l.length + ")."); l.splice(where, 0, el); }
        touch(item);
        return elementObj(el);
      };
      const tableFrom = (cells) => ({ t: "table", rows: (cells || [[""]]).map(r => { if (!Array.isArray(r)) throw new ScriptError("The parameters (String[]) don't match the method signature for DocumentApp.Body.appendTable."); return r.map(c => ({ text: c === null || c === undefined ? "" : String(c) })); }) });
      const para = (x) => {
        if (x && typeof x === "object" && typeof x.getText === "function") return { t: "p", text: x.getText(), heading: x.getHeading ? x.getHeading() : "NORMAL" };
        return { t: "p", text: x === undefined || x === null ? "" : String(x), heading: "NORMAL" };
      };
      const label = which === "body" ? "Body" : which === "header" ? "HeaderSection" : "FooterSection";
      const api = {
        toString: () => label,
        getType: () => which === "body" ? "BODY_SECTION" : which === "header" ? "HEADER_SECTION" : "FOOTER_SECTION",
        getText: () => list().map(elementText).join("\n"),
        setText: (t) => { mustWrite(label + ".setText"); item.doc[which] = String(t).split("\n").map(x => ({ t: "p", text: x, heading: "NORMAL" })); touch(item); return api; },
        clear: () => { mustWrite(label + ".clear"); item.doc[which] = [{ t: "p", text: "", heading: "NORMAL" }]; touch(item); T("DocumentApp", label + ".clear", item.name); return api; },
        appendParagraph: (x) => { const el = add(para(x)); T("DocumentApp", label + ".appendParagraph", JSON.stringify(String(x && x.getText ? x.getText() : x)).slice(0, 80)); return el; },
        insertParagraph: (i, x) => add(para(x), i),
        appendListItem: (x) => { const el = add({ t: "li", text: String(x && x.getText ? x.getText() : x), glyph: "BULLET", nest: 0 }); T("DocumentApp", label + ".appendListItem", JSON.stringify(String(x)).slice(0, 80)); return el; },
        insertListItem: (i, x) => add({ t: "li", text: String(x), glyph: "BULLET", nest: 0 }, i),
        appendTable: (cells) => { const el = add(tableFrom(cells)); T("DocumentApp", label + ".appendTable", (cells || [[""]]).length + " rows"); return el; },
        insertTable: (i, cells) => add(tableFrom(cells), i),
        appendHorizontalRule: () => add({ t: "hr" }),
        appendPageBreak: () => { const el = add({ t: "pb" }); T("DocumentApp", label + ".appendPageBreak", item.name); return el; },
        getNumChildren: () => list().length,
        getChild: (i) => { const l = list(); if (i < 0 || i >= l.length) throw new ScriptError("Child index (" + i + ") must be less than the number of child elements (" + l.length + ")."); return elementObj(l[i]); },
        getChildIndex: (w) => list().findIndex(e => elementObj(e) === w),
        removeChild: (w) => { mustWrite(label + ".removeChild"); const l = list(); const i = l.findIndex(e => elementObj(e) === w); if (i < 0) throw new ScriptError("Element does not contain the specified child element."); if (l.length === 1) throw new ScriptError("Can't remove the last paragraph in a document section."); l.splice(i, 1); touch(item); return api; },
        getParagraphs: () => list().filter(e => e.t === "p" || e.t === "li").map(elementObj),
        getListItems: () => list().filter(e => e.t === "li").map(elementObj),
        getTables: () => list().filter(e => e.t === "table").map(elementObj),
        replaceText: (p, r) => { let n = 0; textTargets(list()).forEach(t => { n += replaceIn(t, p, r); }); touch(item); T("DocumentApp", label + ".replaceText", String(p) + " → " + JSON.stringify(String(r)).slice(0, 60) + " (" + n + " element" + (n === 1 ? "" : "s") + ")"); return api; },
        findText: (p, from) => findIn(textTargets(list()), p, from, null),
        editAsText: () => textApi({ get text() { return list().map(elementText).join("\n"); }, set text(v) { item.doc[which] = String(v).split("\n").map(x => ({ t: "p", text: x, heading: "NORMAL" })); } }, api),
        setMarginTop: () => api, setMarginBottom: () => api, setMarginLeft: () => api, setMarginRight: () => api,
      };
      return api;
    }

    /* ---------- documents */
    function docObj(item) {
      const api = {
        toString: () => "Document",
        getId: () => item.id,
        getName: () => item.name,
        setName: (n) => { mustWrite("Document.setName"); T("DocumentApp", "Document.setName", item.name + " → " + n); item.name = String(n); touch(item); return api; },
        getUrl: () => "virtual://docs/" + item.id,
        getBody: () => sectionObj(item, "body"),
        getHeader: () => item.doc.header ? sectionObj(item, "header") : null,
        getFooter: () => item.doc.footer ? sectionObj(item, "footer") : null,
        addHeader: () => { mustWrite("Document.addHeader"); if (item.doc.header) throw new ScriptError("Document tab already contains a header."); item.doc.header = [{ t: "p", text: "", heading: "NORMAL" }]; return sectionObj(item, "header"); },
        addFooter: () => { mustWrite("Document.addFooter"); if (item.doc.footer) throw new ScriptError("Document tab already contains a footer."); item.doc.footer = [{ t: "p", text: "", heading: "NORMAL" }]; return sectionObj(item, "footer"); },
        saveAndClose: () => { T("DocumentApp", "Document.saveAndClose", item.name + " (changes saved)"); },
        getAs: (type) => { if (type !== MIME.PDF) throw new ScriptError("Converting from " + MIME.GOOGLE_DOCS + " to " + type + " is not supported in the simulator (PDF only)."); T("DocumentApp", "Document.getAs", item.name + " → PDF blob (simulated export)"); return blobObj(docBlob(item)); },
        getBlob: () => blobObj(docBlob(item)),
        getEditors: () => [], getViewers: () => [],
        addEditor: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
        addViewer: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
      };
      return api;
    }
    function openDoc(id) {
      const item = driveItem(st, String(id));
      if (!live(item) || !item.doc) throw missingDoc();
      T("DocumentApp", "openById", item.name + " (" + item.id + ")");
      return docObj(item);
    }
    const DocumentApp = {
      ParagraphHeading: enumOf(HEADINGS),
      GlyphType: enumOf(GLYPHS),
      HorizontalAlignment: enumOf(["LEFT", "CENTER", "RIGHT", "JUSTIFY"]),
      ElementType: enumOf(["PARAGRAPH", "LIST_ITEM", "TABLE", "TABLE_ROW", "TABLE_CELL", "TEXT", "HORIZONTAL_RULE", "PAGE_BREAK", "BODY_SECTION", "HEADER_SECTION", "FOOTER_SECTION"]),
      Attribute: enumOf(["BOLD", "ITALIC", "UNDERLINE", "FONT_SIZE", "FONT_FAMILY", "FOREGROUND_COLOR", "BACKGROUND_COLOR", "LINK_URL", "HORIZONTAL_ALIGNMENT"]),
      create: (name) => {
        mustWrite("DocumentApp.create");
        const item = { id: nextId("doc"), name: String(name), mimeType: MIME.GOOGLE_DOCS, parent: "root", created: now(), updated: now(), description: "", doc: { body: [{ t: "p", text: "", heading: "NORMAL" }], header: null, footer: null } };
        drv.items.push(item);
        T("DocumentApp", "create", '"' + name + '" → ' + item.id + " (My Drive)");
        return docObj(item);
      },
      openById: (id) => openDoc(id),
      openByUrl: (url) => openDoc(String(url).replace(/^.*\/d\//, "").replace(/^virtual:\/\/docs\//, "").replace(/\/.*$/, "")),
      getActiveDocument: () => null,
      getUi: () => { throw new ScriptError("DocumentApp.getUi() is only available in scripts bound to a document. This project is bound to a spreadsheet: use SpreadsheetApp.getUi()."); },
    };

    /* ---------- Drive */
    function fileObj(item) {
      const api = {
        toString: () => "File",
        getId: () => item.id,
        getName: () => item.name,
        setName: (n) => { mustWrite("File.setName"); canEdit(item); T("DriveApp", "File.setName", item.name + " → " + n); item.name = String(n); touch(item); return api; },
        getMimeType: () => item.mimeType,
        getUrl: () => (item.doc ? "virtual://docs/" : "virtual://drive/") + item.id,
        getSize: () => item.size !== undefined ? item.size : item.doc || item.table ? 0 : String((item.blob || {}).text || "").length,
        getDateCreated: () => new Date(item.created),
        getLastUpdated: () => new Date(item.updated),
        getDescription: () => item.description || null,
        setDescription: (d) => { mustWrite("File.setDescription"); canEdit(item); item.description = String(d); touch(item); return api; },
        isStarred: () => !!item.starred,
        setStarred: (b) => { item.starred = !!b; return api; },
        isTrashed: () => !!item.trashed,
        getOwner: () => item.owner === null ? null : userObj(item.owner || LEARNER),
        getEditors: () => sharingList(item, "editors"),
        getViewers: () => sharingList(item, "viewers"),
        getSharingAccess: () => item.access || ACCESS.PRIVATE,
        getSharingPermission: () => item.permission || PERMISSION.NONE,
        getParents: () => iterator([driveItem(st, item.parent)].filter(Boolean), folderObj),
        makeCopy: (a, b) => {
          mustWrite("File.makeCopy");
          let name = item.name, dest = driveItem(st, item.parent) || driveItem(st, "root");
          if (typeof a === "string") { name = a; if (b) dest = b.__item; } else if (a && a.__item) dest = a.__item;
          if (!dest || dest.mimeType !== MIME.FOLDER) throw new ScriptError("The parameters don't match the method signature for DriveApp.File.makeCopy.");
          const copy = { id: nextId(item.doc ? "doc" : "file"), name: typeof a === "string" ? name : "Copy of " + item.name, mimeType: item.mimeType, parent: dest.id, created: now(), updated: now(), description: item.description || "" };
          if (item.doc) copy.doc = cloneDeep(item.doc); else copy.blob = cloneDeep(item.blob);
          drv.items.push(copy);
          T("DriveApp", "File.makeCopy", item.name + " → \"" + copy.name + "\" in " + dest.name + " (" + copy.id + ")");
          return fileObj(copy);
        },
        moveTo: (folder) => { mustWrite("File.moveTo"); if (!folder || !folder.__item) throw new ScriptError("The parameters don't match the method signature for DriveApp.File.moveTo."); canEdit(item); T("DriveApp", "File.moveTo", item.name + " → " + folder.__item.name); item.parent = folder.__item.id; touch(item); return api; },
        getBlob: () => item.table ? blobObj({ name: item.name, contentType: MIME.CSV, text: item.table.map(r => r.join(",")).join("\n") }) : item.doc ? blobObj(docBlob(item)) : blobObj(Object.assign({ name: item.name, contentType: item.mimeType }, cloneDeep(item.blob))),
        getAs: (type) => { if (item.doc) { if (type !== MIME.PDF) throw new ScriptError("Converting from " + MIME.GOOGLE_DOCS + " to " + type + " is not supported in the simulator (PDF only)."); T("DriveApp", "File.getAs", item.name + " → PDF blob (simulated export)"); return blobObj(docBlob(item)); } return blobObj(Object.assign({ name: item.name, contentType: item.mimeType }, cloneDeep(item.blob))).getAs(type); },
        setTrashed: () => { throw new ScriptError("Deleting files is not simulated. The academy's applications never delete files; they move files to a review or archive folder instead. Remove files yourself in Google Drive if you need to."); },
        setSharing: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
        addEditor: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
        addViewer: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
        __item: item,
      };
      return api;
    }
    function createFileIn(parent, a, b, c) {
      mustWrite("createFile");
      let blob;
      if (a && a.__blob) blob = Object.assign({}, a.__blob);
      else if (typeof a === "string") blob = { name: a, contentType: c || MIME.PLAIN_TEXT, text: b === undefined ? "" : String(b) };
      else throw new ScriptError("The parameters don't match the method signature for DriveApp.createFile.");
      const item = { id: nextId(blob.contentType === MIME.PDF ? "pdf" : "file"), name: blob.name || "Untitled", mimeType: blob.contentType || MIME.PLAIN_TEXT, parent: parent.id, created: now(), updated: now(), description: "", blob: { text: blob.text, snapshot: blob.snapshot || null, source: blob.source || null, pages: blob.pages || 1 } };
      drv.items.push(item);
      T("DriveApp", "createFile", '"' + item.name + '" (' + item.mimeType + ") in " + parent.name + " → " + item.id);
      return fileObj(item);
    }
    const children = (parentId, pred) => drv.items.filter(i => live(i) && i.parent === parentId && pred(i));
    const isFolder = i => i.mimeType === MIME.FOLDER;
    function folderObj(item) {
      const api = {
        toString: () => "Folder",
        __item: item,
        getId: () => item.id,
        getName: () => item.name,
        setName: (n) => { mustWrite("Folder.setName"); canEdit(item); T("DriveApp", "Folder.setName", item.name + " → " + n); item.name = String(n); touch(item); return api; },
        getUrl: () => "virtual://drive/folders/" + item.id,
        getOwner: () => item.owner === null ? null : userObj(item.owner || LEARNER),
        getEditors: () => sharingList(item, "editors"),
        getViewers: () => sharingList(item, "viewers"),
        getSharingAccess: () => item.access || ACCESS.PRIVATE,
        getSharingPermission: () => item.permission || PERMISSION.NONE,
        moveTo: (folder) => { mustWrite("Folder.moveTo"); if (!folder || !folder.__item) throw new ScriptError("The parameters don't match the method signature for DriveApp.Folder.moveTo."); canEdit(item); let p = folder.__item; while (p) { if (p.id === item.id) throw new ScriptError("A folder cannot be moved into itself or one of its subfolders."); p = driveItem(st, p.parent); } T("DriveApp", "Folder.moveTo", item.name + " → " + folder.__item.name); item.parent = folder.__item.id; touch(item); return api; },
        searchFiles: (q) => iterator(search(null, false, q, item.id), fileObj),
        searchFolders: (q) => iterator(search(null, true, q, item.id), folderObj),
        getDescription: () => item.description || null,
        setDescription: (d) => { item.description = String(d); return api; },
        getDateCreated: () => new Date(item.created),
        getLastUpdated: () => new Date(item.updated),
        getParents: () => iterator([driveItem(st, item.parent)].filter(Boolean), folderObj),
        getFiles: () => iterator(children(item.id, i => !isFolder(i)), fileObj),
        getFilesByName: (n) => iterator(children(item.id, i => !isFolder(i) && i.name === n), fileObj),
        getFilesByType: (t) => iterator(children(item.id, i => i.mimeType === t), fileObj),
        getFolders: () => iterator(children(item.id, isFolder), folderObj),
        getFoldersByName: (n) => iterator(children(item.id, i => isFolder(i) && i.name === n), folderObj),
        createFolder: (n) => { mustWrite("Folder.createFolder"); canEdit(item); const f = { id: nextId("folder"), name: String(n), mimeType: MIME.FOLDER, parent: item.id, created: now(), updated: now(), description: "" }; drv.items.push(f); T("DriveApp", "Folder.createFolder", '"' + n + '" in ' + item.name + " → " + f.id); return folderObj(f); },
        createFile: (a, b, c) => createFileIn(item, a, b, c),
        setTrashed: () => { throw new ScriptError("Deleting folders is not simulated. The academy's applications never delete files."); },
        setSharing: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
        addEditor: () => { throw new ScriptError("Sharing is not simulated. The academy never changes permissions; share files yourself in Google Drive."); },
      };
      return api;
    }
    const all = (pred) => drv.items.filter(i => live(i) && i.id !== "root" && pred(i));
    const DriveApp = {
      getFileById: (id) => { const it = driveItem(st, String(id)); if (!live(it) || isFolder(it)) throw notFound(); T("DriveApp", "getFileById", it.name + " (" + it.id + ")"); return fileObj(it); },
      getFolderById: (id) => { const it = driveItem(st, String(id)); if (!live(it) || !isFolder(it)) throw notFound(); T("DriveApp", "getFolderById", it.name + " (" + it.id + ")"); return folderObj(it); },
      getRootFolder: () => folderObj(driveItem(st, "root")),
      createFile: (a, b, c) => createFileIn(driveItem(st, "root"), a, b, c),
      createFolder: (n) => folderObj(driveItem(st, "root")).createFolder(n),
      getFiles: () => iterator(all(i => !isFolder(i)), fileObj),
      getFilesByName: (n) => iterator(all(i => !isFolder(i) && i.name === n), fileObj),
      getFilesByType: (t) => iterator(all(i => i.mimeType === t), fileObj),
      getFolders: () => iterator(all(isFolder), folderObj),
      getFoldersByName: (n) => iterator(all(i => isFolder(i) && i.name === n), folderObj),
      searchFiles: (q) => iterator(search(null, false, q), fileObj),
      searchFolders: (q) => iterator(search(null, true, q), folderObj),
      Access: ACCESS,
      Permission: PERMISSION,
    };
    /* ---------- advanced Drive service (v3), a small documented subset */
    const apiErr = (call, msg) => new ScriptError("API call to drive.files." + call + " failed with error: " + msg);
    const fileResource = (it) => ({ kind: "drive#file", id: it.id, name: it.name, mimeType: it.mimeType, parents: it.parent ? [it.parent] : [], modifiedTime: new Date(it.updated).toISOString(), createdTime: new Date(it.created).toISOString(), size: it.size !== undefined ? String(it.size) : undefined });
    const Drive = {
      Files: {
        get: (fileId) => { const it = driveItem(st, String(fileId)); if (!live(it)) throw apiErr("get", "File not found: " + fileId + "."); T("Drive", "Files.get", it.name + " (" + it.id + ")"); return fileResource(it); },
        copy: (resource, fileId) => {
          mustWrite("Drive.Files.copy");
          const src = driveItem(st, String(fileId)); if (!live(src) || src.mimeType === MIME.FOLDER) throw apiErr("copy", "File not found: " + fileId + ".");
          const r = resource || {}; const target = r.mimeType || src.mimeType;
          const parentId = Array.isArray(r.parents) && r.parents.length ? String(r.parents[0]) : src.parent;
          const parent = driveItem(st, parentId); if (!live(parent) || parent.mimeType !== MIME.FOLDER) throw apiErr("copy", "File not found: " + parentId + ".");
          canEdit(parent);
          const copy = { id: nextId(target === MIME.GOOGLE_DOCS ? "doc" : target === MIME.GOOGLE_SHEETS ? "sheet" : "file"), name: r.name ? String(r.name) : "Copy of " + src.name, mimeType: target, parent: parent.id, created: now(), updated: now(), description: r.description || "" };
          if (target === src.mimeType) { if (src.doc) copy.doc = cloneDeep(src.doc); else if (src.table) copy.table = cloneDeep(src.table); else copy.blob = cloneDeep(src.blob); }
          else {
            if (!(CONVERSIONS[target] || []).includes(src.mimeType)) throw apiErr("copy", "Conversion from " + src.mimeType + " to " + target + " is not supported.");
            const text = String((src.blob || {}).text || "");
            if (target === MIME.GOOGLE_DOCS) copy.doc = { body: src.mimeType === MIME.PLAIN_TEXT ? text.split("\n").map(line => ({ t: "p", text: line, heading: "NORMAL" })) : parseDocSpec(src.mimeType === MIME.HTML ? text.replace(/<h1>(.*?)<\/h1>/g, "# $1").replace(/<li>(.*?)<\/li>/g, "- $1").replace(/<[^>]+>/g, "") : text), header: null, footer: null };
            else copy.table = parseCsv(text);
          }
          drv.items.push(copy);
          T("Drive", "Files.copy", src.name + (target !== src.mimeType ? " → converted to " + target : "") + " → \"" + copy.name + "\" in " + parent.name + " (" + copy.id + ")");
          return fileResource(copy);
        },
      },
    };
    const newBlob = (data, type, name) => blobObj({ text: data === undefined || data === null ? "" : (Array.isArray(data) ? data.map(n => String.fromCharCode(n & 255)).join("") : String(data)), contentType: type || MIME.PLAIN_TEXT, name: name || null });
    return { DocumentApp, DriveApp, MimeType: Object.assign({}, MIME), newBlob, Drive, blobObj };
  }

  /* ----------------------------------------------------------- runtime */
  function createRuntime(st, opts) {
    opts = opts || {};
    const readOnly = !!opts.readOnly; // custom function context
    const trace = [];
    const logs = [];
    const ui = { alerts: [], toasts: [], prompts: [], html: null };
    const T = (svc, call, detail) => { if (trace.length < 600) trace.push({ svc, call, detail: detail === undefined ? "" : String(detail) }); };
    const tz = st.spreadsheet.tz;
    const deny = (method) => { throw new ScriptError("You do not have permission to call " + method + ". Custom functions cannot use set*() methods or services that need authorization."); };

    function writeValue(sh, r, c, v) {
      const key = r + "," + c;
      delete sh.spill[key];
      if (typeof v === "string" && v.startsWith("=")) { sh.formulas[key] = v; putCell(sh, r, c, ""); return; }
      delete sh.formulas[key];
      if (v === null || v === undefined) v = "";
      else if (!(v instanceof Date) && typeof v === "object") v = String(v);
      putCell(sh, r, c, v instanceof Date ? new Date(v.getTime()) : v);
    }

    function rangeObj(sh, r, c, nr, nc) {
      if (nr < 1) throw new ScriptError("The number of rows in the range must be at least 1.");
      if (nc < 1) throw new ScriptError("The number of columns in the range must be at least 1.");
      if (r < 1 || c < 1) throw new ScriptError("The starting row and column of the range must be at least 1.");
      const label = () => a1(r, c) + (nr > 1 || nc > 1 ? ":" + a1(r + nr - 1, c + nc - 1) : "");
      const grid = fn => { const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push(fn(r + i, c + j)); out.push(row); } return out; };
      const fmt = (rr, cc) => sh.formats[rr + "," + cc] || (sh.formats[rr + "," + cc] = {});
      const eachFmt = (k, v) => { if (readOnly) deny("Range.set" + k); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) fmt(r + i, c + j)[k] = v; };
      const api = {
        toString: () => "Range",
        getA1Notation: () => label(),
        getRow: () => r, getColumn: () => c, getLastRow: () => r + nr - 1, getLastColumn: () => c + nc - 1,
        getNumRows: () => nr, getNumColumns: () => nc, getSheet: () => sheetObj(sh),
        getValues: () => { const v = grid((a, b) => cloneDeep(getCell(sh, a, b))); T("Range", "getValues", sh.name + "!" + label() + " → " + nr + "×" + nc); return v; },
        getValue: () => { T("Range", "getValue", sh.name + "!" + a1(r, c)); return cloneDeep(getCell(sh, r, c)); },
        getDisplayValues: () => { T("Range", "getDisplayValues", sh.name + "!" + label()); return grid((a, b) => displayCell(getCell(sh, a, b), (sh.formats[a + "," + b] || {}).numberFormat, tz)); },
        getDisplayValue: () => displayCell(getCell(sh, r, c), (sh.formats[r + "," + c] || {}).numberFormat, tz),
        getFormulas: () => grid((a, b) => sh.formulas[a + "," + b] || ""),
        getFormula: () => sh.formulas[r + "," + c] || "",
        setValues: (values) => {
          if (readOnly) deny("Range.setValues");
          if (!Array.isArray(values) || values.some(row => !Array.isArray(row))) throw new ScriptError("The parameters (" + typeof values + ") don't match the method signature for SpreadsheetApp.Range.setValues.");
          if (values.length !== nr) throw new ScriptError("The number of rows in the data does not match the number of rows in the range. The data has " + values.length + " but the range has " + nr + ".");
          values.forEach(row => { if (row.length !== nc) throw new ScriptError("The number of columns in the data does not match the number of columns in the range. The data has " + row.length + " but the range has " + nc + "."); });
          values.forEach((row, i) => row.forEach((v, j) => writeValue(sh, r + i, c + j, v)));
          T("Range", "setValues", sh.name + "!" + label() + " ← " + nr + "×" + nc);
          return api;
        },
        setValue: (v) => { if (readOnly) deny("Range.setValue"); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) writeValue(sh, r + i, c + j, v); T("Range", "setValue", sh.name + "!" + label() + " ← " + displayCell(v, null, tz)); return api; },
        setFormula: (f) => { if (readOnly) deny("Range.setFormula"); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) writeValue(sh, r + i, c + j, String(f).startsWith("=") ? String(f) : "=" + f); T("Range", "setFormula", sh.name + "!" + label() + " ← " + f); return api; },
        setFormulas: (fs) => { if (readOnly) deny("Range.setFormulas"); fs.forEach((row, i) => row.forEach((f, j) => writeValue(sh, r + i, c + j, f))); T("Range", "setFormulas", sh.name + "!" + label()); return api; },
        clearContent: () => { if (readOnly) deny("Range.clearContent"); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) writeValue(sh, r + i, c + j, ""); T("Range", "clearContent", sh.name + "!" + label()); return api; },
        clear: () => { if (readOnly) deny("Range.clear"); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { writeValue(sh, r + i, c + j, ""); delete sh.formats[(r + i) + "," + (c + j)]; delete sh.notes[(r + i) + "," + (c + j)]; } T("Range", "clear", sh.name + "!" + label()); return api; },
        clearFormat: () => { if (readOnly) deny("Range.clearFormat"); for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) delete sh.formats[(r + i) + "," + (c + j)]; return api; },
        offset: (dr, dc, nr2, nc2) => rangeObj(sh, r + dr, c + dc, nr2 === undefined ? nr : nr2, nc2 === undefined ? nc : nc2),
        setBackground: (col) => { eachFmt("background", col); T("Range", "setBackground", sh.name + "!" + label() + " " + col); return api; },
        setBackgrounds: (cols) => { if (readOnly) deny("Range.setBackgrounds"); if (!Array.isArray(cols) || cols.some(row => !Array.isArray(row))) throw new ScriptError("The parameters (String[]) don't match the method signature for SpreadsheetApp.Range.setBackgrounds."); if (cols.length !== nr) throw new ScriptError("The number of rows in the data does not match the number of rows in the range. The data has " + cols.length + " but the range has " + nr + "."); cols.forEach((row, i) => row.forEach((col, j) => { fmt(r + i, c + j).background = col; })); T("Range", "setBackgrounds", sh.name + "!" + label()); return api; },
        getBackground: () => (sh.formats[r + "," + c] || {}).background || "#ffffff",
        setFontWeight: (w) => { eachFmt("fontWeight", w); T("Range", "setFontWeight", sh.name + "!" + label() + " " + w); return api; },
        setFontColor: (col) => { eachFmt("fontColor", col); return api; },
        setFontStyle: (s) => { eachFmt("fontStyle", s); return api; },
        setNumberFormat: (f) => { eachFmt("numberFormat", f); T("Range", "setNumberFormat", sh.name + "!" + label() + " " + f); return api; },
        setHorizontalAlignment: (a) => { eachFmt("align", a); return api; },
        setWrap: () => api,
        setNote: (n) => { if (readOnly) deny("Range.setNote"); sh.notes[r + "," + c] = String(n); return api; },
        getNote: () => sh.notes[r + "," + c] || "",
      };
      return api;
    }

    function resolveA1(sh, ref) {
      const clean = String(ref).includes("!") ? String(ref).split("!")[1] : String(ref);
      const [p, q] = clean.split(":");
      const s = parseA1Cell(p);
      if (!s) {
        const colOnly = /^([A-Z]{1,3})$/i.exec(p);
        if (colOnly && q && /^[A-Z]{1,3}$/i.test(q)) { const c1 = colNumber(p), c2 = colNumber(q); return rangeObj(sh, 1, c1, Math.max(lastRow(sh), 1), c2 - c1 + 1); }
        throw new ScriptError("Range not found");
      }
      const e = q ? parseA1Cell(q) : s;
      if (!e) throw new ScriptError("Range not found");
      return rangeObj(sh, Math.min(s.r, e.r), Math.min(s.c, e.c), Math.abs(e.r - s.r) + 1, Math.abs(e.c - s.c) + 1);
    }

    const sheetCache = new Map();
    function sheetObj(sh) {
      if (sheetCache.has(sh)) return sheetCache.get(sh);
      const api = {
        toString: () => "Sheet",
        getName: () => sh.name,
        setName: (n) => { if (readOnly) deny("Sheet.setName"); if (getSheet(st, n) && getSheet(st, n) !== sh) throw new ScriptError('A sheet with the name "' + n + '" already exists. Please enter another name.'); T("Sheet", "setName", sh.name + " → " + n); sh.name = String(n); return api; },
        getIndex: () => st.spreadsheet.sheets.indexOf(sh) + 1,
        getParent: () => SS,
        getRange: (a, b, c, d) => {
          if (typeof a === "string") return resolveA1(sh, a);
          if (typeof a !== "number" || (b !== undefined && typeof b !== "number")) throw new ScriptError("The parameters (" + [a, b, c, d].filter(x => x !== undefined).map(x => typeof x).join(",") + ") don't match the method signature for SpreadsheetApp.Sheet.getRange.");
          return rangeObj(sh, a, b === undefined ? 1 : b, c === undefined ? 1 : c, d === undefined ? 1 : d);
        },
        getDataRange: () => { const R = Math.max(lastRow(sh), 1), C = Math.max(lastCol(sh), 1); T("Sheet", "getDataRange", sh.name + " → " + a1(1, 1) + ":" + a1(R, C)); return rangeObj(sh, 1, 1, R, C); },
        getLastRow: () => lastRow(sh),
        getLastColumn: () => lastCol(sh),
        getMaxRows: () => Math.max(1000, lastRow(sh)),
        getMaxColumns: () => Math.max(26, lastCol(sh)),
        clear: () => { if (readOnly) deny("Sheet.clear"); sh.values = []; sh.formulas = {}; sh.formats = {}; sh.notes = {}; sh.spill = {}; T("Sheet", "clear", sh.name); return api; },
        clearContents: () => { if (readOnly) deny("Sheet.clearContents"); sh.values = []; sh.formulas = {}; sh.spill = {}; T("Sheet", "clearContents", sh.name + " (all cell contents removed, formats kept)"); return api; },
        clearFormats: () => { if (readOnly) deny("Sheet.clearFormats"); sh.formats = {}; T("Sheet", "clearFormats", sh.name); return api; },
        appendRow: (row) => { if (readOnly) deny("Sheet.appendRow"); if (!Array.isArray(row)) throw new ScriptError("The parameters (" + typeof row + ") don't match the method signature for SpreadsheetApp.Sheet.appendRow."); const r = lastRow(sh) + 1; row.forEach((v, i) => writeValue(sh, r, i + 1, v)); T("Sheet", "appendRow", sh.name + " row " + r); return api; },
        deleteRow: (r) => { if (readOnly) deny("Sheet.deleteRow"); sh.values.splice(r - 1, 1); shiftKeys(sh, r, -1); T("Sheet", "deleteRow", sh.name + " row " + r); return api; },
        deleteRows: (r, n) => { if (readOnly) deny("Sheet.deleteRows"); sh.values.splice(r - 1, n); shiftKeys(sh, r, -n); T("Sheet", "deleteRows", sh.name + " rows " + r + "–" + (r + n - 1)); return api; },
        insertRowAfter: (r) => { if (readOnly) deny("Sheet.insertRowAfter"); while (sh.values.length < r) sh.values.push([]); sh.values.splice(r, 0, []); shiftKeys(sh, r + 1, 1); return api; },
        setFrozenRows: (n) => { if (readOnly) deny("Sheet.setFrozenRows"); sh.frozen = n; T("Sheet", "setFrozenRows", sh.name + " " + n); return api; },
        getFrozenRows: () => sh.frozen || 0,
        activate: () => { st.spreadsheet.active = sh.name; return api; },
        autoResizeColumns: () => { T("Sheet", "autoResizeColumns", sh.name + " (visual only)"); return api; },
        setColumnWidth: () => api,
      };
      sheetCache.set(sh, api);
      return api;
    }
    function shiftKeys(sh, fromRow, delta) {
      ["formulas", "formats", "notes"].forEach(k => {
        const next = {};
        Object.entries(sh[k]).forEach(([key, v]) => { const [r, c] = key.split(",").map(Number); if (r >= fromRow) { if (delta < 0 && r < fromRow - delta) return; next[(r + delta) + "," + c] = v; } else next[key] = v; });
        sh[k] = next;
      });
    }

    const SS = {
      toString: () => "Spreadsheet",
      getName: () => st.spreadsheet.name,
      getId: () => st.spreadsheet.id,
      getUrl: () => "virtual://spreadsheet/" + st.spreadsheet.id,
      getSpreadsheetTimeZone: () => tz,
      getSheetByName: (name) => { const sh = getSheet(st, String(name)); T("Spreadsheet", "getSheetByName", '"' + name + '" → ' + (sh ? "Sheet" : "null")); return sh ? sheetObj(sh) : null; },
      getSheets: () => st.spreadsheet.sheets.map(sheetObj),
      getActiveSheet: () => { const sh = getSheet(st, st.spreadsheet.active) || st.spreadsheet.sheets[0]; return sheetObj(sh); },
      setActiveSheet: (s) => { st.spreadsheet.active = s.getName(); return s; },
      insertSheet: (name, index) => {
        if (readOnly) deny("Spreadsheet.insertSheet");
        let n = name;
        if (n === undefined || typeof n === "number") { index = typeof n === "number" ? n : undefined; let i = st.spreadsheet.sheets.length + 1; while (getSheet(st, "Sheet" + i)) i++; n = "Sheet" + i; }
        n = String(n);
        if (getSheet(st, n)) throw new ScriptError('A sheet with the name "' + n + '" already exists. Please enter another name.');
        const sh = newSheet(n, [], tz);
        if (typeof index === "number") st.spreadsheet.sheets.splice(index, 0, sh); else st.spreadsheet.sheets.push(sh);
        st.spreadsheet.active = n;
        T("Spreadsheet", "insertSheet", '"' + n + '" created');
        return sheetObj(sh);
      },
      deleteSheet: (s) => { if (readOnly) deny("Spreadsheet.deleteSheet"); const sh = getSheet(st, s.getName()); if (!sh) throw new ScriptError("Sheet not found."); if (st.spreadsheet.sheets.length === 1) throw new ScriptError("You can't remove all the sheets in a document."); st.spreadsheet.sheets.splice(st.spreadsheet.sheets.indexOf(sh), 1); if (st.spreadsheet.active === sh.name) st.spreadsheet.active = st.spreadsheet.sheets[0].name; T("Spreadsheet", "deleteSheet", sh.name); },
      getRange: (ref) => { const s = String(ref); if (!s.includes("!")) return SS.getActiveSheet().getRange(s); const name = s.split("!")[0].replace(/^'|'$/g, ""); const sh = getSheet(st, name); if (!sh) throw new ScriptError("Range not found"); return resolveA1(sh, s); },
      toast: (msg, title) => { if (readOnly) deny("Spreadsheet.toast"); ui.toasts.push({ title: title ? String(title) : "", message: String(msg) }); T("Spreadsheet", "toast", (title ? title + ": " : "") + msg); },
    };

    const Button = { OK: "OK", CANCEL: "CANCEL", YES: "YES", NO: "NO", CLOSE: "CLOSE" };
    const ButtonSet = { OK: "OK", OK_CANCEL: "OK_CANCEL", YES_NO: "YES_NO", YES_NO_CANCEL: "YES_NO_CANCEL" };
    const Ui = {
      Button, ButtonSet,
      createMenu: (name) => {
        const menu = { name: String(name), items: [] };
        const m = {
          addItem: (label, fn) => { menu.items.push({ label: String(label), fn: String(fn) }); return m; },
          addSeparator: () => { menu.items.push({ separator: true }); return m; },
          addSubMenu: (sub) => { (sub.__items || []).forEach(i => menu.items.push(i.separator ? i : Object.assign({}, i, { sub: sub.__name }))); return m; },
          addToUi: () => { st.menus = st.menus.filter(x => x.name !== menu.name); st.menus.push(menu); T("Ui", "createMenu().addToUi", menu.name + ": " + menu.items.filter(i => !i.separator).map(i => i.label).join(", ")); },
          __items: menu.items,
          __name: menu.name,
        };
        return m;
      },
      alert: (a, b, c) => {
        const title = b === undefined || (typeof b === "string" && ButtonSet[b]) ? "" : String(a);
        const message = title ? String(b) : String(a);
        const buttons = title ? c : b;
        const answer = (opts.alertResponses || []).shift() || (buttons === "YES_NO" ? "YES" : "OK");
        ui.alerts.push({ title, message, buttons: buttons || "OK", answer });
        T("Ui", "alert", (title ? title + ": " : "") + message + " → " + answer + " (simulated click)");
        return answer;
      },
      prompt: (a, b, c) => {
        const answer = (opts.promptResponses || []).shift();
        const text = answer === undefined || answer === null ? "" : String(answer);
        ui.prompts.push({ message: String(b && !ButtonSet[b] ? b : a), answer: text });
        T("Ui", "prompt", String(a) + " → " + JSON.stringify(text) + " (simulated input)");
        return { getResponseText: () => text, getSelectedButton: () => (answer === null ? "CANCEL" : "OK") };
      },
      showSidebar: (out) => { const o = htmlOf(out, "showSidebar"); ui.html = { kind: "sidebar", title: o.title || "Apps Script application", html: o.content, width: 300 }; T("Ui", "showSidebar", ui.html.title + " (simulated sidebar)"); },
      showModalDialog: (out, title) => { const o = htmlOf(out, "showModalDialog"); ui.html = { kind: "dialog", modal: true, title: String(title === undefined ? o.title : title), html: o.content, width: o.width || 600, height: o.height || 400 }; T("Ui", "showModalDialog", ui.html.title + " (simulated dialog)"); },
      showModelessDialog: (out, title) => { const o = htmlOf(out, "showModelessDialog"); ui.html = { kind: "dialog", modal: false, title: String(title === undefined ? o.title : title), html: o.content, width: o.width || 600, height: o.height || 400 }; T("Ui", "showModelessDialog", ui.html.title + " (simulated dialog)"); },
    };

    const SpreadsheetApp = {
      getActiveSpreadsheet: () => { T("SpreadsheetApp", "getActiveSpreadsheet", st.spreadsheet.name); return SS; },
      getActive: () => { T("SpreadsheetApp", "getActive", st.spreadsheet.name); return SS; },
      getActiveSheet: () => SS.getActiveSheet(),
      getUi: () => { if (readOnly) deny("SpreadsheetApp.getUi"); return Ui; },
      flush: () => { T("SpreadsheetApp", "flush", "pending changes applied"); },
      openById: (id) => { if (readOnly) throw new ScriptError("You do not have permission to call SpreadsheetApp.openById."); if (String(id) === st.spreadsheet.id) { T("SpreadsheetApp", "openById", st.spreadsheet.name + " (" + id + ")"); return SS; } throw new ScriptError("openById: the virtual Workspace has one spreadsheet, with the ID " + st.spreadsheet.id + ". No spreadsheet has the ID " + id + "."); },
    };

    const propStore = (bag, label) => ({
      getProperty: (k) => { const v = Object.prototype.hasOwnProperty.call(bag, k) ? bag[k] : null; T("PropertiesService", label + ".getProperty", k + " → " + (v === null ? "null" : JSON.stringify(v))); return v; },
      setProperty: (k, v) => { if (readOnly && label !== "ScriptProperties") deny(label + ".setProperty"); bag[k] = String(v); T("PropertiesService", label + ".setProperty", k); return propStore(bag, label); },
      getProperties: () => Object.assign({}, bag),
      setProperties: (o) => { Object.keys(o).forEach(k => { bag[k] = String(o[k]); }); T("PropertiesService", label + ".setProperties", Object.keys(o).join(", ")); return propStore(bag, label); },
      deleteProperty: (k) => { delete bag[k]; return propStore(bag, label); },
      deleteAllProperties: () => { Object.keys(bag).forEach(k => delete bag[k]); return propStore(bag, label); },
      getKeys: () => Object.keys(bag),
    });
    const PropertiesService = {
      getScriptProperties: () => propStore(st.props.script, "ScriptProperties"),
      getUserProperties: () => propStore(st.props.user, "UserProperties"),
      getDocumentProperties: () => propStore(st.props.document, "DocumentProperties"),
    };
    const cacheObj = (label) => ({
      get: (k) => { let e = st.cache[label + ":" + k]; if (e && e.exp && Date.parse(st.clock) >= e.exp) { delete st.cache[label + ":" + k]; e = null; } T("CacheService", label + ".get", k + (e ? " → hit" : " → miss")); return e ? e.v : null; },
      put: (k, v, s) => { const sec = Math.min(s || 600, 21600); const val = String(v); if (val.length > 100 * 1024) throw new ScriptError("Argument too large: value"); st.cache[label + ":" + k] = { v: val, ttl: sec, exp: Date.parse(st.clock) + sec * 1000 }; T("CacheService", label + ".put", k + " (" + sec + " s)"); },
      remove: (k) => { delete st.cache[label + ":" + k]; },
      getAll: (ks) => { const o = {}; const now = Date.parse(st.clock); ks.forEach(k => { const e = st.cache[label + ":" + k]; if (e && !(e.exp && now >= e.exp)) o[k] = e.v; }); return o; },
      putAll: (o, s) => { const sec = Math.min(s || 600, 21600); Object.keys(o).forEach(k => { st.cache[label + ":" + k] = { v: String(o[k]), ttl: sec, exp: Date.parse(st.clock) + sec * 1000 }; }); },
      removeAll: (ks) => { ks.forEach(k => delete st.cache[label + ":" + k]); },
    });
    const CacheService = { getScriptCache: () => cacheObj("script"), getUserCache: () => cacheObj("user"), getDocumentCache: () => cacheObj("document") };
    const lockObj = (kind) => { let held = false; return { waitLock: (ms) => { held = true; T("LockService", kind + ".waitLock", ms + " ms → acquired (single-user simulation)"); }, tryLock: () => { held = true; T("LockService", kind + ".tryLock", "acquired"); return true; }, releaseLock: () => { held = false; T("LockService", kind + ".releaseLock", "released"); }, hasLock: () => held }; };
    const LockService = { getScriptLock: () => lockObj("ScriptLock"), getDocumentLock: () => lockObj("DocumentLock"), getUserLock: () => lockObj("UserLock") };
    const Utilities = {
      formatDate: (d, z, p) => formatDate(d, z, p),
      getUuid: () => "00000000-0000-4000-8000-" + String(st.seq++).padStart(12, "0"),
      sleep: (ms) => { T("Utilities", "sleep", ms + " ms (not actually waited in the simulator)"); },
      formatString: (tpl, ...args) => { let i = 0; return String(tpl).replace(/%[sdf]/g, () => String(args[i++])); },
      parseCsv: (text, delim) => parseCsv(String(text), delim),
      base64Encode: (v) => { const t = Array.isArray(v) ? String.fromCharCode(...v.map(b => (b + 256) % 256)) : unescape(encodeURIComponent(String(v))); return btoa(t); },
      base64Decode: (v) => Array.from(atob(String(v))).map(c => { const b = c.charCodeAt(0); return b > 127 ? b - 256 : b; }),
    };
    const Session = {
      getScriptTimeZone: () => tz,
      getActiveUser: () => ({ getEmail: () => String(opts.user || st.activeUser || "learner@example.com") }),
      getEffectiveUser: () => ({ getEmail: () => "learner@example.com" }),
    };
    const docs = createDocsRuntime(st, T, readOnly, deny);
    Utilities.newBlob = docs.newBlob;
    const gmail = createGmailRuntime(st, T, readOnly, deny, docs);
    const fct = createFctRuntime(st, T, readOnly, deny, docs);
    function fmtLog(v) {
      if (v instanceof Error) return v.message;
      if (v instanceof Date) return v.toISOString();
      if (v instanceof Map) return "Map(" + v.size + ") " + JSON.stringify(Array.from(v.entries()));
      if (v instanceof Set) return "Set(" + v.size + ") " + JSON.stringify(Array.from(v));
      if (v && typeof v === "object") { try { return JSON.stringify(v); } catch (e) { return String(v); } }
      return String(v);
    }
    const Logger = { log: (...a) => { let m; if (typeof a[0] === "string" && a.length > 1 && /%s|%d/.test(a[0])) { let i = 1; m = a[0].replace(/%[sd]/g, () => fmtLog(a[i++])); } else m = a.map(fmtLog).join(" "); logs.push({ level: "info", text: m }); T("Logger", "log", m); return Logger; } };
    const out = (level) => (...a) => { const m = a.map(fmtLog).join(" "); logs.push({ level, text: m }); T("console", level, m); };
    const consoleShim = { log: out("info"), info: out("info"), warn: out("warn"), error: out("error") };

    const clockMs = Date.parse(st.clock);
    const RealDate = Date;
    class VDate extends RealDate {
      // new Date(y, m, d, …) uses the script time zone, as in Apps Script, not the computer's own zone.
      constructor(...a) {
        if (a.length === 0) super(clockMs);
        else if (a.length >= 2 && a.every(x => typeof x === "number")) { const base = zonedDate(a[0], a[1] + 1, a[2] === undefined ? 1 : a[2], tz, a[3] || 0, a[4] || 0); super(base.getTime() + (a[5] || 0) * 1000 + (a[6] || 0)); }
        else super(...a);
      }
      static now() { return clockMs; }
      // Dates read from cells are created outside the script, so instanceof must accept any Date, as in Apps Script.
      static [Symbol.hasInstance](v) { return v instanceof RealDate; }
    }

    const html = createHtmlRuntime(opts, T);
    const net = createHttpRuntime(st, T);
    const htmlOf = html.htmlOf;
    const services = { CardService: createCardRuntime(T), HtmlService: html.HtmlService, SpreadsheetApp, PropertiesService, CacheService, LockService, Utilities, Session, Logger, console: consoleShim, Date: VDate, DocumentApp: docs.DocumentApp, DriveApp: docs.DriveApp, MimeType: docs.MimeType, Drive: docs.Drive, GmailApp: gmail.GmailApp, FormApp: fct.FormApp, CalendarApp: fct.CalendarApp, Tasks: fct.Tasks, UrlFetchApp: net.UrlFetchApp };
    NOT_SIMULATED.forEach(name => {
      services[name] = new Proxy({}, { get: (t, p) => { if (p === Symbol.toPrimitive || p === "toString") return () => name; throw new ScriptError(name + " is not simulated in this build of the virtual Workspace. This build simulates Google Sheets, Docs, Drive (including a subset of the advanced Drive service), Gmail (a fictional mailbox; nothing is sent), Forms, Calendar (no invitations are sent), the Tasks advanced service, HtmlService (sidebars, dialogs and web apps), CardService (cards as data) and UrlFetchApp (prepared responses only; nothing is sent). Use the real Workspace installation guide to run code that calls " + name + "." + String(p) + "()."); } });
    });
    services.ScriptApp = new Proxy({}, { get: (t, p) => {
      if (p === Symbol.toPrimitive || p === "toString") return () => "ScriptApp";
      if (p === "getService") return () => ({ getUrl: () => { T("ScriptApp", "getService().getUrl", WEBAPP_URL); return WEBAPP_URL; } });
      if (p in net.ScriptAppExtra) return net.ScriptAppExtra[p];
      throw new ScriptError("ScriptApp." + String(p) + " is not simulated in this build of the virtual Workspace. Simulated: getService().getUrl(), newTrigger(), getProjectTriggers() and deleteTrigger() (triggers are recorded, never run).");
    } });
    return { services, trace, logs, ui, sheetObj, SS, html };
  }

  /* ------------------------------------------- UrlFetchApp and triggers (simulated) */
  // UrlFetchApp never contacts the internet here. Each request is matched against the
  // lesson's prepared response fixtures (dataset "http") and recorded in st.http.requests,
  // which the Requests tab shows. Triggers are recorded in st.triggers and never fire.
  function newHttp(list) {
    const fixtures = (list || []).map((f, i) => Object.assign({ id: "fx" + (i + 1) }, f));
    return { fixtures, requests: [], calls: {} };
  }
  function httpBody(b) { return b === undefined || b === null ? "" : typeof b === "string" ? b : JSON.stringify(b, null, 2); }
  function fixtureFor(http, method, url, payload) {
    // A fixture may also require text in the request body (payloadIncludes: string or list); such fixtures are tried first.
    const body = String(payload || "");
    const pok = (f) => !f.payloadIncludes || [].concat(f.payloadIncludes).every(t => body.includes(t));
    const all = http.fixtures.filter(f => (f.method || "GET").toUpperCase() === method && pok(f));
    const ordered = all.filter(f => f.payloadIncludes).concat(all.filter(f => !f.payloadIncludes));
    const pick = (list) => list.find(f => f.url === url)
      || list.find(f => f.url.indexOf("?") < 0 && !/\*$/.test(f.url) && f.url === base && qok(f))
      || list.filter(f => /\*$/.test(f.url) && url.startsWith(f.url.slice(0, -1))).sort((a, b) => b.url.length - a.url.length)[0];
    const qi = url.indexOf("?"), base = qi < 0 ? url : url.slice(0, qi);
    const params = {}; if (qi >= 0) url.slice(qi + 1).split("&").filter(Boolean).forEach(p => { const i = p.indexOf("="); try { params[decodeURIComponent(i < 0 ? p : p.slice(0, i))] = decodeURIComponent((i < 0 ? "" : p.slice(i + 1)).replace(/\+/g, " ")); } catch (e) { params[p] = ""; } });
    const qok = (f) => !f.query || Object.keys(f.query).every(k => params[k] === String(f.query[k]));
    return pick(ordered.filter(f => f.payloadIncludes)) || pick(ordered) || null;
  }
  function maskUrl(u) { return String(u).replace(/([?&](?:key|apikey|api_key|access_key|token|appid)=)[^&#]*/gi, "$1•••"); }
  function maskHeaders(hs) { const o = {}; Object.keys(hs || {}).forEach(k => { o[k] = /^(authorization|x-api-key|api-key|x-goog-api-key)$/i.test(k) ? String(hs[k]).replace(/^(\w+\s)?.*$/, (m, p) => (p || "") + "•••") : String(hs[k]); }); return o; }
  function createHttpRuntime(st, T) {
    const httpOf = () => { if (!st.http) st.http = newHttp([]); return st.http; };
    const VALID_MIN = [1, 5, 10, 15, 30], VALID_HOURS = [1, 2, 4, 6, 8, 12];
    function request(url, params) {
      params = params || {};
      if (typeof url !== "string" || !/^https?:\/\//i.test(url)) throw new ScriptError("Invalid argument: " + url);
      const method = String(params.method || "get").toUpperCase();
      const headers = Object.assign({}, params.headers || {});
      let payload = params.payload;
      if (payload !== undefined && payload !== null && typeof payload === "object") payload = Object.keys(payload).map(k => encodeURIComponent(k) + "=" + encodeURIComponent(payload[k])).join("&");
      return { url, method, headers, contentType: params.contentType || (payload !== undefined ? "application/x-www-form-urlencoded" : undefined), payload: payload === undefined ? "" : String(payload), muteHttpExceptions: !!params.muteHttpExceptions, followRedirects: params.followRedirects !== false };
    }
    function response(code, headers, text) {
      const hs = Object.assign({}, headers || {});
      const api = {
        getResponseCode: () => code,
        getContentText: () => text,
        getHeaders: () => Object.assign({}, hs),
        getAllHeaders: () => Object.assign({}, hs),
        getContent: () => Array.from(new TextEncoder().encode(text)).map(b => (b > 127 ? b - 256 : b)),
        getBlob: () => ({ getDataAsString: () => text, getContentType: () => hs["Content-Type"] || "text/plain", getName: () => null, getBytes: () => api.getContent(), toString: () => "Blob" }),
        getAs: () => api.getBlob(),
        toString: () => "HTTPResponse",
      };
      return api;
    }
    function send(url, params) {
      const http = httpOf(), rq = request(url, params);
      const f = fixtureFor(http, rq.method, rq.url, rq.payload);
      let r;
      if (f) {
        const n = http.calls[f.id] || 0; http.calls[f.id] = n + 1;
        r = f.sequence ? f.sequence[Math.min(n, f.sequence.length - 1)] : f;
      }
      const rec = { n: http.requests.length + 1, method: rq.method, url: maskUrl(rq.url), headers: maskHeaders(rq.headers), payload: rq.payload ? String(rq.payload).slice(0, 6000) : "", fixture: f ? f.id : null, status: r ? (r.status || 200) : null };
      http.requests.push(rec);
      if (!r || r.unreachable) {
        rec.status = "unavailable";
        T("UrlFetchApp", "fetch", rq.method + " " + rec.url + " → no prepared response (address unavailable)");
        throw new ScriptError("Address unavailable: " + rec.url + " (the simulator has no prepared response for this address and never contacts the internet)");
      }
      const code = r.status || 200;
      const text = httpBody(r.body);
      const headers = Object.assign({ "Content-Type": r.contentType || (typeof r.body === "object" && r.body !== null ? "application/json; charset=utf-8" : "text/plain; charset=utf-8") }, r.headers || {});
      T("UrlFetchApp", "fetch", rq.method + " " + rec.url + " → " + code + " (prepared response " + f.id + ")");
      if (code >= 400 && !rq.muteHttpExceptions) throw new ScriptError("Request failed for " + rec.url + " returned code " + code + ". Truncated server response: " + text.slice(0, 100) + (text.length > 100 ? "... " : " ") + "(use muteHttpExceptions option to examine full response)");
      return response(code, headers, text);
    }
    const UrlFetchApp = {
      fetch: (url, params) => send(url, params),
      fetchAll: (reqs) => { if (!Array.isArray(reqs)) throw new ScriptError("Invalid argument: requests"); T("UrlFetchApp", "fetchAll", reqs.length + " request(s)"); return reqs.map(q => typeof q === "string" ? send(q) : send(q.url, q)); },
      getRequest: (url, params) => { const rq = request(url, params); T("UrlFetchApp", "getRequest", rq.method + " " + maskUrl(url) + " (not sent)"); return { url: rq.url, method: rq.method.toLowerCase(), headers: rq.headers, payload: rq.payload, contentType: rq.contentType, muteHttpExceptions: rq.muteHttpExceptions, followRedirects: rq.followRedirects }; },
      toString: () => "UrlFetchApp",
    };
    const trigOf = () => { if (!st.triggers) st.triggers = []; return st.triggers; };
    const EventType = { CLOCK: "CLOCK", ON_OPEN: "ON_OPEN", ON_EDIT: "ON_EDIT", ON_CHANGE: "ON_CHANGE", ON_FORM_SUBMIT: "ON_FORM_SUBMIT" };
    const TriggerSource = { CLOCK: "CLOCK", SPREADSHEETS: "SPREADSHEETS", FORMS: "FORMS", CALENDAR: "CALENDAR", DOCUMENTS: "DOCUMENTS" };
    const trigObj = (t) => ({ getHandlerFunction: () => t.fn, getUniqueId: () => t.id, getEventType: () => t.type, getTriggerSource: () => t.source, getTriggerSourceId: () => t.sourceId || null, toString: () => "Trigger" });
    function builder(fn) {
      if (typeof fn !== "string" || !fn) throw new ScriptError("Invalid argument: functionName");
      const t = { fn, type: null, source: null, every: null, atHour: null };
      const finish = () => { if (!t.type) throw new ScriptError("Trigger type not set: call timeBased(), forSpreadsheet(…) or forForm(…) first."); if (t.type === "CLOCK" && !t.every && !t.at) throw new ScriptError("A time-based trigger needs a schedule such as everyHours(1) or everyDays(1)."); const list = trigOf(); if (list.length >= 20) throw new ScriptError("This script has too many triggers. Triggers must be deleted from the script before more can be added."); t.id = "trigger-" + String(st.seq++).padStart(4, "0"); list.push(t); T("ScriptApp", "newTrigger(" + fn + ").create", (t.every || t.type) + " (recorded; the simulator never runs triggers)"); return trigObj(t); };
      const clock = {
        everyMinutes: (n) => { if (!VALID_MIN.includes(n)) throw new ScriptError("Invalid argument: minutes. Use 1, 5, 10, 15 or 30."); t.every = "every " + n + " minute" + (n > 1 ? "s" : ""); return clock; },
        everyHours: (n) => { if (!VALID_HOURS.includes(n)) throw new ScriptError("Invalid argument: hours. Use 1, 2, 4, 6, 8 or 12."); t.every = "every " + n + " hour" + (n > 1 ? "s" : ""); return clock; },
        everyDays: (n) => { t.every = "every " + n + " day" + (n > 1 ? "s" : ""); return clock; },
        everyWeeks: (n) => { t.every = "every " + n + " week" + (n > 1 ? "s" : ""); return clock; },
        atHour: (h) => { t.atHour = h; t.every = (t.every || "") + " at about " + String(h).padStart(2, "0") + ":00"; return clock; },
        nearMinute: () => clock, onWeekDay: (d) => { t.every = (t.every || "") + " on " + String(d); return clock; }, inTimezone: () => clock,
        after: (ms) => { t.at = "once, after " + ms + " ms"; t.every = t.at; return clock; },
        at: (d) => { t.at = "once, at " + new Date(d).toISOString(); t.every = t.at; return clock; },
        create: finish,
      };
      const ss = { onOpen: () => { t.type = "ON_OPEN"; return ss; }, onEdit: () => { t.type = "ON_EDIT"; return ss; }, onChange: () => { t.type = "ON_CHANGE"; return ss; }, onFormSubmit: () => { t.type = "ON_FORM_SUBMIT"; return ss; }, create: finish };
      return {
        timeBased: () => { t.type = "CLOCK"; t.source = "CLOCK"; return clock; },
        forSpreadsheet: (s) => { t.source = "SPREADSHEETS"; t.sourceId = s && s.getId ? s.getId() : String(s); return ss; },
        forForm: (f) => { t.source = "FORMS"; t.sourceId = f && f.getId ? f.getId() : String(f); return ss; },
      };
    }
    const ScriptAppExtra = {
      newTrigger: (fn) => builder(fn),
      getProjectTriggers: () => { const l = trigOf(); T("ScriptApp", "getProjectTriggers", l.length + " trigger(s)"); return l.map(trigObj); },
      deleteTrigger: (tr) => { const l = trigOf(); const id = tr && tr.getUniqueId ? tr.getUniqueId() : null; const i = l.findIndex(x => x.id === id); if (i < 0) throw new ScriptError("Invalid argument: trigger"); T("ScriptApp", "deleteTrigger", l[i].fn + " (" + l[i].every + ")"); l.splice(i, 1); },
      EventType, TriggerSource,
      WeekDay: { MONDAY: "MONDAY", TUESDAY: "TUESDAY", WEDNESDAY: "WEDNESDAY", THURSDAY: "THURSDAY", FRIDAY: "FRIDAY", SATURDAY: "SATURDAY", SUNDAY: "SUNDAY" },
    };
    return { UrlFetchApp, ScriptAppExtra };
  }
  function httpSnapshot(st) { return st && st.http ? st.http.requests.length : 0; }

  /* ------------------------------------------------------- HtmlService */
  const WEBAPP_URL = "https://script.google.com/macros/s/VIRTUAL-DEPLOYMENT/exec";
  const escHtml = (v) => String(v === undefined || v === null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  // Turns template text with <? ?>, <?= ?> and <?!= ?> scriptlets into JavaScript that builds the output string.
  function templateCode(text, vars) {
    let code = "(function (__v, __esc, __str) {\n";
    vars.forEach(k => { if (/^[A-Za-z_$][\w$]*$/.test(k)) code += "var " + k + " = __v[" + JSON.stringify(k) + "];\n"; });
    code += "var __o = \"\";\n";
    const re = /<\?(!=|=)?([\s\S]*?)\?>/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) code += "__o += " + JSON.stringify(text.slice(last, m.index)) + ";\n";
      const body = m[2].trim().replace(/;\s*$/, "");
      if (m[1] === "=") code += "__o += __esc(" + body + ");\n";
      else if (m[1] === "!=") code += "__o += __str(" + body + ");\n";
      else code += m[2] + "\n";
      last = re.lastIndex;
    }
    if (last < text.length) code += "__o += " + JSON.stringify(text.slice(last)) + ";\n";
    return code + "return __o;\n})";
  }
  function createHtmlRuntime(opts, T) {
    const files = opts.files || [];
    const scope = { evalIn: null };
    const fileText = (name) => {
      const n = String(name);
      const f = files.find(x => x.name === n + ".html" || x.name === n);
      if (!f) throw new ScriptError("No HTML file named " + n + " was found.");
      return String(f.content);
    };
    function makeOutput(content) {
      const o = { content: String(content === undefined ? "" : content), title: "", width: 0, height: 0 };
      const out = {
        __htmlOutput: o,
        getContent: () => o.content,
        setContent: (c) => { o.content = String(c); return out; },
        append: (c) => { o.content += String(c); return out; },
        appendUntrusted: (c) => { o.content += escHtml(c); return out; },
        clear: () => { o.content = ""; return out; },
        getTitle: () => o.title,
        setTitle: (t) => { o.title = String(t); return out; },
        getWidth: () => o.width, setWidth: (w) => { o.width = Number(w); return out; },
        getHeight: () => o.height, setHeight: (hh) => { o.height = Number(hh); return out; },
        addMetaTag: () => out, setXFrameOptionsMode: () => out, setSandboxMode: () => out, setFaviconUrl: () => out,
        toString: () => "HtmlOutput",
      };
      return out;
    }
    function makeTemplate(text) {
      const t = {
        evaluate: () => {
          const vars = Object.keys(t).filter(k => !["evaluate", "getRawContent", "getCode", "toString"].includes(k));
          const values = {}; vars.forEach(k => { values[k] = t[k]; });
          if (!scope.evalIn) throw new ScriptError("Templates can only be evaluated while the script runs.");
          const fn = scope.evalIn(templateCode(text, vars));
          const out = makeOutput(fn(values, escHtml, (v) => String(v === undefined || v === null ? "" : v)));
          T("HtmlTemplate", "evaluate", out.getContent().length + " characters");
          return out;
        },
        getRawContent: () => text,
        getCode: () => templateCode(text, []),
        toString: () => "HtmlTemplate",
      };
      return t;
    }
    const HtmlService = {
      createHtmlOutput: (c) => { T("HtmlService", "createHtmlOutput", ""); return c && c.getAs ? makeOutput(c.getDataAsString()) : makeOutput(c); },
      createHtmlOutputFromFile: (name) => { T("HtmlService", "createHtmlOutputFromFile", name); return makeOutput(fileText(name)); },
      createTemplate: (c) => { T("HtmlService", "createTemplate", ""); return makeTemplate(String(c)); },
      createTemplateFromFile: (name) => { T("HtmlService", "createTemplateFromFile", name); return makeTemplate(fileText(name)); },
      XFrameOptionsMode: { ALLOWALL: "ALLOWALL", DEFAULT: "DEFAULT" },
      SandboxMode: { IFRAME: "IFRAME", NATIVE: "NATIVE", EMULATED: "EMULATED" },
      toString: () => "HtmlService",
    };
    const htmlOf = (out, method) => {
      if (out && out.__htmlOutput) return out.__htmlOutput;
      if (out && typeof out.evaluate === "function") throw new ScriptError("Ui." + method + "() needs an HtmlOutput. Call evaluate() on the template first.");
      throw new ScriptError("Ui." + method + "() needs an HtmlOutput from HtmlService.");
    };
    return { HtmlService, htmlOf, scope, isOutput: (v) => !!(v && v.__htmlOutput) };
  }
  // Values that google.script.run can return to the browser. A Date anywhere makes the whole value null, as in Apps Script.
  function clientValue(v) {
    let hasDate = false;
    const walk = (x) => {
      if (x instanceof Date) { hasDate = true; return null; }
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === "object") { const o = {}; Object.keys(x).forEach(k => { if (typeof x[k] !== "function") o[k] = walk(x[k]); }); return o; }
      if (typeof x === "function") return null;
      return x === undefined ? undefined : x;
    };
    const out = walk(v);
    return hasDate ? { value: null, note: "The return value contained a Date, so the browser received null (Apps Script cannot send Date objects to the browser; return strings instead)." } : { value: out, note: "" };
  }

  /* --------------------------------------------------------- compiling */
  const BLOCKED_GLOBALS = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "localStorage", "sessionStorage", "caches", "postMessage", "close", "Worker", "SharedWorker", "BroadcastChannel", "navigator", "location", "self", "window", "document", "globalThis", "process", "require", "module", "Function"];
  const HEADER_LINES = 4; // "function anonymous(", ") {", blank line, "use strict"

  const isScript = (f) => !/\.html?$/i.test(f.name);
  function listFunctions(files) {
    const names = [];
    files.filter(isScript).forEach(f => {
      const src = String(f.content).replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " ")).replace(/\/\/[^\n]*/g, "");
      let depth = 0;
      const re = /[{}]|\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g;
      let m;
      while ((m = re.exec(src))) {
        if (m[0] === "{") depth++;
        else if (m[0] === "}") depth--;
        else if (depth === 0) names.push({ name: m[1], file: f.name });
      }
    });
    return names;
  }

  function compile(files, services) {
    const parts = [];
    const offsets = [];
    let line = HEADER_LINES + 1;
    files.filter(isScript).forEach(f => {
      const text = String(f.content);
      offsets.push({ file: f.name, start: line, lines: text.split("\n").length });
      parts.push(text);
      line += text.split("\n").length + 1;
    });
    const names = Object.keys(services);
    const params = names.concat(BLOCKED_GLOBALS);
    const body = '"use strict";\n' + parts.join("\n;\n") + "\n;return [function (__name) { if (!/^[A-Za-z_$][\\w$]*$/.test(__name)) return undefined; try { return eval(__name); } catch (e) { return undefined; } }, function (__code) { return eval(__code); }];";
    let factory;
    try {
      // eslint-disable-next-line no-new-func
      factory = new Function(...params, "\n" + body);
    } catch (e) {
      const err = new Error(e.message); err.name = "SyntaxError"; err.syntax = true; throw err;
    }
    const pair = factory(...names.map(n => services[n]), ...BLOCKED_GLOBALS.map(() => undefined));
    return { lookup: pair[0], evalIn: pair[1], offsets };
  }

  function locate(err, offsets) {
    const stack = String((err && err.stack) || "");
    const m = /<anonymous>:(\d+):(\d+)/.exec(stack) || /> Function:(\d+):(\d+)/.exec(stack);
    if (!m) return null;
    const ln = +m[1];
    for (const o of offsets) if (ln >= o.start && ln < o.start + o.lines) return { file: o.file, line: ln - o.start + 1, column: +m[2] };
    return null;
  }

  /* -------------------------------------------------------- execution */
  /**
   * Run one function of the project against a copy of the state.
   * files: [{ name: "Code.gs", content }]. Returns a plain, cloneable result.
   */
  // In Apps Script a Date's local getters and setters (getHours(), setDate() …) use the script time zone,
  // not the zone of the computer running the simulator. They are switched to the script zone during a run.
  const ZONED_METHODS = ["getFullYear", "getMonth", "getDate", "getDay", "getHours", "getMinutes", "getSeconds", "getTimezoneOffset", "setFullYear", "setMonth", "setDate", "setHours", "setMinutes", "setSeconds"];
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function zoneDates(tz) {
    const P = Date.prototype, saved = {};
    ZONED_METHODS.forEach(k => { saved[k] = P[k]; });
    const valid = (d) => !isNaN(d.getTime());
    const wall = (d) => { const p = partsInTz(d, tz); return { y: p.y, M: p.M - 1, d: p.d, H: p.H, m: p.m, s: p.s, ms: ((d.getTime() % 1000) + 1000) % 1000, E: p.E }; };
    const rebuild = (d, w) => {
      const u = new Date(Date.UTC(w.y, w.M, w.d, w.H, w.m, w.s, w.ms));
      const t = zonedDate(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate(), tz, u.getUTCHours(), u.getUTCMinutes()).getTime() + u.getUTCSeconds() * 1000 + u.getUTCMilliseconds();
      return d.setTime(t);
    };
    const getter = (k, f) => function () { return valid(this) ? f(wall(this)) : saved[k].call(this); };
    const setter = (k, f) => function (...a) { if (!valid(this)) return saved[k].apply(this, a); const w = wall(this); f(w, a); return rebuild(this, w); };
    const opt = (a, i, v) => (a.length > i && a[i] !== undefined ? Number(a[i]) : v);
    P.getFullYear = getter("getFullYear", w => w.y);
    P.getMonth = getter("getMonth", w => w.M);
    P.getDate = getter("getDate", w => w.d);
    P.getDay = getter("getDay", w => WEEKDAYS.indexOf(w.E));
    P.getHours = getter("getHours", w => w.H);
    P.getMinutes = getter("getMinutes", w => w.m);
    P.getSeconds = getter("getSeconds", w => w.s);
    P.getTimezoneOffset = function () { return valid(this) ? -Math.round(tzOffsetMs(this.getTime(), tz) / 60000) : saved.getTimezoneOffset.call(this); };
    P.setFullYear = setter("setFullYear", (w, a) => { w.y = Number(a[0]); w.M = opt(a, 1, w.M); w.d = opt(a, 2, w.d); });
    P.setMonth = setter("setMonth", (w, a) => { w.M = Number(a[0]); w.d = opt(a, 1, w.d); });
    P.setDate = setter("setDate", (w, a) => { w.d = Number(a[0]); });
    P.setHours = setter("setHours", (w, a) => { w.H = Number(a[0]); w.m = opt(a, 1, w.m); w.s = opt(a, 2, w.s); w.ms = opt(a, 3, w.ms); });
    P.setMinutes = setter("setMinutes", (w, a) => { w.m = Number(a[0]); w.s = opt(a, 1, w.s); w.ms = opt(a, 2, w.ms); });
    P.setSeconds = setter("setSeconds", (w, a) => { w.s = Number(a[0]); w.ms = opt(a, 1, w.ms); });
    return () => { ZONED_METHODS.forEach(k => { P[k] = saved[k]; }); };
  }

  function execute(state, files, fnName, opts) {
    opts = opts || {};
    const st = cloneDeep(state);
    const rt = createRuntime(st, Object.assign({}, opts, { files }));
    const t0 = Date.now();
    const result = { ok: false, fn: fnName, args: opts.args || [], returnValue: undefined, error: null, logs: rt.logs, trace: rt.trace, ui: rt.ui, state: st, durationMs: 0, functions: listFunctions(files).map(f => f.name) };
    let offsets = [];
    const restoreDates = zoneDates((st.spreadsheet && st.spreadsheet.tz) || DEFAULT_TZ);
    try {
      const c = compile(files, rt.services);
      offsets = c.offsets;
      rt.html.scope.evalIn = c.evalIn;
      const fn = c.lookup(fnName);
      if (typeof fn !== "function") throw new ScriptError('Script function not found: ' + fnName);
      const rv = fn.apply(null, opts.args || []);
      if (rt.html.isOutput(rv)) {
        const o = rv.__htmlOutput;
        rt.ui.html = { kind: "webapp", title: o.title || "Web app", html: o.content, url: WEBAPP_URL + (opts.args && opts.args[0] && opts.args[0].queryString ? "?" + opts.args[0].queryString : "") };
        rt.trace.push({ svc: "Web app", call: fnName, detail: "returned an HtmlOutput: shown in the simulated web app preview" });
        result.returnValue = "[HtmlOutput]";
      } else if (opts.client) {
        const cv = clientValue(rv);
        result.returnValue = cv.value;
        if (cv.note) rt.trace.push({ svc: "google.script.run", call: fnName, detail: cv.note });
      } else result.returnValue = toPlain(rv);
      result.ok = true;
    } catch (e) {
      const loc = locate(e, offsets);
      result.error = { name: e && e.name === "Exception" ? "Exception" : (e && e.name) || "Error", message: e && e.message ? e.message : String(e), file: loc ? loc.file : null, line: loc ? loc.line : null, syntax: !!(e && e.syntax) };
    }
    try { if (!opts.skipRecalc) recalc(st, files); } finally { restoreDates(); }
    result.durationMs = Date.now() - t0;
    st.toasts = (st.toasts || []).concat(rt.ui.toasts);
    return result;
  }
  function toPlain(v) {
    if (v === undefined) return undefined;
    if (v instanceof Map) return { __type: "Map", entries: Array.from(v.entries()).map(toPlain) };
    if (v instanceof Set) return { __type: "Set", values: Array.from(v).map(toPlain) };
    if (Array.isArray(v)) return v.map(toPlain);
    if (v instanceof Date) return new Date(v.getTime());
    if (v && typeof v === "object") { if (typeof v.toString === "function" && ["Range", "Sheet", "Spreadsheet", "Document", "Body", "Paragraph", "ListItem", "Table", "TableRow", "TableCell", "Text", "File", "Folder", "Blob", "RangeElement", "HeaderSection", "FooterSection", "GmailThread", "GmailMessage", "GmailDraft", "GmailLabel", "GmailAttachment", "GmailApp", "HTTPResponse", "Trigger", "Blob"].includes(v.toString())) return "[" + v.toString() + "]"; const o = {}; Object.keys(v).forEach(k => { if (typeof v[k] !== "function") o[k] = toPlain(v[k]); }); return o; }
    if (typeof v === "function") return "[function]";
    return v;
  }

  /* ------------------------------------------- formulas (custom functions) */
  function tokenize(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') { let j = i + 1, s = ""; while (j < src.length) { if (src[j] === '"' && src[j + 1] === '"') { s += '"'; j += 2; continue; } if (src[j] === '"') break; s += src[j++]; } out.push({ t: "str", v: s }); i = j + 1; continue; }
      const num = /^\d+(\.\d+)?(e[+-]?\d+)?/i.exec(src.slice(i)); if (num) { out.push({ t: "num", v: Number(num[0]) }); i += num[0].length; continue; }
      const ref = /^(?:('?)([A-Za-z0-9 _]+)\1!)?\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?(?![\w(])/i.exec(src.slice(i));
      if (ref) { out.push({ t: "ref", sheet: ref[2] || null, c1: colNumber(ref[3]), r1: +ref[4], c2: ref[5] ? colNumber(ref[5]) : null, r2: ref[6] ? +ref[6] : null }); i += ref[0].length; continue; }
      const id = /^[A-Za-z_][\w.]*/.exec(src.slice(i)); if (id) { out.push({ t: "id", v: id[0] }); i += id[0].length; continue; }
      const op = /^(<=|>=|<>|[-+*/^&=<>(),;%])/.exec(src.slice(i)); if (op) { out.push({ t: "op", v: op[0] }); i += op[0].length; continue; }
      throw new Error("#ERROR! Formula parse error.");
    }
    return out;
  }
  const BUILTINS = {
    SUM: (...a) => flat(a).filter(x => typeof x === "number").reduce((s, x) => s + x, 0),
    AVERAGE: (...a) => { const n = flat(a).filter(x => typeof x === "number"); if (!n.length) throw new Error("#DIV/0!"); return n.reduce((s, x) => s + x, 0) / n.length; },
    MIN: (...a) => { const n = flat(a).filter(x => typeof x === "number"); return n.length ? Math.min(...n) : 0; },
    MAX: (...a) => { const n = flat(a).filter(x => typeof x === "number"); return n.length ? Math.max(...n) : 0; },
    COUNT: (...a) => flat(a).filter(x => typeof x === "number").length,
    COUNTA: (...a) => flat(a).filter(x => x !== "").length,
    ROUND: (x, d) => { const f = Math.pow(10, d || 0); return Math.round(x * f) / f; },
    LEN: (s) => String(s).length,
    UPPER: (s) => String(s).toUpperCase(),
    LOWER: (s) => String(s).toLowerCase(),
    TRIM: (s) => String(s).trim().replace(/\s+/g, " "),
    IF: (c, a, b) => (c ? a : (b === undefined ? false : b)),
  };
  function flat(a) { return a.reduce((o, x) => o.concat(Array.isArray(x) ? flat(x) : [x]), []); }

  function evalFormula(formula, ctx) {
    const toks = tokenize(formula.slice(1));
    let p = 0;
    const peek = () => toks[p];
    const eat = (v) => { const t = toks[p]; if (!t || (v && t.v !== v)) throw new Error("#ERROR! Formula parse error."); p++; return t; };
    function primary() {
      const t = eat();
      if (t.t === "num" || t.t === "str") return t.v;
      if (t.t === "op" && t.v === "-") return -unwrap(primary());
      if (t.t === "op" && t.v === "(") { const v = compare(); eat(")"); return v; }
      if (t.t === "ref") return ctx.ref(t);
      if (t.t === "id") {
        const name = t.v.toUpperCase();
        if (name === "TRUE") return true; if (name === "FALSE") return false;
        eat("(");
        const args = [];
        if (!(peek() && peek().v === ")")) { args.push(compare()); while (peek() && (peek().v === "," || peek().v === ";")) { p++; args.push(compare()); } }
        eat(")");
        return ctx.call(name, args);
      }
      throw new Error("#ERROR! Formula parse error.");
    }
    function unwrap(v) { return Array.isArray(v) && v.length === 1 && v[0].length === 1 ? v[0][0] : v; }
    function power() { let v = primary(); while (peek() && peek().v === "^") { p++; v = Math.pow(unwrap(v), unwrap(primary())); } return v; }
    function term() { let v = power(); while (peek() && (peek().v === "*" || peek().v === "/")) { const o = eat().v; const r = unwrap(power()); v = unwrap(v); if (o === "/" && r === 0) throw new Error("#DIV/0!"); v = o === "*" ? v * r : v / r; } return v; }
    function sum() { let v = term(); while (peek() && (peek().v === "+" || peek().v === "-")) { const o = eat().v; const r = unwrap(term()); v = o === "+" ? Number(unwrap(v)) + Number(r) : unwrap(v) - r; } return v; }
    function concat() { let v = sum(); while (peek() && peek().v === "&") { p++; v = String(unwrap(v)) + String(unwrap(sum())); } return v; }
    function compare() { let v = concat(); while (peek() && ["=", "<>", "<", ">", "<=", ">="].includes(peek().v)) { const o = eat().v; const r = unwrap(concat()); const l = unwrap(v); v = o === "=" ? l === r : o === "<>" ? l !== r : o === "<" ? l < r : o === ">" ? l > r : o === "<=" ? l <= r : l >= r; } return v; }
    const v = compare();
    if (p < toks.length) throw new Error("#ERROR! Formula parse error.");
    return v;
  }

  /** Recalculate every formula cell. Custom functions run in a read-only context. */
  function recalc(st, files) {
    const formulaCells = [];
    st.spreadsheet.sheets.forEach(sh => {
      Object.keys(sh.spill || {}).forEach(k => { const [r, c] = k.split(",").map(Number); putCell(sh, r, c, ""); });
      sh.spill = {};
      Object.keys(sh.formulas).forEach(k => { const [r, c] = k.split(",").map(Number); formulaCells.push({ sh, r, c, f: sh.formulas[k] }); });
    });
    if (!formulaCells.length) return { evaluated: 0 };
    formulaCells.sort((a, b) => (a.sh === b.sh ? 0 : 1) || a.r - b.r || a.c - b.c);
    const rt = createRuntime(st, { readOnly: true });
    let lookup = () => undefined;
    let userFns = [];
    if (files && files.length) {
      try { lookup = compile(files, rt.services).lookup; userFns = listFunctions(files).map(f => f.name); } catch (e) { lookup = () => undefined; }
    }
    const calls = [];
    for (let pass = 0; pass < 2; pass++) {
      formulaCells.forEach(cell => {
        const { sh, r, c, f } = cell;
        const ctx = {
          ref: (t) => {
            const s = t.sheet ? getSheet(st, t.sheet) : sh;
            if (!s) throw new Error("#REF!");
            if (t.r2 === null) return cloneDeep(getCell(s, t.r1, t.c1));
            const out = [];
            for (let i = Math.min(t.r1, t.r2); i <= Math.max(t.r1, t.r2); i++) { const row = []; for (let j = Math.min(t.c1, t.c2); j <= Math.max(t.c1, t.c2); j++) row.push(cloneDeep(getCell(s, i, j))); out.push(row); }
            return out;
          },
          call: (name, args) => {
            const user = userFns.find(n => n.toUpperCase() === name);
            if (user) {
              if (/_$/.test(user)) throw new Error("#NAME? Function names ending in _ are private and cannot be used as custom functions.");
              const fn = lookup(user);
              try { const v = fn.apply(null, args); if (pass === 1) calls.push({ cell: sh.name + "!" + a1(r, c), fn: user }); return v; } catch (e) { const err = new Error("#ERROR! " + (e && e.message ? e.message : e)); err.custom = true; throw err; }
            }
            if (BUILTINS[name]) return BUILTINS[name](...args);
            throw new Error("#NAME? Unknown function: " + name + ". The simulator supports this project's custom functions and SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, LEN, UPPER, LOWER, TRIM and IF.");
          },
        };
        let v;
        try { v = evalFormula(f, ctx); delete sh.notes["err:" + r + "," + c]; }
        catch (e) { const msg = String(e.message || e); v = msg.split(" ")[0]; sh.notes["err:" + r + "," + c] = msg; }
        if (Array.isArray(v)) {
          const rows = v.map(row => (Array.isArray(row) ? row : [row]));
          let blocked = false;
          rows.forEach((row, i) => row.forEach((x, j) => { if (i === 0 && j === 0) return; const k = (r + i) + "," + (c + j); if ((getCell(sh, r + i, c + j) !== "" && !sh.spill[k]) || sh.formulas[k]) blocked = true; }));
          if (blocked) { putCell(sh, r, c, "#REF!"); sh.notes["err:" + r + "," + c] = "#REF! Array result was not expanded because it would overwrite data."; return; }
          rows.forEach((row, i) => row.forEach((x, j) => { putCell(sh, r + i, c + j, x === undefined || x === null ? "" : x); if (i || j) sh.spill[(r + i) + "," + (c + j)] = true; }));
        } else {
          putCell(sh, r, c, v === undefined || v === null ? "" : v);
        }
      });
    }
    return { evaluated: formulaCells.length, calls };
  }

  /* ---------------------------------------------------- state editing ops */
  function applyOps(st, ops) {
    (ops || []).forEach(op => {
      const tz = st.spreadsheet.tz;
      const sh = op.sheet ? getSheet(st, op.sheet) : null;
      const need = () => { if (!sh) throw new Error("Test setup: sheet " + op.sheet + " not found"); };
      switch (op.op) {
        case "setCell": { need(); const p = parseA1Cell(op.a1); const v = typeof op.value === "string" && op.value.startsWith("=") ? op.value : parseCell(op.value, tz); if (typeof v === "string" && v.startsWith("=")) { sh.formulas[p.r + "," + p.c] = v; putCell(sh, p.r, p.c, ""); } else { delete sh.formulas[p.r + "," + p.c]; putCell(sh, p.r, p.c, v); } break; }
        case "appendRow": { need(); const r = lastRow(sh) + 1; op.row.forEach((v, i) => putCell(sh, r, i + 1, parseCell(v, tz))); break; }
        case "insertRow": { need(); sh.values.splice(op.row - 1, 0, op.values.map(v => parseCell(v, tz))); break; }
        case "deleteRow": { need(); sh.values.splice(op.row - 1, 1); break; }
        case "deleteSheet": { if (sh) st.spreadsheet.sheets.splice(st.spreadsheet.sheets.indexOf(sh), 1); break; }
        case "renameSheet": { need(); sh.name = op.to; break; }
        case "addSheet": { if (!getSheet(st, op.sheet)) st.spreadsheet.sheets.push(newSheet(op.sheet, op.rows || [], tz)); break; }
        case "replaceSheet": { if (sh) st.spreadsheet.sheets.splice(st.spreadsheet.sheets.indexOf(sh), 1, newSheet(op.sheet, op.rows || [], tz)); else st.spreadsheet.sheets.push(newSheet(op.sheet, op.rows || [], tz)); break; }
        case "clearSheet": { need(); sh.values = []; sh.formulas = {}; break; }
        case "setProp": { st.props.script[op.key] = String(op.value); break; }
        case "deleteProp": { delete st.props.script[op.key]; break; }
        case "addFile": case "addFolder": { if (!st.drive) st.drive = newDrive(null, st.clock); const extra = newDrive(op.op === "addFolder" ? { folders: [op] } : { files: [op] }, st.clock).items.slice(1); extra.forEach(x => { const i = st.drive.items.findIndex(y => y.id === x.id); if (i >= 0) st.drive.items.splice(i, 1, x); else st.drive.items.push(x); }); break; }
        case "patchItem": { const it = st.drive && st.drive.items.find(x => x.id === op.id); if (!it) throw new Error("Test setup: Drive item " + op.id + " not found"); Object.assign(it, cloneDeep(op.set)); break; }
        case "removeFile": { if (st.drive) st.drive.items = st.drive.items.filter(x => x.id !== op.id); break; }
        case "setDoc": { const it = driveFind(st, op.doc); if (!it || !it.doc) throw new Error("Test setup: document " + op.doc + " not found"); it.doc.body = parseDocSpec(op.text); break; }
        case "editDoc": { const it = driveFind(st, op.doc); if (!it || !it.doc) throw new Error("Test setup: document " + op.doc + " not found"); textTargetsOf(it.doc.body).forEach(t => { t.text = String(t.text).split(op.find).join(op.replace); }); break; }
        case "addThread": { if (!st.gmail) st.gmail = newGmail(null, st.clock); const t = gmailThreadFrom(op, st.gmail, st.clock); const i = st.gmail.threads.findIndex(x => x.id === t.id); if (i >= 0) st.gmail.threads.splice(i, 1, t); else st.gmail.threads.push(t); (op.labels || []).forEach(l => { if (!st.gmail.labels.includes(l)) st.gmail.labels.push(l); }); break; }
        case "addMessage": { const t = st.gmail && st.gmail.threads.find(x => x.id === op.thread); if (!t) throw new Error("Test setup: thread " + op.thread + " not found"); t.messages.push(gmailMsg(Object.assign({ id: op.id || t.id + "-m" + (t.messages.length + 1) }, op), st.gmail, t.id, st.clock)); break; }
        case "patchThread": { const t = st.gmail && st.gmail.threads.find(x => x.id === op.id); if (!t) throw new Error("Test setup: thread " + op.id + " not found"); Object.assign(t, cloneDeep(op.set)); break; }
        case "patchMessage": { let m = null; (st.gmail ? st.gmail.threads : []).forEach(t => t.messages.forEach(x => { if (x.id === op.id) m = x; })); if (!m) throw new Error("Test setup: message " + op.id + " not found"); Object.assign(m, cloneDeep(op.set)); break; }
        case "addLabel": { if (!st.gmail) st.gmail = newGmail(null, st.clock); if (!st.gmail.labels.includes(op.name)) st.gmail.labels.push(op.name); break; }
        case "addDraft": { if (!st.gmail) st.gmail = newGmail(null, st.clock); st.gmail.drafts.push({ id: op.id || "r-" + String(st.gmail.dseq++).padStart(4, "0"), msg: gmailMsg(op, st.gmail, op.threadId || null, st.clock, true) }); break; }
        case "addForm": { if (!st.forms) st.forms = newForms(null, st.clock, st.spreadsheet.tz); const f = formFrom(op, st.forms, st.clock, st.spreadsheet.tz); const i = st.forms.list.findIndex(x => x.id === f.id); if (i >= 0) st.forms.list.splice(i, 1, f); else st.forms.list.push(f); break; }
        case "addResponse": { const f = st.forms && st.forms.list.find(x => x.id === op.form || x.title === op.form); if (!f) throw new Error("Test setup: form " + op.form + " not found"); f.responses.push(formResponseFrom(op, f, st.forms, st.clock, st.spreadsheet.tz)); break; }
        case "patchForm": { const f = st.forms && st.forms.list.find(x => x.id === op.id); if (!f) throw new Error("Test setup: form " + op.id + " not found"); Object.assign(f, cloneDeep(op.set)); break; }
        case "addEvent": { if (!st.calendar) st.calendar = newCalendar(null, st.clock, st.spreadsheet.tz); const k = op.calendar ? st.calendar.calendars.find(x => x.id === op.calendar || x.name === op.calendar) : st.calendar.calendars[0]; if (!k) throw new Error("Test setup: calendar " + op.calendar + " not found"); const e = calEventFrom(op, st.calendar, st.clock, st.spreadsheet.tz); const i = k.events.findIndex(x => x.id === e.id); if (i >= 0) k.events.splice(i, 1, e); else k.events.push(e); break; }
        case "patchEvent": { let e = null; (st.calendar ? st.calendar.calendars : []).forEach(k => k.events.forEach(x => { if (x.id === op.id) e = x; })); if (!e) throw new Error("Test setup: event " + op.id + " not found"); const set = cloneDeep(op.set); ["start", "end"].forEach(k2 => { if (set[k2] !== undefined) set[k2] = localTime(set[k2], st.spreadsheet.tz); }); Object.assign(e, set); break; }
        case "addCalendar": { if (!st.calendar) st.calendar = newCalendar(null, st.clock, st.spreadsheet.tz); st.calendar.calendars.push({ id: op.id, name: op.name || op.id, owned: op.owned !== false, primary: false, color: op.color || "#0B8043", events: [] }); (op.events || []).forEach(e => st.calendar.calendars[st.calendar.calendars.length - 1].events.push(calEventFrom(e, st.calendar, st.clock, st.spreadsheet.tz))); break; }
        case "addFixture": { if (!st.http) st.http = newHttp([]); st.http.fixtures.unshift(Object.assign({ id: "fx-op" + (st.http.fixtures.length + 1) }, op.fixture)); break; }
        case "setFixture": { if (!st.http) throw new Error("Test setup: no prepared responses"); const f = st.http.fixtures.find(x => x.url === op.url && (x.method || "GET") === (op.method || "GET") && (!op.query || Object.keys(op.query).every(k => x.query && String(x.query[k]) === String(op.query[k]))) && (op.payloadIncludes === undefined || JSON.stringify(x.payloadIncludes) === JSON.stringify(op.payloadIncludes))); if (!f) throw new Error("Test setup: no prepared response for " + op.url); Object.keys(op.set || {}).forEach(k => { f[k] = op.set[k]; }); if (op.set && !op.set.sequence) delete f.sequence; break; }
        case "advanceClock": { st.clock = new Date(Date.parse(st.clock) + (op.minutes || 0) * 60000 + (op.hours || 0) * 3600000 + (op.days || 0) * 86400000).toISOString(); break; }
        case "addTrigger": { if (!st.triggers) st.triggers = []; st.triggers.push(Object.assign({ id: "trigger-op-" + (st.triggers.length + 1), type: "CLOCK", source: "CLOCK" }, op.trigger)); break; }
        case "putCache": { st.cache["script:" + op.key] = { v: String(op.value), ttl: op.seconds || 600, exp: Date.parse(st.clock) + (op.seconds || 600) * 1000 }; break; }
        case "addTask": { if (!st.tasks) st.tasks = newTasks(null, st.clock, st.spreadsheet.tz); const l = op.list ? st.tasks.lists.find(x => x.id === op.list || x.title === op.list) : st.tasks.lists[0]; if (!l) throw new Error("Test setup: task list " + op.list + " not found"); l.tasks.push(taskFrom(op, st.tasks, st.clock)); break; }
        case "patchTask": { let t = null; (st.tasks ? st.tasks.lists : []).forEach(l => l.tasks.forEach(x => { if (x.id === op.id) t = x; })); if (!t) throw new Error("Test setup: task " + op.id + " not found"); Object.assign(t, cloneDeep(op.set)); break; }
        default: throw new Error("Unknown op " + op.op);
      }
    });
    return st;
  }
  function textTargetsOf(list) { const out = []; list.forEach(e => { if (e.t === "p" || e.t === "li") out.push(e); else if (e.t === "table") e.rows.forEach(r => r.forEach(c => out.push(c))); }); return out; }
  function fileText(it) { return !it ? null : it.doc ? docPlainText(it.doc) : it.table ? it.table.map(r => r.join("\t")).join("\n") : String((it.blob || {}).text || ""); }
  function docElements(it) { return it && it.doc ? it.doc.body.map(e => [e.t === "p" ? (e.heading || "NORMAL") : ELEMENT_TYPE[e.t], elementText(e)]) : null; }
  function folderRef(st, ref) {
    if (!st || !st.drive) return null;
    const folders = st.drive.items.filter(i => i.mimeType === MIME.FOLDER && !i.trashed);
    if (String(ref).includes(" / ")) return folders.find(i => (drivePath(st, i) ? drivePath(st, i) + " / " : "") + i.name === ref || (drivePath(st, i) + " / " + i.name).replace(/^My Drive \/ /, "") === ref) || null;
    return folders.find(i => i.id === ref || i.name === ref) || null;
  }
  function filesIn(st, ref) {
    if (!st || !st.drive) return [];
    const f = ref ? folderRef(st, ref) : null;
    return st.drive.items.filter(i => !i.trashed && i.mimeType !== MIME.FOLDER && (!ref || (f && i.parent === f.id)));
  }
  const MIME_ALIAS = { doc: MIME.GOOGLE_DOCS, pdf: MIME.PDF, text: MIME.PLAIN_TEXT, sheet: MIME.GOOGLE_SHEETS, docx: MIME.MICROSOFT_WORD, xlsx: MIME.MICROSOFT_EXCEL, csv: MIME.CSV, folder: MIME.FOLDER };
  function driveSnapshot(st) { return st && st.drive ? st.drive.items.map(i => [i.id, i.name, i.parent, !!i.trashed, i.description || ""].join("|")).sort() : []; }
  function applyPatches(files, patches) {
    const out = files.map(f => ({ name: f.name, content: f.content }));
    (patches || []).forEach(p => {
      const f = out.find(x => x.name === (p.file || "Code.gs"));
      if (!f) throw new Error("Patch file not found: " + p.file);
      if (p.append !== undefined) { f.content = f.content.replace(/\s*$/, "\n\n") + p.append + "\n"; return; }
      if (!f.content.includes(p.find)) throw new Error("Patch text not found in " + f.name + ": " + p.find.slice(0, 60));
      f.content = f.content.replace(p.find, p.replace);
    });
    return out;
  }

  /* ------------------------------------------------------------- checks */
  function same(a, b) {
    if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : false;
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-9;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
    if (a && b && typeof a === "object" && typeof b === "object") { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => same(a[k], b[k])); }
    return a === b;
  }
  function show(v) {
    if (v === undefined) return "undefined";
    if (v instanceof Date) return displayCell(v);
    try { return JSON.stringify(v, (k, x) => (typeof x === "string" && /^\d{4}-\d{2}-\d{2}T/.test(x) ? x.slice(0, 10) : x)); } catch (e) { return String(v); }
  }
  function normalizeExpected(v, tz) { return Array.isArray(v) ? v.map(x => normalizeExpected(x, tz)) : (typeof v === "string" || (v && typeof v === "object" && v.__date) ? parseCell(v, tz) : v); }
  function sliceRange(values, ref) {
    if (!ref) return values;
    const [p, q] = ref.split(":"); const s = parseA1Cell(p), e = q ? parseA1Cell(q) : s;
    const out = [];
    for (let r = s.r; r <= e.r; r++) { const row = []; for (let c = s.c; c <= e.c; c++) row.push(((values[r - 1] || [])[c - 1]) === undefined ? "" : values[r - 1][c - 1]); out.push(row); }
    return out;
  }

  /**
   * Evaluate one expectation against a run.
   * ctx = { result, before (state), after (state), runs (array of results) }
   */
  function draftsMatching(st, exp) {
    const list = st && st.gmail ? st.gmail.drafts : [];
    return list.filter(d => (exp.to === undefined || emailOf(d.msg.to) === String(exp.to).toLowerCase() || d.msg.to.toLowerCase() === String(exp.to).toLowerCase()) && (exp.subject === undefined || d.msg.subject === exp.subject) && (exp.subjectIncludes === undefined || d.msg.subject.includes(exp.subjectIncludes)));
  }
  function draftWhat(exp) { return (exp.to !== undefined ? " to " + exp.to : "") + (exp.subject !== undefined ? ' "' + exp.subject + '"' : "") + (exp.subjectIncludes !== undefined ? " with subject containing " + exp.subjectIncludes : ""); }
  function check(exp, ctx) {
    const after = ctx.after, res = ctx.result;
    const tz = after ? after.spreadsheet.tz : DEFAULT_TZ;
    const sheetVals = (name) => { const sh = after && getSheet(after, name); return sh ? sheetValues(sh) : null; };
    const R = (pass, expected, actual, label) => ({ pass: !!pass, expected, actual, label: exp.label || label });
    switch (exp.type) {
      case "ok": return R(res && res.ok, "runs without an error", res && res.ok ? "no error" : "error: " + (res && res.error ? res.error.message : "?"), "Function completes");
      case "throws": { const msg = res && res.error ? res.error.message : null; return R(msg !== null && (exp.message ? msg.includes(exp.message) : true), "error: " + (exp.message || "any"), msg === null ? "no error" : "error: " + msg, "Throws an error"); }
      case "sheetExists": { const has = !!(after && getSheet(after, exp.sheet)); return R(exp.not ? !has : has, (exp.not ? "no sheet " : "sheet ") + exp.sheet, has ? "sheet exists" : "sheet missing", "Sheet " + exp.sheet); }
      case "sheetValues": {
        const vals = sheetVals(exp.sheet); if (!vals) return R(false, show(exp.values), "sheet " + exp.sheet + " missing", "Sheet " + exp.sheet + " values");
        const got = exp.range ? sliceRange(vals, exp.range) : vals;
        const want = normalizeExpected(exp.values, tz);
        return R(same(got, want), show(want), show(got), exp.sheet + (exp.range ? "!" + exp.range : "") + " values");
      }
      case "cell": {
        const vals = sheetVals(exp.sheet); const p = parseA1Cell(exp.a1);
        const got = vals ? (((vals[p.r - 1] || [])[p.c - 1]) === undefined ? "" : vals[p.r - 1][p.c - 1]) : undefined;
        const want = normalizeExpected(exp.value, tz);
        return R(vals && same(got, want), show(want), vals ? show(got) : "sheet " + exp.sheet + " missing", exp.sheet + "!" + exp.a1);
      }
      case "display": {
        const sh = after && getSheet(after, exp.sheet); const p = parseA1Cell(exp.a1);
        const got = sh ? displayCell(getCell(sh, p.r, p.c), (sh.formats[p.r + "," + p.c] || {}).numberFormat, tz) : undefined;
        return R(got === exp.value, exp.value, got === undefined ? "sheet missing" : got, exp.sheet + "!" + exp.a1 + " shows");
      }
      case "rowCount": { const vals = sheetVals(exp.sheet); const n = vals ? vals.length : -1; return R(n === exp.rows, exp.rows + " rows", vals ? n + " rows" : "sheet missing", exp.sheet + " row count"); }
      case "unchanged": {
        const b = ctx.before && getSheet(ctx.before, exp.sheet), a = after && getSheet(after, exp.sheet);
        const bv = b ? sheetValues(b) : null, av = a ? sheetValues(a) : null;
        return R(bv && av && same(bv, av), "unchanged", same(bv, av) ? "unchanged" : "changed", exp.sheet + " is not modified");
      }
      case "traceIncludes": {
        const lines = (res && res.trace || []).map(t => [t.svc, t.call, t.detail].filter(Boolean).join(" "));
        const hit = lines.some(l => l.includes(exp.text));
        return R(hit, "service call log contains " + exp.text, hit ? "found" : (lines.slice(-3).join(" | ") || "(no service calls)"), "Service calls");
      }
      case "log": {
        const text = (res && res.logs || []).map(l => l.text).join("\n");
        const ok = exp.includes ? [].concat(exp.includes).every(x => text.includes(x)) : exp.equals !== undefined ? text === exp.equals : exp.notIncludes ? !text.includes(exp.notIncludes) : false;
        return R(ok, exp.includes ? "log contains " + [].concat(exp.includes).join(" · ") : exp.notIncludes ? "log without " + exp.notIncludes : exp.equals, text || "(empty log)", "Execution log");
      }
      case "return": { const got = res ? res.returnValue : undefined; return R(res && res.ok && same(got, exp.value), show(exp.value), res && res.ok ? show(got) : "error: " + (res && res.error ? res.error.message : ""), "Return value"); }
      case "html": {
        const v = res && res.ui ? res.ui.html : null;
        const text = v ? v.html : "";
        let ok = !!v && (!exp.kind || v.kind === exp.kind) && (exp.title === undefined || v.title === exp.title);
        if (ok && exp.includes !== undefined) ok = [].concat(exp.includes).every(x => text.includes(x));
        if (ok && exp.notIncludes !== undefined) ok = [].concat(exp.notIncludes).every(x => !text.includes(x));
        const want = (exp.kind || "HTML") + (exp.title !== undefined ? " titled " + JSON.stringify(exp.title) : "") + (exp.includes !== undefined ? " containing " + [].concat(exp.includes).join(" · ") : "") + (exp.notIncludes !== undefined ? " without " + [].concat(exp.notIncludes).join(" · ") : "");
        return R(ok, want, v ? v.kind + " " + JSON.stringify(v.title) + ": " + JSON.stringify(text.length > 300 ? text.slice(0, 300) + "…" : text) : "no sidebar, dialog or web page was shown", exp.label || "Interface shown");
      }
      case "noHtml": { const v = res && res.ui ? res.ui.html : null; return R(!v, "no interface shown", v ? v.kind : "none", "No interface"); }
      case "returnIncludes": { const got = show(res ? res.returnValue : undefined); const has = [].concat(exp.text).every(t => got.includes(t)); return R(res && res.ok && (exp.not ? ![].concat(exp.text).some(t => got.includes(t)) : has), (exp.not ? "does not contain " : "contains ") + [].concat(exp.text).join(" · "), res && res.ok ? got : "error: " + (res && res.error ? res.error.message : ""), exp.label || "Return value"); }
      case "format": {
        const sh = after && getSheet(after, exp.sheet); const p = parseA1Cell(exp.a1);
        const f = sh ? (sh.formats[p.r + "," + p.c] || {})[exp.key] : undefined;
        return R(f === exp.value, exp.key + " = " + exp.value, f === undefined ? "(none)" : String(f), exp.sheet + "!" + exp.a1 + " " + exp.key);
      }
      case "menu": {
        const m = after && (after.menus || []).find(x => x.name === exp.name);
        const labels = m ? m.items.filter(i => !i.separator).map(i => i.label + "→" + i.fn) : [];
        const ok = m && (exp.items || []).every(it => labels.includes(it));
        return R(ok, "menu " + exp.name + " with " + (exp.items || []).join(", "), m ? labels.join(", ") : "no menu", "Custom menu " + exp.name);
      }
      case "prop": { const v = after ? after.props.script[exp.key] : undefined; return R(v === exp.value, exp.key + " = " + exp.value, v === undefined ? "(not set)" : v, "Script property " + exp.key); }
      case "alert": { const msgs = (res && res.ui ? res.ui.alerts : []).map(a => (a.title ? a.title + ": " : "") + a.message).join(" | "); return R(msgs.includes(exp.includes), "alert contains " + exp.includes, msgs || "(no alert)", "Alert shown"); }
      case "toast": { const msgs = (res && res.ui ? res.ui.toasts : []).map(a => a.message).join(" | "); return R(msgs.includes(exp.includes), "toast contains " + exp.includes, msgs || "(no toast)", "Toast shown"); }
      case "cellError": {
        const sh = after && getSheet(after, exp.sheet); const p = parseA1Cell(exp.a1);
        const note = sh ? sh.notes["err:" + p.r + "," + p.c] || "" : "";
        return R(note.includes(exp.includes), "cell error contains " + exp.includes, note || "(no error)", exp.sheet + "!" + exp.a1 + " error");
      }
      case "docText": {
        const it = driveFind(after, exp.doc); const text = fileText(it);
        const ok = text !== null && (exp.includes !== undefined ? [].concat(exp.includes).every(x => text.includes(x)) : exp.equals !== undefined ? text === exp.equals : exp.notIncludes !== undefined ? !text.includes(exp.notIncludes) : exp.matches ? new RegExp(exp.matches).test(text) : false);
        const want = exp.includes !== undefined ? "contains " + [].concat(exp.includes).join(" · ") : exp.equals !== undefined ? JSON.stringify(exp.equals) : exp.notIncludes !== undefined ? "does not contain " + exp.notIncludes : "matches " + exp.matches;
        return R(ok, want, text === null ? "file " + exp.doc + " not found" : JSON.stringify(text.length > 300 ? text.slice(0, 300) + "…" : text), "Document " + exp.doc);
      }
      case "docExists": {
        const it = driveFind(after, exp.doc); const f = exp.folder ? folderRef(after, exp.folder) : null;
        const has = !!it && !it.trashed && (!exp.folder || (f && it.parent === f.id)) && (!exp.mime || it.mimeType === (MIME_ALIAS[exp.mime] || exp.mime));
        return R(exp.not ? !has : has, (exp.not ? "no file " : "file ") + exp.doc + (exp.folder ? " in " + exp.folder : "") + (exp.mime ? " (" + exp.mime + ")" : ""), it ? "found in " + (drivePath(after, it) || "?") + " (" + it.mimeType + ")" : "not found", "File " + exp.doc);
      }
      case "fileCount": {
        const list = filesIn(after, exp.folder).filter(i => (!exp.mime || i.mimeType === (MIME_ALIAS[exp.mime] || exp.mime)) && (!exp.nameIncludes || i.name.includes(exp.nameIncludes)));
        return R(list.length === exp.count, exp.count + " file(s)" + (exp.mime ? " of type " + exp.mime : "") + (exp.folder ? " in " + exp.folder : ""), list.length + ": " + list.map(i => i.name).join(", "), "Files" + (exp.folder ? " in " + exp.folder : ""));
      }
      case "folderExists": {
        const f = folderRef(after, exp.folder); const ok = !!f && (!exp.parent || (folderRef(after, exp.parent) || {}).id === f.parent);
        return R(exp.not ? !ok : ok, (exp.not ? "no folder " : "folder ") + exp.folder + (exp.parent ? " inside " + exp.parent : ""), f ? "found in " + (drivePath(after, f) || "My Drive") : "not found", "Folder " + exp.folder);
      }
      case "folderCount": {
        const parent = exp.parent ? folderRef(after, exp.parent) : null; const list = after && after.drive ? after.drive.items.filter(i => i.mimeType === MIME.FOLDER && !i.trashed && i.id !== "root" && (!exp.parent || (parent && i.parent === parent.id))) : [];
        return R(list.length === exp.count, exp.count + " folder(s)" + (exp.parent ? " in " + exp.parent : ""), list.length + ": " + list.map(i => i.name).join(", "), "Folders" + (exp.parent ? " in " + exp.parent : ""));
      }
      case "driveUnchanged": {
        const ok = same(driveSnapshot(ctx.before), driveSnapshot(after));
        return R(ok, "no file or folder created, moved or renamed", ok ? "Drive unchanged" : "Drive changed", "Drive is not modified");
      }
      case "fileIn": {
        const it = after && after.drive ? after.drive.items.find(i => i.id === exp.id && !i.trashed) : null; const f = folderRef(after, exp.folder);
        const ok = !!it && !!f && it.parent === f.id && (!exp.name || it.name === exp.name);
        return R(ok, (exp.name || exp.id) + " in " + exp.folder, it ? it.name + " in " + (drivePath(after, it) || "?") : "not found", "File " + (exp.name || exp.id));
      }
      case "docElements": {
        const it = driveFind(after, exp.doc); let got = docElements(it);
        if (got && exp.first) got = got.slice(0, exp.first);
        return R(got && same(got, exp.values), show(exp.values), got ? show(got) : "document " + exp.doc + " not found", "Document " + exp.doc + " structure");
      }
      case "docTable": {
        const it = driveFind(after, exp.doc); const tables = it && it.doc ? it.doc.body.filter(e => e.t === "table") : null;
        const t = tables ? tables[exp.index || 0] : null; const got = t ? t.rows.map(r => r.map(c => c.text)) : null;
        return R(got && same(got, exp.values), show(exp.values), got ? show(got) : (tables ? "no table " + (exp.index || 0) : "document " + exp.doc + " not found"), "Document " + exp.doc + " table");
      }
      case "docUnchanged": {
        const b = driveFind(ctx.before, exp.doc), a = driveFind(after, exp.doc);
        const ok = b && a && same(b.doc, a.doc);
        return R(ok, "unchanged", !a ? "missing" : ok ? "unchanged" : "changed", "Document " + exp.doc + " is not modified");
      }
      case "draftCount": {
        const list = draftsMatching(after, exp);
        return R(list.length === exp.count, exp.count + " draft(s)" + draftWhat(exp), list.length + ": " + list.map(d => (d.msg.to || "(no recipient)") + " · " + d.msg.subject).join(" | "), "Gmail drafts");
      }
      case "draft": {
        const list = draftsMatching(after, exp); const d = list[0];
        const body = d ? d.msg.body + (d.msg.html ? "\n" + d.msg.html : "") : "";
        const ok = !!d && (exp.includes === undefined || [].concat(exp.includes).every(x => body.includes(x))) && (exp.notIncludes === undefined || [].concat(exp.notIncludes).every(x => !body.includes(x))) && (exp.attachments === undefined || same(d.msg.attachments.map(a => a.name), exp.attachments)) && (exp.cc === undefined || d.msg.cc === exp.cc);
        const want = "a draft" + draftWhat(exp) + (exp.includes !== undefined ? " containing " + [].concat(exp.includes).join(" · ") : "") + (exp.notIncludes !== undefined ? " without " + [].concat(exp.notIncludes).join(" · ") : "") + (exp.attachments ? " with attachments " + exp.attachments.join(", ") : "") + (exp.cc !== undefined ? " cc " + exp.cc : "");
        return R(ok, want, d ? JSON.stringify({ to: d.msg.to, cc: d.msg.cc, subject: d.msg.subject, body: d.msg.body.length > 240 ? d.msg.body.slice(0, 240) + "…" : d.msg.body, attachments: d.msg.attachments.map(a => a.name) }) : "no matching draft (" + ((after && after.gmail ? after.gmail.drafts.length : 0)) + " drafts in total)", "Gmail draft" + draftWhat(exp));
      }
      case "noSend": {
        const b = ctx.before && ctx.before.gmail ? ctx.before.gmail.sent.length : 0, a = after && after.gmail ? after.gmail.sent.length : 0;
        return R(a === b, "no email sent", a === b ? "nothing sent" : (a - b) + " message(s) sent", "Nothing is sent");
      }
      case "gmailUnchanged": {
        const ok = same(gmailSnapshot(ctx.before), gmailSnapshot(after));
        return R(ok, "no label, read state, archive, draft or send change", ok ? "mailbox unchanged" : "mailbox changed", "Gmail is not modified");
      }
      case "threadLabels": {
        const t = after && after.gmail ? after.gmail.threads.find(x => x.id === exp.thread) : null; const got = t ? t.labels.slice().sort() : null;
        const ok = !!t && (exp.labels !== undefined ? same(got, exp.labels.slice().sort()) : true) && (exp.has === undefined || [].concat(exp.has).every(l => t.labels.includes(l))) && (exp.not === undefined || [].concat(exp.not).every(l => !t.labels.includes(l)));
        return R(ok, exp.labels !== undefined ? "labels " + (exp.labels.join(", ") || "(none)") : (exp.has !== undefined ? "has " + [].concat(exp.has).join(", ") : "") + (exp.not !== undefined ? " without " + [].concat(exp.not).join(", ") : ""), t ? (got.join(", ") || "(no labels)") : "thread " + exp.thread + " not found", "Thread " + exp.thread + " labels");
      }
      case "threadState": {
        const t = after && after.gmail ? after.gmail.threads.find(x => x.id === exp.thread) : null;
        const now = t ? { inbox: t.inbox, unread: t.messages.some(m => m.unread), starred: t.messages.some(m => m.starred), important: t.important } : null;
        const keys = ["inbox", "unread", "starred", "important"].filter(k => exp[k] !== undefined);
        const ok = !!t && keys.every(k => now[k] === exp[k]);
        return R(ok, keys.map(k => k + " " + exp[k]).join(", "), t ? keys.map(k => k + " " + now[k]).join(", ") : "thread " + exp.thread + " not found", "Thread " + exp.thread);
      }
      case "formCount": { const n = after && after.forms ? after.forms.list.filter(f => exp.title === undefined || f.title === exp.title).length : 0; return R(n === exp.count, exp.count + " form(s)" + (exp.title !== undefined ? " titled " + exp.title : ""), String(n), "Forms"); }
      case "form": {
        const f = after && after.forms ? after.forms.list.find(x => (exp.id !== undefined && x.id === exp.id) || (exp.title !== undefined && x.title === exp.title)) : null;
        const got = f ? f.items.map(i => [i.type, i.title].concat(i.choices.length ? [i.choices.join(" / ")] : []).concat(i.required ? ["required"] : [])) : null;
        const ok = !!f && (exp.items === undefined || same(got, exp.items)) && (exp.itemCount === undefined || f.items.length === exp.itemCount) && (exp.accepting === undefined || f.accepting === exp.accepting) && (exp.description === undefined || f.description === exp.description) && (exp.responses === undefined || f.responses.length === exp.responses);
        return R(ok, "form " + (exp.title || exp.id) + (exp.items ? " with " + show(exp.items) : "") + (exp.itemCount !== undefined ? " with " + exp.itemCount + " items" : "") + (exp.accepting !== undefined ? (exp.accepting ? " accepting responses" : " closed") : "") + (exp.responses !== undefined ? " · " + exp.responses + " responses" : ""), f ? show(got) + (exp.accepting !== undefined ? (f.accepting ? " · accepting" : " · closed") : "") + (exp.responses !== undefined ? " · " + f.responses.length + " responses" : "") : "no such form", "Form " + (exp.title || exp.id));
      }
      case "formsUnchanged": { const ok = same(formsSnapshot(ctx.before), formsSnapshot(after)); return R(ok, "no form created or changed", ok ? "forms unchanged" : "forms changed", "Forms are not modified"); }
      case "eventCount": {
        const all = after && after.calendar ? [].concat(...after.calendar.calendars.filter(k => exp.calendar === undefined || k.id === exp.calendar || k.name === exp.calendar).map(k => k.events)) : [];
        const list = all.filter(e => (exp.title === undefined || e.title === exp.title) && (exp.titleIncludes === undefined || e.title.includes(exp.titleIncludes)));
        return R(list.length === exp.count, exp.count + " event(s)" + (exp.title !== undefined ? " titled " + exp.title : "") + (exp.titleIncludes !== undefined ? " with title containing " + exp.titleIncludes : ""), list.length + ": " + list.map(e => e.title).join(" | "), "Calendar events");
      }
      case "event": {
        const tzc = after ? after.spreadsheet.tz : DEFAULT_TZ;
        const all = after && after.calendar ? [].concat(...after.calendar.calendars.filter(k => exp.calendar === undefined || k.id === exp.calendar || k.name === exp.calendar).map(k => k.events)) : [];
        const e = all.find(x => (exp.id !== undefined ? x.id === exp.id : x.title === exp.title));
        const when = (v) => v === undefined ? undefined : localTime(v, tzc);
        const ok = !!e && (exp.title === undefined || e.title === exp.title) && (exp.start === undefined || e.start === when(exp.start)) && (exp.end === undefined || e.end === when(exp.end)) && (exp.location === undefined || e.location === exp.location) && (exp.allDay === undefined || e.allDay === exp.allDay) && (exp.guests === undefined || same(e.guests.map(g => g.email).sort(), exp.guests.slice().sort())) && (exp.descriptionIncludes === undefined || [].concat(exp.descriptionIncludes).every(x => e.description.includes(x))) && (exp.tags === undefined || Object.entries(exp.tags).every(([k, v]) => e.tags[k] === v));
        const fmt = (x) => x ? formatDate(new Date(x), tzc, "yyyy-MM-dd HH:mm") : x;
        return R(ok, "event " + (exp.title || exp.id) + (exp.start ? " " + fmt(when(exp.start)) : "") + (exp.end ? "–" + fmt(when(exp.end)).slice(11) : "") + (exp.location !== undefined ? " at " + exp.location : "") + (exp.guests ? " guests " + exp.guests.join(", ") : "") + (exp.tags ? " tags " + JSON.stringify(exp.tags) : ""), e ? JSON.stringify({ title: e.title, start: fmt(e.start), end: fmt(e.end), location: e.location, guests: e.guests.map(g => g.email), tags: e.tags }) : "no such event", "Calendar event " + (exp.title || exp.id));
      }
      case "calendarUnchanged": { const ok = same(calendarSnapshot(ctx.before), calendarSnapshot(after)); return R(ok, "no event created or changed", ok ? "calendar unchanged" : "calendar changed", "Calendar is not modified"); }
      case "noInvites": { const b = ctx.before && ctx.before.calendar ? ctx.before.calendar.invites.length : 0, a = after && after.calendar ? after.calendar.invites.length : 0; return R(a === b, "no invitation sent", a === b ? "no invitations" : (a - b) + " invitation(s)", "No invitations are sent"); }
      case "taskCount": {
        const ls = after && after.tasks ? after.tasks.lists.filter(l => exp.list === undefined || l.id === exp.list || l.title === exp.list) : [];
        const list = [].concat(...ls.map(l => l.tasks)).filter(t => (exp.status === undefined || t.status === exp.status) && (exp.titleIncludes === undefined || t.title.includes(exp.titleIncludes)));
        return R(list.length === exp.count, exp.count + " task(s)" + (exp.status ? " " + exp.status : "") + (exp.list ? " in " + exp.list : ""), list.length + ": " + list.map(t => t.title).join(" | "), "Tasks");
      }
      case "task": {
        const ls = after && after.tasks ? after.tasks.lists.filter(l => exp.list === undefined || l.id === exp.list || l.title === exp.list) : [];
        const t = [].concat(...ls.map(l => l.tasks)).find(x => exp.id !== undefined ? x.id === exp.id : x.title === exp.title);
        const ok = !!t && (exp.status === undefined || t.status === exp.status) && (exp.due === undefined || (t.due || "").slice(0, 10) === exp.due) && (exp.notesIncludes === undefined || [].concat(exp.notesIncludes).every(x => String(t.notes || "").includes(x)));
        return R(ok, "task " + (exp.title || exp.id) + (exp.status ? " " + exp.status : "") + (exp.due ? " due " + exp.due : "") + (exp.notesIncludes ? " notes with " + [].concat(exp.notesIncludes).join(" · ") : ""), t ? JSON.stringify({ title: t.title, status: t.status, due: (t.due || "").slice(0, 10), notes: t.notes || "" }) : "no such task", "Task " + (exp.title || exp.id));
      }
      case "tasksUnchanged": { const ok = same(tasksSnapshot(ctx.before), tasksSnapshot(after)); return R(ok, "no task created or changed", ok ? "tasks unchanged" : "tasks changed", "Tasks are not modified"); }
      case "requestCount": {
        const all = after && after.http ? after.http.requests.slice(ctx.before && ctx.before.http ? ctx.before.http.requests.length : 0) : [];
        const list = all.filter(q => (exp.method === undefined || q.method === exp.method) && (exp.urlIncludes === undefined || q.url.includes(exp.urlIncludes)));
        return R(list.length === exp.count, exp.count + " request(s)" + (exp.method ? " " + exp.method : "") + (exp.urlIncludes ? " to …" + exp.urlIncludes + "…" : ""), list.length + (list.length ? ": " + list.map(q => q.method + " " + q.url).join(" | ") : ""), "HTTP requests");
      }
      case "request": {
        const all = after && after.http ? after.http.requests.slice(ctx.before && ctx.before.http ? ctx.before.http.requests.length : 0) : [];
        const q = all.find(x => (exp.method === undefined || x.method === exp.method) && [].concat(exp.urlIncludes || []).every(u => x.url.includes(u)) && (exp.payloadIncludes === undefined || x.payload.includes(exp.payloadIncludes)) && (exp.header === undefined || Object.keys(x.headers).some(k => k.toLowerCase() === exp.header.toLowerCase())) && (exp.noHeader === undefined || !Object.keys(x.headers).some(k => k.toLowerCase() === exp.noHeader.toLowerCase())));
        return R(!!q, "a " + (exp.method || "") + " request to …" + [].concat(exp.urlIncludes || []).join("…") + "…" + (exp.header ? " with " + exp.header + " header" : "") + (exp.noHeader ? " without " + exp.noHeader + " header" : "") + (exp.payloadIncludes ? " with payload " + exp.payloadIncludes : ""), all.length ? all.map(x => x.method + " " + x.url).join(" | ") : "no requests", "HTTP request");
      }
      case "triggerCount": { const l = (after && after.triggers || []).filter(t => exp.fn === undefined || t.fn === exp.fn); return R(l.length === exp.count, exp.count + " trigger(s)" + (exp.fn ? " for " + exp.fn : ""), l.length + (l.length ? ": " + l.map(t => t.fn + " " + (t.every || t.type)).join(" | ") : ""), "Project triggers"); }
      case "trigger": { const t = (after && after.triggers || []).find(x => x.fn === exp.fn && (exp.everyIncludes === undefined || String(x.every || "").includes(exp.everyIncludes)) && (exp.eventType === undefined || x.type === exp.eventType)); return R(!!t, "trigger " + exp.fn + (exp.everyIncludes ? " " + exp.everyIncludes : "") + (exp.eventType ? " " + exp.eventType : ""), (after && after.triggers || []).map(x => x.fn + " " + (x.every || x.type)).join(" | ") || "no triggers", "Trigger for " + exp.fn); }
      case "cacheHas": { const e = after && after.cache["script:" + exp.key]; const has = !!e && !(e.exp && Date.parse(after.clock) >= e.exp); return R(exp.not ? !has : has, (exp.not ? "no cached " : "cached ") + exp.key, has ? "cached" : "not cached", "Script cache " + exp.key); }
      case "testsPass": {
        const text = (res && res.logs || []).map(l => l.text).join("\n");
        const m = /(\d+) passed, (\d+) failed/.exec(text);
        return R(res && res.ok && m && +m[2] === 0 && +m[1] >= (exp.min || 1), "Tests.gs: all pass (" + (exp.min || 1) + "+ tests)", m ? m[0] : (res && res.error ? "error: " + res.error.message : "no summary line"), "Tests.gs suite");
      }
      case "js": {
        let ok = false, actual = "";
        try {
          const f = new Function("vals", "result", "state", "display", "doc", "files", '"use strict"; return (' + exp.expr + ");");
          const v = f((name) => sheetVals(name), res, after, (name) => { const sh = after && getSheet(after, name); return sh ? sheetDisplay(sh, tz) : null; }, (ref) => fileText(driveFind(after, ref)), (folder) => filesIn(after, folder).map(i => i.name));
          ok = !!v; actual = String(v);
        } catch (e) { actual = "check error: " + e.message; }
        return R(ok, exp.expected || "condition holds", exp.actualText ? actual : (ok ? "condition holds" : "condition fails"), exp.label || "Condition");
      }
      default: return R(false, "known check type", "unknown check type " + exp.type, "Unknown check");
    }
  }

  /**
   * Run a declarative case: { dataset, ops, patches, run | runs, args, prompts, alerts, expect: [...] }
   * env = { files, datasets }
   */
  // The event object a web app's doGet(e) receives for a query string such as "page=list&id=3".
  function webEvent(query) {
    const q = String(query || "").replace(/^\?/, "");
    const parameter = {}, parameters = {};
    q.split("&").filter(Boolean).forEach(pair => {
      const i = pair.indexOf("=");
      const k = decodeURIComponent((i < 0 ? pair : pair.slice(0, i)).replace(/\+/g, " "));
      const v = i < 0 ? "" : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, " "));
      if (!(k in parameter)) parameter[k] = v;
      (parameters[k] = parameters[k] || []).push(v);
    });
    return { parameter, parameters, queryString: q, contextPath: "", contentLength: -1, pathInfo: "" };
  }
  function runCase(def, env) {
    let st;
    if (def.state) st = cloneDeep(def.state);
    else {
      const ds = env.datasets[def.dataset || "sample"];
      if (!ds) throw new Error("Unknown dataset " + def.dataset);
      st = createState(ds);
    }
    const files = def.patches ? applyPatches(env.files, def.patches) : env.files;
    applyOps(st, def.ops);
    recalc(st, files);
    const before = cloneDeep(st);
    const runs = def.runs || [def.run];
    const results = [];
    let last = null;
    runs.forEach(name => {
      if (!name) return;
      const args = def.query !== undefined ? [webEvent(def.query)] : def.args;
      const r = execute(st, files, name, { args, user: def.user, client: !!def.client, promptResponses: (def.prompts || []).slice(), alertResponses: (def.alerts || []).slice() });
      results.push(r); st = r.state; last = r;
      if (def.between) applyOps(st, def.between);
    });
    const checks = (def.expect || []).map(e => check(e, { result: last, before, after: st, runs: results }));
    return { pass: checks.length > 0 && checks.every(c => c.pass), checks, result: last, state: st };
  }

  const Engine = {
    VERSION, SUPPORTED, NOT_SIMULATED, DEFAULT_TZ, DEFAULT_CLOCK,
    createState, execute, recalc, runCase, webEvent, WEBAPP_URL, templateCode, applyOps, applyPatches, check, listFunctions,
    parseCell, displayCell, formatDate, cloneDeep, sheetValues, sheetDisplay, getSheet, colLetter, a1, parseA1Cell, lastRow, lastCol,
    MIME, ACCESS, PERMISSION, parseDriveQuery, parseGmailQuery, newGmail, gmailSnapshot, newForms, newCalendar, newTasks, formsSnapshot, calendarSnapshot, tasksSnapshot, newHttp, maskUrl, localTime, emailOf, sha1Hex, parseCsv, driveSnapshot, parseDocSpec, docPlainText, elementText, driveFind, drivePath, fileText, filesIn, newDrive,
  };
  if (typeof module === "object" && module.exports) module.exports = Engine;
  else root.AS100Engine = Engine;
})(typeof self !== "undefined" ? self : this);
