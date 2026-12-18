/**
 * Project 97 — Professional Google Workspace Add-on Prototype.
 *
 * Request Tracker is a Gmail add-on built with Card Service. The homepage
 * card lists open requests from a tracker spreadsheet. When an email is
 * open, the contextual card offers to add it as a request (summary and
 * priority) or, if it is already tracked, shows its status and a Mark done
 * button. Actions re-read the open message with the event's access token
 * instead of trusting card parameters, run under a lock, and record each
 * message once. Nothing is sent and no email is changed.
 * See ADDON.md for the architecture, testing, authorization and publication.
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
  const open = readRequests_(trackerSheet_()).filter(r => r.status === "Open");
  const high = open.filter(r => r.priority === "High").length;
  const section = CardService.newCardSection().setHeader("Open requests");
  section.addWidget(CardService.newDecoratedText().setTopLabel("Open").setText(String(open.length)).setBottomLabel(high + " high priority"));
  open.slice(-TRACKER.recent).reverse().forEach(r => {
    section.addWidget(CardService.newDecoratedText().setTopLabel(r.id + " · " + r.priority).setText(r.summary).setBottomLabel(r.from).setWrapText(true));
  });
  if (!open.length) section.addWidget(CardService.newTextParagraph().setText("No open requests. Open an email to add one."));
  return CardService.newCardBuilder().setName("home")
    .setHeader(CardService.newCardHeader().setTitle(TRACKER.title).setSubtitle("Open an email to track it"))
    .addSection(section).build();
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
  const found = readRequests_(trackerSheet_()).find(r => r.messageId === message.getId());
  const section = CardService.newCardSection();
  if (found) {
    section.addWidget(CardService.newDecoratedText().setTopLabel("Already tracked").setText(found.id + " · " + found.status).setBottomLabel(found.summary).setWrapText(true));
    if (found.status === "Open") {
      section.addWidget(CardService.newButtonSet().addButton(CardService.newTextButton().setText("Mark done")
        .setOnClickAction(CardService.newAction().setFunctionName("markDone").setParameters({ requestId: found.id }))));
    }
  } else {
    section.addWidget(CardService.newTextInput().setFieldName("summary").setTitle("Summary").setValue(String(message.getSubject()).slice(0, TRACKER.maxSummary)).setHint(TRACKER.minSummary + " to " + TRACKER.maxSummary + " characters"));
    const priority = CardService.newSelectionInput().setType(CardService.SelectionInputType.DROPDOWN).setFieldName("priority").setTitle("Priority");
    TRACKER.priorities.forEach(p => priority.addItem(p, p, p === "Normal"));
    section.addWidget(priority);
    section.addWidget(CardService.newButtonSet().addButton(CardService.newTextButton().setText("Add to tracker")
      .setTextButtonStyle(CardService.TextButtonStyle.FILLED).setOnClickAction(CardService.newAction().setFunctionName("addRequest"))));
  }
  return CardService.newCardBuilder().setName("message")
    .setHeader(CardService.newCardHeader().setTitle(message.getSubject() || "(no subject)").setSubtitle(message.getFrom()))
    .addSection(section).build();
}

/** Action: adds the open message once, with the summary and priority from the card. */
function addRequest(e) {
  const summary = inputValue_(e, "summary").trim();
  const priority = inputValue_(e, "priority") || "Normal";
  const problem = inputProblem_(summary, priority);
  if (problem) return notify_(problem);
  const message = currentMessage_(e);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return notify_("The tracker is busy. Try again in a moment.");
  try {
    const sh = trackerSheet_();
    const rows = readRequests_(sh);
    const found = rows.find(r => r.messageId === message.getId());
    if (found) return respond_("Already tracked as " + found.id + ".", messageCard_(message));
    const id = nextId_(rows);
    sh.appendRow([id, message.getId(), message.getFrom(), message.getSubject(), summary, priority, "Open", Session.getActiveUser().getEmail(), new Date()]);
    return respond_("Added " + id + ".", messageCard_(message));
  } finally {
    lock.releaseLock();
  }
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
