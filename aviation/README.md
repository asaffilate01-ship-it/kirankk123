> Hosted setup and current scope are in [COMMISSIONING.md](COMMISSIONING.md). The SQLite server below is for local rehearsal only.

# Aviation Academy pilot

iTech Education owns curriculum, tutor review and qualification evidence. iTech Travel owns industry briefs, connection scenarios and potential hosts. DispatchDeck remains independent. No operational data, shared passwords, cross-site cookies, LMS writes, regulatory applications or benefit decisions.

## Run

The public site serves /aviation.html and /aviation/* unchanged. For the private pilot run Node 24, with a durable private volume and one writer. Mount the POST endpoint /aviation-api on the same origin via a TLS reverse proxy that forwards Authorization, limits body size and requests, and never logs secrets or caches responses. The service also serves the frontend on loopback. Without this service the catalogue and drills work independently. Do not enable a SPA fallback for the API. Exclude the endpoint from service worker caches. Keep the DB and its journal outside the web root and source tree. Restrict backups and test restoration before use.

    node --test aviation/*.test.mjs
    node aviation/service.mjs

Inject ACADEMY_DB (absolute private SQLite path), PORT (default 8787), and ACADEMY_USERS (JSON array of objects with id, region UK/DE/PK, role learner/tutor/coordinator/reviewer/employer and digest). Use random unique 32-byte opaque keys issued privately with lowercase SHA-256 hex digests. No default accounts. IDs are immutable pseudonyms of 2–48 letters, digits, dash or underscore. Never reassign IDs or change the role of an existing ID. Revoke by removing the entry and restarting. Use only synthetic cases in this pilot. Before production replace pilot keys with short lived identity provider sessions, MFA for staff, add institution-level isolation within each country, agree legal bases, retention and data sharing, and validate all deployment and funding requirements.

## Journeys

Country parameter UK, DE or PK chooses guidance only. The authenticated region always controls data. Hash 0 catalogue, 1 funding, 2 independent diagnostics, 3 simulated cases, 4 dispatch pathways, 5 placement brief, 6 travel systems, 7 pilot workspace, 8 provider approvals. Public data and practice stay on the device unless a learner explicitly attaches a self-reported score. Leaving the workspace clears the active account. No exam result is an official mark.

Coordinator screens a request, assigns a tutor and employer and references held evidence. Tutor verifies preparation. Coordinator offers a placement. Learner sees employer code and consents before an employer can see minimal placement data. Employer accepts. Coordinator verifies age, safeguarding, insurance, pay, access and supervision. Employer records supervision. Tutor requests revision or records competence. Independent reviewer checks, employer gives an outcome, coordinator closes. Withdrawal removes employer access. Gate evidence references must point to controlled external records. Checked gates never automatically publish or enrol.

## Partnership checklist

For each site collect a signed agreement with scope, dates, responsibility for tuition, exam registration, fees, student protection, workplace supervision and the right to use materials. Verify credentials directly and record expiry in the controlled register. Contact target organisations only after authorisation. Use a school or college for 16–19 studies in England, confirm ASF or loan contracts separately, and agree SWAP vacancies with Jobcentre Plus before advertising. In Germany check employer training suitability, applicable chamber and school arrangements and both provider and measure approval for vouchers. In Pakistan verify provincial registration, awarding body country permissions and regulator scope. No cross-border equivalence assumed.

For FAA approval review 14 CFR 65 Subpart C and Appendix A, including training outline, hours, qualified instructors, facilities, records, course approval, change control and exams. Verify Flight Dispatch Network with the FAA roster. Do not count remote teaching or local hours without written confirmation. For PCAA obtain current ANO, prior licensing authorisation, approved dispatch centre agreement, licensed supervision and correct OJT record. For Germany verify LuftPersV §§112–114 with LBA and sign the airline practical agreement. For UK operators map ORO.GEN.110 responsibilities to training. For UAE request the latest controlled CAR and GCAA training organisation approval scope. None of these approvals transfers automatically.

## External integration limits

Country education links and DispatchDeck use ordinary navigation without identity transfer. FlightLounge, Travnexa, rail bookings and Viazeno are exercises only. Do not point training flows at live ticketing or passenger systems. Before integration confirm domains, sandbox contracts, data-controller roles, signed result formats, consent revocation and replay protection. Test mobile, tablet, desktop and hosted error routing with synthetic accounts before announcing a pilot.
Host onboarding requires coordinator proposal and independent verification by sector before assignment. Use pause on expiry or suspension. Pausing blocks further employer reads and progress. Never reuse an employer ID. For local browser checks with Playwright installed, set CHROMIUM_PATH to the Chromium executable and run python aviation/browser.py from the repository root.
