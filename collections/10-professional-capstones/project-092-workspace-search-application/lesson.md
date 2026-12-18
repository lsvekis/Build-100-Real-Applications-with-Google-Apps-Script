# Project 92 — Intelligent Google Workspace Search Application

A search sidebar for Google Sheets that looks through the Drive folders and Gmail labels a Sources sheet allows, and nowhere else. Each result shows its evidence, a passage copied from the file or email that contains the search words, so people can judge a result without opening it. Results are ranked by where and how often the words appear. The browser sends only the words; the server decides what may be searched. Every search is logged by words and count, and nothing is changed.

## Architecture

- **Search box** — Only the words leave the browser. (input: Words typed in the sidebar; output: search(query))
- **Clean the words** — No short or common words. (input: Query; output: Up to five words)
- **Allowed sources** — Decided on the server. (input: Sources sheet; output: Allowed folders and labels)
- **Search Drive and Gmail** — Read only. (input: Words + sources; output: Matches)
- **Rank and quote** — Title 3, mention 1, phrase 5. (input: Matches; output: Results with evidence)
- **Show safely and log** — Text, never HTML. (input: Results; output: Sidebar list, Search Log row)

## Code walkthrough

### 1. The server decides where to search (Code.gs lines 31–43)

```javascript
function search(query) {
  const terms = terms_(query);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sources = sourcesFrom_(ss.getSheetByName(SEARCH.sourcesSheet).getDataRange().getValues().slice(1));
  let results = [];
  sources.allowed.forEach(s => {
    const found = s.kind === "Drive folder" ? searchDrive_(s, terms) : searchGmail_(s, terms);
    results = results.concat(found);
  });
  results.sort((a, b) => b.score - a.score || (a.title < b.title ? -1 : 1));
  results = results.slice(0, SEARCH.maxResults);
  ss.getSheetByName(SEARCH.logSheet).appendRow([new Date(), Session.getActiveUser().getEmail(), terms.join(" "), results.length]);
  return { terms: terms, results: results, searched: sources.allowed.map(s => s.name), notAllowed: sources.notAllowed };
```

search() receives only the words. It reads the allowed sources from the sheet, searches each one, sorts by score and title, keeps the top ten, logs the words and the count, and returns the results with the names of the places searched.

- **Why:** Anything the browser sends can be changed by the person using it. Keeping folder IDs and labels on the server means the Sources sheet really is the limit.
- **Input:** parental leave
- **Output:** 4 results from HR policies and Client email
- **Watch out:** A search(query, folderId) parameter would let anyone search any folder the script can open.
- **Modify it:** Count searches per user (Exercise 3).

### 2. Clean words and allowed sources (Code.gs lines 47–67)

```javascript
function terms_(query) {
  const words = String(query || "").toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/);
  const out = [];
  words.forEach(w => {
    if (w.length >= 3 && SEARCH.stopWords.indexOf(w) < 0 && out.indexOf(w) < 0) out.push(w);
  });
  if (!out.length) throw new Error("Type at least one word of three or more letters.");
  return out.slice(0, SEARCH.maxTerms);
}

/** The Sources sheet: allowed sources, and how many rows are not allowed. A wrong kind stops the search. */
function sourcesFrom_(rows) {
  const out = { allowed: [], notAllowed: 0 };
  rows.filter(r => String(r[1]).trim()).forEach(r => {
    const kind = String(r[0]).trim();
    if (kind !== "Drive folder" && kind !== "Gmail label") throw new Error("Sources: \"" + kind + "\" is not a kind. Use Drive folder or Gmail label.");
    if (String(r[3]).trim().toLowerCase() !== "yes") {
      out.notAllowed++;
      return;
    }
    out.allowed.push({ kind: kind, id: String(r[1]).trim(), name: String(r[2]).trim() || String(r[1]).trim() });
```

Words are lower-cased, stripped of anything but letters, digits and hyphens, and kept only when they have three letters or more, are not common words and are new. The Sources sheet is read row by row: a wrong kind stops the search; only Allowed = Yes rows are kept.

- **Why:** Clean words make safe queries and fair scores. A clear refusal beats searching with nothing.
- **Input:** What is OUR parental-leave policy??
- **Output:** parental-leave, policy
- **Watch out:** Treating any non-empty Allowed value as yes would allow a source marked No (Investigation 2).
- **Modify it:** Add more common words to stopWords.

### 3. Search inside one allowed folder (Code.gs lines 73–82)

```javascript
function searchDrive_(source, terms) {
  // terms_() keeps only letters, digits and hyphens, so no quote can end the query early.
  const q = "trashed = false and (" + terms.map(t => "fullText contains '" + t + "'").join(" or ") + ")";
  const it = DriveApp.getFolderById(source.id).searchFiles(q);
  const out = [];
  while (it.hasNext() && out.length < SEARCH.maxPerSource) {
    const file = it.next();
    const text = textOf_(file);
    const score = rank_(file.getName(), text, terms);
    if (score > 0) out.push({ kind: "Drive", source: source.name, title: file.getName(), url: file.getUrl(), evidence: evidence_(text, terms), score: score });
```

The Drive query asks for files that are not in the trash and contain any of the words. Each file's text is read (Docs and text files) and scored; files with a score above zero become results with a link and evidence.

- **Why:** searchFiles() on a folder keeps the search inside that folder, and the cleaned words cannot break the query.
- **Input:** HR policies, [parental, leave]
- **Output:** Leave policy (14), Parental benefits overview.pdf (3), Remote work policy (1)
- **Watch out:** Reading every file in a big folder would be slow; the query and maxPerSource keep it small.
- **Modify it:** Limit results to files changed this year (Experiment 4).

### 4. An explainable score (Code.gs lines 109–117)

```javascript
function rank_(title, text, terms) {
  const t = String(title).toLowerCase();
  const body = String(text).toLowerCase();
  let score = 0;
  terms.forEach(w => {
    if (t.indexOf(w) >= 0) score += 3;
    score += body.split(w).length - 1;
  });
  if (terms.length > 1 && (t + "\n" + body).indexOf(terms.join(" ")) >= 0) score += 5;
```

A word in the title counts 3, every mention in the text counts 1, and the exact phrase adds 5 when there is more than one word.

- **Why:** People trust results they can explain. The score is shown next to every result.
- **Input:** Leave policy
- **Output:** 3 + 2 + 4 + 5 = 14
- **Watch out:** Counting only titles would bury documents whose title does not repeat the words.
- **Modify it:** Make the title worth 5 (Experiment 2).

### 5. Evidence, shown as text (Search.html lines 65–73)

```javascript
      function highlight(el, text, terms) {
        var low = text.toLowerCase(), i = 0;
        while (i < text.length) {
          var next = -1, word = "";
          terms.forEach(function (w) { var at = low.indexOf(w, i); if (at >= 0 && (next < 0 || at < next)) { next = at; word = w; } });
          if (next < 0) { el.appendChild(document.createTextNode(text.slice(i))); break; }
          el.appendChild(document.createTextNode(text.slice(i, next)));
          var m = document.createElement("mark"); m.textContent = text.substr(next, word.length); el.appendChild(m);
          i = next + word.length;
```

The evidence is split into plain text and the search words. Each piece is added with createTextNode() or as the text of a mark element, so the words are highlighted and nothing in the document can become HTML.

- **Why:** Documents and emails are written by other people. Showing them as text keeps the sidebar safe.
- **Input:** Parental leave: up to 18 weeks…
- **Output:** <mark>Parental</mark> <mark>leave</mark>: up to 18 weeks…
- **Watch out:** innerHTML with document text would run a script hidden in a document.
- **Modify it:** Show the number of words found in each result.

## Guided build

1. **Look at the sources** — Open Sources, the Drive tab and the Gmail tab. Expected: Which sources may be searched? Checkpoint: The sheets are loaded
2. **Search the allowed sources** — Write searchDrive_() and searchGmail_(). Click Check Step. Expected: Matches from HR policies and Client email only. Checkpoint: Only allowed sources are searched
3. **Rank and quote** — Write rank_() and evidence_(). Click Check Step. Expected: Leave policy first, with its evidence. Checkpoint: Results are ranked with evidence
4. **Show the sidebar** — Write showSearch(). Click Check Step, then Run Application and search in the simulated sidebar. Expected: A sidebar titled Workspace search. Checkpoint: The sidebar opens

## Reflection

- Which sources should your team's search include, and who decides?
- Which sources must never be searched?
- When is evidence better than a summary?
- What would you log, and who reads the log?
- How would you explain the score to a colleague?

