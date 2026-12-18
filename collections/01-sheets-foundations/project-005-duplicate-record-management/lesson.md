# Project 05 — Duplicate Record Management Application

Find likely duplicate contacts with a normalized composite key, group them for a person to review in a Keep column, and then build a deduplicated copy from those decisions, refusing to act on a stale or incomplete review.

## Architecture

- **Read Contacts** — readContacts_ checks the sheet and the three columns. (input: Contacts sheet; output: headers + 7 records)
- **Matching key** — Normalized email, else a composite of name and city. (input: Name, Email, City; output: email:ada@example.com or name:linus torvalds|helsinki)
- **Group** — Records with the same key are collected; singletons are dropped. (input: Keys; output: 2 groups: rows 2,4,8 and 5,7)
- **Human review** — A person changes Yes/No; nothing is removed yet. (input: Duplicate Groups with Keep; output: Decisions per row)
- **Check the review** — Stale rows and groups without a Yes stop the run. (input: Review rows + current Contacts; output: Set of rows to remove)
- **Deduplicated** — Kept records in their original order. (input: Records minus removed rows; output: Deduplicated 5×3)

## Code walkthrough

### 1. Read and check the source (Code.gs lines 114–124)

```javascript
function readContacts_(ss) {
  const sheet = ss.getSheetByName(DEDUPE_CONFIG.sourceSheet);
  if (!sheet) {
    throw new Error("Contacts sheet not found.");
  }
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  if (!["Name", "Email", "City"].every(h => headers.includes(h))) {
    throw new Error("Contacts needs Name, Email and City columns.");
  }
  return { headers, records: rows.slice(1) };
```

readContacts_ is shared by both steps. It gets Contacts (or throws Contacts sheet not found.), reads all values, trims the headers and checks that Name, Email and City are all present with every(). It returns an object with headers and records, which the callers unpack with const { headers, records } = readContacts_(ss).

- **Why:** Both functions need the same checked input; one helper keeps them consistent.
- **Input:** Contacts!A1:C8
- **Output:** { headers: ["Name","Email","City"], records: 7 rows }
- **Watch out:** Column order is free, but names must match exactly.
- **Modify it:** Accept "E-mail" as an alias by mapping header names before the check.

### 2. The matching rule: a normalized composite key (Code.gs lines 54–59)

```javascript
function duplicateKey(name, email, city) {
  const cleanEmail = String(email).trim().toLowerCase();
  if (cleanEmail) {
    return "email:" + cleanEmail;
  }
  return "name:" + normalize_(name) + "|" + normalize_(city);
```

The email is trimmed and lower-cased, so " ADA@example.com " becomes ada@example.com. If there is an email, the key is "email:" plus that value. If not, the key combines the normalized name and city: "name:linus torvalds|helsinki". The prefixes stop an email from ever colliding with a name key, and | separates the two parts.

- **Why:** Everything about matching lives in one small function you can read, test and change.
- **Input:** ("linus  torvalds", "", "helsinki")
- **Output:** "name:linus torvalds|helsinki"
- **Watch out:** A rule that is too loose (name only) merges different people; too strict (raw text) misses obvious duplicates.
- **Modify it:** Match on name only: return "name:" + normalize_(name); (see experiment 3 for the effect).

### 3. Group records with a Map of arrays (Code.gs lines 67–76)

```javascript
  const byKey = new Map();

  records.forEach((record, i) => {
    if (isBlank_(record)) return;
    const key = duplicateKey(record[n], record[e], record[c]);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push({ row: i + 2, record, key });
  });

  return Array.from(byKey.values()).filter(group => group.length > 1);
```

For each non-blank record, the key is computed and the record (with its sheet row number i + 2 and its key) is pushed onto the array for that key, creating the array the first time. After the loop, Array.from(byKey.values()) gives every group and filter() keeps only those with more than one record: [[rows 2, 4, 8], [rows 5, 7]].

- **Why:** A Map groups in one pass, no matter how many records there are.
- **Input:** 7 records
- **Output:** [[{row:2…},{row:4…},{row:8…}], [{row:5…},{row:7…}]]
- **Watch out:** Row numbers are i + 2 because index 0 is sheet row 2. Getting this wrong removes the wrong rows later.
- **Modify it:** Also return singletons in a separate list to report unique records.

### 4. Write the review sheet (Code.gs lines 22–28)

```javascript
  const review = [["Group", "Row"].concat(headers, "Keep")];
  groups.forEach((group, g) => {
    group.forEach((match, m) => {
      review.push([g + 1, match.row].concat(match.record, m === 0 ? "Yes" : "No"));
    });
  });
  writeSheet_(ss, DEDUPE_CONFIG.reviewSheet, review);
```

Each group gets a number (g + 1). Each match becomes a row: group number, original sheet row, the original values exactly as they are in Contacts, and Keep: Yes for the first match, No for the others. The reviewer can change any Keep value before running applyReview.

- **Why:** Detection and deletion are separate. A person sees the evidence and decides; the script only suggests.
- **Input:** 2 groups
- **Output:** Duplicate Groups A1:F6
- **Watch out:** Running findDuplicates again overwrites any decisions already typed into the review.
- **Modify it:** Default to the last row of each group: m === group.length - 1 ? "Yes" : "No".

### 5. Check the review before acting (Code.gs lines 84–99)

```javascript
  review.forEach(line => {
    const group = line[0];
    const row = line[1];
    const current = records[row - 2];
    if (!current || JSON.stringify(current.slice(0, width)) !== JSON.stringify(line.slice(2, 2 + width))) {
      throw new Error("Review is out of date: row " + row + " has changed. Run findDuplicates again.");
    }
    if (!keptPerGroup.has(group)) keptPerGroup.set(group, 0);
    if (isKeep_(line[line.length - 1])) keptPerGroup.set(group, keptPerGroup.get(group) + 1);
    else remove.add(row);
  });

  keptPerGroup.forEach((count, group) => {
    if (count === 0) throw new Error("Group " + group + " has no row marked Keep = Yes.");
  });
  return remove;
```

For every review line, the row it refers to is looked up in the current Contacts. If that row's values no longer match what was reviewed (because someone sorted, inserted or edited rows), the run stops with Review is out of date. Keep values of Yes (or a ticked checkbox, true) are counted per group; others are added to the remove Set. Finally, any group with zero kept rows stops the run.

- **Why:** The most dangerous bug in deduplication is removing the wrong record. Refusing to act on a stale or incomplete review prevents it.
- **Input:** 5 review lines + 7 records
- **Output:** remove = Set {4, 8, 7}
- **Watch out:** Comparing only one field would miss many changes; the whole row is compared.
- **Modify it:** Allow removing a whole group on purpose by adding a Remove all option to Keep.

### 6. Write the deduplicated list (Code.gs lines 44–47)

```javascript
  const kept = records.filter((record, i) => !remove.has(i + 2) && !isBlank_(record));

  writeSheet_(ss, DEDUPE_CONFIG.outputSheet, [headers].concat(kept));
  console.log(JSON.stringify({ kept: kept.length, removed: remove.size }));
```

filter() keeps each record whose sheet row (i + 2) is not in the remove Set and that is not blank, preserving the original order. The header row is put back in front and the result is written to Deduplicated. The log shows {"kept":4,"removed":3}.

- **Why:** The original list stays intact; the deduplicated copy can be compared, checked and thrown away if needed.
- **Input:** 7 records, remove {4, 8, 7}
- **Output:** Deduplicated A1:C5; log {"kept":4,"removed":3}
- **Watch out:** Using i + 1 instead of i + 2 shifts every decision by one row (investigation 3).
- **Modify it:** Add a Source Row column so each kept record shows where it came from.

## Guided build

1. **Load the contacts** — Open the Data tab and click Load Sample Data. Expected: Contacts shows a header and 7 rows. Checkpoint: Contacts has 7 records
2. **Read the contacts** — Use readContacts_() in findDuplicates and log the record count. Click Check Step. Expected: The log shows 7 records; without Contacts the run stops with a clear message. Checkpoint: Reads 7 records
3. **Write the matching rule** — Implement duplicateKey() and log every record's key. Click Check Step. Expected: Rows 2, 4 and 8 share email:ada@example.com; rows 5 and 7 share name:linus torvalds|helsinki. Checkpoint: Keys are normalized
4. **Group and write the review** — Implement groupDuplicates() and write Duplicate Groups with a Keep column. Click Check Step. Expected: Duplicate Groups shows 2 groups with the first row of each marked Yes. Checkpoint: Review sheet matches
5. **Apply the review** — Write applyReview() and a simple rowsToRemove() that removes rows marked No. Click Check Step (it runs both steps). Expected: Deduplicated has 4 contacts. Checkpoint: Deduplicated matches
6. **Protect against bad reviews** — Make rowsToRemove() reject stale rows and groups with no Yes. Click Check Step. Expected: A group with every row marked No stops with a clear message; Contacts is unchanged. Checkpoint: Bad reviews are refused

## Reflection

- Which of your lists has duplicates, and what field would you match on?
- What is the cost of a false match compared with a missed duplicate in your work?
- Why is the stale-review check worth its complexity?
- Who in your organization should make the Keep decisions?
- What would you add to the audit trail?

