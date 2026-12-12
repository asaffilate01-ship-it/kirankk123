// Public-safe planned workstreams. Completion is intentionally not inferred from source code.
export const GROUP_PHASES = [
  ["P0", "Portfolio audit", "Portfolio-Prüfung", "Verify canonical product, legal entity, IP, repository and deployment.", "Produkt, Rechtsträger, IP, Repository und Deployment prüfen."],
  ["P1", "Website & design", "Website & Design", "Accessible public catalogue and tested enquiry delivery.", "Barrierefreier Katalog und getestete Anfrageübermittlung."],
  ["P2", "Identity & access", "Identität & Zugriff", "Named accounts, membership, MFA, entitlements and tested RLS.", "Konten, Mitgliedschaften, MFA, Berechtigungen und geprüfte RLS."],
  ["P3", "Group command centre", "Konzern-Cockpit", "Authorised source data, freshness and reconciled metrics.", "Autorisierte Datenquellen, Aktualität und abgestimmte Kennzahlen."],
  ["P4", "Integration gateway", "Integrations-Gateway", "Scoped credentials, versioned contracts, replay protection and retries.", "Begrenzte Zugangsdaten, versionierte Verträge, Wiederholungsschutz."],
  ["P5", "Commercial operations", "Geschäftsbetrieb", "CRM, provisioning, subscriptions and payment reconciliation.", "CRM, Bereitstellung, Abonnements und Zahlungsabgleich."],
  ["P6", "AI & MCP", "KI & MCP", "Approved tools, evaluations, budgets and reviewed actions.", "Freigegebene Werkzeuge, Evaluationen, Budgets und Prüfungen."],
  ["P7", "Security & compliance", "Sicherheit & Compliance", "Tenant isolation, credential review, incident and recovery tests.", "Mandantentrennung, Zugangsdatenprüfung, Vorfall- und Wiederherstellungstests."],
  ["P8", "Mobile & PWA", "Mobil & PWA", "Device QA, secure builds and verified store releases.", "Gerätetests, sichere Builds und bestätigte Store-Releases."],
  ["P9", "Product rollout", "Produkteinführung", "Per-product pilot, shadow comparison, cutover and rollback.", "Produktpilot, Parallelvergleich, Umstellung und Rückabwicklung."],
  ["P10", "Developer & partner platform", "Entwickler & Partner", "Documented APIs, onboarding and partner agreements.", "Dokumentierte APIs, Onboarding und Partnervereinbarungen."],
  ["P11", "International operations", "Internationaler Betrieb", "Country-specific currency, language, residency and provider review.", "Länderspezifische Währung, Sprache, Datenstandort und Anbieterprüfung."],
] as const;
export const RELEASE_GATES = [
  ["Ownership and deployed revision", "Eigentum und bereitgestellte Revision"],
  ["Build, typecheck, unit and integration tests", "Build, Typprüfung, Unit- und Integrationstests"],
  ["Database migrations and tenant isolation", "Datenbankmigrationen und Mandantentrennung"],
  ["Authentication, roles and entitlements", "Authentifizierung, Rollen und Berechtigungen"],
  ["End-to-end operational journeys", "Durchgängige Betriebsabläufe"],
  ["Provider verification and reconciliation", "Anbieterprüfung und Abgleich"],
  ["Desktop, tablet, mobile and native QA", "Desktop-, Tablet-, Mobil- und Native-Tests"],
  ["No misleading placeholder functionality", "Keine irreführenden Platzhalter"],
  ["Backup, restore and monitoring", "Backup, Wiederherstellung und Monitoring"],
  ["Privacy, regulatory and security review", "Datenschutz-, Regulierungs- und Sicherheitsprüfung"],
  ["Production smoke tests and release evidence", "Produktions-Smoke-Tests und Release-Nachweis"],
  ["Rollback and accountable owners", "Rückabwicklung und Verantwortliche"],
] as const;
