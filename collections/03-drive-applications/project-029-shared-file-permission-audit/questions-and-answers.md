# Project 29 — Questions and answers

## 1. Why does the audit never change sharing?

_concept · mc_

- A) People must decide; an audit that unshares could cut off customers or colleagues
- B) Apps Script cannot change sharing
- C) It is slower
- D) Drive forbids it

**Answer:** A) People must decide; an audit that unshares could cut off customers or colleagues

**Explanation:** Report, then a person acts.

**Common misreading:** Read-only scopes also make the script safer to run.

**Related concept:** Safety · code section `h3`

## 2. What does (not visible) mean in the Editors column?

_concept · mc_

- A) You can only view the file, so Drive does not reveal its editors
- B) Nobody else can edit
- C) The file is in the trash
- D) The script failed

**Answer:** A) You can only view the file, so Drive does not reveal its editors

**Explanation:** Respect the executing user's permissions.

**Common misreading:** Empty is not private.

**Related concept:** Permissions · code section `h2`

## 3. What does getSharingAccess() return for a file anyone with the link can open?

_method · mc_

- A) ANYONE_WITH_LINK
- B) ANYONE
- C) PRIVATE
- D) EDIT

**Answer:** A) ANYONE_WITH_LINK

**Explanation:** EDIT comes from getSharingPermission().

**Common misreading:** Access says who; permission says what.

**Related concept:** Sharing · code section `h2`

## 4. What does getEditors() return when the person running the script is a viewer?

_method · mc_

- A) An empty array
- B) The editors
- C) An error
- D) Only the owner

**Answer:** A) An empty array

**Explanation:** Documented behaviour.

**Common misreading:** That is why canSeeSharing exists.

**Related concept:** Visibility · code section `h2`

## 5. A private file has one viewer, client@other.org, and 2 editors in example.com. What is its risk?

_prediction · predict_

**Answer:** Medium

**Explanation:** An outside viewer.

**Common misreading:** Viewers count.

**Related concept:** Rules · code section `h3`

## 6. A file is ANYONE_WITH_LINK with COMMENT. What finding text does assessSharing() give?

_prediction · predict_

**Answer:** Anyone with the link can comment

**Explanation:** The permission is lower-cased into the text.

**Common misreading:** Only EDIT is High.

**Related concept:** Rules · code section `h3`

## 7. Every editor in your company is reported as outside. What do you check first?

_debugging · error_

- A) Company Domain in Audit Settings
- B) Max Editors
- C) The folder ID
- D) The scopes

**Answer:** A) Company Domain in Audit Settings

**Explanation:** The domain decides who is inside.

**Common misreading:** A typo in the domain flags everyone.

**Related concept:** Settings · code section `h1`

## 8. Why does appsscript.json list drive.readonly?

_architecture · mc_

- A) The audit only reads, so it should ask only for read access
- B) Sharing needs it
- C) It is faster
- D) It is the default

**Answer:** A) The audit only reads, so it should ask only for read access

**Explanation:** Least privilege.

**Common misreading:** Users trust a script that asks for less.

**Related concept:** Scopes · code section `h2`

## 9. Complete the High rule: if (info.access === "ANYONE_WITH_LINK" && info.permission === "____")

_modification · complete_

**Answer:** EDIT

**Explanation:** Link editing is High.

**Common misreading:** Permission values are upper case.

**Related concept:** Enums · code section `h3`

## 10. What else would you audit read-only and report with reasons?

_transfer · short_

**Answer:** Calendar events shared publicly, Google Groups with outside members, forms that accept anonymous responses, sheets with protected ranges, apps with broad scopes.

**Explanation:** Read, rate with reasons, report.

**Common misreading:** Audits inform people; they do not act for them.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Names the resource
- Names one risky setting
- Says who acts on the report

