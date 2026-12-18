# Project 97 — Guided exercises

## 1. Read the add-on (understand)

**Objective:** Explain its parts.

**Instructions:** Run onHomepage and onGmailMessage, read appsscript.json and ADDON.md, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the homepage card.
2. Open the laptop email's card.
3. Read the oauthScopes.

<details><summary>Solution</summary>

3; R-2; gmail.addons.current.message.metadata.

**Why:** Triggers, cards and the narrowest scope.

</details>

## 2. Rename the button (modify)

**Objective:** Change a card.

**Instructions:** Change the Add to tracker button's text to Track this email.

**Starting point:** the complete solution with the `sample` data

**Expected result:** The projector email's card shows Track this email.

**Hints:**

1. Find Add to tracker.
2. It is a TextButton.
3. setText.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
addButton(CardService.newTextButton().setText("Add to tracker")
```

with:

```javascript
addButton(CardService.newTextButton().setText("Track this email")
```

**Why:** Card text is code: change it, save, refresh Gmail.

</details>

## 3. Count the open requests (build)

**Objective:** Reuse the tracker reader.

**Instructions:** Add openCount(): it logs Open: 3 (1 high) on the sample.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Open: 3 (1 high)

**Hints:**

1. Use readRequests_(trackerSheet_()).
2. Filter Open.
3. Count High.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function notify_(text) {
```

with:

```javascript
/** Logs how many requests are open, and how many of them are high priority. */
function openCount() {
  const open = readRequests_(trackerSheet_()).filter(r => r.status === "Open");
  const text = "Open: " + open.length + " (" + open.filter(r => r.priority === "High").length + " high)";
  console.log(text);
  return open.length;
}

function notify_(text) {
```

**Why:** The same helpers serve cards and plain functions.

</details>

## 4. Test the shortest summary (test)

**Objective:** Protect the boundary.

**Instructions:** Add a test: a three-character summary such as Fan is fine. Verify runs your tests on the real code and on a version that uses <= for the minimum.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. Use Fan and Normal.
3. Expect "".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a summary that is too short is refused"
```

with:

```javascript
    test_("a three-character summary is fine", () => {
      assertEqual_(inputProblem_("Fan", "Normal"), "");
    }),
    test_("a summary that is too short is refused"
```

**Why:** Test both sides of every limit.

</details>

## 5. A notes field (extend)

**Objective:** Add an input end to end.

**Instructions:** Add a multiline Notes TextInput (field name notes) under the priority, and store its value in column J of the new row.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Notes are stored in Requests J7.

**Hints:**

1. Add the widget in messageCard_.
2. Read it with inputValue_(e, "notes").
3. Append it as the tenth value.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    section.addWidget(CardService.newButtonSet().addButton(CardService.newTextButton().setText("Add to tracker")
```

with:

```javascript
    section.addWidget(CardService.newTextInput().setFieldName("notes").setTitle("Notes").setMultiline(true));
    section.addWidget(CardService.newButtonSet().addButton(CardService.newTextButton().setText("Add to tracker")
```

In `Code.gs` replace:

```javascript
summary, priority, "Open", Session.getActiveUser().getEmail(), new Date()]);
```

with:

```javascript
summary, priority, "Open", Session.getActiveUser().getEmail(), new Date(), inputValue_(e, "notes").slice(0, 500)]);
```

**Why:** Card, action and sheet change together.

</details>

## Debugging investigations

### The add-on shows an error

After installing the test deployment, the homepage card shows an error instead of the requests.

**Expected:** The homepage card

**Actual:** Add TRACKER_SHEET_ID in Script Properties: the ID of the tracker spreadsheet.

**Symptoms:**

- Every card fails
- Script Properties is empty
- The tracker spreadsheet exists

**Hints:**

1. Read the message.
2. Open Project Settings → Script Properties.
3. Where does the ID come from?

<details><summary>Cause and fix</summary>

TRACKER_SHEET_ID is not set, so the add-on does not know which spreadsheet to open

Add the tracker's ID (from its URL) as TRACKER_SHEET_ID. Configuration lives in Script Properties, not in the code.

**Prevention:** Check configuration first and say exactly what to add.

</details>

### Every summary is refused

Since a small refactor, Add to tracker always says Summary must be 3 to 120 characters, even for a long summary.

**Expected:** Added R-6.

**Actual:** Summary must be 3 to 120 characters.

**Symptoms:**

- The card shows the summary
- The priority is also ignored (Normal is used)
- No row is added

**Hints:**

1. Log e.commonEventObject.formInputs.
2. How many values does stringInputs.value hold?
3. Which index is read?

<details><summary>Cause and fix</summary>

inputValue_ reads the second value of stringInputs.value, which does not exist for a single input

A text input sends a list with one value: index 0.

**Prevention:** Test inputValue_ with a real-shaped event object.

</details>

### The projector email is tracked twice

Ana's projector email was added by a colleague a minute ago. You still had the old card open and clicked Add to tracker: now it is R-6 and R-9.

**Expected:** Already tracked as R-6.

**Actual:** Added R-9.

**Symptoms:**

- Your card was opened before R-6 was added
- Two rows have Message ID msg-2001
- The lock was granted

**Hints:**

1. What did the card know when it was opened?
2. What does the action read under the lock?
3. What should it do with an existing row?

<details><summary>Cause and fix</summary>

The action no longer checks, under the lock, whether the message is already tracked

Cards can be out of date. The action must check the current tracker under the lock. Delete the extra row yourself.

**Prevention:** Key every write by what makes it unique, and check it inside the lock.

</details>

## Experiments

1. **Two on the homepage** — Set TRACKER.recent to 2. Predict: TRACKER.recent becomes 2. Which open request disappears from the homepage? Expected: R-4 and R-3 are listed; the count still says 3.
2. **Longer summaries only** — Set TRACKER.minSummary to 5. Predict: minSummary becomes 5. Someone adds the Hi email with the summary Fan. What happens? Expected: Summary must be 5 to 120 characters.
3. **No High priority** — Set TRACKER.priorities to Low and Normal. Predict: High is removed from TRACKER.priorities, but an old card still sends High. What happens? Expected: Priority must be Low, Normal.
4. **Shorter summaries** — Set TRACKER.maxSummary to 20. Predict: maxSummary becomes 20. What is prefilled for Projector in room B is broken? Expected: The first 20 characters, and the hint says 3 to 20.
5. **R-2 is already done** — Set Requests G3 to Done. Predict: R-2 was marked Done in the sheet. What does the laptop email's card show? Expected: The status, without Mark done.
