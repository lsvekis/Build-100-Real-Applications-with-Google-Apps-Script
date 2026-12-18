# Project 58 — Guided exercises

## 1. Where access is decided (understand)

**Objective:** Explain server-side access control.

**Instructions:** Read Code.gs and PortalJs.html, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which function drops drafts?
2. Where does the email come from?
3. What does the page show without a safe link?

<details><summary>Solution</summary>

isVisible; Session.getActiveUser(); no — the data would still reach the browser.

**Why:** Access control happens before sending, on the server.

</details>

## 2. ISO dates (modify)

**Objective:** Change the configuration.

**Instructions:** Show Updated as 2026-02-10 by changing RP only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** "updated":"2026-02-10"

**Hints:**

1. Look at the top of Code.gs.
2. dateFormat.
3. "yyyy-MM-dd".

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  dateFormat: "d MMM yyyy",
```

with:

```javascript
  dateFormat: "yyyy-MM-dd",
```

**Why:** Formatting is configuration.

</details>

## 3. Recently updated (build)

**Objective:** Write a role-aware server function.

**Instructions:** Add getRecentlyUpdated(): titles of resources this person may see that were updated in the last 30 days, newest first. Staff get ["Laptop request form", "Onboarding guide"].

**Starting point:** the complete solution with the `sample` data

**Expected result:** Two titles for staff.

**Hints:**

1. Use roleFor() and isVisible() like searchResources().
2. 30 days before today_ at midnight.
3. Sort by the Updated date, newest first.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** "manager" when the email is in the Managers list (any capitals); otherwise "staff". */
```

with:

```javascript
/** Called from the page: titles of visible resources updated in the last 30 days, newest first. */
function getRecentlyUpdated() {
  const role = roleFor(Session.getActiveUser().getEmail(), managers_());
  const now = new Date();
  const since = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
  return rows_().filter(r => isVisible(r, role) && r[RC.updated] instanceof Date && r[RC.updated] >= since)
    .sort((a, b) => b[RC.updated] - a[RC.updated])
    .map(r => String(r[RC.title]).trim());
}

/** "manager" when the email is in the Managers list (any capitals); otherwise "staff". */
```

**Why:** Every server function that returns data must apply the same visibility rules.

</details>

## 4. Test a disguised link (test)

**Objective:** Protect safeUrl() with a test.

**Instructions:** Add a test: "https://evil.example/?next=https://docs.google.com/" gives "". Verify runs your tests on the real code and on a version that only checks whether the prefix appears somewhere.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. assertEqual_(safeUrl("https://evil.example/?next=https://docs.google.com/"), "").
2. The prefix must be at the start.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("items are plain text values"
```

with:

```javascript
    test_("a link that only contains an allowed address is refused", () => {
      assertEqual_(safeUrl("https://evil.example/?next=https://docs.google.com/"), "");
    }),
    test_("items are plain text values"
```

**Why:** Security rules need tests for the tricky cases.

</details>

## 5. Filter by topic (extend)

**Objective:** Add a server-side filter.

**Instructions:** Give searchResources() a third parameter topic (any capitals): finance gives only the Expense policy for staff.

**Starting point:** the complete solution with the `sample` data

**Expected result:** shown 1 for finance.

**Hints:**

1. function searchResources(query, type, topic).
2. Filter like type.
3. Keep total unchanged.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function searchResources(query, type) {
```

with:

```javascript
function searchResources(query, type, topic) {
```

In `Code.gs` replace:

```javascript
    .filter(r => !wanted || String(r[RC.type]).trim().toLowerCase() === wanted)
```

with:

```javascript
    .filter(r => !wanted || String(r[RC.type]).trim().toLowerCase() === wanted)
    .filter(r => !topic || String(r[RC.topic]).trim().toLowerCase() === String(topic).trim().toLowerCase())
```

**Why:** Filters run after visibility, never before.

</details>

## Debugging investigations

### Drafts in the portal

After a refactor of isVisible(), staff can see "Remote work policy draft" and the old expense policy.

**Expected:** 4 approved resources

**Actual:** 6 resources, including a Draft and a Retired one.

**Symptoms:**

- Drafts and retired documents appear
- Managers resources are still hidden
- No error

**Hints:**

1. Which column says a document is official?
2. Read isVisible() line by line.
3. Compare with the solution.

<details><summary>Cause and fix</summary>

The Status check was removed, so every status is visible

Visibility rules are security rules: each one needs a test.

**Prevention:** Keep the test "only approved resources are visible".

</details>

### Keiko is not a manager

Keiko is in the Managers sheet (typed as Keiko@Example.com) but sees only staff resources since managers_() was changed.

**Expected:** role manager for keiko@example.com

**Actual:** role staff: the Budget template is missing for Keiko.

**Symptoms:**

- Only managers typed with capitals
- ana@example.com still works
- No error

**Hints:**

1. How is the visitor's email prepared?
2. How is the list prepared now?
3. Compare Keiko@Example.com with keiko@example.com.

<details><summary>Cause and fix</summary>

The Managers list is no longer lower-cased, so Keiko@Example.com never equals keiko@example.com

Normalize both sides of every identity comparison.

**Prevention:** Add a test with a capitalized Managers entry.

</details>

### A suspicious link

Someone changed the Expense policy link to https://evil.example/login?next=https://docs.google.com/ and, since a change to safeUrl(), the portal shows it.

**Expected:** "url":"" for the Expense policy

**Actual:** The evil.example link is sent to the page.

**Symptoms:**

- Only links that contain a Google address somewhere
- Plain bad links are still blocked
- No error

**Hints:**

1. Where must the prefix appear?
2. What does indexOf() >= 0 accept?
3. Try the address in safeUrl().

<details><summary>Cause and fix</summary>

The check accepts the prefix anywhere in the address instead of only at the start

Allow lists must match from the start of the address.

**Prevention:** Keep a test with a disguised link (exercise 4).

</details>

## Experiments

1. **The draft is approved** — Set Resources!G7 to Approved. Predict: R-06's Status becomes Approved. How many resources do staff see? Expected: "total":5
2. **A Drive link for the laptop form** — Set Resources!F9 to https://drive.google.com/file/d/EXAMPLE-08. Predict: R-08's URL becomes a drive.google.com address. Is the link shown? Expected: The link is passed to the page.
3. **Another title** — Set RP.title to "Policy library". Predict: RP.title becomes "Policy library". What is the heading? Expected: Policy library.
4. **The budget for everyone** — Set Resources!D4 to All staff. Predict: R-03's Audience becomes All staff. Do staff see the Budget template? Expected: Budget template appears.
5. **Allow example.com** — Add http://example.com/ to RP.allowedLinks. Predict: "http://example.com/" is added to RP.allowedLinks. Is R-08's link shown? Expected: "url":"http://example.com/laptop"
