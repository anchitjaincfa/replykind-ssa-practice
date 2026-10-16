# ReplyKind

ReplyKind is a **synthetic-only educational practice demo in a private repository** for practicing how to read and respond to fictional Title II Social Security overpayment notices.

It is not affiliated with the Social Security Administration (SSA), is not legal advice, does not decide eligibility or predict an outcome, and does not submit anything to SSA. Do not enter, paste, upload, or otherwise use a real notice or real personal information. Every person, amount, identifier, event, and notice in the demo is fictional.

Some Social Security notices can require action sooner than the general overpayment examples taught here—including, in some disability-cessation situations, a request within 10 days after receipt to continue benefits. Read the actual notice immediately and contact SSA or a qualified representative. The notice and SSA control.

## Try the private demo

**Live app:** https://replykind-ssa-practice.vercel.app

The deployed app is practice-only and, as verified on 2026-10-16, is publicly reachable. Do not treat it as confidential or enter real information. The current preview does not by itself prove every control in the target specification below.

## Target product contract

The implementation is specified to:

- covers Title II overpayment practice only, not SSI, Medicare premium, Railroad Retirement, disability-cessation, fraud, misuse, bankruptcy, tax-offset, estate-collection, or later-appeal workflows;
- uses bundled fictional scenarios and sample dates only;
- compares reconsideration, waiver, repayment-rate change, and combined reconsideration plus waiver without recommending one;
- provides source-linked educational time examples, never a personal deadline;
- accepts no files, images, free text, real dates, names, identifiers, accounts, or messages;
- makes no AI or third-party API calls and has no product analytics or session replay;
- keeps progress in the current tab by default; optional device progress is minimized and disclosed; and
- labels every output `PRACTICE — NOT FOR SUBMISSION`.

Full specifications are in [PRODUCT_PLAN.md](PRODUCT_PLAN.md), [SECURITY.md](SECURITY.md), [PRODUCTION_ARCHITECTURE.md](PRODUCTION_ARCHITECTURE.md), [ROADMAP.md](ROADMAP.md), and [SOURCES.md](SOURCES.md).

## Local development

The implementation is expected to be a small static Vite application.

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Use the Node version pinned by the repository. Production builds must fail if source-review dates are expired, forbidden claims appear, a scenario is not synthetic Title II, or a network/storage boundary test fails.

## Deployment

Deploy the generated static directory to Vercel. Keep the repository private. Disable Vercel Web Analytics, Speed Insights, the preview toolbar, log drains, feedback widgets, and any third-party integration that injects browser code or sends user events. Configure security headers, deploy from the protected `main` branch, and run the post-deploy zero-outbound-request smoke test before sharing.

If enabled, private access protection may cause Vercel itself to set access/security cookies and record request metadata such as IP address, timestamp, path, user agent, and referrer. The app cannot erase those platform logs. At the 2026-10-16 documentation review, the linked preview was not access-restricted; access protection is a pre-pilot requirement.

## Release bar

A private build is not approval for public or real-data use. Public release requires human benefits-domain review, legal review of unauthorized-practice and consumer-protection risk, a full accessibility audit, a source-refresh owner, incident and misdirected-data procedures, and successful rollback/safe-mode drills. Real-data features require a new architecture and privacy review; they are not an incremental toggle.
