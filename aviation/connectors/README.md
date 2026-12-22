# Aviation Academy connector review
22 December 2026 • Source-only candidate for kirankk123 after PR #9

## What can be reviewed now

This package implements five partner adapters and an Academy receiver with a versioned catalogue, HTTP request handlers, independent SQLite journals, a signing and verification layer, a tutor decision workflow and an explicit delivery worker. The public website serves course descriptors. Private exchange requires a separately mounted runtime.mjs gateway and institution-owned policy adapters. Network tests bind temporary loopback servers. The separate classroom migration manages internal practice only. The demo uses in-process Fetch requests and fresh keys.

Run from the directory containing aviation, with Node 24. No installation, keys, network access or paid services are needed.

```sh
node --test aviation/connectors/*.test.mjs
node aviation/connectors/demo.mjs
```

The demo uses synthetic fixtures. A fictional UniPathway learner with a preapproved assignment launches AV-015 after separate authentication. Two topics are self-reported. DispatchDeck keeps the response and sends a signed exercise reference and digest. The Academy maps those to a different reference and digest, then waits for a tutor. The assigned tutor records 2, 2, 1, 2. UniPathway receives a signed formative 7/8. Withdrawal leaves a journal and blocks further launch with HTTP 403. The demo creates no real account and awards no credit.

In the source repository, these optional checks use the original course files.

```sh
node aviation/connectors/check-catalogue.mjs
node --test aviation/study.test.mjs
```

## Ownership and source mapping

| Participant | Existing code to reuse | Boundary in this candidate |
|---|---|---|
| iTechLounge | [Academy #8](https://github.com/asaffilate01-ship-it/kirankk123/pull/8), [workshops #9](https://github.com/asaffilate01-ship-it/kirankk123/pull/9), [commissioning guide](https://github.com/asaffilate01-ship-it/kirankk123/blob/44823585360b8ff5d768f5203611047dc1fdb254/aviation/COMMISSIONING.md) | Keep aviation.members, independent sign-in, staff MFA and the existing placement workflow. No changes to aviation.events or academy_workspace. Tutor evidence uses a separate journal. |
| UniPathway | [#587](https://github.com/asaffilate01-ship-it/ascent-education-cloud/pull/587), PromoHome.tsx, student_enrolments and lab_evidence | PK, passenger services #9/8. Check tenant, student, enrolment, programme, locally approved active status and no completion. Keep human marks and lab sign-off local. |
| SkillFinch | [#217](https://github.com/asaffilate01-ship-it/care-quest-learn/pull/217), Promo.tsx, enrollments and course_unit_progress | UK, ground operations #9/0. Require organisation, user, enrolment and course. Only assigned or in_progress rows qualify. No certificate or completion writes. |
| Aldermere | [#15](https://github.com/asaffilate01-ship-it/build-it-better-14/pull/15), public/aldermere/index.html, ac_cohort and ac_member | UK, management #9/4. Confirm institution, programme, cohort, person, active learner role and open cohort. No changes to ac_item, feedback, transitions or awards. |
| TrainDirekt | [#11](https://github.com/asaffilate01-ship-it/horizon-educate/pull/11), PromoHomePage.tsx and student_enrolments | DE, workplace communication #9/23. Same row shape as UniPathway, separate approved statuses, centre mapping, keys and database. Employment and training logs stay local. |
| DispatchDeck | [#272](https://github.com/asaffilate01-ship-it/occ-academy-hub/pull/272), src/lib/occ/store.ts, Academy.scenarios | The UK #9/14 link is guidance. AV-015 and AV-016 are the proposed simulator routes, each subject to a separate approved assignment. A device-local revealed response is a candidate only. No live OCC command, release, licence, supervision or OJT record. |

The partner row adapters in platforms.mjs match repository type declarations under src/integrations/supabase/types.ts. A type declaration does not prove hosted access. The new identifiers AV-001 through AV-029 are proposed stable IDs, mapped explicitly to zero-based routes 0–28. Never derive a durable ID from a new display position. Review a changed catalogue, preserve IDs and bump the version. The proposed IATA Airline Cabin Crew Training addition is outside the registry. AV-002 is an existing, distinct introductory route.

The [Education Connect pattern](https://github.com/asaffilate01-ship-it/ascent-education-cloud/pull/495) and [SkillFinch counterpart](https://github.com/asaffilate01-ship-it/care-quest-learn/pull/179) use a five-brand allow-list that omits the Academy, Aldermere and DispatchDeck. The same module was present in TrainDirekt source. This candidate reuses the pairwise claims, Ed25519 signature, short validity and atomic acceptance approach in its own schema. Neither protocol accepts the other. No existing trust list or public page changes.

## Following one request

1. Read platforms.mjs and catalogue.json for the local enrolment checks and course mapping.
2. Read api.mjs for the request and delivery boundary. API.md documents payloads, local ports, retries and failure handling.
3. Inspect connector.mjs for membership checks, consent, evidence transitions, outbox, proofs and audit. Read protocol.mjs for the exact signed bytes and direction rules.
4. Run connector.test.mjs. Compare the independent hosts in fixture.mjs with each platform's actual access controls before considering a pilot. The fixture stands in for identity, signed-in sessions, approved local policy, controlled evidence storage, tutor observations and key management. Never deploy the fixture or expose its role tokens.

## Decisions before a hosted pilot

| Owner | Required action | Evidence to retain |
|---|---|---|
| Institution lead | Approve one programme, campus, tutor, participant pair, use of data, expiry, retention and withdrawal route. Resolve safeguarding and any additional permissions for younger learners. | Signed scope and agreement, status map, retention and incident contacts |
| Academy owner | Verify real Supabase sessions server-side and load enabled aviation.members by immutable identity, tenant and region. Enforce assignment and verified AAL2 for staff. Check TOTP onboarding and recovery. | Two synthetic institutions, colliding local IDs, disabled staff, swapped roles, expired token and negative RLS tests |
| Platform owners | Implement the trusted ports against each local store. Keep enrolment, admissions, fees, accounts and formal grades local. Require explicit, current separate consent for the home link and each simulator link. | Mapped role/status examples, consent grant, expiry and withdrawal propagation, role matrix and denied cross-tenant reads |
| Integration owner | Agree service identity, independently pinned directional keys, rotation, TLS endpoints and a durable transactional data store. Verify live revocation checks before receive and before retry. | Isolation, outage, duplicate delivery, clock, key rotation, restore and retention rehearsal |
| Academic lead | Review generic exercise mappings in the workbook, confirm tutor suitability, individual observations and revision handling. Verify any vendor or awarding-body permissions separately. | Approved rubric version, lab checklist, moderation sample and synthetic exercise evidence |
| Release owner | Review the additive patch and hosted plan separately. No merges, paid provisioning, publication, external messages, hosted testing or operational changes are authorised by this package. | Separate decisions for each activity and a tested stop procedure |

Stop exchange by disabling the mapping at both ends, suspending delivery and revoking any affected key. Preserve restricted audit records, reconcile outstanding IDs and follow approved retention policy. If a peer is unavailable, record revocation locally first and prevent reuse. Arrange an authenticated withdrawal when communication resumes. Existing public links remain usable. Do not rerun 001_platform.sql or promote the old loopback fixture. A future hosted store requires separately reviewed forward-only changes and rollback testing.

Implementation references for later integration include [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa) and [Node crypto](https://nodejs.org/api/crypto.html). This package contains no claim of production assurance or third-party approval.
