# Project 65 — Questions and answers

## 1. Why does the inspector read robots.txt before each site's pages?

_concept · mc_

- A) To respect which addresses the site owner asks automated tools to avoid
- B) To log in
- C) To speed up the page
- D) To get the title

**Answer:** A) To respect which addresses the site owner asks automated tools to avoid

**Explanation:** Politeness and terms.

**Common misreading:** robots.txt is not security, but it is the owner's request.

**Related concept:** robots.txt · code section `h2`

## 2. robots.txt answers 503. What does the inspector do with that site?

_concept · mc_

- A) Skips its pages for now
- B) Inspects everything
- C) Stops the whole run
- D) Guesses the rules

**Answer:** A) Skips its pages for now

**Explanation:** Unknown rules: do not assume permission.

**Common misreading:** A 404 (no file) is different from a 503 (cannot tell).

**Related concept:** robots.txt · code section `h2`

## 3. Which call pauses the script between requests?

_method · mc_

- A) Utilities.sleep(500)
- B) setTimeout(500)
- C) ScriptApp.wait(500)
- D) UrlFetchApp.delay(500)

**Answer:** A) Utilities.sleep(500)

**Explanation:** setTimeout does not exist in Apps Script.

**Common misreading:** Apps Script is not a browser.

**Related concept:** Rate · code section `h5`

## 4. Which call gives the Content-Type of a response?

_method · mc_

- A) response.getHeaders()
- B) response.getType()
- C) response.contentType
- D) response.getMime()

**Answer:** A) response.getHeaders()

**Explanation:** Then look up Content-Type (any case).

**Common misreading:** There is no getType().

**Related concept:** HTTPResponse · code section `h5`

## 5. Rules Disallow: /shop and Allow: /shop/sale. Is /shop/sale/hats allowed?

_prediction · predict_

**Answer:** Yes

**Explanation:** Longest match is the Allow.

**Common misreading:** Order in the file does not matter.

**Related concept:** Longest match · code section `h2`

## 6. findIssues({ title: "Hi", description: "x", h1Count: 0 }) returns what?

_prediction · predict_

**Answer:** ["No H1 heading"]

**Explanation:** Only the H1 check fails.

**Common misreading:** A short title is not an issue here.

**Related concept:** Issues · code section `h4`

## 7. A page in the report shows OK 200 but no title, although the browser shows one. What do you suspect first?

_debugging · mc_

- A) The title is set later by JavaScript, which UrlFetchApp does not run
- B) UrlFetchApp is broken
- C) The sheet is too small
- D) The time zone

**Answer:** A) The title is set later by JavaScript, which UrlFetchApp does not run

**Explanation:** Server HTML only.

**Common misreading:** UrlFetchApp is not a browser.

**Related concept:** Debugging · code section `h3`

## 8. Why does a 404 page become a report row instead of stopping the run?

_architecture · mc_

- A) The report should describe every page, including broken ones
- B) Errors cannot be thrown
- C) It is faster
- D) Sheets requires it

**Answer:** A) The report should describe every page, including broken ones

**Explanation:** Resilience.

**Common misreading:** All-or-nothing fits dashboards, not audits.

**Related concept:** Resilience · code section `h5`

## 9. Complete the check: if (type && type.indexOf("____") < 0) return … "Not HTML"

_modification · complete_

**Answer:** text/html

**Explanation:** The HTML media type.

**Common misreading:** Not html alone.

**Related concept:** Media types · code section `h5`

## 10. Which pages of a site you manage would you check first, and which extra issue would you add?

_transfer · short_

**Answer:** For example the home page and top landing pages; add missing lang, missing og:image or duplicate titles.

**Explanation:** Same tool, your site.

**Common misreading:** Only sites you may inspect.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names own pages
- Adds an issue
- Mentions permission or robots.txt

