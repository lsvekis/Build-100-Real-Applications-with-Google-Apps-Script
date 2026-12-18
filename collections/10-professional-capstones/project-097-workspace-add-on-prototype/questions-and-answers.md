# Project 97 — Questions and answers

## 1. What runs onGmailMessage(e)?

_concept · mc_

- A) The Gmail contextual trigger in the manifest, when an email is opened
- B) A time-driven trigger
- C) A menu item
- D) doGet

**Answer:** A) The Gmail contextual trigger in the manifest, when an email is opened

**Explanation:** addOns.gmail.contextualTriggers.

**Common misreading:** Add-ons have their own triggers.

**Related concept:** Triggers · code section `h3`

## 2. Why does addRequest read the message again instead of using card parameters?

_concept · mc_

- A) Parameters come from the card and could be changed; the message read with the token is the truth
- B) Parameters are slower
- C) Cards cannot hold parameters
- D) To save quota

**Answer:** A) Parameters come from the card and could be changed; the message read with the token is the truth

**Explanation:** Read what you can read.

**Common misreading:** A card is not a trusted source.

**Related concept:** Trust · code section `h4`

## 3. Which call gives the script temporary access to the open email?

_method · mc_

- A) GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken)
- B) ScriptApp.getOAuthToken()
- C) GmailApp.getInboxThreads()
- D) Session.getActiveUser()

**Answer:** A) GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken)

**Explanation:** The token from the event object.

**Common misreading:** getOAuthToken is not the message token.

**Related concept:** Access tokens · code section `h2`

## 4. How does an action update the card after a button press?

_method · mc_

- A) Return an ActionResponse with navigation updateCard(card)
- B) Call card.refresh()
- C) Return a string
- D) Open a sidebar

**Answer:** A) Return an ActionResponse with navigation updateCard(card)

**Explanation:** With a notification too.

**Common misreading:** Cards are replaced, not edited.

**Related concept:** ActionResponse · code section `h4`

## 5. After adding the projector email on the sample, what is the new request's ID?

_prediction · predict_

**Answer:** R-6

**Explanation:** The highest is R-5.

**Common misreading:** IDs follow the highest number.

**Related concept:** IDs · code section `h4`

## 6. How many requests does the homepage list (not count) on the sample?

_prediction · predict_

**Answer:** 3

**Explanation:** Three are open and recent is 3.

**Common misreading:** Done requests are not listed.

**Related concept:** Homepage · code section `h1`

## 7. An email appears twice in the tracker after two people added it. What do you check first?

_debugging · mc_

- A) Whether addRequest checks for the message ID inside the lock
- B) The manifest scopes
- C) The logo URL
- D) The homepage card

**Answer:** A) Whether addRequest checks for the message ID inside the lock

**Explanation:** Stale cards need a check at write time.

**Common misreading:** The card's view is not the current state.

**Related concept:** Idempotency · code section `h4`

## 8. Why use gmail.addons.current.message.metadata instead of gmail.readonly?

_architecture · mc_

- A) It reads only the open email's metadata, which is all the add-on needs
- B) It is faster
- C) gmail.readonly does not exist
- D) Metadata includes the body

**Answer:** A) It reads only the open email's metadata, which is all the add-on needs

**Explanation:** Least privilege; gmail.readonly is restricted.

**Common misreading:** Broad scopes make publishing harder.

**Related concept:** Authorization · code section `h2`

## 9. Complete the deployment menu path for testing in Gmail: Deploy → ____ deployments

_modification · complete_

**Answer:** Test

**Explanation:** Then Install for Gmail.

**Common misreading:** A test deployment is for you only.

**Related concept:** Testing · code section `h1`

## 10. Describe an add-on for your work: the host app, the contextual information it uses, the narrowest scope it needs, and what publishing it to your organization would require.

_transfer · short_

**Answer:** For example a Calendar add-on that shows a customer's open orders for an event's guest: it uses the event's guest email, needs a Calendar add-on scope for the current event and the orders spreadsheet, and would need a standard Cloud project, an OAuth consent screen and the Marketplace SDK set to private for our organization.

**Explanation:** Triggers, data, scopes, publishing.

**Common misreading:** Publishing is part of the design.

**Related concept:** Transfer · code section `h3`

**Self-assessment rubric:**

- Host app
- Context used
- Scope
- Publication steps

