# Project 97 — Professional Google Workspace Add-on Prototype

A Google Workspace add-on prototype for Gmail, built with Card Service and documented end to end. Request Tracker shows open requests on its homepage card. When an email is open, it offers to add the email to a tracker spreadsheet with a summary and priority, or shows its status with a Mark done button if it is already tracked. Actions read the open message again with the event's access token, check inputs on the server, run under a lock and record each email once. ADDON.md explains the architecture, testing with a test deployment, every scope, and what publication would need.

## Architecture

- **Manifest** — Gmail calls the add-on's functions. (input: appsscript.json; output: Triggers and scopes)
- **Homepage card** — Open requests. (input: Tracker rows; output: Card)
- **Open email** — Temporary, narrow access. (input: e.gmail; output: Subject and sender)
- **Message card** — Tracked or not. (input: Message, tracker; output: Form or status)
- **Card action** — Checked, once per email. (input: formInputs; output: Row and ActionResponse)

## Code walkthrough

### 1. The homepage card (Code.gs lines 29–37)

```javascript
function homeCard_() {
  const open = readRequests_(trackerSheet_()).filter(r => r.status === "Open");
  const high = open.filter(r => r.priority === "High").length;
  const section = CardService.newCardSection().setHeader("Open requests");
  section.addWidget(CardService.newDecoratedText().setTopLabel("Open").setText(String(open.length)).setBottomLabel(high + " high priority"));
  open.slice(-TRACKER.recent).reverse().forEach(r => {
    section.addWidget(CardService.newDecoratedText().setTopLabel(r.id + " · " + r.priority).setText(r.summary).setBottomLabel(r.from).setWrapText(true));
  });
  if (!open.length) section.addWidget(CardService.newTextParagraph().setText("No open requests. Open an email to add one."));
```

The tracker's open requests are counted, with the high priority ones, and the newest three are listed as DecoratedText widgets.

- **Why:** The homepage is what people see when no email is open: a quick view of the queue.
- **Input:** Five requests, three open
- **Output:** Open 3, 1 high priority; R-4, R-3, R-2
- **Watch out:** Listing every request would make a long, slow card.
- **Modify it:** Show two requests (Experiment 1).

### 2. Read only the open email (Code.gs lines 50–53)

```javascript
function currentMessage_(e) {
  if (!e || !e.gmail || !e.gmail.messageId) throw new Error("Open an email first: this action needs the open message.");
  GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken);
  return GmailApp.getMessageById(e.gmail.messageId);
```

The event carries the open message's ID and a temporary access token. With the token set, the script can read that message's metadata, and nothing else in the mailbox.

- **Why:** The narrow metadata scope is enough for subject and sender, and users see a smaller permission request.
- **Input:** e.gmail.messageId msg-2001
- **Output:** Projector in room B is broken, from Ana Silva
- **Watch out:** Without the token, real Gmail refuses to read the message.
- **Modify it:** Change the summary length (Experiment 4).

### 3. Form or status (Code.gs lines 57–72)

```javascript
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
```

A tracked email shows its request ID, status and summary, with Mark done while it is open. An untracked email gets a summary field filled with the subject, a priority list with Normal selected and an Add to tracker button.

- **Why:** People see at once whether someone already took the email.
- **Input:** msg-1002 (R-2) and msg-2001
- **Output:** Already tracked: R-2 · Open; the add form
- **Watch out:** Passing the subject in action parameters would let a modified card write anything.
- **Modify it:** Rename the button (Exercise 2).

### 4. The action: checked, once, locked (Code.gs lines 80–95)

```javascript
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
```

The summary and priority are read from formInputs and checked on the server. The message is read again with the token. Under a lock, the tracker is read: an email already there gets Already tracked; otherwise one row is added and the card is updated.

- **Why:** Two people with the same email open, or one person clicking twice, still make one request.
- **Input:** Projector in room B shows no picture, High
- **Output:** Added R-6.
- **Watch out:** Skipping the check under the lock adds a second row from a stale card (Investigation 3).
- **Modify it:** Add a notes field (Exercise 5).

### 5. Inputs are checked on the server (Code.gs lines 125–127)

```javascript
function inputProblem_(summary, priority) {
  if (summary.length < TRACKER.minSummary || summary.length > TRACKER.maxSummary) return "Summary must be " + TRACKER.minSummary + " to " + TRACKER.maxSummary + " characters.";
  if (TRACKER.priorities.indexOf(priority) < 0) return "Priority must be " + TRACKER.priorities.join(", ") + ".";
```

The summary must be 3 to 120 characters and the priority one of the listed values. A problem becomes a notification and nothing is written.

- **Why:** A card is only a form; the server decides what is stored.
- **Input:** ok
- **Output:** Summary must be 3 to 120 characters.
- **Watch out:** Using <= for the minimum would refuse a valid three-character summary (Exercise 4).
- **Modify it:** Try an unknown priority (Experiment 3).

## Guided build

1. **Look at the tracker and the mailbox** — Open Requests and the Gmail tab, then read ADDON.md. Expected: Which emails are not tracked yet? Checkpoint: The tracker is loaded
2. **The homepage card** — Write homeCard_(). Click Check Step. Expected: Open 3, 1 high priority, three requests. Checkpoint: The homepage card is built
3. **The message card** — Write messageCard_(). Click Check Step. Expected: The projector email gets the form; the laptop email its status. Checkpoint: Message cards are built
4. **Add to tracker** — Write addRequest(). Click Check Step. Expected: R-6 is added once. Checkpoint: Emails are tracked once

## Reflection

- Which email-based work in your team could use an add-on?
- Which scope would you need, and could it be narrower?
- Who would test it before others install it?
- Would you publish it privately or publicly?
- What should the add-on never do on its own?

