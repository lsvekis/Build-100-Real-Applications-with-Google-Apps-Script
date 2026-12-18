/**
 * Project 97 — Professional Google Workspace Add-on Prototype (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const TRACKER = {
  title: "Request Tracker",
  sheet: "Requests",
  minSummary: 3,
  maxSummary: 120,
  priorities: ["Low", "Normal", "High"],
  recent: 3,
};
// Requests columns: ID | Message ID | From | Subject | Summary | Priority | Status | Added by | Added

/** Homepage trigger (addOns.common.homepageTrigger). */
function onHomepage(e) {
  return homeCard_();
}

/** The homepage card: open requests, newest first. */
function homeCard_() {
  // Step 2: read the open requests, and build a card named home with the header Request Tracker / Open an email to track it and a section Open requests: a DecoratedText with the count and the number of high priority ones, then the newest TRACKER.recent open requests (or a TextParagraph when there are none).
  throw new Error("homeCard_ is not built yet.");
}

/** Gmail contextual trigger: runs for every opened message. */
function onGmailMessage(e) {
  const message = currentMessage_(e);
  return messageCard_(message);
}

/** The open message, read with the event's temporary access token. */
function currentMessage_(e) {
  if (!e || !e.gmail || !e.gmail.messageId) throw new Error("Open an email first: this action needs the open message.");
  GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken);
  return GmailApp.getMessageById(e.gmail.messageId);
}

/** Add form for a new message; status (and Mark done) for a tracked one. */
function messageCard_(message) {
  // Step 3: build a card named message with the subject and sender as its header. A tracked message shows Already tracked with its ID, status and summary, plus a Mark done button (action markDone, parameter requestId) while it is Open. Otherwise show the summary TextInput, the priority DROPDOWN (Normal selected) and a FILLED Add to tracker button (action addRequest).
  throw new Error("messageCard_ is not built yet.");
}

/** Action: adds the open message once, with the summary and priority from the card. */
function addRequest(e) {
  // Step 4: check the summary and priority from the card inputs (notify and stop if wrong), read the open message with its access token, then under a script lock add one row per message ID and return a notification with the updated message card.
  return notify_("addRequest is not built yet.");
}

/** Action: marks a request done; a request that is already done is left as it is. */
function markDone(e) {
  const id = String((e.commonEventObject.parameters || {}).requestId || "");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return notify_("The tracker is busy. Try again in a moment.");
  try {
    const sh = trackerSheet_();
    const found = readRequests_(sh).find(r => r.id === id);
    if (!found) return notify_(id + " is not in the tracker.");
    if (found.status === "Open") sh.getRange(found.row, 7).setValue("Done");
    const text = found.status === "Open" ? id + " marked done." : id + " was already " + found.status + ".";
    return respond_(text, e.gmail && e.gmail.messageId ? messageCard_(currentMessage_(e)) : homeCard_());
  } finally {
    lock.releaseLock();
  }
}

/** The first value of a card input, or "". */
function inputValue_(e, name) {
  const f = e && e.commonEventObject && e.commonEventObject.formInputs && e.commonEventObject.formInputs[name];
  return f && f.stringInputs && f.stringInputs.value && f.stringInputs.value.length ? String(f.stringInputs.value[0]) : "";
}

/** What is wrong with the card's inputs, or "". */
function inputProblem_(summary, priority) {
  if (summary.length < TRACKER.minSummary || summary.length > TRACKER.maxSummary) return "Summary must be " + TRACKER.minSummary + " to " + TRACKER.maxSummary + " characters.";
  if (TRACKER.priorities.indexOf(priority) < 0) return "Priority must be " + TRACKER.priorities.join(", ") + ".";
  return "";
}

/** R-<highest number + 1>. */
function nextId_(rows) {
  return "R-" + (rows.reduce((m, r) => Math.max(m, Number(String(r.id).replace("R-", "")) || 0), 0) + 1);
}

function notify_(text) {
  return CardService.newActionResponseBuilder().setNotification(CardService.newNotification().setText(text)).build();
}

function respond_(text, card) {
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(text))
    .setNavigation(CardService.newNavigation().updateCard(card)).build();
}

function trackerSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("TRACKER_SHEET_ID");
  if (!id) throw new Error("Add TRACKER_SHEET_ID in Script Properties: the ID of the tracker spreadsheet.");
  const sh = SpreadsheetApp.openById(id).getSheetByName(TRACKER.sheet);
  if (!sh) throw new Error("The tracker spreadsheet has no " + TRACKER.sheet + " sheet. Run setupTracker().");
  return sh;
}

function readRequests_(sh) {
  return sh.getDataRange().getValues().slice(1).map((r, i) => ({ row: i + 2, id: String(r[0]), messageId: String(r[1]), from: String(r[2]), subject: String(r[3]), summary: String(r[4]), priority: String(r[5]), status: String(r[6]) })).filter(r => r.id);
}
