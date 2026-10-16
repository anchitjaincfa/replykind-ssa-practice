# Production Architecture

Status: target for the private synthetic demo  
Reviewed: 2026-10-16

## Design

Use the smallest static client that satisfies accessibility/testing: Vite with plain TypeScript DOM or Preact. Avoid Next.js/SSR, database, serverless functions, CMS, in-app auth, runtime flags, service worker, and observability SDKs.

Artifact: one HTML document, one same-origin JS bundle, one same-origin CSS file, optional same-origin assets. All routes use the URL hash. All scenarios, rules, and sources are bundled at build time.

```text
private GitHub repository
  ├─ typed fictional scenarios
  ├─ typed rule/source registry
  ├─ static UI/styles
  ├─ policy/copy/schema/security tests
  └─ CI produces immutable normal + safe-mode artifacts
                         │
                         ▼
            private Vercel static deployment
                         │
                         ▼
 browser: memory/sessionStorage default
          opt-in allowlisted localStorage
          zero app-origin outbound calls
```

## Modules and trust boundaries

- `content/`: fixed scenarios, specimens, glossary, quizzes.
- `policy/`: sources/rules with IDs, provenance, status, `verifiedOn`, `reviewBy`.
- `domain/`: pure functions for allowed path combinations and sample-only date illustrations.
- `ui/`: semantic views rendering trusted bundled strings as text, never runtime HTML.
- `storage/`: allowlisted/versioned progress and cross-tab clear.
- `router/`: hash parser accepting enumerated routes and built-in IDs only.
- `security/`: forbidden claims, allowed external hosts, expected headers.
- `tests/`: schema, unit/property, accessibility, network, storage, print, E2E.

Policy cannot import UI/network. UI cannot derive legal rules outside policy. Storage only accepts its minimal type. External links come from an allowlist, show hostname, and require user action.

## Runtime state

Boot:

1. render static safety shell;
2. validate bundled schema/source freshness;
3. if invalid, render safe mode;
4. initialize memory/session state;
5. parse allowlisted hash;
6. require safety gate before deep-linked lesson;
7. render bundled content as text;
8. attach controls;
9. make no background request.

```text
BOOT
 ├─ invalid or stale+60d ─> SAFE_MODE
 ├─ JavaScript unavailable > STATIC_HELP
 └─ valid ────────────────> SAFETY_GATE
                                  ├─ unsupported > OUT_OF_SCOPE
                                  └─ accepted ───> LIBRARY
                                                     └─ SCENARIO
                                                         ├─ ROLE
                                                         ├─ NOTICE
                                                         ├─ PATHS
                                                         ├─ SAMPLE_DATES
                                                         ├─ EVIDENCE
                                                         ├─ CHECK
                                                         └─ SUMMARY
```

Global clear transitions the current tab and asks other currently open tabs to move to `SAFETY_GATE`; restored or suspended tabs may retain session state. Routes never encode role, answer, progress, or date—only an allowlisted page/scenario ID after `#`.

## Rule engine

This is deterministic presentation over immutable samples, not expert-system reasoning.

Inputs: built-time registry and synthetic scenario. Outputs: neutral lessons, source chips, sample illustrations. Prohibited inputs: real/user dates/facts. Prohibited outputs: recommendation, timeliness, eligibility, merits, strategy, or personal filing instruction.

Build validates references, Title II scope, dates/status/review, and source presence. Client freshness is a second gate. Expiry hides date illustrations; expiry plus 60 days triggers safe mode. Device-clock rollback is residual risk; a daily external check is independent control.

## Rendering and accessibility

No `innerHTML`, HTML parser, Markdown renderer, user templating, or dynamic script. Use `textContent`/framework escaping. Avoid hydration and inline boot payloads. Explicit focus/announcement behavior covers navigation, errors, erase, and safe mode.

Specimen notices use semantic HTML and repeated visible/text watermarks, not images. They do not imitate SSA typography, logo, envelope, barcode, form numbering, or letterhead. Print CSS repeats non-submission/source warnings on every page. Browser print artifacts are outside erase scope; no PDF-export feature.

## Network and platform

After same-origin document/assets, the app initiates no request. Disallow fetch, XHR, WebSocket, EventSource, beacon, remote import/font/image, telemetry, error reporting, CSP reporting, and background sync via design, static analysis, tests, and CSP.

User-activated links may navigate to allowlisted exact HTTPS hosts `www.ssa.gov`, `secure.ssa.gov`, `www.ecfr.gov`, and `www.ftc.gov`. Use `rel="noopener noreferrer"` for new tabs and show hostname.

Hash routes keep built-in route state out of HTTP request paths/referrers; `Referrer-Policy: no-referrer` is defense in depth. Host request metadata still exists.

## Storage

`sessionStorage` is convenience, not a security boundary. Opt-in localStorage minimizes fields. Adapter rejects unknown fields, size excess, invalid IDs, timestamps, role/answer values, and unsupported schema. Failures fall back to memory visibly.

Cross-tab erase uses BroadcastChannel with storage-event fallback, storing no identifier. Test private browsing, denied/quota/corrupt storage, multiple tabs, and browser clear.

No IndexedDB, Cache API/service worker, app cookies, or query state.

## CI/CD

Pull request pipeline:

1. lockfile install with scripts disabled unless reviewed;
2. static/type/lint/unit;
3. content/rule/source schema and forbidden-copy lint;
4. dependency/license/secret scans;
5. normal and safe-mode builds;
6. browser routes/storage/a11y/print/CSP/zero-outbound tests;
7. artifact/SBOM hashes;
8. code-owner review for policy, workflow, dependency, or security changes.

Production promotion requires protected `main`, immutable commit, private access, and post-deploy checks for headers, hash, source date, access restriction, injected toolbar/third parties, and browser request inventory. Retain prior known-good and safe-mode deployments. Prefer scoped Vercel GitHub integration; no client/repo deploy secret.

## Operations without telemetry

- Synthetic external probe after deployment and daily checks only `/` and expected assets for hashes/headers/text.
- Platform audit logs are used only for security/deployment with least privilege.
- No user dashboards, funnels, replay, client error/performance beacon, log drain, or CSP report endpoint.
- Source review is tracked in repository metadata without user data.
- Security advisories/dependencies are triaged on a documented cadence.
- Privacy text discloses platform request logging without inventing retention.

## Environments and rollback

- Test uses generated synthetic fixtures only.
- Preview is access-controlled with non-production banner.
- Production stays private during P1/P2.
- Domain/TLS/header ownership is documented and externally checked.
- Rollback promotes a previously hashed artifact; it does not rebuild.
- Content/security incident promotes the prebuilt lessons-free safe mode immediately.
- Quarterly access review; pre-pilot rollback/safe-mode drill.

## Scaling boundaries

Static assets may use CDN caching because everyone receives the same bundle. No user-specific edge logic/cache key. Localization is build-time and professionally reviewed; never third-party translation at runtime.

Before public synthetic release: human benefits/legal/accessibility review and operating runbooks. Before any real-data feature: new data-flow/purpose analysis, authn/authz, processor contracts, encryption/key management, retention/deletion, audit logs, abuse handling, incident/breach analysis, and likely a distinct product. Do not “extend” this architecture to real data by adding one endpoint.
