# Project 79 — AI Knowledge Base Question Answering Application

A question-answering assistant for your own documents. Build the index splits the Google Docs listed in Sources into short chunks (no AI, no cost) and flags chunks that contain instructions to an AI. For each question, the three chunks that share the most words with it are sent along; the answer may cite only those chunks, every number must appear in a cited chunk, and when the sources do not answer the question it says Not in the knowledge base instead of guessing. Questions with no matching chunk are never sent.

## Architecture

- **Build the index** — No AI; flags injected text. (input: Sources Docs; output: Chunks)
- **Find relevant chunks** — Shared words; none → not sent. (input: Question; output: Top 3 chunks)
- **Ask with sources** — Citations only from what was sent. (input: Question + chunks; output: found, answer, citations)
- **Review the answer** — Not found, no citation, numbers. (input: Answer; output: Status)
- **Write the answer** — Answer, Sources, Status. (input: Row result; output: Questions C–E)

## Code walkthrough

### 1. Chunks follow the headings (Code.gs lines 49–66)

```javascript
function chunkParagraphs_(key, title, paras) {
  const chunks = [];
  let section = "", current = "";
  const push = () => {
    if (!current) return;
    chunks.push({ id: key + "-" + (chunks.length + 1), title: title, section: section, text: current, flag: INSTRUCTION_LIKE.test(current) ? "Check: contains instructions to an AI (left out)" : "" });
    current = "";
  };
  paras.forEach(p => {
    const text = p.text.trim();
    if (!text || /^(TITLE|SUBTITLE)$/.test(p.heading)) return;
    if (/^HEADING[1-3]$/.test(p.heading)) {
      push();
      section = text;
      return;
    }
    if (current && current.length + 1 + text.length > KB.chunkChars) push();
    current = current ? current + " " + text : text;
```

Paragraphs are added to the current chunk until the next one would make it longer than 400 characters. A heading always closes the chunk and becomes the section name. Each chunk gets an ID like HB-2, and a Flag when it contains instructions to an AI.

- **Why:** Small chunks keep requests short and citations precise. Building them in code costs nothing and can be read and checked in the Chunks sheet.
- **Input:** Employee handbook
- **Output:** HB-1 Leave, HB-2 Remote work, HB-3 Expenses
- **Watch out:** One huge chunk per document defeats retrieval and citations.
- **Modify it:** Try chunkChars 100 (Experiment 5).

### 2. Retrieval by shared words (Code.gs lines 73–80)

```javascript
function topChunks_(question, chunks) {
  const terms = String(question).toLowerCase().split(/[^a-z0-9-]+/).filter((t, i, all) => t.length >= 3 && KB.stop.indexOf(t) < 0 && all.indexOf(t) === i);
  return chunks
    .filter(c => !c.flag)
    .map((c, i) => ({ chunk: c, order: i, score: terms.filter(t => c.text.toLowerCase().indexOf(t) >= 0).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, KB.topK)
```

The question is split into lower-case words of three or more letters, without stop words or repeats. Each unflagged chunk scores how many of those words it contains. Chunks with a score above zero are sorted by score, then by document order, and the top three are kept.

- **Why:** Simple, free and explainable: you can see exactly why a chunk was chosen. It is the same idea as a search engine, without the infrastructure.
- **Input:** How many vacation days do full-time staff get?
- **Output:** HB-1, HB-2, HB-3
- **Watch out:** Not leaving out flagged chunks lets injected text reach the model (Investigation 3).
- **Modify it:** Send only the top chunk (Experiment 1).

### 3. Citations can only be what was sent (Code.gs lines 123–130)

```javascript
function answerSchema(ids) {
  return {
    type: "object",
    required: ["found", "answer", "citations"],
    properties: {
      found: { type: "boolean" },
      answer: { type: "string", maxLength: 600 },
      citations: { type: "array", maxItems: KB.topK, items: { type: "string", enum: ids } },
```

found says whether the sources answer the question. citations is an array of at most three strings, each one of the chunk IDs sent with this question. Anything else breaks the schema.

- **Why:** A citation to a chunk the model never saw is invented. The enum makes that impossible to accept.
- **Input:** citations: [HB-7]
- **Output:** answer.citations[0] must be one of …
- **Watch out:** Without found, the model is pushed to answer something.
- **Modify it:** Require at least one citation when found is true.

### 4. Not found, no source, wrong number (Code.gs lines 136–141)

```javascript
function reviewAnswer(data, top) {
  if (!data.found) return { count: "notFound", answer: KB.notFound, status: "Not found" };
  if (!data.citations.length) return { count: "check", answer: data.answer, status: "Check: no source cited" };
  const cited = top.filter(c => data.citations.indexOf(c.id) >= 0).map(c => c.text).join(" ");
  const missing = (data.answer.match(/\d+(?:[.,]\d+)?/g) || []).filter(n => cited.indexOf(n) < 0);
  if (missing.length) return { count: "check", answer: data.answer, status: "Check: " + missing.join(", ") + " is not in the cited sources" };
```

found false always becomes Not in the knowledge base, whatever text came back. An answer without a citation needs a check. Every number in the answer must appear in the text of the chunks it cites.

- **Why:** Numbers are where wrong answers do the most harm: allowances, limits, deadlines.
- **Input:** 75 dollars, cited HB-3 (60 dollars)
- **Output:** Check: 75 is not in the cited sources
- **Watch out:** Removing the number check lets an invented allowance through (Investigation 2).
- **Modify it:** Also check dates.

### 5. Never send what cannot be answered (Code.gs lines 108–111)

```javascript
function answerOne_(id, question, chunks) {
  const top = topChunks_(question, chunks);
  if (!top.length) return { count: "notFound", write: [KB.notFound, "", "Not found: no matching sources"] };
  const sources = top.map(c => "[" + c.id + "] (" + c.title + " > " + c.section + ") " + c.text).join("\n");
```

When no chunk shares a word with the question, the answer is Not in the knowledge base and nothing is sent. Otherwise each chunk is labelled with its ID, document and section so the model can cite it.

- **Why:** A question about football has nothing to do with the handbook. Skipping it saves a request and avoids an answer from general knowledge.
- **Input:** Who won the football match yesterday?
- **Output:** Not found: no matching sources
- **Watch out:** Sending with no sources invites the model to answer from memory.
- **Modify it:** Show the document and section in Sources (Exercise 5).

## Guided build

1. **Look at the sources** — Open Sources and the Drive tab. Expected: How many chunks do you expect? Checkpoint: The sources are listed
2. **Chunk the documents** — Write chunkParagraphs_(). Click Check Step: Build the index runs. Expected: Six chunks, no flags. Checkpoint: The index is built
3. **Find relevant chunks** — Write topChunks_(). Click Check Step. Expected: Four questions sent with their chunks; Q-5 not sent. Checkpoint: Questions are sent with sources
4. **Review the answers** — Write reviewAnswer(). Click Check Step. Expected: Q-3 Not found, Q-4 Check. Checkpoint: Answers are reviewed

## Reflection

- Which questions do people ask you again and again?
- Which documents answer them?
- Which answers must never be wrong?
- How would you keep the index up to date?
- What should happen to questions the knowledge base cannot answer?

