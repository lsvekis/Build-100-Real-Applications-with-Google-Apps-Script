# Project 13 — Guided exercises

## 1. Read the certificate generator (understand)

**Objective:** Follow the rules for the sample data.

**Instructions:** Use the trace, the Drive tree and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the ✓ rows in the trace.
2. Ben's attendance is 0.75.
3. Which Folder method looks for an existing folder?

<details><summary>Solution</summary>

3; attendance 75% is below 80%; Folder.getFoldersByName().

**Why:** The trace applies the same rules as eligibility().

</details>

## 2. Day-first dates (modify)

**Objective:** Change how dates appear on certificates.

**Instructions:** Show completion dates as "13 March 2026".

**Starting point:** the complete solution with the `sample` data

**Expected result:** "(6 hours) on 13 March 2026".

**Hints:**

1. Dates are formatted with CERT_CONFIG.dateFormat.
2. d is the day, MMMM the month name, yyyy the year.
3. "d MMMM yyyy".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "MMMM d, yyyy"
```

with:

```javascript
  dateFormat: "d MMMM yyyy"
```

**Why:** One pattern controls every printed date.

</details>

## 3. Add a distinction line (build)

**Objective:** Add a computed field.

**Instructions:** Provide {{Distinction}}: "With distinction" when the score is 85 or more, otherwise empty. Verify adds a {{Distinction}} line to the template and checks Ana (88) and Cara (72).

**Starting point:** the complete solution with the `sample` data

**Expected result:** Ana's certificate says With distinction; Cara's has no placeholder left.

**Hints:**

1. The fields object is built in issueCertificates().
2. Add Distinction after "Certificate ID".
3. row[cols.Score] >= 85 ? "With distinction" : ""

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
"Certificate ID": id
    };
```

with:

```javascript
"Certificate ID": id,
      Distinction: row[cols.Score] >= 85 ? "With distinction" : ""
    };
```

**Why:** Computed fields keep rules in code and wording in the template.

</details>

## 4. Test a score typed as text (test)

**Objective:** Protect the number check with a unit test.

**Instructions:** Add a test: eligibility(0.9, "85") returns "attendance and score must be numbers". Verify runs your tests on the real code and on a version without the typeof check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version without the check fails.

**Hints:**

1. Copy "a low score is reported".
2. Pass the score as the string "85".
3. Expect "attendance and score must be numbers".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("a low score is reported"
```

with:

```javascript
    test_("a score typed as text is rejected", () => {
      assertEqual_(eligibility(0.9, "85"), "attendance and score must be numbers");
    }),
    test_("a low score is reported"
```

**Why:** "85" < 70 is false in JavaScript, so without the check text would quietly pass the rule.

</details>

## 5. Course summary (extend)

**Objective:** Report results per course.

**Instructions:** Add writeCourseSummary(): one row per course with counts of Issued, Not eligible and Other statuses, sorted by course name, in a Course Summary sheet.

**Starting point:** the complete solution with the `sample` data

**Expected result:** After issueCertificates: Apps Script Basics 2/1/0, Docs Automation 0/0/1, Sheets for Teams 2/0/0.

**Hints:**

1. Read Participants with readTable_() and findColumns().
2. A Map from course to [issued, notEligible, other].
3. status.indexOf("Not eligible") === 0 checks the prefix.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Counts Issued, Not eligible and other statuses per course in a Course Summary sheet. */
function writeCourseSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const people = readTable_(ss, CERT_CONFIG.participantsSheet);
  const cols = findColumns(people[0], CERT_CONFIG.participantColumns, CERT_CONFIG.participantsSheet);
  const byCourse = new Map();
  people.slice(1).forEach(row => {
    const course = String(row[cols.Course]).trim();
    if (!course) return;
    const c = byCourse.get(course) || [0, 0, 0];
    const status = String(row[cols.Status]);
    if (status === CERT_CONFIG.doneStatus) c[0]++;
    else if (status.indexOf("Not eligible") === 0) c[1]++;
    else c[2]++;
    byCourse.set(course, c);
  });
  const rows = Array.from(byCourse, ([course, c]) => [course].concat(c)).sort((a, b) => a[0] < b[0] ? -1 : 1);
  let sheet = ss.getSheetByName("Course Summary");
  if (!sheet) sheet = ss.insertSheet("Course Summary");
  sheet.clearContents();
  const out = [["Course", "Issued", "Not eligible", "Other"]].concat(rows);
  sheet.getRange(1, 1, out.length, 4).setValues(out);
}
```

**Why:** The register already holds every outcome; a summary is a grouping over it.

</details>

## Debugging investigations

### Ana is not eligible

Ana attended almost every session, but after a colleague retyped her attendance she is marked not eligible.

**Expected:** Ana is issued a certificate.

**Actual:** Ran without an error, but Ana's Status says "Not eligible: attendance and score must be numbers".

**Symptoms:**

- Only Ana's row changed
- Her attendance looks like 95%
- The value is left-aligned

**Hints:**

1. Look at Participants!E2.
2. Is "95%" a number or text here?
3. Type 0.95 (or 95).

<details><summary>Cause and fix</summary>

Attendance was typed as the text "95%" instead of a number

eligibility() refuses text on purpose; "95%" compared as text would give unpredictable results.

**Prevention:** Format the Attendance column as a percentage so typed values are stored as numbers.

</details>

### A folder for every certificate

Drive now shows two Sheets for Teams folders and a separate Apps Script Basics folder for each certificate.

**Expected:** One folder per course.

**Actual:** Ran without an error, but a new folder is created for every certificate, even when the course folder exists.

**Symptoms:**

- Duplicate folder names in Certificates
- Each folder holds one certificate
- Nothing is wrong in the sheet

**Hints:**

1. Look at the Drive tree.
2. Read getOrCreateFolder_().
3. Is getFoldersByName()'s result used?

<details><summary>Cause and fix</summary>

The function always creates a folder instead of reusing the one it found

Drive does not stop duplicate names. Get-or-create must look before it creates.

**Prevention:** Test the folder count after a run (test t3).

</details>

### Gus's ID changed

Gus Lee was given certificate ID ASB-20260313-KEEP1 by email. After the latest run the sheet shows a different ID.

**Expected:** Gus keeps ASB-20260313-KEEP1.

**Actual:** Ran without an error, but Gus's Certificate ID was replaced with a newly calculated one.

**Symptoms:**

- Only rows that already had an ID change
- New rows look correct
- The printed certificate shows the new ID

**Hints:**

1. Compare G9 before and after the run.
2. Where does id come from?
3. An existing ID should win.

<details><summary>Cause and fix</summary>

The code always calculates a new ID instead of keeping the one in the sheet

An ID that has been given to someone must never change. existing || generated keeps it.

**Prevention:** Include a row with an existing ID in your test data (the larger dataset).

</details>

## Experiments

1. **Relax the attendance rule** — Set CERT_CONFIG.minAttendance to 75. Predict: Lower minAttendance to 75. Does Ben get a certificate? Expected: Ben's certificate appears in Apps Script Basics (75% now meets the rule).
2. **Add a course** — Append Docs Automation | 3 | Lena Fischer to Courses. Predict: Add Docs Automation to Courses. What happens in Drive? Expected: Certificates/Docs Automation with one PDF.
3. **Raise the pass mark** — Set CERT_CONFIG.minScore to 75. Predict: Raise minScore to 75. What does Fay's Status say? Expected: Fay is not eligible; the reason shows her score and the limit.
4. **Change an instructor** — Set Courses!C2 to Sam Rivera. Predict: Change Apps Script Basics' instructor to Sam Rivera. What does Ana's certificate say? Expected: Instructor: Sam Rivera.
5. **A name with a dot** — Set Participants!A2 to Ana M. Silva. Predict: Change Ana's name to Ana M. Silva. Is her certificate still created and styled? Expected: Certificate - Ana M. Silva - Apps Script Basics.pdf with the name on its own line.
