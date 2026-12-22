# Academy operations

Use /aviation.html?country=PK#9 for the Jhelum study library. UK and DE use the same route with their own country parameter. The public pages provide English-language supplemental teaching materials. No awarding-body content, official examination, regulated qualification or work placement is sold here. The mock exams use repeated concepts, changed scenarios and numerical exercises. They are formative and visible to the client. Never use the result alone to grant a qualification, funding or employment.

## Hosted environment

The Cloud project uses aviation/001_platform.sql once. Run acceptance.sql in an isolated transaction. Expect zero test users or events afterwards. Do not replay the initial schema on an existing project. Use forward-only migrations. /aviation-config returns a Supabase public endpoint and publishable key only when configured. Without them, the workspace stays closed. The old loopback service is a synthetic developer test fixture only.

Access requires an independently verified Supabase user and an enabled aviation.members row for a specific institution UUID, country, role and immutable pseudonymous staff or learner code. Do not repurpose membership codes or change historical identities. Provision staff TOTP through the approved identity process first. Unassigned accounts cannot enter. No self-assigned role is accepted. Pause access by disabling membership. Require an agreement per employer and sector. Pause the agreement immediately on expiry. Before using real data, commission account lifecycle, retention, safeguarding, lawful basis, recovery, incident response, and institution-specific policies. Do not store names or documents in evidence references. Learner results are shared manually and unverified.

## Pakistan

Confirm Punjab vocational registration, permitted building use, safety and inspection with the relevant authorities. Apply for site and qualification-specific approval. Obtain written NCFE confirmation for 501/1281/8, 600/0474/5, 603/4141/5 and 601/7935/1. Confirm registration windows, practical evidence, English assessment, tutor competence and EQA arrangements. Check the current international restrictions at https://www.ncfe.org.uk/customer-and-learner-support/faqs/international/ . Hold all claims of SSC, HSSC or degree recognition until the relevant authority confirms the exact title. Do not use student simulations to satisfy dispatcher OJT. Secure PCAA authority separately.

## Release

Verify the group website and practice links before republishing referral sites. Unpublish the workspace route or revoke its function grant to stop case access if necessary, preserving the audit trail. Do not automatically enrol learners from any other brand. DispatchDeck controls its own simulator and identity. Travel exercises use synthetic records only.

## Shared labs release • 22 December 2026

The standalone classroom edition is generated with Node 24 using
`node aviation/pack-offline.mjs Aviation-Academy-Practice.html`.
It omits authentication, recording, external access and automatic transfers. Local
downloads are unsigned and suitable for coaching only. Do not put real records in exercises.

| Build phase | Implemented path | Release boundary |
|---|---|---|
| P0 shared platform | Academy web, isolated private classroom and journal | Each college owns its local identity and awards |
| P1 integration | Public GET /api/aviation/v1/catalogue, private /aviation/v1 commands | No federated login or background exchange on deployment |
| P2 course discovery | 29 reference IDs and partner finders at /aviation-labs.html | Course links confer no access rights |
| P3 teaching | #10/plan, topic selection and printable prompts | Independently review before classroom use |
| P4 passenger services | #10/desk, holds, settlement uncertainty, tickets, check-in and transfer | Fictional booking only |
| P5 ground and freight | #10/0, #10/9 and #10/11 with queue, milestone and weight models | No clearance or regulated operational competence |
| P6 cabin and charter | #10/1, #10/16 and #10/17 | No aircraft inventory or operational procedures |
| P7 dispatch | #10/14 and #10/15, separate simulator reference and consent | No account handover by URL |
| P8 travel | #6 dependency exercise and #10/22 transfer model | Supplier booking and payment APIs disabled |
| P9 assessments | #9 formative mocks, #10/review local rubric, #7 private classroom | No official grades from practice |
| P10 employers | #5 placement brief, #7 approval, supervision and outcome | Real employers require host agreement and clearance |
| P11 quality | #8 approval checklist and #7 operational evidence register | Operational P0–P12 record is distinct from the build phases |
| P12 tests | Node, disposable PostgreSQL and browser jobs | Check live site, controlled accounts and supplier approval separately |

### Release order

1. Verify the database target, backup and existing 001 migration. Run rehearsal only in an empty disposable database with psql -v ON_ERROR_STOP=1 -f aviation/rehearse.sql. It creates fake auth roles. Never run rehearsal on a hosted project.
2. Apply only 002_classroom.sql to the verified project. Rehearse classroom-acceptance.sql in isolation. Check anonymous denial and separate role sessions with synthetic identities. No accounts are created by the migration. A missing classroom RPC leaves the existing placement workspace available.
3. Release Academy first. Verify the catalogue returns the pinned descriptors and test /aviation.html?country=PK#10/8 plus the working booking desk. Verify all five public origin and PWA cache policies before releasing the partner clients. Test an offline catalogue fallback. Existing study links remain available.
4. Classroom staff require assigned roles and AAL2. The coordinator uses existing member codes, the learner accepts and submits a fictional record and the assigned tutor reviews or returns it. QA sees completed reviews. The coordinator sees status only. Withdrawal removes future tutor and reviewer visibility but does not delete retained history. Set institution retention, safeguarding, recovery and audit policies before provisioning.
5. Private exchange is a separate service and remains disabled until each partner provisions the required trust, identity, consent and enrolment adapters. See connectors/API.md. Do not use the public catalogue as a login service. No SSO, regulator, supplier or funding integration is implied.
6. For rollback pause private workers, revoke execute on public.academy_classroom(jsonb) and aviation.classroom(jsonb) from authenticated within one transaction and redeploy previous partner clients before the previous Academy build. Retain journals and classroom tables for authorised review.
