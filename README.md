# VisaPath AI

VisaPath AI is a legal workflow demo for immigration attorneys and visa consultants. It manages cases, tracks deadlines, organizes evidence, prepares interview practice, drafts Bangla and English client messages, and builds an answer worksheet. A person approves every key step. Synthetic data only. Not legal advice.

Live URL: https://visapath-ai-kappa.vercel.app

The production site is the Vercel project `visapath-ai`. `visapath-ai.vercel.app` belongs to a different app.

Repository: https://github.com/SayemR0018/visapath-ai

## Setup

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

The app is a static Next.js export. Data stays in this browser. There is no API, database, or API key.

## Routes

- `/` landing
- `/app` cases, new case, and tabs via `?case=CASE-1002&tab=evidence`
- `/features` nine claims
- `/demo-user` Nusrat Jahan demo
- `/demo-admin` Kamal Uddin demo
- `/admin` approvals, rates, reset
- `/data` model, lineage, retention
- `/security` threats and controls
- `/architecture` diagram and assumptions
- `/audit` hash chain and test results
- `/presentation` 8 slides
- `/pitchdeck` 10 slides
- `/launch` first-100 plan

## Features

Deadline engine, evidence checklist, consistency checks, interview scoring, Bangla and English drafts, worksheet generation, admin approval, audit chain.

## AI versus rules

Dates and money use rules in `lib/rules.ts` and `lib/calc.ts`. On a click, the browser may load `Xenova/all-MiniLM-L6-v2` through Transformers.js v3 from jsDelivr. Text stays on the device. If loading fails, exceeds 45 seconds, or the text is Bangla, keyword rules run instead. Every result is badged **On-device AI** or **Rules-based**.

## Sources, checked 2026-12-26

- https://www.gov.uk/student-visa
- https://www.gov.uk/student-visa/money
- https://www.gov.uk/student-visa/course
- https://www.gov.uk/student-visa/documents-you-must-provide
- https://www.gov.uk/tb-test-visa
- https://www.gov.uk/healthcare-immigration-application/how-much-pay
- https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html
- https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html

## Limits

Two countries. English-only embedding model. Rules change. No OCR. Not legal advice. Demo lacks real login, encryption at rest, and backup.

## Assumptions

See `/architecture`. Demo rates: 1 GBP = 160 BDT, 1 CAD = 88 BDT. 14-day safety buffer. Canada target filing date 12 weeks before start. Canada travel CAD 2,500.
