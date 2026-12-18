# Request Tracker: add-on architecture

Request Tracker is a Google Workspace add-on for Gmail, written in Apps Script
with Card Service. This page describes how it is built, how to test it, what
it asks permission for, and what publishing would need. Check Google's current
add-on documentation before you publish, because requirements change.

## Architecture

| Part | What it does |
| --- | --- |
| `appsscript.json` → `addOns.common.homepageTrigger` | Runs `onHomepage(e)` when the add-on is opened without an email. |
| `addOns.gmail.contextualTriggers` (unconditional) | Runs `onGmailMessage(e)` for every email that is opened. |
| `homeCard_()` | Card with the open requests from the tracker sheet. |
| `messageCard_(message)` | Add form (summary, priority) or the request's status and a Mark done button. |
| `addRequest(e)`, `markDone(e)` | Card actions. They return an ActionResponse with a notification and an updated card. |
| `currentMessage_(e)` | Reads the open message with `GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken)`. |
| Tracker spreadsheet | One row per message: ID, Message ID, From, Subject, Summary, Priority, Status, Added by, Added. Its ID is the `TRACKER_SHEET_ID` Script Property. |

Rules the code follows:

- Card inputs are checked on the server (summary 3 to 120 characters, priority from the list).
- Actions read the message again with the event's access token; card parameters are only used for the request ID.
- A message is recorded once (the Message ID is the key), under a script lock.
- The add-on never sends, labels, moves or deletes email, and never shares the tracker.

## Testing

1. Logic without Google: run `runAllTests()` in the editor (Tests.gs) and use the lesson simulator, which builds the cards as data.
2. Real Gmail: in the Apps Script editor choose **Deploy → Test deployments**, make sure the type is Google Workspace Add-on, and **Install** it for Gmail. Open Gmail, open the add-on from the side panel, and authorize it.
3. After saving code, refresh Gmail to use the new version; a test deployment always runs the latest saved code.
4. Check: the homepage lists open requests; an untracked email shows the form; Add to tracker adds one row; opening the same email again shows Already tracked; Mark done changes the status once.

## Authorization

| Scope | Why |
| --- | --- |
| `gmail.addons.execute` | Run as a Gmail add-on. |
| `gmail.addons.current.message.metadata` | Read the open email's subject and sender only, with a temporary access token. Not the body, and no other email. |
| `spreadsheets` | Open the tracker spreadsheet by ID. |
| `userinfo.email` | Record who added a request. |

Ask for the narrowest scopes that work. A broader Gmail scope such as `gmail.readonly` is restricted and is not needed here.

## Publication

A test deployment is for you only. To let others install the add-on you need, among other steps:

- a standard Google Cloud project linked to the script, with an OAuth consent screen;
- the Google Workspace Marketplace SDK enabled and configured (app configuration and store listing);
- a choice of visibility: private to your Google Workspace organization, or public;
- for public apps, Google's review, and OAuth verification for sensitive or restricted scopes.

This prototype has not been published or verified. Do not describe it as available on the Marketplace.
