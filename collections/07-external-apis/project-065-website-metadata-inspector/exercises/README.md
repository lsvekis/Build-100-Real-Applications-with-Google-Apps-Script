# Project 65 — Guided exercises

## 1. Read the requests (understand)

**Objective:** Connect robots.txt to the report.

**Instructions:** Run Inspect pages, open the Requests tab and Page Report, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the requests.
2. Which address was skipped?
3. Which code did shop's robots.txt return?

<details><summary>Solution</summary>

5; /private/report; 404.

**Why:** Two robots.txt files, three pages.

</details>

## 2. A longer pause (modify)

**Objective:** Change politeness settings.

**Instructions:** Make the pause between pages one second.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Utilities.sleep(1000) in the trace.

**Hints:**

1. INSPECT.delayMs.
2. Milliseconds.
3. 1000.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  delayMs: 500,
```

with:

```javascript
  delayMs: 1000,
```

**Why:** Slower is kinder to small sites.

</details>

## 3. A language check (build)

**Objective:** Add an issue.

**Instructions:** Add the issue "No lang attribute" when the html tag has no lang. Test it by giving the about page a prepared response without lang.

**Starting point:** the complete solution with the `sample` data

**Expected result:** H3 ends with No lang attribute.

**Hints:**

1. meta.lang is already extracted.
2. Push the issue in findIssues().
3. Put it last.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  else if (meta.h1Count > 1) issues.push(meta.h1Count + " H1 headings");
```

with:

```javascript
  else if (meta.h1Count > 1) issues.push(meta.h1Count + " H1 headings");
  if (!meta.lang) issues.push("No lang attribute");
```

**Why:** Screen readers use lang to choose a voice.

</details>

## 4. Test a tie (test)

**Objective:** Protect the robots.txt rule with a test.

**Instructions:** Add a test: with Disallow: /a and Allow: /a (same length), /a/b is allowed. Verify runs your tests on the real code and on a version where Disallow wins ties.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. isAllowed([{ allow: false, path: "/a" }, { allow: true, path: "/a" }], "/a/b").
2. The standard says the least restrictive rule wins a tie.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an empty Disallow allows everything"
```

with:

```javascript
    test_("Allow wins a tie", () => {
      assertEqual_(isAllowed([{ allow: false, path: "/a" }, { allow: true, path: "/a" }], "/a/b"), true);
    }),
    test_("an empty Disallow allows everything"
```

**Why:** Edge cases of a standard deserve tests.

</details>

## 5. Duplicate titles (extend)

**Objective:** Compare pages with each other.

**Instructions:** After inspecting, add the issue "Same title as another page" to every inspected page whose title is shared. Test it by making the about page's title the same as the home page's.

**Starting point:** the complete solution with the `sample` data

**Expected result:** H2 and H3 mention the shared title.

**Hints:**

1. Count titles of OK rows after map().
2. Append to column H (index 7).
3. Recount issues for the log.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  writeReport_(ss, rows);
  const message = "Inspected "
```

with:

```javascript
  const titleCount = {};
  rows.forEach(r => { if (r[1] === "OK 200" && r[2]) titleCount[r[2]] = (titleCount[r[2]] || 0) + 1; });
  rows.forEach(r => {
    if (r[1] === "OK 200" && titleCount[r[2]] > 1) { r[7] = r[7] ? r[7] + "; Same title as another page" : "Same title as another page"; issues++; }
  });
  writeReport_(ss, rows);
  const message = "Inspected "
```

**Why:** Some problems only show across pages.

</details>

## Debugging investigations

### Two rows say Invalid address

A colleague pasted addresses from a document. One row says Invalid address and the other was skipped.

**Expected:** Both pages inspected or clearly explained

**Actual:** Row 2: Invalid address (use a full https address); row 3: Skipped (robots.txt unavailable)

**Symptoms:**

- Row 2 has no https://
- down.example.net's robots.txt answered 503
- Only one request was sent

**Hints:**

1. Read row 2's address.
2. Look at the robots.txt request.
3. What does the code do with a 5xx robots.txt?

<details><summary>Cause and fix</summary>

Row 2 has no https://; row 3's site could not provide robots.txt (503), so the inspector does not assume permission

When a site cannot tell you its rules because of a server error, the safe choice is to wait.

**Prevention:** Paste full addresses; try a skipped site again later.

</details>

### Every description is empty

After a refactor, Description length is 0 for every page and every page has the No meta description issue.

**Expected:** E2 is 99

**Actual:** E2 is 0

**Symptoms:**

- The home page clearly has a description
- Titles are still right
- Only descriptions are affected

**Hints:**

1. Look at the description line in extractMeta().
2. Which case does the page use?
3. HTML attribute values are not case-sensitive here.

<details><summary>Cause and fix</summary>

The comparison expects "Description" with a capital D, but the pages use "description"

Compare names case-insensitively.

**Prevention:** Keep the test with name="Description".

</details>

### The private report was fetched

A colleague "simplified" isAllowed(). Now /private/report shows OK 200 in the report — or rather, the run stops trying to fetch it.

**Expected:** Row 4: Skipped (robots.txt)

**Actual:** Exception: Address unavailable: https://www.example.com/private/report (the simulator has no prepared response for this address and never contacts the internet)

**Symptoms:**

- The Requests tab shows a request to /private/report
- The robots rules are parsed correctly
- Allowed pages would now be skipped

**Hints:**

1. Look at the return line of isAllowed().
2. What should a Disallow rule return?
3. Compare with the original.

<details><summary>Cause and fix</summary>

isAllowed() returns the opposite of the matching rule, so Disallow means allowed

The simulator has no response for the disallowed page on purpose, so the mistake shows as a failed request.

**Prevention:** Keep the longest-rule test.

</details>

## Experiments

1. **A shorter title limit** — Change INSPECT.titleMax to 20. Predict: titleMax becomes 20. Does the home page (26 characters) get an issue? Expected: H2 says Title longer than 20 characters.
2. **The press kit** — Put the press kit address in Pages!A4 (a prepared press page is added). Predict: /private/press/kit is listed. robots.txt has Disallow: /private/ and Allow: /private/press/. Is it inspected? Expected: B4 is OK 200.
3. **A site with no robots.txt** — Add a second shop address, /products?page=2 (prepared), in A6. Predict: shop.example.org has no robots.txt (404). Is /products inspected? Expected: B6 is OK 200; shop's robots.txt is read once.
4. **Everything disallowed** — Replace the prepared robots.txt with User-agent: * / Disallow: /. Predict: www.example.com's robots.txt becomes Disallow: / for everyone. How many www pages are inspected? Expected: Inspected 1 page(s), skipped 3 …
5. **A PDF** — Make the about page's prepared response a PDF. Predict: The about address now returns a PDF. What is in B3? Expected: B3 is Not HTML (application/pdf).
