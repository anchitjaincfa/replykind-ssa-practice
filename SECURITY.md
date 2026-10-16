# Security and Privacy

Status: private synthetic-demo baseline  
Last reviewed: 2026-10-16

## Objective and data boundary

Keep ReplyKind too limited to receive or process a real person’s Social Security or financial information, create misleading government-like output, or silently send browser activity to another party. If content, sources, or controls are uncertain, fail to the limitations/official-help experience.

This is risk reduction, not a claim of perfect security, anonymity, confidentiality, or regulatory compliance.

Allowed data: bundled fictional scenario/lesson/source IDs, current step IDs, schema version, and opt-in completion IDs.

Prohibited data: real names; SSNs/claim numbers; notice dates; addresses/contact details; benefit/debt amounts; work, financial, health, disability, or legal facts; files/images/audio; free text; clipboard import; support messages. Removing a name does not make case data safe. The product provides no real-data channel.

## Threat model

| Threat | Control | Residual risk |
|---|---|---|
| Real data entry | No free-text/date/number/file inputs; fixed IDs; repeated warning | Users may send data outside the app or capture screens |
| SSA impersonation/scam | Distinct identity; no seal/trade dress/forms; repeated specimen/practice watermark | Cropped screenshots can lose context |
| Misleading/stale policy | Source registry, review dates, copy lint, conflict display, safe mode, human review | Policy can change between checks; notice controls |
| XSS/injection | No runtime HTML/user content/CMS/query content/third-party scripts; Trusted Types and CSP | Build/dependency compromise remains possible |
| Supply chain | Lockfile/exact versions; at most one runtime dependency; pinned Actions; reviewed updates; reproducible build | Registry, maintainer, or CI compromise remains possible |
| Shared-device disclosure | Session default; opt-in minimized storage; clear control | Lesson progress may reveal interest; browser/backups may retain it |
| State in logs/referrers | Hash routes; no sensitive/query state; same assets; no-referrer | Host still sees visit metadata and `/` |
| Tracking/injection | No analytics, SDK, font, embed, widget, toolbar, CSP report, or service worker | Host access/security layer can set cookies/log requests |
| Unauthorized release | Private repo/deploy, branch protection, least privilege, release checklist | Account compromise/config drift |
| Expiry bypass | Build and client gates; a daily external probe checks the deployed artifact’s source date | Device clock can be wrong/manipulated |
| Testers send case data | Briefing, no UI channel, quarantine/deletion process | People may still email maintainers |

## Browser storage and erasure

Default progress uses memory/sessionStorage. Optional device persistence is off by default and stores only allowlisted fictional completion IDs and schema version in `rk.` keys. Never store role, answers, dates, timestamps, inferred interests, referrer, or device identifiers.

Storage is not encrypted. Browser-side encryption with a browser-available key would not protect against same-origin script compromise and must not be marketed as protection.

Clear:

1. explains what is and is not cleared;
2. deletes all `rk.` keys from localStorage/sessionStorage and clears memory;
3. asks other currently open same-origin tabs to reset;
4. replaces history with landing;
5. verifies absence; and
6. on failure, gives browser site-data instructions.

It cannot remove history/cache, downloads, prints, screenshots, clipboard, device/cloud backups, network/DNS records, Vercel/GitHub logs, platform cookies, restored or suspended tab state, or linked-site data. Never say “erase everything,” “anonymous,” “nothing is stored,” “no logs,” or “no tracking.”

## Browser controls

Start from denial and test the deployed values:

```text
Content-Security-Policy:
  default-src 'none';
  script-src 'self';
  style-src 'self';
  img-src 'self' data:;
  font-src 'none';
  connect-src 'none';
  media-src 'none';
  object-src 'none';
  frame-src 'none';
  frame-ancestors 'none';
  form-action 'none';
  base-uri 'none';
  manifest-src 'self';
  worker-src 'none';
  require-trusted-types-for 'script';
  trusted-types 'none';
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-Frame-Options: DENY
```

Trusted Types must be proven compatible with supported browsers/build; do not weaken other controls to claim it. No inline script/style or eval. HTTPS/HSTS is host-configured and checked after deploy.

`connect-src 'none'` intentionally blocks analytics, error reporting, APIs, beacon, background refresh, and CSP reporting. Official links are visible user-activated navigations.

## Repository and delivery

- Private GitHub repo, least privilege, MFA/passkeys, no shared accounts.
- Protected `main`, required checks, no force push/deletion, workflow review, signed commits where feasible.
- Actions pinned to immutable SHAs. No long-lived Vercel token if scoped GitHub integration suffices.
- Production only from protected `main`; previews private/noindex.
- Lockfile/exact versions; audit license/vulnerability/postinstall behavior; separate dependency and content updates.
- Build provenance records commit, lockfile digest, source-registry version, artifact hash; secret scan; SBOM.
- Build/retain safe-mode artifact with every release.

Checks: type/lint/unit; scenario/source schema; forbidden-copy lint; no-network analysis; storage allowlist; sample date tests; a11y; CSP/headers; dependency/secret audit; deterministic build; bundle inventory; E2E; print snapshot; zero-outbound browser test.

## Vercel limits

Disable Web Analytics, Speed Insights, preview toolbar, feedback/comments, log drains, and third-party integrations. Private access protection or attack mitigation may set Vercel cookies. The app itself sets none.

Vercel request logs for static resources may include IP/request metadata. Retention varies by plan/configuration and is not asserted here. Access protection is not anonymity. Confirm access controls, log fields/retention/deletion, subprocessors, and region before pilot. `noindex` is not access control.

## Content governance

Every claim has source ID, `verifiedOn`, `reviewBy`, and status. Automated link checks do not establish correctness.

- Review high-volatility rules every 30 days during pilot.
- Review all used rules before release and after an SSA policy alert.
- Expired rules hide their date illustrations.
- After 60 more days, safe mode hides lessons.
- Correction uses a content-only PR, human benefits review, change note, and smoke test.
- Never advance `verifiedOn` without reading the authoritative page.

## Incident response

Incidents include personal data reception, misleading/stale rule, injected script/dependency, exposed preview, access failure, missing headers, unexpected browser request, compromised account, or false erasure claim.

1. Stop sharing and promote prebuilt safe mode.
2. Preserve minimum technical evidence; never copy personal data into tickets/chat/logs.
3. Revoke credentials/sessions and disable affected integration.
4. Quarantine misdirected personal data; locate copies/logs/backups.
5. Notify repository owner and appropriate privacy/security/legal reviewer.
6. Fix/test from a clean trusted environment; rotate credentials.
7. Request deletion from actual processors; document what cannot be deleted.
8. Record timestamps, scope, decisions, residual data, and prevention.
9. Determine any notices with appropriate counsel; do not predeclare breach-law applicability.
10. Exit safe mode only after independent verification.

## Release-blocking claims

Block unqualified: official, SSA-approved, legal advice, you qualify, at/not at fault, SSA must waive, guaranteed, best option, your deadline, safe until, filing always stops collection, nothing stored, no logs, no tracking, anonymous, erase everything, HIPAA compliant, FTC compliant, secure.

Also block real-data fields, generated text, automatic external requests, unverified sources, copied SSA forms/branding, or missing specimen/practice watermark.
