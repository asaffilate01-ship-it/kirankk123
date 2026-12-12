# Group platform v1 — implementation and activation boundaries

The public corporate repository is a presentation and planning client. Omniqora remains the control plane, and the product databases remain authoritative. Do not add private tenant/customer records, investor contacts, real financials, credential material, private repo lists, or confidential evidence to Git or this password-gated browser workspace. Named staff authentication, MFA and database RLS are mandatory before hosting confidential operational data.

## Delivered in this tranche

- Existing portfolio gate protects /internal, now a responsive EN/DE command centre with mobile bottom navigation. Existing investor and marketing gates are unchanged.
- Catalogue size and target are distinguished. Aggregate-only registry import is strict, bounded, in-memory and explicitly unverified. No uploads or persistence. Link to the Omniqora control plane does not imply SSO.
- Private workspace document responses are no-store/noindex. This is not a replacement for identity, revocation, rate limiting or full endpoint security review.
- Public enquiry form explains that it prepares an email draft, not a CRM submission.
- Independent website quality workflow: Node tests, locked dependency install, build and typecheck. Existing fundraising workflow remains.
- No provider activation, payment, external communications, deployment changes, customer records or Lovable credits.

## Operator-run exchange (no network)

From an authorised local checkout of Omniqora, identify the exact commit that supplied src/modules/control-plane/portfolio-seed.json and the UTC observation time. Use Node 22 from this repository:

    node --experimental-strip-types tools/group/export-registry.mjs /private/path/portfolio-seed.json FULL_40_HEX_COMMIT 2026-12-12T15:00:00.000Z > /private/path/group-snapshot.json

Supply the actual revision and time, not the example. The exporter never contacts GitHub. Open the protected portfolio, choose Group command centre, then select the aggregate file. Keep it outside Git; even aggregate counts may be sensitive. Clear the import after use. Export only from an authorised, immutable source checkout; this is not cryptographic attestation, automatic sync, a live connector or a proof of ownership. Do not import raw records. Invalid/extra keys and inconsistent counts are rejected. A row marked other than pending is not a verified audit.

## P0–P11 delivery map and gates

| Phase | Canonical owner | This tranche | Remaining acceptance |
|---|---|---|---|
| P0 | Omniqora registry | Aggregate contract and operator reconciliation entry | Audit every mapping, duplicates, legal entity and IP; correct canonical private registry |
| P1 | iTechLounge | Responsive group workspace, truthful enquiry copy | Public product approval, durable CRM intake, premium website/device acceptance |
| P2 | Omniqora | Existing gate retained; no-store | Named identity, MFA, memberships, entitlements, RLS, revocation |
| P3 | iTechLounge + Omniqora | Planning dashboard and import | Authenticated, live scoped aggregates and reconciliation |
| P4 | Omniqora Connect | Manual read-only exchange | Scoped API bindings, OAuth, signed webhooks, durable jobs and negative tests |
| P5 | Product owners + Zoryn | No live transactions | CRM handoff, provisioning, provider settlement, subscriptions, VAT and support |
| P6 | Omniqora AI Factory + Seed | Existing Seed untouched | Approved model/tool bindings, budgets, evaluations, sandbox and human review |
| P7 | CyberGuard + product owners | Cache headers and regression tests | Auth/RLS, rate limits, secret review, logging, penetration test, backups |
| P8 | Native Build Studio | Responsive navigation | PWA manifest/offline boundary, device testing, isolated native signing and store approval |
| P9 | Vertical owners | No migrations | Verify pilot tenancy and parity, rehearse rollback, approve cutover |
| P10 | Omniqora | No third-party calls | Versioned APIs/SDK, partner onboarding, revocable scopes, contractual review |
| P11 | Regional owners | EN/DE workspace | Localised providers, residency, legal entity, tax and country gates |

Follow the existing Omniqora migration state machine. Do not replicate its private registry into this public repo. Import only public-safe projections. For operational integration, obtain a dedicated read-only service binding with least privilege and a verified destination; never share a global service role. Model outputs are suggestions, never authority. Keep production provider activation disabled until evidence and authorised approval are recorded.

The command centre exposes the twelve release requirements as non-interactive criteria: no artificial completion toggles or fabricated counts. Prioritise a verified vertical pilot before bulk migration. Existing fundraising data boundaries in AGENTS.md remain mandatory.

## P8 public PWA foundation

The root manifest and scalable app icons support a standalone launch from the corporate home. The service worker responds only to same-origin, exact allowlisted public GET document navigations without a query string, and only substitutes a static bilingual offline message on network failure. It does not cache responses, assets, forms or accounts; does not intercept private routes, APIs or mutations; and provides no background sync. The offline page is not a delivered enquiry. Browser installation support, actual icon appearance, responsive/keyboard behaviour, iOS/Android native builds, signing and store approvals remain unverified. No confidential private workspace is made available offline.
