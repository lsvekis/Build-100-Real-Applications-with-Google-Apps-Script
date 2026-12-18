# Project 14 — Questions and answers

## 1. Why is the checklist kept in the Departments sheet instead of the template?

_concept · mc_

- A) Each department has its own list, and HR can change it without touching the template
- B) Templates cannot contain lists
- C) Docs cannot read sheets
- D) It is faster to run

**Answer:** A) Each department has its own list, and HR can change it without touching the template

**Explanation:** One template, many department checklists.

**Common misreading:** A template per department would multiply the files to maintain.

**Related concept:** Data versus template · code section `h1`

## 2. Why does removeSection_() copy the children into an array before removing any?

_concept · mc_

- A) Removing elements shifts the positions of the ones after them
- B) Arrays are faster than the body
- C) getChild() can only be called once
- D) To keep a backup of the document

**Answer:** A) Removing elements shifts the positions of the ones after them

**Explanation:** A fixed list of element references avoids index shifts.

**Common misreading:** Live indexes change while you remove.

**Related concept:** Mutating while iterating · code section `h5`

## 3. What does body.insertListItem(5, "Read the handbook") do?

_method · mc_

- A) Inserts a list item as the body's child at position 5
- B) Appends a list item at the end
- C) Replaces the fifth list item
- D) Adds text to the fifth paragraph

**Answer:** A) Inserts a list item as the body's child at position 5

**Explanation:** The index is a child position in the body.

**Common misreading:** Positions count all elements, not only list items.

**Related concept:** Element positions · code section `h4`

## 4. Which call makes list items numbered?

_method · mc_

- A) item.setGlyphType(DocumentApp.GlyphType.NUMBER)
- B) item.setHeading(NUMBER)
- C) body.setNumbered(true)
- D) item.setNestingLevel(1)

**Answer:** A) item.setGlyphType(DocumentApp.GlyphType.NUMBER)

**Explanation:** Glyph type decides the marker.

**Common misreading:** Nesting level changes indentation, not the marker.

**Related concept:** List formatting · code section `h4`

## 5. Gus's Location is " remote " (spaces, lower case). Does his pack keep Remote setup?

_prediction · predict_

**Answer:** Yes

**Explanation:** trim().toLowerCase() turns it into "remote".

**Common misreading:** Normalizing text first prevents surprises.

**Related concept:** Normalizing text · code section `h2`

## 6. The Design department's Checklist is empty. How many numbered items does Jo's pack have?

_prediction · predict_

**Answer:** 1

**Explanation:** The default item is inserted.

**Common misreading:** An empty list would leave an empty section.

**Related concept:** Defaults · code section `h3`

## 7. Every pack still shows Remote setup, even for office staff, after someone edited the template. What do you check first?

_debugging · error_

- A) That the template heading text still matches ONB_CONFIG.remoteSection
- B) The Location column
- C) The folder ID
- D) The glyph type

**Answer:** A) That the template heading text still matches ONB_CONFIG.remoteSection

**Explanation:** removeSection_() finds the section by its heading text (experiment 4).

**Common misreading:** Code and template are coupled through that text.

**Related concept:** Coupling · code section `h5`

## 8. Why is the pack created by copying the template rather than by building every paragraph in code?

_architecture · mc_

- A) HR can change wording and layout in Docs without editing code
- B) Code cannot create headings
- C) Copies are smaller
- D) Copying is required by Drive

**Answer:** A) HR can change wording and layout in Docs without editing code

**Explanation:** Code adds data and structure; the template owns wording.

**Common misreading:** Building documents fully in code makes every wording change a code change.

**Related concept:** Separation of concerns · code section `h3`

## 9. Complete the line that finds the section heading's level: el.asParagraph().____()

_modification · complete_

**Answer:** getHeading

**Explanation:** Paragraph.getHeading() returns NORMAL or a heading level.

**Common misreading:** getType() says PARAGRAPH for headings too.

**Related concept:** Headings · code section `h5`

## 10. Which other document has sections that apply only to some people?

_transfer · short_

**Answer:** Contracts with optional clauses, event packs with travel sections, school letters with transport information, policies by country.

**Explanation:** Optional sections driven by data are a common pattern.

**Common misreading:** A separate template per case is harder to keep consistent.

**Related concept:** Transfer · code section `h5`

**Self-assessment rubric:**

- Names a document
- Names the optional section
- Names the column that decides it

