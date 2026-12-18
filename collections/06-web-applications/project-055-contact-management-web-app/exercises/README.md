# Project 55 — Guided exercises

## 1. Doors into the sheet (understand)

**Objective:** Explain what the browser can and cannot call.

**Instructions:** Read Code.gs and AppJs.html, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Which functions does AppJs.html call?
2. What does a trailing _ mean?
3. Which service makes saves wait?

<details><summary>Solution</summary>

saveContact; no (names ending in _ are private); LockService.

**Why:** Only two server functions are open to the page.

</details>

## 2. Shorter names (modify)

**Objective:** Change a limit through configuration.

**Instructions:** Allow names of at most 40 characters by changing CM only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A 45-character name is refused.

**Hints:**

1. Look at the top of Code.gs.
2. maxName.
3. 40.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  maxName: 60,
```

with:

```javascript
  maxName: 40,
```

**Why:** The template's maxlength uses the same value.

</details>

## 3. Tag suggestions (build)

**Objective:** Write a server function for the page.

**Instructions:** Add getTags(): every tag in use once, sorted. The sample gives ["client", "partner", "supplier", "vip"].

**Starting point:** the complete solution with the `sample` data

**Expected result:** Four tags.

**Hints:**

1. rows_() and CC.tags.
2. normalizeTags() tidies each cell.
3. Join, split, Set, sort.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** Called from the page with the form: adds a contact (no id) or updates one (with id). */
```

with:

```javascript
/** Called from the page: every tag in use, once, sorted. */
function getTags() {
  const tags = rows_().map(r => normalizeTags(r[CC.tags])).join(", ").split(", ").filter(Boolean);
  return Array.from(new Set(tags)).sort();
}

/** Called from the page with the form: adds a contact (no id) or updates one (with id). */
```

**Why:** A <datalist> could offer these while typing.

</details>

## 4. Test letters in phones (test)

**Objective:** Protect the phone rule with a test.

**Instructions:** Add a test: the phone "416-555-0101 ext 5" (enough digits, but letters) is refused with "Phone must have at least 7 digits and no letters." Verify runs your tests on the real code and on a version that only counts digits.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. validateContact({ name: "a", email: "a@example.com", phone: "416-555-0101 ext 5" }).errors.
2. Expect one error.
3. Put it inside the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("tags are trimmed, lower-cased and unique"
```

with:

```javascript
    test_("letters in a phone are refused", () => {
      assertEqual_(validateContact({ name: "a", email: "a@example.com", phone: "416-555-0101 ext 5" }).errors, ["Phone must have at least 7 digits and no letters."]);
    }),
    test_("tags are trimmed, lower-cased and unique"
```

**Why:** Both halves of a rule need a test.

</details>

## 5. Filter by tag (extend)

**Objective:** Add a second search parameter.

**Instructions:** Give listContacts() a second parameter tag: when it is set, only contacts that have exactly that tag are listed (vip → Keiko only). The page could offer it as a select.

**Starting point:** the complete solution with the `sample` data

**Expected result:** shown 1 for vip; 4 without a tag.

**Hints:**

1. function listContacts(query, tag).
2. r[CC.tags] split by commas, normalized.
3. Leave total unchanged.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function listContacts(query) {
```

with:

```javascript
function listContacts(query, tag) {
```

In `Code.gs` replace:

```javascript
  const items = all.filter(r => matches(r, query))
```

with:

```javascript
  const wanted = normalizeTags(tag);
  const items = all.filter(r => matches(r, query))
    .filter(r => !wanted || normalizeTags(r[CC.tags]).split(", ").indexOf(wanted) >= 0)
```

**Why:** Exact filters complement free-text search.

</details>

## Debugging investigations

### Two Ana Silvas

After a change to validateContact(), someone saved Ana.Silva@example.com and the sheet now has two contacts for Ana.

**Expected:** ana.silva@example.com is already used by C-1 Ana Silva.

**Actual:** The contact is saved as C-5 with Ana.Silva@example.com.

**Symptoms:**

- Only emails typed with capitals
- Exact copies are still refused
- No error

**Hints:**

1. What does the sheet side of the comparison look like?
2. And the form side?
3. Which line used to lower-case it?

<details><summary>Cause and fix</summary>

The form's email is no longer lower-cased, so it never equals the lower-cased sheet value

Normalize before comparing, and store the normalized value.

**Prevention:** Keep the test that expects lee@example.com from LEE@Example.com.

</details>

### Ben's own email is "already used"

After a refactor, editing Ben Okafor fails with "ben@contoso.example is already used by C-2 Ben Okafor." New contacts still work.

**Expected:** Updated C-2: Ben Okafor

**Actual:** ben@contoso.example is already used by C-2 Ben Okafor.

**Symptoms:**

- Only when editing
- The message names the same contact
- Adding works

**Hints:**

1. What decides between add and update?
2. Is the hidden id still in the value?
3. How does the duplicate check skip the contact itself?

<details><summary>Cause and fix</summary>

validateContact() drops the id, so the edit is treated as a new contact whose email belongs to C-2

The id travels from the hidden field through validation to the update; losing it changes the meaning of the save.

**Prevention:** Add a test that validateContact keeps the id.

</details>

### Two-word searches find nothing

After the search was "simplified", typing keiko finds Keiko, but keiko vip finds nobody.

**Expected:** Showing 1 of 4 contacts

**Actual:** Showing 0 of 4 contacts for keiko vip.

**Symptoms:**

- One word works
- Two words in different columns fail
- No error

**Hints:**

1. Is "keiko vip" a substring of the combined text?
2. What did words.every() do?
3. Try fabrikam vip too.

<details><summary>Cause and fix</summary>

The whole query is searched as one string, so words from different columns never match together

Split the query into words and require each one.

**Prevention:** Keep the matches() test with "FABRIKAM vip".

</details>

## Experiments

1. **Ana becomes a VIP** — Set Contacts!F2 to client, vip. Predict: Ana's tags become "client, vip". Does she appear for the search vip? Expected: Ana's item carries the new tags.
2. **A row without a name** — Clear Contacts!B5. Predict: Dana's name is cleared. What is the total now? Expected: "total":3
3. **A new first name** — Set Contacts!B2 to Zara Silva. Predict: Ana Silva is renamed Zara Silva. Who is first in the list? Expected: Ben first, Zara last.
4. **Another title** — Set CM.title to "Client contacts". Predict: CM.title becomes "Client contacts". What does the page heading say? Expected: Heading and tab title change.
5. **ISO dates** — Set CM.dateFormat to "yyyy-MM-dd". Predict: CM.dateFormat becomes "yyyy-MM-dd". How does Ana's Updated value read? Expected: "updated":"2026-03-02"
