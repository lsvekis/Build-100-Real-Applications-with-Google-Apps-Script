# Project 93 — AI-Powered Workspace Knowledge Assistant

A knowledge assistant in a Google Sheets sidebar that answers from approved document collections only. Owners list Drive folders in a Collections sheet and approve them; the index is built from approved folders' Google Docs, split into short passages, without AI. Each question retrieves the three best passages, Gemini answers with citations that can only be those passages, and code checks the answer before it is shown. Questions with no matching passage are never sent. Every question is logged so owners can see what people ask and what is missing.

## Architecture

- **Approved collections** — Owners decide. (input: Collections sheet; output: Approved folders)
- **Build the index** — No AI; flagged passages left out. (input: Google Docs; output: Passages)
- **Retrieve** — No match → no request. (input: Question; output: Top 3 passages)
- **Answer with citations** — Citations from an enum. (input: Passages + question; output: found, answer, citations)
- **Review** — Numbers must be in the cited passages. (input: Answer; output: Answered, Check or Not found)
- **Show and log** — As text, with sources. (input: Result; output: Sidebar and Questions Log)

## Code walkthrough

### 1. Only approved collections are indexed (Code.gs lines 35–65)

```javascript
function rebuildIndex() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(ASSIST.collectionsSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const passages = [];
  const n = { collections: 0, notApproved: 0, docs: 0, skipped: 0 };
  rows.forEach(r => {
    if (String(r[3]).trim().toLowerCase() !== "yes") {
      n.notApproved++;
      return;
    }
    n.collections++;
    const files = [];
    const it = DriveApp.getFolderById(String(r[2]).trim()).getFiles();
    while (it.hasNext()) files.push(it.next());
    let count = 0;
    files.sort((a, b) => a.getName() < b.getName() ? -1 : 1).forEach(f => {
      if (f.getMimeType() !== MimeType.GOOGLE_DOCS) {
        n.skipped++;
        return;
      }
      n.docs++;
      const paras = DocumentApp.openById(f.getId()).getBody().getParagraphs().map(p => ({ text: p.getText(), heading: String(p.getHeading()) }));
      passagesOf_(paras).forEach(p => {
        count++;
        passages.push([String(r[0]).trim() + "-" + count, String(r[1]).trim(), f.getName(), p.section, p.text, f.getUrl(), p.flag]);
      });
    });
  });
  const out = ss.getSheetByName(ASSIST.indexSheet);
  out.clearContents();
  out.getRange(1, 1, passages.length + 1, 7).setValues([["Passage ID", "Collection", "Document", "Section", "Text", "URL", "Flag"]].concat(passages));
```

Each Collections row with Approved = Yes is read: its Google Docs, in name order, are split into passages with IDs like HR-1. Other files are counted and skipped. The Index sheet is cleared and written again in one call.

- **Why:** Owners decide what the assistant may know. Rebuilding from scratch means an unapproved collection disappears from the index at the next rebuild.
- **Input:** HR and IT approved, Drafts not
- **Output:** Indexed 2 approved collection(s): 2 document(s), 5 passage(s), 1 flagged; 1 collection(s) not approved, 1 file(s) skipped (not a Google Doc). No AI was used.
- **Watch out:** Appending instead of clearing leaves passages from collections that are no longer approved (Investigation 2).
- **Modify it:** Approve Drafts (Experiment 1).

### 2. Retrieve, ask, review (Code.gs lines 123–131)

```javascript
function answer_(question, passages) {
  const top = topPassages_(question, passages);
  if (!top.length) return { status: "Not found", answer: ASSIST.notFound, sources: [] };
  const data = top.map(p => "[" + p.id + "] (" + p.document + " > " + p.section + ") " + p.text).join("\n");
  const reply = askGemini_(buildPrompt_(ASSIST.instructions + "\nQuestion: " + question, data), answerSchema(top.map(p => p.id)), "the question");
  if (!reply) return { status: "Waiting", answer: "No GEMINI_API_KEY is set, so the prompt was written to the AI Exchange sheet. Paste the answer there and ask again.", sources: [] };
  const review = reviewAnswer_(reply.data, top);
  const cited = top.filter(p => review.citations.indexOf(p.id) >= 0).map(p => ({ id: p.id, document: p.document, section: p.section, url: p.url }));
  return { status: review.status, answer: review.answer, sources: cited };
```

With no matching passage the honest answer is returned and nothing is sent. Otherwise the numbered passages are fenced as data with the question, the schema limits citations to their IDs, and the reviewed answer is returned with the passages it cites.

- **Why:** The assistant can only use what it was given, and people can open every source behind an answer.
- **Input:** How many vacation days do full-time staff get?
- **Output:** Answered, citing HR-1
- **Watch out:** Sending every passage would cost more and invite answers from the wrong document.
- **Modify it:** Limit a question to one collection (Exercise 5).

### 3. The best passages (Code.gs lines 135–142)

```javascript
function topPassages_(question, passages) {
  const terms = String(question).toLowerCase().split(/[^a-z0-9-]+/).filter((t, i, all) => t.length >= 3 && ASSIST.stop.indexOf(t) < 0 && all.indexOf(t) === i);
  return passages
    .filter(p => !p.flag)
    .map((p, i) => ({ p: p, order: i, score: terms.filter(t => (p.section + " " + p.text).toLowerCase().indexOf(t) >= 0).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, ASSIST.topK)
```

The question's words of three letters or more, without common words, are counted in each passage's section and text. Flagged passages are left out, and the three highest scores are kept, in document order for ties.

- **Why:** A small, relevant set of passages keeps answers focused and requests small.
- **Input:** How long must a password be?
- **Output:** IT-1 (the flagged IT-3 also mentions password but is never used)
- **Watch out:** Forgetting the flag filter would send a passage written to manipulate the model.
- **Modify it:** Send one passage only (topK 1).

### 4. Check the answer before showing it (Code.gs lines 160–166)

```javascript
function reviewAnswer_(data, top) {
  if (!data.found) return { status: "Not found", answer: ASSIST.notFound, citations: [] };
  if (!data.citations.length) return { status: "Check", answer: data.answer + " (No passage was cited: check this answer.)", citations: [] };
  const cited = top.filter(p => data.citations.indexOf(p.id) >= 0).map(p => p.text).join(" ");
  const missing = (data.answer.match(/\d+(?:[.,:]\d+)?/g) || []).filter(n => cited.indexOf(n) < 0);
  if (missing.length) return { status: "Check", answer: data.answer + " (" + missing.join(", ") + " is not in the cited passages: check this answer.)", citations: data.citations };
  return { status: "Answered", answer: data.answer, citations: data.citations };
```

found false gives the not-found answer. An answer without a citation, or with a number that is not in the passages it cites, is shown with a note to check it.

- **Why:** People are more careful with an answer that says check this. Numbers are where a wrong answer hurts most.
- **Input:** At least 14 characters, citing IT-1
- **Output:** Check: 14 is not in the cited passages
- **Watch out:** Checking against all passages instead of the cited ones lets a number from another passage pass (Investigation 3).
- **Modify it:** Change the not-found wording (Exercise 2).

### 5. Every question is logged (Code.gs lines 104–118)

```javascript
function ask(question) {
  const q = String(question || "").trim();
  if (q.length < ASSIST.minChars || q.length > ASSIST.maxChars) throw new Error("Ask a question of " + ASSIST.minChars + " to " + ASSIST.maxChars + " characters.");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const index = ss.getSheetByName(ASSIST.indexSheet);
  if (index.getLastRow() < 2) throw new Error("The index is empty. Ask the owner to run Rebuild the index.");
  const passages = index.getDataRange().getValues().slice(1).map(r => ({ id: r[0], collection: r[1], document: r[2], section: r[3], text: String(r[4]), url: r[5], flag: r[6] }));
  let result;
  try {
    result = answer_(q, passages);
  } catch (e) {
    // A failed request or an answer that breaks the schema is shown and logged, never guessed around.
    result = { status: "Failed", answer: "The assistant could not answer: " + e.message, sources: [] };
  }
  ss.getSheetByName(ASSIST.logSheet).appendRow([new Date(), Session.getActiveUser().getEmail(), q, result.status, result.sources.map(s => s.id).join(", ")]);
```

The question's length is checked, the index must not be empty, and the answer is produced. A failure becomes a Failed result. One row records the time, the user, the question, the status and the citations.

- **Why:** Owners see which questions go unanswered and can add or fix documents.
- **Input:** Who won the football match yesterday?
- **Output:** Not found, logged with no citations
- **Watch out:** Not logging Not found questions hides exactly the gaps owners need to fix.
- **Modify it:** Summarize the log with questionStats() (Exercise 3).

## Guided build

1. **Look at the collections** — Open Collections, Index and the Drive tab. Expected: Which passage is flagged? Checkpoint: The sheets are loaded
2. **Retrieve and ask** — Write answer_(). Click Check Step. Expected: The vacation question is answered from the handbook. Checkpoint: Questions are answered with citations
3. **Choose passages and review** — Write topPassages_() and reviewAnswer_(). Click Check Step. Expected: No request for the football question; the password answer needs a check. Checkpoint: Retrieval and review work
4. **Open the sidebar** — Write showAssistant(). Click Check Step, then Run Application and ask a question. Expected: A sidebar titled Knowledge assistant. Checkpoint: The sidebar opens

## Reflection

- Which documents in your work are ready to be approved for an assistant?
- Who should approve a collection?
- Which questions should always go to a person?
- How often would you rebuild the index?
- What would you do with the Not found questions?

