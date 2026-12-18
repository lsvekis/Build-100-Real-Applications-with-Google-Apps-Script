# Project 53 — Spreadsheet Data Entry Dialog

A modal data entry dialog for an Expenses sheet. Dialog.html is a form whose category list comes from a Categories sheet through a template. The browser checks for empty fields as a convenience; the server checks every rule again (dates, allowed categories, amounts, receipts, duplicates) before appending one clean row. Save and add another keeps the dialog open; Save and close closes it with google.script.host.close().

## Architecture

- **Open the dialog** — Template values from the sheet and DE. (input: Menu click (server); output: A modal dialog)
- **Categories from a sheet** — Escaped with <?= ?>. (input: Categories!A:A; output: <option> elements)
- **Quick browser check** — Convenience only. (input: The form; output: A message or a server call)
- **Server validation** — Every rule, every time. (input: The form object; output: Errors or clean values)
- **Duplicates and save** — Then reset or close. (input: Clean values; output: One new row)

## Code walkthrough

### 1. Open a modal dialog (Code.gs lines 29–37)

```javascript
function showEntryDialog() {
  const template = HtmlService.createTemplateFromFile("Dialog");
  template.categories = getCategories();
  template.maxAmount = DE.maxAmount;
  template.receiptOver = DE.receiptOver;
  template.maxDescription = DE.maxDescription;
  template.today = Utilities.formatDate(today_(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const html = template.evaluate().setWidth(DE.width).setHeight(DE.height);
  SpreadsheetApp.getUi().showModalDialog(html, DE.title);
```

The template gets the category list, the limits and today's date as properties. evaluate() runs the scriptlets on the server; setWidth() and setHeight() size the dialog; showModalDialog() opens it with a title and blocks the sheet until it closes.

- **Why:** The form is prepared with live values, so the browser never has to ask for them.
- **Input:** 5 categories, DE limits
- **Output:** A dialog titled New expense
- **Watch out:** A missing Categories sheet stops the dialog before it opens, with a clear message.
- **Modify it:** Use showModelessDialog() so people can still click the sheet.

### 2. A select list from the sheet (Dialog.html lines 16–18)

```javascript
        <? for (var i = 0; i < categories.length; i++) { ?>
        <option><?= categories[i] ?></option>
        <? } ?>
```

<? ?> scriptlets run code without printing it, so this loop repeats the <option> line once per category. <?= ?> prints the value with HTML escaping, so a category such as "Travel & Hotels" appears as text and can never become markup.

- **Why:** The sheet owner can change categories without touching the code.
- **Input:** ["Travel", "Meals", …]
- **Output:** <option>Travel</option> …
- **Watch out:** <?!= ?> would print markup from the sheet unescaped (investigation 1).
- **Modify it:** Mark the most used category as selected.

### 3. Browser check, then the server (Dialog.html lines 54–72)

```javascript
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var closeAfter = e.submitter && e.submitter.value === "close";
        var missing = missingFields();
        if (missing.length) { say("Please fill in: " + missing.join(", ") + ".", true); return; }
        setBusy(true);
        say("Saving…");
        google.script.run
          .withSuccessHandler(function (res) {
            setBusy(false);
            if (closeAfter) { google.script.host.close(); return; }
            var date = form.elements.date.value;
            form.reset();
            form.elements.date.value = date;
            say(res.message);
            form.elements.employee.focus();
          })
          .withFailureHandler(function (err) { setBusy(false); say(err.message, true); })
          .submitExpense(form);
```

This browser-side handler stops the normal form submission, reports empty fields immediately, disables the buttons and sends the whole form to submitExpense(). The success handler either closes the dialog (Save and close) or clears it for the next claim; the failure handler shows the server's message.

- **Why:** Quick feedback for obvious mistakes, and one path for everything the server decides.
- **Input:** Clicks on the two Save buttons
- **Output:** A message, a cleared form or a closed dialog
- **Watch out:** Re-enabling the buttons only on success would lock the form after an error.
- **Modify it:** Keep the employee name after Save and add another.

### 4. Every rule on the server (Code.gs lines 67–95)

```javascript
function validateExpense(form, categories, today) {
  const errors = [];
  let date = null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(form.date || "").trim());
  if (!m) errors.push("Date is required.");
  else {
    date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const oldest = new Date(today.getFullYear(), today.getMonth(), today.getDate() - DE.maxAgeDays);
    if (date > today) errors.push("Date cannot be in the future.");
    else if (date < oldest) errors.push("Date must be within the last " + DE.maxAgeDays + " days.");
  }
  const employee = String(form.employee || "").trim().replace(/\s+/g, " ");
  if (!employee) errors.push("Employee is required.");
  const category = String(form.category || "").trim();
  if (categories.indexOf(category) < 0) errors.push("Choose a category from the list.");
  const amountText = String(form.amount || "").trim();
  let amount = null;
  if (!/^\d+(\.\d{1,2})?$/.test(amountText)) errors.push("Amount must be a number with up to 2 decimals.");
  else {
    amount = Number(amountText);
    if (amount <= 0) errors.push("Amount must be more than 0.");
    else if (amount > DE.maxAmount) errors.push("Amount must be at most " + DE.maxAmount + ".");
  }
  const description = String(form.description || "").trim();
  if (!description) errors.push("Description is required.");
  else if (description.length > DE.maxDescription) errors.push("Description must be at most " + DE.maxDescription + " characters.");
  const receipt = form.receipt === "yes";
  if (amount !== null && amount > DE.receiptOver && !receipt) errors.push("A receipt is required over " + DE.receiptOver + ".");
  return { errors: errors, value: { date: date, employee: employee, category: category, amount: amount, description: description, receipt: receipt } };
```

Each field is checked and tidied: a real yyyy-mm-dd date that is not in the future or older than maxAgeDays, an employee, a category from the sheet's list, an amount with at most two decimals between 0 and maxAmount, a description, and a receipt when the amount is over receiptOver. All problems are collected so the person can fix them in one go.

- **Why:** The sheet only receives rows that follow the rules, whoever sends them.
- **Input:** { amount: "120", receipt: undefined }
- **Output:** ["A receipt is required over 75."]
- **Watch out:** Checking the checkbox for the wrong value refuses every claim (investigation 2).
- **Modify it:** Allow amounts like 12,50 by accepting a comma.

### 5. Refuse duplicates, then save (Code.gs lines 54–63)

```javascript
function submitExpense(form) {
  const check = validateExpense(form || {}, getCategories(), today_());
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  const sh = sheet_();
  const dup = findDuplicate(sh.getDataRange().getValues().slice(1), v);
  if (dup) throw new Error("This looks like a duplicate of row " + dup + ". Check the sheet before entering it again.");
  sh.appendRow([v.date, v.employee, v.category, v.amount, v.description, v.receipt ? "Yes" : "No", Session.getActiveUser().getEmail()]);
  const row = sh.getLastRow();
  return { row: row, message: "Saved row " + row + ": " + v.employee + ", " + v.category + ", " + v.amount.toFixed(2) };
```

After validation, findDuplicate() looks for a claim with the same day, employee and amount. If there is one, the error names its row. Otherwise appendRow() writes the clean values, including Yes or No for the receipt and the email of the person who entered it.

- **Why:** Double entries are the most common mistake in shared sheets.
- **Input:** A valid form
- **Output:** { row: 5, message: "Saved row 5: Ana Silva, Supplies, 64.80" }
- **Watch out:** Comparing dates with === never finds a duplicate (investigation 3).
- **Modify it:** Allow a duplicate when a Confirm box is ticked (exercise 5).

## Guided build

1. **Look at the sheets** — Open the Data tab: Expenses and Categories. Open Dialog.html in the Code tab. Expected: Which claims needed a receipt? Checkpoint: The claims are loaded
2. **Validate on the server** — Write validateExpense(). Click Check Step: it submits a good form and an empty one. Expected: Row 5 is added; the empty form is refused with five messages. Checkpoint: Forms are checked on the server
3. **Refuse duplicates** — Write findDuplicate(). Click Check Step: it submits Ben's team lunch again. Expected: The duplicate of row 3 is refused. Checkpoint: Duplicates are refused
4. **Open the dialog** — Write showEntryDialog(). Click Check Step, then Run Application and fill in the dialog above the grid. Expected: A dialog titled New expense. Checkpoint: The dialog opens

## Reflection

- Which rules in your sheets are only written in someone's head?
- What should the browser check, and what only the server?
- When is a modal dialog better than a sidebar?
- How would you let someone override a rule safely?
- Who should be recorded as entering each row?

