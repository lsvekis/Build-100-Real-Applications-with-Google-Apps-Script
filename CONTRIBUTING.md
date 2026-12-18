# Contributing

This repository is maintained by Laurence Svekis. Issues and suggestions are welcome.

## Adding or changing a project

1. Put the source in `collections/<collection>/project-NNN-slug/` (`solution/`, `starter/`, `setup/`).
2. Write the lesson in `content/projects/pNNN.mjs` (see an existing project for every field).
3. Run `npm run validate pNNN`. A project is only published when every check passes: tests, expected outputs, experiments (fail before, pass after), exercises (fail on the starter, pass with the solution), investigations (fail broken, pass fixed) and build checkpoints.
4. Run `npm run build`, then the browser tests.

## Rules

- Use only documented Apps Script APIs, and link to the official reference.
- Never include API keys, personal data or confidential workplace data, in code, data or prompts.
- Projects must not send email, delete files, change permissions or write outside their own outputs automatically; drafts and previews are the default.
- Label every simulated result as simulated. Do not claim live verification that has not happened.
