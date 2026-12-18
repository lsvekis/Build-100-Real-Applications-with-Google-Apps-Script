# Project 29 — Shared File and Permission Audit Reporter

Find out who can open the files in a folder: link sharing, editors, viewers and people outside your company domain, with a risk level and plain reasons for each file and a list of every outside person. Read-only, and honest about what Drive does not show you.

## Architecture

- **Settings** — Domain checked. (input: Audit Settings; output: { domain, maxEditors })
- **Read sharing** — Respects your permissions. (input: Each file; output: Owner, access, editors, viewers, visible?)
- **Assess** — Rules in one function. (input: Sharing info, settings; output: Risk and findings)
- **Outside people** — Capitals ignored. (input: Editors, viewers, domain; output: Outside emails with access)
- **Report** — Read-only snapshot. (input: Rows, people; output: Sharing Audit, People Outside)

## Code walkthrough

### 1. Settings with a real domain (Code.gs lines 66–77)

```javascript
function readAuditSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const domain = String(map["Company Domain"] || "").trim().toLowerCase().replace(/^@/, "");
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
    throw new Error("Audit Settings: Company Domain must look like example.com.");
  }
  const maxEditors = map["Max Editors"] === "" || map["Max Editors"] === undefined ? 10 : Number(map["Max Editors"]);
  if (!(maxEditors >= 1)) {
    throw new Error("Audit Settings: Max Editors must be a number of 1 or more.");
  }
  return { domain: domain, maxEditors: maxEditors };
```

The domain is trimmed, lower-cased and a leading @ removed, then checked with a pattern: letters, digits and hyphens with at least one dot. Max Editors defaults to 10 and must be at least 1.

- **Why:** Every outside-person finding depends on the domain; a wrong domain would flag everyone.
- **Input:** Company Domain "@Example.com"
- **Output:** { domain: "example.com", maxEditors: 3 }
- **Watch out:** Accepting "our company" would make every editor look like an outsider (investigation 1).
- **Modify it:** Allow several domains separated by commas.

### 2. Respect what you are allowed to see (Code.gs lines 119–131)

```javascript
function sharingInfo_(file) {
  const me = Session.getEffectiveUser().getEmail();
  const owner = file.getOwner();
  const editors = file.getEditors().map(u => u.getEmail());
  const viewers = file.getViewers().map(u => u.getEmail());
  const ownerEmail = owner ? owner.getEmail() : "";
  return {
    owner: ownerEmail,
    access: String(file.getSharingAccess()),
    permission: String(file.getSharingPermission()),
    editors: editors,
    viewers: viewers,
    canSeeSharing: !owner || ownerEmail === me || editors.indexOf(me) >= 0
```

The owner, link access, link permission, editors and viewers are read from the file. getEditors() and getViewers() return empty lists when the person running the script cannot edit the file, so canSeeSharing records whether the lists can be trusted: the runner owns the file, is an editor, or the file is in a shared drive.

- **Why:** An empty list can mean "nobody" or "you are not allowed to know"; the report must not confuse them.
- **Input:** Lakeside brief, owned by partner@lakeside.com, you are a viewer
- **Output:** { editors: [], viewers: [], canSeeSharing: false }
- **Watch out:** Without canSeeSharing the brief looks private (investigation 2).
- **Modify it:** Add a column with the runner's own access: Owner, Editor or Viewer.

### 3. Risk rules in one place (Code.gs lines 86–99)

```javascript
function assessSharing(info, settings) {
  const findings = [];
  let level = 3;
  const raise = (to, text) => { findings.push(text); level = Math.min(level, to); };
  if (info.access === "ANYONE") raise(0, "Public on the web");
  if (info.access === "ANYONE_WITH_LINK") raise(info.permission === "EDIT" ? 0 : 1, info.permission === "EDIT" ? "Anyone with the link can edit" : "Anyone with the link can " + info.permission.toLowerCase());
  const people = outsidePeople(info, settings.domain);
  const outsideEditors = people.filter(p => p.access === "Edit").length;
  if (outsideEditors) raise(1, outsideEditors + " editor(s) outside " + settings.domain);
  if (people.length > outsideEditors) raise(1, (people.length - outsideEditors) + " viewer(s) outside " + settings.domain);
  if (info.owner && domainOf(info.owner) !== settings.domain) raise(2, "Owned outside " + settings.domain);
  if (info.editors.length > settings.maxEditors) raise(2, info.editors.length + " editors (more than " + settings.maxEditors + ")");
  if (!info.canSeeSharing) raise(2, "Editors and viewers not visible: you can only view this file");
  return { risk: RISK_ORDER[level], findings: findings };
```

level starts at OK (3). Each rule that applies adds a reason and lowers the level with Math.min, so the most serious reason decides: public on the web or link-edit is High; other link sharing and outside editors or viewers are Medium; an outside owner, too many editors or hidden details are Low.

- **Why:** People act faster on "Anyone with the link can edit" than on a score.
- **Input:** Design mockups: an outside editor and an outside viewer
- **Output:** { risk: "Medium", findings: ["1 editor(s) outside example.com", "1 viewer(s) outside example.com"] }
- **Watch out:** Assigning instead of taking the minimum would let a later Low reason hide an earlier High one.
- **Modify it:** Flag personal Gmail accounts (exercise 3).

### 4. Who is outside (Code.gs lines 103–106)

```javascript
function outsidePeople(info, domain) {
  const people = [];
  info.editors.forEach(e => { if (domainOf(e) !== domain) people.push({ email: e, access: "Edit" }); });
  info.viewers.forEach(v => { if (domainOf(v) !== domain) people.push({ email: v, access: "View" }); });
```

Editors and then viewers are checked; anyone whose email domain, in lower case, is not the company domain is outside, with Edit or View access.

- **Why:** Outside access is the most common reason to review a file.
- **Input:** editors studio@freelance.dev, viewers buyer@northwind.com
- **Output:** [{ studio@freelance.dev, Edit }, { buyer@northwind.com, View }]
- **Watch out:** Skipping viewers would hide customers who can read contracts (investigation 3).
- **Modify it:** Treat subdomains such as eu.example.com as inside.

### 5. Everyone outside, in one list (Code.gs lines 33–37)

```javascript
    people.forEach(p => {
      const entry = outside.get(p.email) || { access: "View", files: [] };
      if (p.access === "Edit") entry.access = "Edit";
      entry.files.push(file.getName());
      outside.set(p.email, entry);
```

Each outside person is kept in a Map by email with the files they can open and their highest access: one Edit anywhere makes the entry Edit. The Map becomes People Outside, sorted by email.

- **Why:** When a contract ends, the question is "what can this person still open?".
- **Input:** buyer@northwind.com on two files
- **Output:** [buyer@northwind.com, View, 2, "Northwind contract.pdf, Design mockups"]
- **Watch out:** Listing people per file only makes it hard to remove one person everywhere.
- **Modify it:** Add the folders as well as the files.

## Guided build

1. **Look at the folder** — Open Audit Settings and the Drive and Docs tab, and read the owner, link and editor lines of each file. Expected: Which file can you only view? Checkpoint: Settings and files are loaded
2. **Read the sharing** — Write readAuditSettings(), listFiles_() and sharingInfo_(), and log each file's sharing. Click Check Step. Expected: Price list.xlsx: ANYONE_WITH_LINK EDIT; Lakeside brief: editors not visible. Checkpoint: Sharing is read
3. **Assess and report** — Write outsidePeople() and assessSharing(), and write Sharing Audit highest risk first. Click Check Step. Expected: 2 High, 2 Medium, 2 Low, 3 OK. Checkpoint: The audit is written
4. **People outside** — Collect outside people in a Map and write People Outside. Click Check Step. Expected: buyer@northwind.com (2 files) and studio@freelance.dev (Edit). Checkpoint: Outside people are listed

## Reflection

- Which High file in your Drive would you fix first?
- Who decides whether an outside person keeps access?
- How often should sharing be reviewed?
- Which files do you own that others can only view?
- What should the team do when a project with a client ends?

