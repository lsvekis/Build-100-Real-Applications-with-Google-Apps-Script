# Project 58 — Searchable Document Resource Portal

A searchable portal for approved documents listed in a Resources sheet. The server decides what each person may see: only Approved resources, Managers resources only for people in the Managers sheet, and links only when they point to Google Docs or Drive. Results are ranked by where the search words appear (title, topic, summary). The browser never receives drafts, retired documents or resources for other audiences, so nothing can leak through the page.

## Architecture

- **Who is asking?** — Decided on the server. (input: Session.getActiveUser(); output: staff or manager)
- **What may they see?** — Drafts never leave the server. (input: Status and Audience; output: Visible rows only)
- **Rank the matches** — Title matches first. (input: Search words; output: Scores)
- **Safe links** — Prefix check. (input: URL cells; output: Allowed links or "")
- **Show results** — textContent and noopener. (input: Plain items; output: The list)

## Code walkthrough

### 1. The role comes from the server (Code.gs lines 56–58)

```javascript
function roleFor(email, managers) {
  const e = String(email || "").trim().toLowerCase();
  return e && managers.indexOf(e) >= 0 ? "manager" : "staff";
```

searchResources() asks Session.getActiveUser() for the visitor's email on the server and compares it, lower-cased, with the Managers list. The page never says who it is or what role it has, so nobody can claim to be a manager by changing browser code. An empty email is always staff.

- **Why:** Access decisions must use information the visitor cannot change.
- **Input:** "ana@example.com"
- **Output:** "manager"
- **Watch out:** A Managers entry typed with capitals is missed if the list is not lower-cased (investigation 2).
- **Modify it:** Read roles from a column instead of a separate sheet.

### 2. Filter before sending (Code.gs lines 62–65)

```javascript
function isVisible(r, role) {
  if (String(r[RC.status]).trim().toLowerCase() !== "approved") return false;
  const audience = String(r[RC.audience]).trim().toLowerCase();
  return audience === "all staff" || (audience === "managers" && role === "manager");
```

A row is visible only when its Status is Approved and its Audience is All staff, or Managers for a manager. Unknown audiences are visible to nobody. Rows that fail are dropped on the server, so drafts and other audiences never appear in any response.

- **Why:** Anything sent to the browser can be read with the developer tools, hidden or not.
- **Input:** R-06 Draft, R-03 Managers
- **Output:** Both hidden from staff
- **Watch out:** Removing the status check publishes drafts (investigation 1).
- **Modify it:** Add an IT audience for a third role.

### 3. Weighted ranking (Code.gs lines 69–82)

```javascript
function scoreResource(r, words) {
  if (!words.length) return 1;
  const title = String(r[RC.title]).toLowerCase();
  const topic = String(r[RC.topic]).toLowerCase();
  const summary = String(r[RC.summary]).toLowerCase();
  let total = 0;
  for (const w of words) {
    const s = (title.indexOf(w) >= 0 ? RP.weights.title : 0) +
      (topic.indexOf(w) >= 0 ? RP.weights.topic : 0) +
      (summary.indexOf(w) >= 0 ? RP.weights.summary : 0);
    if (!s) return 0;
    total += s;
  }
  return total;
```

Each search word adds 3 if it is in the title, 2 in the topic and 1 in the summary. A word that appears nowhere makes the score 0, so every word must match. Results are sorted by score, then by title, so the most relevant documents come first.

- **Why:** People expect the document named after their search to be at the top.
- **Input:** ["travel"]
- **Output:** Travel request form 6, Expense policy 1
- **Watch out:** Adding scores without requiring every word returns too much.
- **Modify it:** Give exact title matches a bonus.

### 4. Only safe links (Code.gs lines 86–88)

```javascript
function safeUrl(url) {
  const u = String(url || "").trim();
  return RP.allowedLinks.some(prefix => u.indexOf(prefix) === 0) ? u : "";
```

A link is passed to the page only when it starts with an allowed prefix: Google Docs or Drive. Anything else, including http:// links and javascript: addresses, becomes "" and the page shows Link pending review.

- **Why:** A sheet edited by many people could otherwise send visitors anywhere.
- **Input:** "http://example.com/laptop"
- **Output:** ""
- **Watch out:** indexOf(prefix) >= 0 accepts any address that only contains the prefix (investigation 3).
- **Modify it:** Allow your intranet's address too.

### 5. Draw results safely (PortalJs.html lines 27–37)

```javascript
    data.items.forEach(function (it) {
      var li = document.createElement("li");
      var head = document.createElement(it.url ? "a" : "span");
      head.className = "title"; head.textContent = it.title;
      if (it.url) { head.href = it.url; head.target = "_blank"; head.rel = "noopener"; }
      var meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = it.type + " · " + it.topic + (it.updated ? " · updated " + it.updated : "") + (it.url ? "" : " · Link pending review");
      var summary = document.createElement("p"); summary.textContent = it.summary;
      li.appendChild(head); li.appendChild(meta); li.appendChild(summary);
      results.appendChild(li);
```

Browser-side code builds each result with textContent, so titles from the sheet cannot become HTML. Links open in a new tab with rel="noopener", and a resource without a safe link shows its title as plain text with Link pending review.

- **Why:** The page shows exactly what the server sent, nothing more.
- **Input:** R-08 with url ""
- **Output:** Plain title and a note
- **Watch out:** innerHTML with titles from the sheet could run injected markup.
- **Modify it:** Highlight the search words in titles.

## Guided build

1. **Look at the index** — Open the Data tab: Resources and Managers. Open Portal.html in the Code tab. Expected: Which resources should staff see? Checkpoint: The index is loaded
2. **Who sees what** — Write isVisible(). Click Check Step: it searches as staff and as ana@example.com. Expected: 4 for staff, 6 for a manager, never a draft. Checkpoint: Each role gets the right resources
3. **Rank the results** — Write scoreResource(). Click Check Step: it searches for travel. Expected: Travel request form first, then Expense policy. Checkpoint: The best match comes first
4. **Safe links** — Write safeUrl(). Click Check Step, then Run Application and search the simulated portal. Expected: R-08's link is withheld. Checkpoint: Only safe links reach the page

## Reflection

- Which documents do people in your team struggle to find?
- Who should see what, and how would you know who is asking?
- Where may links point?
- What should happen to old versions?
- How would you check that nothing leaks?

