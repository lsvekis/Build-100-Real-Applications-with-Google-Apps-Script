# Project 30 — Questions and answers

## 1. Why do all features use the same Categories sheet?

_concept · mc_

- A) So the inventory, dashboard, plan and moves can never disagree about where a file belongs
- B) Sheets require it
- C) It is faster
- D) To save space

**Answer:** A) So the inventory, dashboard, plan and moves can never disagree about where a file belongs

**Explanation:** One source of truth.

**Common misreading:** Copies of rules drift apart.

**Related concept:** Single source of truth · code section `h1`

## 2. Why does planOrganization() rebuild the inventory first?

_concept · mc_

- A) So the plan is based on Drive as it is now, not an old snapshot
- B) To clear approvals
- C) The plan sheet needs it
- D) To create folders

**Answer:** A) So the plan is based on Drive as it is now, not an old snapshot

**Explanation:** Fresh data for decisions.

**Common misreading:** Approvals are still kept for unchanged files.

**Related concept:** Fresh data · code section `h4`

## 3. What does Menu.addItem("1. Build inventory", "buildInventory") need?

_method · mc_

- A) A function called buildInventory in the script
- B) A sheet called buildInventory
- C) An installable trigger
- D) A web app

**Answer:** A) A function called buildInventory in the script

**Explanation:** Items name functions.

**Common misreading:** The caption can be anything; the name must exist.

**Related concept:** Menus · code section `h2`

## 4. Which method does ensurePath_() call before createFolder()?

_method · mc_

- A) getFoldersByName()
- B) getFolders()
- C) searchFolders()
- D) getParents()

**Answer:** A) getFoldersByName()

**Explanation:** Find, then create.

**Common misreading:** createFolder() never checks for duplicates.

**Related concept:** Idempotency · code section `h5`

## 5. What is the category of Team photo.jpg with the sample rules?

_prediction · predict_

**Answer:** Images

**Explanation:** Image matches every image/ type.

**Common misreading:** No name text is needed for that rule.

**Related concept:** Rules · code section `h1`

## 6. With Search Text "inbox" and no category, how many of the 9 sample files are found?

_prediction · predict_

**Answer:** 7

**Explanation:** Search also looks at the folder column.

**Common misreading:** Search is not only by name.

**Related concept:** Search · code section `h3`

## 7. An approved row says Skipped: changed since the plan. What do you do?

_debugging · error_

- A) Plan again and approve the new row if it is still right
- B) Edit the Modified cell
- C) Delete the row
- D) Move the file by hand without checking

**Answer:** A) Plan again and approve the new row if it is still right

**Explanation:** The file changed after approval.

**Common misreading:** Approvals are for the file as it was.

**Related concept:** Fresh decisions · code section `h4`

## 8. Why does searchInventory() read the Inventory sheet instead of Drive?

_architecture · mc_

- A) It is instant and needs no Drive calls; the inventory already has the data
- B) Drive cannot search
- C) The sheet is more accurate
- D) To change files

**Answer:** A) It is instant and needs no Drive calls; the inventory already has the data

**Explanation:** Search a cache, refresh it when needed.

**Common misreading:** Build the inventory again to include new files.

**Related concept:** Caching · code section `h3`

## 9. Complete the plan filter so in-place files are left out: items.filter(f => f.target && f.relPath ____ f.target)

_modification · complete_

**Answer:** !==

**Explanation:** Only files not in their target.

**Common misreading:** Investigation 2.

**Related concept:** Filtering · code section `h4`

## 10. Which other workspace would you manage with inventory, rules, search, plan and approved changes?

_transfer · short_

**Answer:** Gmail labels and filters, a shared calendar's events, a Google Sites page tree, a product catalog sheet, Google Classroom materials.

**Explanation:** The capstone pattern is general.

**Common misreading:** Every safe system separates planning from changing.

**Related concept:** Transfer · code section `h4`

**Self-assessment rubric:**

- Names the workspace
- Names a rule that sorts items
- Says what is approved before changes

