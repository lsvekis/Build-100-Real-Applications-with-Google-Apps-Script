# Project 29 — Guided exercises

## 1. Read the audit (understand)

**Objective:** Follow the risk rules with the sample data.

**Instructions:** Use the trace, the audit and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count High rows.
2. Look at the Lakeside brief row.
3. Which File method returns ANYONE_WITH_LINK?

<details><summary>Solution</summary>

2; you can only view it, and Drive returns empty lists to viewers; File.getSharingAccess().

**Why:** Hidden is not the same as private.

</details>

## 2. Rename the report (modify)

**Objective:** Change a configuration value.

**Instructions:** Write the report to a sheet called Sharing Report.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Sharing Report sheet with 10 rows.

**Hints:**

1. Look in AUDIT_CONFIG.
2. sheet holds the name.
3. The old sheet is left as it is.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  sheet: "Sharing Audit",
```

with:

```javascript
  sheet: "Sharing Report",
```

**Why:** Names in one config object are easy to change.

</details>

## 3. Personal accounts (build)

**Objective:** Add a risk rule.

**Instructions:** Add a Medium finding "N personal Gmail account(s)" for outside people with @gmail.com or @googlemail.com addresses.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With sam@gmail.com as a viewer, Team notes says 1 personal Gmail account(s).

**Hints:**

1. Use the people list in assessSharing().
2. Test the email with a regular expression.
3. raise(1, …).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  if (info.owner && domainOf(info.owner) !== settings.domain)
```

with:

```javascript
  const personal = people.filter(p => /@(gmail|googlemail)\.com$/i.test(p.email)).length;
  if (personal) raise(1, personal + " personal Gmail account(s)");
  if (info.owner && domainOf(info.owner) !== settings.domain)
```

**Why:** Rules live in one function, so a new rule is a few lines.

</details>

## 4. Test capital letters (test)

**Objective:** Protect outsidePeople() with a unit test.

**Instructions:** Add a test: an editor Anna@Example.COM is not outside example.com. Verify runs your tests on the real code and on a version that compares domains with capitals.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the outside people test.
2. Use info({ editors: ["Anna@Example.COM"] }).
3. Expect [].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("domain link sharing alone is OK"
```

with:

```javascript
    test_("capital letters in a domain are still inside", () => {
      assertEqual_(outsidePeople(info({ editors: ["Anna@Example.COM"] }), "example.com"), []);
    }),
    test_("domain link sharing alone is OK"
```

**Why:** Email domains are not case-sensitive; the larger dataset has one in capitals.

</details>

## 5. Audit history (extend)

**Objective:** Track sharing over time.

**Instructions:** After each audit, append Date, Files, High, Medium, Low and OK to an Audit History sheet.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Two audits give a header and two rows.

**Hints:**

1. Create the sheet and header once.
2. appendRow() adds the totals.
3. count() already exists.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  console.log("Audited " + rows.length
```

with:

```javascript

  const history = ss.getSheetByName("Audit History") || ss.insertSheet("Audit History");
  if (history.getLastRow() === 0) history.appendRow(["Date", "Files", "High", "Medium", "Low", "OK"]);
  history.appendRow([new Date(), rows.length, count("High"), count("Medium"), count("Low"), count("OK")]);
  console.log("Audited " + rows.length
```

**Why:** A falling High count shows the clean-up is working.

</details>

## Debugging investigations

### The audit will not start

A colleague typed the company name instead of its domain into Audit Settings.

**Expected:** An audit of 9 files.

**Actual:** Error: Audit Settings: Company Domain must look like example.com.

**Symptoms:**

- Nothing is written
- The error names a setting
- Drive is unchanged

**Hints:**

1. Read the error.
2. Look at Audit Settings!B2.
3. A domain is the part after @.

<details><summary>Cause and fix</summary>

Company Domain is "our company", not an email domain

The domain decides who is outside, so it is checked first.

**Prevention:** setupAudit() fills in the domain from your own email.

</details>

### The partner's brief looks private

After a "simplification", Lakeside brief shows no editors and no viewers, as if nobody else could open it.

**Expected:** Lakeside brief shows (not visible) and a Low finding.

**Actual:** Ran without an error, but Lakeside brief shows empty Editors and Viewers and only "Owned outside example.com".

**Symptoms:**

- Only files you can view are affected
- Your own files are fine
- The partner surely shared it with others

**Hints:**

1. What does getEditors() return to a viewer?
2. Read sharingInfo_().
3. When can the lists be trusted?

<details><summary>Cause and fix</summary>

The audit no longer checks whether you may see the lists, so Drive's empty lists for viewers look like no sharing

Respecting permissions means saying what you cannot see.

**Prevention:** Keep a view-only file in the test data, like Lakeside brief.

</details>

### The customer has disappeared

After a change to outsidePeople(), People Outside no longer lists buyer@northwind.com, and the Northwind contract is OK.

**Expected:** buyer@northwind.com can view 2 files.

**Actual:** Ran without an error, but People Outside has only studio@freelance.dev and the contract has no findings.

**Symptoms:**

- Outside editors are still found
- Outside viewers are missing
- Link sharing is still found

**Hints:**

1. Who is buyer@northwind.com on the contract?
2. Read outsidePeople().
3. Are viewers looked at?

<details><summary>Cause and fix</summary>

outsidePeople() no longer checks viewers

Reading is access too; a viewer can download a contract.

**Prevention:** The outside people test in Tests.gs includes a viewer.

</details>

## Experiments

1. **Turn off link editing** — Set the file's link permission to VIEW in Drive. Predict: Change Price list.xlsx's link sharing to view only. What is its risk? Expected: Anyone with the link can view: Medium.
2. **Allow more editors** — Set Audit Settings!B3 to 10. Predict: Set Max Editors to 10. What is Budget 2026's risk? Expected: Budget 2026 has no findings.
3. **A new outside editor** — Add an editor to Team notes in Drive. Predict: Someone adds temp.helper@gmail.com as an editor of Team notes. How many people are outside? Expected: Team notes becomes Medium; People Outside has 3 rows.
4. **You become an editor** — Give learner@example.com edit access to the brief. Predict: The partner makes you an editor of Lakeside brief. What does the audit show now? Expected: The hidden lists become visible.
5. **Unpublish the website copy** — Set the file's link sharing to PRIVATE. Predict: Make Website copy private. How many High files are left? Expected: Only Price list.xlsx is High.
