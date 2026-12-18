# Coverage (2026-12-18)

Only content in projects that passed every validation check is counted.

| Resource | Done | Goal |
|---|---|---|
| Complete lessons | 100 | 100 |
| Distinct working applications | 100 | 100 |
| Project collections fully complete | 10 | 10 |
| Highlighted code walkthroughs | 519 | 500 |
| Guided exercises (verified) | 500 | 500 |
| Interactive experiments | 500 | 500 |
| Questions with answers and explanations | 1000 | 1000 |
| Reusable AI development prompts | 500 | 500 |
| Debugging investigations | 300 | 300 |
| Automated test cases (locally verified) | 916 | 500 |
| Application architecture diagrams | 100 | 100 |
| Ready-to-record video guides (quick + complete) | 100 | 100 |
| Downloadable project packages | 100 | 100 |
| Interactive project environments | 100 | 100 |
| Installation guides | 100 | 100 |
| Independent extension challenges | 100 | 100 |
| Acceptance checklists | 100 | 100 |
| Prepared demonstration states | 100 | 100 |
| Glossary definitions | 617 | 300 |
| Mastery assessments | 10 | 10 |
| Instructor-led workshop plans | 10 | 10 |

## Test results

- Content validation (`npm run validate`): 100/100 projects complete, 25818/25818 checks passed (2026-12-18).
- Page smoke test (`npm run test:smoke`): 150/150 pages passed (2026-12-18).
- Browser journeys (`npm run test:functional`): 6531/6531 checks passed (2026-12-18).
- Live Google Apps Script: not verified by this build. Every project lists manual verification steps.

## How content is verified

- Every project is validated by scripts/validate.mjs against the lesson schema (objectives, 5+ code highlights whose anchors resolve in the real source, 5 experiments, 5 exercises in Understand → Extend order, 3 investigations, 10 questions in the required distribution, 5 prompts, 5+ local tests, installation, reliability, recording and publication fields).
- Every executable resource is run in the virtual Workspace engine: all local tests and expected outputs must pass; each experiment's check must fail before its change and pass after it; each exercise's verification must fail on the starting code and pass with the published solution; each investigation must fail when broken and pass when fixed; each build checkpoint must pass with its own code and fail with the starter.
- Expected output tables and logs in READMEs and downloads come from running the solution, not from hand-typed values.
- Browser tests (Playwright, Chromium) open every built lesson, run the application and tests, complete representative journeys and check the presenter reset leaves learner work intact.
- Nothing is counted as verified in live Google Apps Script: each project lists a manual verification test for real-platform behavior.

## Per project

| # | Project | Highlights | Experiments | Exercises | Investigations | Questions | Prompts | Local tests | Manual tests |
|---|---|---|---|---|---|---|---|---|---|
| 01 | Automated Sales Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 02 | Smart Spreadsheet Data Cleaner | 6 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 03 | Custom Spreadsheet Function Toolkit | 6 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 04 | Spreadsheet Data Validation System | 6 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 05 | Duplicate Record Management Application | 6 | 5 | 5 | 3 | 10 | 5 | 12 | 1 |
| 06 | Automated Inventory Monitor | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 07 | Student Grade and Performance Calculator | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 08 | Personal Expense and Budget Tracker | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 09 | Dynamic Spreadsheet Report Generator | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 10 | Spreadsheet Operations Management Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 13 | 1 |
| 11 | Personalized Document Generator | 6 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 12 | Automated PDF Invoice Builder | 7 | 5 | 5 | 3 | 10 | 5 | 12 | 1 |
| 13 | Certificate Generation Application | 7 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 14 | Employee Onboarding Document Generator | 7 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 15 | Meeting Minutes Generator | 6 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 16 | Automated Business Proposal Builder | 6 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 17 | Document Template Management System | 6 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 18 | Document Content Extraction Application | 6 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 19 | Automated Weekly Report Generator | 6 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 20 | Complete Document Production Workflow | 6 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 21 | Google Drive File Explorer | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 22 | Intelligent File Organizer | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 23 | Automated Project Folder Creator | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 24 | File Naming Standardization Tool | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 25 | Google Drive Inventory Reporter | 6 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 26 | Duplicate File Candidate Detector | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 27 | Document Archive Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 28 | Batch Document Conversion Utility | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 29 | Shared File and Permission Audit Reporter | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 30 | Complete Drive Resource Management System | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 31 | Personalized Gmail Draft Builder | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 32 | Email Template Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 33 | Gmail Email Analytics Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 34 | Email Follow-Up Tracking System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 35 | Customer Inquiry Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 36 | Email Attachment Processing Workflow | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 37 | Automated Weekly Email Report Builder | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 38 | Email Classification and Labeling Assistant | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 39 | Event Communication Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 40 | Complete Communication Workflow System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 41 | Automated Google Form Builder | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 42 | Form Response Processing Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 43 | Event Registration Management System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 44 | Survey Results Analysis Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 45 | Appointment Scheduling Assistant | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 46 | Google Calendar Event Management Tool | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 47 | Automated Task Management System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 48 | Training Attendance and Completion Tracker | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 49 | Reminder and Deadline Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 50 | Complete Event and Training Management System | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 51 | Interactive Google Sheets Custom Menu | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 52 | Interactive Google Workspace Sidebar | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 53 | Spreadsheet Data Entry Dialog | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 54 | Apps Script Web Application Starter | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 55 | Spreadsheet-Powered Contact Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 56 | Interactive Inventory Management Web Application | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 57 | Spreadsheet-Powered Data Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 58 | Searchable Document Resource Portal | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 59 | Project Request Submission and Tracking Portal | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 60 | Complete Business Management Web Application | 5 | 5 | 5 | 3 | 10 | 5 | 13 | 1 |
| 61 | External API Data Importer | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 62 | JSON Data Exploration and Transformation Tool | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 63 | Public Weather Data Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 64 | Currency Exchange Data Tracker | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 65 | Public Website Metadata Inspector | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 66 | Multi-API Data Integration Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 67 | API Response Validation and Error Reporter | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 68 | Cached External Data Application | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 69 | Scheduled Data Synchronization Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 70 | Complete External Data Integration Platform | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 71 | Gemini-Powered Data Classifier | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 72 | AI Spreadsheet Insights Generator | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 73 | AI Document Summarizer | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 74 | AI Email Writing Assistant | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 75 | AI File Information Extractor | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 76 | AI Customer Feedback Analyzer | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 77 | AI Receipt and Expense Extractor | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 78 | AI Personal Study Assistant | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 79 | AI Knowledge Base Question Answering Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 80 | Complete AI Business Workflow Assistant | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 81 | Employee Onboarding Automation System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 82 | Purchase Request Approval Workflow | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 83 | Expense Reimbursement Management System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 84 | Customer Relationship Management System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 85 | Project Management and Status Reporting System | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 86 | Content Publishing Workflow | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 87 | Support Ticket Management Application | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 88 | Business Operations Audit Dashboard | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 89 | Scheduled Multi-Service Automation System | 5 | 5 | 5 | 3 | 10 | 5 | 9 | 1 |
| 90 | Complete Business Process Automation Platform | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 91 | AI-Powered Document Processing Center | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 92 | Intelligent Google Workspace Search Application | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 93 | AI-Powered Workspace Knowledge Assistant | 5 | 5 | 5 | 3 | 10 | 5 | 8 | 1 |
| 94 | Automated Corporate Training Management Platform | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 95 | AI-Assisted Learning Content Generator | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 96 | Intelligent Business Reporting Platform | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 97 | Professional Google Workspace Add-on Prototype | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 98 | Configurable Automation Workflow Builder | 5 | 5 | 5 | 3 | 10 | 5 | 10 | 1 |
| 99 | Complete AI-Powered Google Workspace Application | 5 | 5 | 5 | 3 | 10 | 5 | 11 | 1 |
| 100 | Build Your Own Professional Apps Script Application | 6 | 5 | 5 | 3 | 10 | 5 | 12 | 1 |

## Not built yet

Projects undefined–100 (Collections 2–10), their workshops and assessments.
