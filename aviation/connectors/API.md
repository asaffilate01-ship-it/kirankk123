# Aviation formative exchange v1

## HTTP contract

Mount the Fetch handler for one preconfigured server mapping. The trusted gateway must route an authenticated principal or partner to its approved mapping before invoking the handler. Never use a query parameter, unsigned request field or client role for this decision. The private listener is started only by an explicitly configured host. With no resolver or matching mapping, access fails closed.

All commands use POST /aviation/v1/{command}, application/json, no query string, at most 6,144 bytes, no content encoding, no caching or redirects. Local commands require an independently verified local bearer session. Do not forward it. The events endpoint accepts only a signed service envelope and rejects bearer headers. Configure origin restrictions, trusted transport, rate limits and request redaction at the institution gateway. Exclude the entire prefix from PWA and proxy caching. A local success returns HTTP 200 with a result field. Failed validation or authorisation gives a generic 403. Wrong path prefix, method or query gives 404.

| Command | Local owner | Exact JSON body | Result |
|---|---|---|---|
| link | Home learner | {} | Queue a link for an existing enrolment and already provisioned Academy learner. No user creation. |
| launch | Academy learner | {} | Existing course path after a signed link and independent sign-in. A path opens public materials and confers no authority. |
| progress | Academy learner | {"count":2} | Queue a self-reported topic count bounded by this course. Preserve event time. Never infer completion. |
| submit | Academy learner | {"attemptRef":"<uuid>"} | Resolve evidence in a controlled store and hold for review. No document URL, browser score or raw answers accepted. |
| scenario | DispatchDeck learner | {"attemptRef":"<uuid>"} | Resolve a separately consented synthetic exercise. Queue a minimal candidate for the Academy only. |
| review | Academy tutor | See below | Require an assigned, enabled tutor with AAL2 and matching observation record. Revision stays local. Approval queues one formative result. |
| receiptList | Home learner | {} | Return accepted events for this active mapping, under the current learner's session. |
| withdraw | Home learner | {} | Close locally and queue withdrawal, even when the original consent has lapsed. The receiver cancels pending transfers. |
| events | Partner service | {"payload":"<base64url>","signature":"<base64url>"} | HTTP 200 with status accepted or duplicate. No additional side effects on an identical retry. |

Example ground review, using synthetic UUIDs. The host must independently bind the observation to the tutor, exact marks, decision, evidence digest and attempt. A guessed reference cannot authorise a result.

```json
{
  "attemptRef": "ff9b18c9-a720-4b6f-ac4b-0894bad8f71c",
  "decision": {
    "outcome": "approve",
    "marks": [2, 1, 2, 2, 1],
    "observationRef": "fa99636a-cfa3-4571-af1b-fbe6f1e63ab7",
    "repeat": false
  }
}
```

### Evidence and interpretation

| Activity | Valid evidence | Review rule |
|---|---|---|
| practical | Individual decision log and controlled observation | Accuracy, use of evidence, communication and escalation. Each 0–2, maximum 8. |
| ground | AV-001 or AV-009, week 1–12 | Accuracy, communication, privacy, service and handover. Each 0–2, maximum 10. Require one observation per score. Set repeat for disclosure or unsupported promises. |
| simulator | AV-015 or AV-016, separately mapped scenario | Use the practical rubric. The exercise reference and digest are replaced at the Academy. Do not forward the simulator response or grade. |
| observed-mock | Separate supervised exercise and verified observation | One integer from zero through the route's question count. A tutor may attest a zero. Public study scores remain self-reported. |

For practical rubrics a zero means missing evidence, one a prompted correction and two an independent response. With a zero criterion or required repeat, use revise. A new attempt requires a new immutable reference. Keep tutor feedback and prior versions within the Academy. The service signature attests the tutor-reviewed record. It is not a personal digital signature, official examination, award, licence, funding, employment or operational decision.

## Signed message

The event consists of schema, issuer, audience, eventId, tenantRef, subjectRef, assignmentRef, consentRef, region, courseId, catalogue, kind, occurredAt and data. The four references are distinct opaque random UUIDv4 identifiers per approved relationship. They never contain native IDs. PK, UK and DE are policy values. Pairwise trust prevents two UK institutions being treated as one. DispatchDeck has its own separate mapping and consent, bound inside the Academy to the original home assignment. Neither parent assignment nor local identity crosses the simulator channel.

| Kind | From | To | Data fields |
|---|---|---|---|
| link, withdraw | Authorised home | Academy | Empty object |
| progress | Academy | Originating home | attemptRef, topicCount, source=self-reported |
| scenario | DispatchDeck | Academy | attemptRef, evidenceDigest, source=synthetic-scenario |
| result | Academy | Originating home | attemptRef, evidenceDigest, reviewRef, activity, week, score, maximum, review=tutor-reviewed, purpose=formative-only |

protocol.mjs is the executable schema. Strict key sets reject extensions. The sender serialises {keyId,issuedAt,expiresAt,event} as compact UTF-8 JSON and encodes it in unpadded base64url. Sign the ASCII bytes of aviation-formative-v1 followed by a dot and that payload with the sender's Ed25519 private key. The receiver verifies the transmitted bytes using a server-pinned public key for this pair and direction. All times are integer Unix seconds. The signature window is 300 seconds, with up to 30 seconds of future skew. Issuance must fall within key validity. The event remains byte-stable across retries. No key or public key URL is trusted from an envelope. Signed payloads are readable and still require private transport and restricted storage.

## Local adapter contract

createNode(system, privateFile, clock) returns attach(mapping, resolve) and close(). Use separate files and principals per system. The source-only reference uses a synchronous, single-writer SQLite transaction. It has no hosted RLS, identity provider, key vault, synchronised consent ledger, production scheduler or real evidence repository. Its local transaction cannot by itself guarantee agreement with remote state. The following ports require independent implementation and tests.

- The immutable mapping contains the scope fields above, home, peer and local institution and learner keys. For the four education hosts include local programme and enrolment identifiers. UniPathway and TrainDirekt require approved activeStatuses. Aldermere requires an approved learnerRole. The fixture values are synthetic. Academy mappings also contain academyTenant, learnerUid, learnerCode, tutorUid and tutorCode. A simulator pairing names its parent academyAssignment privately.
- resolve(token) must authenticate a real local session and fetch enabled status, current agreement, directional server keys, enrolment, exact consent and assignment. resolve(null) performs fresh service checks without trusting any user session. A disabled mapping means no processing. Never substitute the fixtures for these checks. A short-lived verified session must carry uid, role, tenant, region, assignmentRef, expiry and verified assurance. Require an enabled Academy member and current assignment. No self-assigned role or reusable SSO ticket.
- On both sides recheck the exact consent, expiry, institution, course, purpose and withdrawal state within the write boundary. A simulator receiver must also verify parentActive. The home purpose is formative-exchange. The simulator purpose is simulator-summary. Placement consent cannot be used. When revocation status is uncertain, stop. A new grant requires new relationship references.
- evidence(ref) resolves immutable controlled records by authorised owner and assignment. observed(...) checks the separate observation record. reviewActive(...) checks the current review before sending. mapScenario(...) resolves a preapproved simulator reference and digest to an Academy-local evidence commitment and fresh candidate reference. simulatorActive(...) must recheck the exact simulator relationship before review and before export. These functions must be read-only inside the transaction. No on-demand remote writes. Generate independent private commitments over canonical controlled records, never names or predictable personal attributes.
- Use a verified host session and narrowly scoped database access. Do not expose database credentials, create shared sessions or grant anonymous table access. For a hosted implementation bind assignments and event uniqueness to institution, immutable member and region in the database, enforce tenant policies for every user-facing read, and test service privileges separately.

## Delivery, reconciliation and recovery

Use deliver(connection, fixedPost) with a recipient-specific authenticated transport. No ambient outbound call exists. Only a 200 accepted or duplicate response acknowledges a pending item. The demo trusts the injected peer transport for the acknowledgement. Retain each accepted signed envelope in the private receiver journal. Audit entries store action, time and opaque references. Never log raw messages or sessions.

Retry the same event with a fresh signature only after rechecking consent, authorisation and evidence. A unique event ID and unique per-pair attempt per kind suppress replays. Conflicting content is rejected. Reconcile sender and receiver metadata from reconcile() by pair and event ID daily. Investigate a missing receipt, changed digest or conflicting identifier before reissuing. Hold ordinary events older than 24 hours for manual review. A withdrawal can still close the mapping after that window with a fresh signature. Later links cannot reopen it. No automatic deletion is performed. Retention, erasure and archive policy must be commissioned per institution.

Before any hosted run, implement bounded backoff and operator alerting, key rotation and mutual transport authentication. Verify downtime, backup restoration, consent revocation during an outage and failed-delivery reconciliation using synthetic records in separately approved environments.

## Runtime and classroom bridge

Use Node 24 and a private persistent volume per institution. Open createNode(system, file) once. Create a connection with journal.attach(mapping, resolve) per authorised assignment. Pass an array of {assignment, connection, post} to gateway in runtime.mjs. Use pinnedTransport(approvedOrigin, assignment) for post. The private listener returned by listen(port) binds to loopback. Enforce mutual service authentication and TLS, strip incoming assignment headers and set x-academy-assignment from an approved route before proxying. The UUID is a selector, never a credential. Cookies are rejected. Start tick() on a worker interval and observe its counters. Backoff is bounded at five minutes, resets after restart and cannot replace revocation checks. Journals retain unsent events across restarts. Reconcile stale events with the institutional operator.

The classroomEvidence adapter consumes trusted assignment and revision rows from 002, plus an operator-controlled mapping. It checks the actor sequence, practice-only marker, matching course, evidence, marks and review revision. Re-read native state, consent and link validity before each operation. Provide the current evidence and observed functions to the resolver. Recheck reviewActive against the current record on every delivery. An internal classroom acceptance alone never establishes export consent. No API accepts the browser coaching file as a tutor decision. Neither submitted text nor tutor comments are sent by the result event.

Run node --test aviation/*.test.mjs for fixture-based HTTP delivery, outage recovery, dual consent, withdrawal and the classroom-to-summary mapping. Tests do not provision real access.

### Local identity and enrolment port

Use authenticatedChannel from identity.mjs when mounting a Supabase-backed gateway. Supply a fixed issuer per project, a request-scoped SDK client using the user's token and publishable key, a server-owned actorFor mapping from verified Auth user ID and assignment to a local learner or assigned tutor, and a current policy reader. The SDK client must never use a service role for enrolment lookups. Call enrolment on the learner's authorised session when validating SkillFinch, UniPathway or TrainDirekt assignments. For Aldermere call checkEnrolment on a freshly read private cohort and member. Refresh the native policy and its revocation state before every queue operation. Do not run the synthetic resolver as a fallback. A verified token is for one institution only. There is no shared browser login or new identity provider configuration.

The guard reads both the user and verified claims, rejects anonymous sessions, enforces issuer and assignment scope and only gives the journal a short-lived request handle. Integration tests use a simulated SDK client. Validate actual issuer, audience, tenant, anonymous flag, signed token expiry, row visibility and tutor AAL2 against each hosted environment before activation.
