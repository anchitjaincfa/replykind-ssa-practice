# Product Plan

Status: AI-reviewed specification for a private synthetic demo; not yet reviewed by a benefits advocate, attorney, security auditor, or accessibility auditor  
Source snapshot: 2026-10-16

## Product thesis and success

ReplyKind helps beneficiaries and people who assist them rehearse the structure of a response to a **fictional Title II Social Security overpayment notice**. It teaches vocabulary, evidence categories, role boundaries, and procedural differences. It does not analyze a real notice, choose a response, fill an official form, calculate a personal deadline, communicate with SSA, or predict an outcome.

Success means a learner can explain:

1. whether a fictional notice is within Title II scope;
2. what reconsideration, waiver, repayment-rate change, and a combined request each ask SSA to decide;
3. what evidence categories a person may need to discuss with SSA;
4. why permission, authority, and signing differ—and why SSA, not this practice, decides who may act or sign; and
5. why the real notice must be read and acted on promptly.

Success is comprehension and safe handoff—not a favorable outcome, completed filing, lead, conversion, or recovered amount.

## Four-round review record

The plan was challenged in four iterative Claude reviews and reconciled against official sources.

1. **Scope and overclaiming.** The first design could imply four mutually exclusive choices, mix Title II with SSI, resemble official government mail, and overstate “no server data.” Resolution: strict Title II labeling; neutral, combinable paths; no SSA branding/forms; fixed synthetic scenarios; no outcome score; exact browser/host disclosures.
2. **Dates, combined actions, and signers.** A countdown could become a deadline calculator; 30 days could be mislabeled as a waiver deadline; “preserves rights” was strategy advice; roles were conflated. Resolution: date arithmetic only on built-in sample dates, separately sourced 30- and 60-day lessons, no personal timeliness result, neutral combined-action copy, and separate permission/appointment/signer/liability concepts.
3. **UX and failure states.** Missing stale, unsupported, shared-device, print, storage, offline, and deep-link states made the happy path unsafe. Resolution: full state map; session-only default; opt-in minimized localStorage; precise erase limits; hash routes; safety gate on every entry path; warning that some notices have shorter windows, including a 10-day continuation request in some disability-cessation cases.
4. **Production architecture and roadmap.** A static demo did not justify a backend, heavy framework, CMS, accounts, or telemetry. Resolution: minimal static architecture, deny-by-default CSP, no telemetry, source-expiry safe mode, post-deploy request audit, private pilot before public consideration, and a new review for any real-data capability.

Claude review is advisory and does not replace an attorney, benefits advocate, SSA guidance, security audit, or accessibility audit.

## Scope

### Private-demo features

- Title II retirement, survivors, and disability overpayment learning.
- A program-recognition exercise that routes SSI, Medicare-premium, Railroad Retirement, disability-cessation, unknown, and scam-like notices out of scope.
- Visually distinct fictional specimens with invented names/addresses, masked invalid identifiers, sample dates, and persistent `SPECIMEN — FICTIONAL` markings.
- Reconsideration: disputes whether an overpayment exists or whether its amount is correct.
- Waiver: asks SSA not to recover some or all of an overpayment under applicable standards; “not at fault” does not alone guarantee waiver.
- Repayment-rate change: asks for a lower recovery rate/payment plan; it is not presented as an appeal or waiver.
- Combined reconsideration plus waiver: asks SSA to address both questions without claiming a strategic advantage.
- Fixed evidence-category exercises: notice, payment history, earnings records, reports to SSA, receipts, income/resources/ordinary-and-necessary expenses, and role/authority documents.
- Role-aware practice for beneficiary/overpaid person, appointed representative, representative payee, legal guardian, helper, and legal estate representative.
- Source-linked lessons, knowledge checks, practice summary, clear-data control, official links, print mode, and safe mode.

### Explicit exclusions

- SSI rules; Medicare premiums; Railroad Retirement; disability-cessation merits; fraud/similar-fault; payee misuse; bankruptcy; tax offset; wage garnishment; estate collection; later appeals.
- Any real notice, fact, date, name, identifier, address, financial amount, health/disability detail, file, image, camera, OCR, email, chat, or support form.
- Advice, eligibility/fault/hardship findings, recommended paths, outcome probability, amount recomputation, or personal deadline.
- Official-form generation, signature, filing, faxing, mailing, transmission, case tracking, reminders, or calendar export.
- Accounts, cloud sync, AI feedback, analytics, ads, personalization, referral monetization, or third-party embeds.

Any excluded capability reopens product, legal, privacy, threat-model, and architecture review.

## Action model

| Practice path | Question being practiced | What the demo does not establish |
|---|---|---|
| Reconsideration | Was there an overpayment, and is the amount correct? | No merits or timeliness finding; no promise that collection stays stopped after later appeal stages |
| Waiver | Even if an overpayment is owed, should SSA refrain from recovery under waiver rules? | No conclusion on fault, hardship, equity, or approval |
| Lower repayment rate | If recovery proceeds, can the monthly amount be changed? | Not an appeal/waiver; not described as pausing collection |
| Reconsideration + waiver | Both questions, presented as alternative requests | No claim that it is safer, optimal, or “preserves rights” |

User-facing combined copy:

> In this fictional example, the person asks SSA to reconsider whether the overpayment exists or whether its amount is correct. The person also asks SSA to consider a waiver if SSA does not fully change that decision. SSA generally addresses reconsideration before forwarding the waiver issue. Asking for a lower repayment rate is separate.

Do not expose internal protest codes. Banned wording includes “you should,” “best,” “protects,” “preserves,” “qualifies,” “guaranteed,” “SSA must,” and “your deadline.”

## Deadline-rule specification

Only bundled fictional dates are accepted. There is no date picker. Dates display as “Month Day, sample year,” without a weekday.

```ts
type Rule = {
  id: string;
  program: "TITLE_II";
  proposition: string;
  sourceIds: string[];
  verifiedOn: "2026-10-16";
  reviewBy: string;
  status: "active" | "superseded" | "uncertain";
};
```

| Rule ID | Lesson | Sample-only behavior | Sources |
|---|---|---|---|
| `T2-RECON-60` | Reconsideration generally must be requested within 60 days after receipt. SSA generally presumes receipt five days after notice date unless shown otherwise; good cause may excuse lateness. | Show sample notice date +60 only as an intentionally earlier teaching marker. Explain receipt in prose. Never display +65 as a filing date. | `CFR-404.909`, `CFR-404.901`, `CFR-404.911`, `SSA-POMS-GN02201025` |
| `T2-WAIVER-30` | Under the regulation, if waiver is requested within 30 days after receiving a qualifying overpayment notice, SSA generally does not begin recovery until it makes an initial waiver determination. For later requests, SSA generally stops recovery starting when the request is received, until that determination. Waiver may be requested at any time. The notice and SSA control. | Show sample notice date +30 as an intentionally earlier teaching marker labeled “30-day rule example,” never “deadline,” “checkpoint,” or “safe date.” Explain that the rule runs from receipt. | `CFR-404.506`, `SSA-POMS-GN02210006`, `SSA-POMS-GN02250001` |
| `T2-COMBINED` | Reconsideration and waiver can both be requested; SSA procedure generally addresses reconsideration first. | No date computation. | `SSA-POMS-GN02201023`, `SSA-POMS-GN02201025` |
| `T2-SHORTER-NOTICE` | Some excluded notices have shorter periods. In some disability-cessation matters, continuation must be requested within 10 days after receipt. Read the notice now. | Never computes 10 days. | `CFR-404.1597A` |
| `T2-WITHHOLDING` | Current Title II default withholding policy can change and the notice controls. | No withholding calculation. | `SSA-RESOLVE-OVERPAYMENT`, `SSA-EM25029REV` |

Every example says: “This is date practice for a fictional notice, not your deadline. Rules and notices can differ. Read your notice now and confirm with SSA.”

```text
load rule registry
if any used rule is missing, non-Title-II, superseded, or past reviewBy:
    hide all calculated sample dates; show SOURCE REVIEW REQUIRED
if stale for 60 more days:
    enter lessons-free safe mode

for a built-in synthetic Title II scenario:
    show sampleNoticeDate + 30 days for T2-WAIVER-30
    show sampleNoticeDate + 60 days for T2-RECON-60
    explain receipt presumption and good cause in prose
    show shorter-notice warning
never accept user dates, compute +65/weekend/holiday/filing rules,
or say a request is timely, late, or safe
```

Source precedence: Social Security Act; eCFR; Social Security Rulings; dated emergency messages; POMS; SSA public guidance; notice templates. A real notice and SSA’s case-specific determination control. Conflicts are disclosed, not silently reconciled.

## Permission, authority, and signing

The role picker changes educational perspective only. It verifies nothing.

| Role | Permission | Authority/signing lesson |
|---|---|---|
| Beneficiary/overpaid person | Acts for self | May sign own request; beneficiary and overpaid person are not always identical |
| Helper | Ask before viewing or organizing another person’s information | Help alone does not authorize acting/signing; the requester, or someone SSA recognizes for them, reviews and signs |
| Appointed representative | Claimant appointment and representative acceptance required | Current SSA-1696 process generally requires both signatures and SSA recognition; demo never verifies appointment |
| Representative payee | Must act in beneficiary’s interest; conflicts can exist | Payee, appointed representative, guardian, requester, and liable person are distinct concepts |
| Legal guardian | Follow actual authority and beneficiary abilities/preferences | Guardianship is not automatically payee status; SSA decides recognized authority |
| Legal estate representative | Permission is impossible after death | Actual legal authority controls; estate collection remains out of scope |

Every role card: “Permission and legal authority are different. SSA decides who may act or sign. This practice does not confirm either.” No “I have permission” attestation. Future collaboration would require purpose-bound consent, revocation, access logs, role verification, and a new design.

## Exact UX map

Global: private synthetic demo, not SSA, education only, source date, clear-data, accessibility, and official-help controls. Print repeats warnings.

1. **Landing/safety:** scope, 10-day shorter-notice warning, synthetic-only contract, start/data/help actions.
2. **Synthetic-use gate:** only bundled cases; no authority self-attestation.
3. **Program recognition:** Title II versus excluded programs/notices/scam-like examples.
4. **Scenario library:** fixed work/earnings, SSA mistake, auxiliary/student event, payee, and unreported-event cards.
5. **Scenario briefing:** fictional facts, specimen, goals, roles, unresolved ambiguity.
6. **Role viewpoint:** permission/authority/signer/conflict cards.
7. **Notice anatomy:** reason, amount, period, recovery proposal, response information, contact channel.
8. **Question selector:** fact/amount, waiver, monthly recovery amount; multi-select.
9. **Path explainer:** neutral comparison and combined processing.
10. **Date lesson:** sample +30/+60, source chips, receipt/good-cause prose, shorter-notice warning.
11. **Evidence organizer:** fixed “present / missing / ask about” categories; no text.
12. **Completeness:** checks visited sections, never qualification or likely success.
13. **Practice summary:** recap, uncertainty, official links, `PRACTICE — NOT FOR SUBMISSION`.
14. **Knowledge check:** conceptual explanation; score never predicts a case.
15. **Completion:** repeat/another/clear; no legal-success celebration.
16. **Sources/limitations**, **privacy/data**, and **official help** global pages.

Required states: inert loading; offline; source stale; safe mode; invalid/deep link; unsupported program; corrupt/schema-mismatched storage; storage denied/quota; multi-tab clear; print; reduced motion/high contrast/zoom/keyboard/screen-reader; JavaScript off; back/refresh; empty progress; build/source failure.

## Storage and erasure

- Default: memory/sessionStorage; subject to browser behavior.
- Optional device progress: off by default; schema version and completed scenario/step IDs only. Never role, answers, timestamps, dates, money, or inferred interests. Browser may clear it.
- Namespaced `rk.` keys. No state before `#`; every scenario ships in the same assets.
- Clear: explain scope; confirm; delete `rk.` keys in this tab and memory; ask other open tabs to reset; verify the current tab; replace history with landing; show browser site-data instructions on failure.
- Clear cannot erase browser history, cache, downloads, prints, screenshots, clipboard, backups, network/DNS records, Vercel/GitHub logs/cookies, restored or suspended tab state, or linked-site records.

## Accessibility and acceptance

Target WCAG 2.2 AA: landmarks, headings, skip link, focus management, 44×44 targets, no color-only meaning, 200% zoom/reflow, reduced motion, high contrast, descriptive links, screen-reader specimens, accessible print. English v1; Spanish requires professional review.

Release tests must prove:

1. no arbitrary text/date/number/file/query input;
2. every scenario is synthetic Title II and visibly fictional;
3. every claim has active source IDs and review dates;
4. stale rules hide dates and eventually trigger safe mode;
5. forbidden advice/guarantee/affiliation/erasure phrases fail lint;
6. combined actions remain neutral;
7. role distinctions are explicit;
8. no SSA seal/trade dress/form/submittable output;
9. warnings survive print;
10. no app-origin request after initial same-origin assets;
11. no app cookie, analytics, external font/embed, or service worker;
12. default progress is session-scoped and device storage allowlisted;
13. clear resets the current tab and asks other open tabs to reset, while disclosing restored/suspended-tab limits;
14. deep links cannot bypass safety;
15. keyboard, VoiceOver, reduced-motion, contrast, zoom, and print pass;
16. unsupported/short-window states route away;
17. official links are allowlisted, visible, current, and user-activated;
18. schema, unit, content, copy, a11y, CSP, bundle, E2E, and deployed request/header tests pass.
