export const countries = {
  UK: [
    "United Kingdom",
    "SkillFinch",
    "https://skillfinch.co.uk",
    "England • 16–19 study programmes via a funded provider. Check local adult entitlement, postcode, prior study, provider allocation and the start date. A loan is repayable. Seek SWAP with Jobcentre Plus for genuine vacancies and interviews. Check devolved routes separately.",
    "https://www.qualifications.education.gov.uk/",
  ],
  DE: [
    "Deutschland",
    "TrainDirekt",
    "https://traindirekt.de",
    "Ab 16 • Berufsorientierung, Praktikum und Ausbildung mit einem Betrieb prüfen. Für Bildungsgutscheine müssen Träger und Maßnahme zugelassen sein. Vor Kursbeginn mit der Agentur für Arbeit klären. UK levels do not confer a German award.",
    "https://www.arbeitsagentur.de/institutionen/bildungstraeger/akkreditierung-zulassung",
  ],
  PK: [
    "Pakistan",
    "UniPathway",
    "https://unipathway.pk",
    "Jhelum • Check local training registration, overseas award delivery permission, equivalence and examination access. Seek employer sponsorship or private tuition. No UK or German subsidy assumed.",
    "https://www.iata.org/en/training/courses/partner-network/pakistan-international-airlines/145653/",
  ],
};
export const partners = {
  UK: [
    "Luton • Stansted",
    "easyJet • British Airways • Wizz Air",
    "Harrods Aviation • NetJets • Air Charter Service",
    "Swissport • dnata • Menzies",
    "SITA • NATS",
    "Amadeus • Travelport",
    "DHL • Gate Gourmet • SSP",
    "Funded FE provider • Jobcentre Plus • Flight Dispatch Network (US referral)",
  ],
  DE: [
    "Frankfurt • Munich",
    "Lufthansa • Eurowings",
    "Business aviation FBOs • VistaJet",
    "Fraport Ground Services",
    "Lufthansa Systems • Lufthansa Technik",
    "Amadeus • Sabre",
    "DHL Leipzig • airport lounges",
    "IHK training employers • AZAV-approved providers • recognised dispatch schools",
  ],
  PK: [
    "Islamabad • Sialkot • Lahore",
    "PIA • AirSial • Airblue • Fly Jinnah",
    "Executive charter operators • VIP handling teams",
    "Menzies-RAS • Gerry’s dnata",
    "Airport IT teams • airline software vendors",
    "Travelport agencies • Sabre agencies",
    "Freight forwarders • catering • airport transfers",
    "PIA Training Centre • COTHM Lahore • PCAA-approved dispatch centres",
  ],
};
export const sectors = [
  "Airport",
  "Airline",
  "Private aviation",
  "Handling",
  "Technology",
  "Reservations",
  "Ancillary",
  "Training",
];
export const sources = [
  [
    "Passenger Ground Services",
    45,
    100,
    180,
    "Closed",
    "passenger-ground-services/goc001eben01",
  ],
  [
    "Airport Ramp Services with IGOM",
    44,
    100,
    180,
    "Closed",
    "airport-ramp-services/goc006eben01",
  ],
  [
    "Foundation in Travel and Tourism with Amadeus",
    200,
    80,
    120,
    "Closed",
    "travel-tourism-amadeus/ttc010eben01",
  ],
  [
    "Cargo Introductory Diploma",
    "160–200",
    100,
    180,
    "Open",
    "cargo-introductory/cgc001eben01",
  ],
];
export const courses = [
  [
    "L2",
    "NCFE • Aviation Operations on the Ground (Knowledge)",
    "501/1281/8 • Confirm guided hours for the chosen option with NCFE",
    "Map a turnaround and explain the passenger and ramp handover.",
    "50112818",
  ],
  [
    "L2",
    "NCFE • Introduction to Cabin Crew",
    "153 guided hours • 600/0474/5",
    "Handle a passenger service scenario. A cabin crew attestation requires separate approved training.",
    "60004745",
  ],
  [
    "L3",
    "NCFE • Travel and Tourism, Aviation certificate",
    "360 guided hours • 603/4141/5",
    "Build a passenger journey and defend a rebooking decision.",
    "60341415",
  ],
  [
    "L3",
    "NCFE • Travel and Tourism, Aviation diploma",
    "720 guided hours • 601/7935/1",
    "Investigate disruption across check-in, baggage and boarding.",
    "60179351",
  ],
  [
    "L4",
    "OTHM • Airline, Airport and Aviation Management",
    "120 credits • 610/6600/X",
    "Compare airline business models and present a cargo operations plan.",
  ],
  [
    "L5",
    "OTHM • Airline, Airport and Aviation Management",
    "120 credits • 610/6601/1",
    "Review operational performance and present a service improvement project.",
  ],
  ...["L6", "L7"].map((l, i) => [
    l,
    "OTHM • Logistics and Supply Chain Management",
    "Related qualification • proposed aviation case study",
    i
      ? "Defend a regional air freight strategy and evaluate capacity risks."
      : "Model a multimodal cargo network and compare transfer costs.",
  ]),
  ...sources.map(([n, h, q, t, b]) => [
    "IATA",
    n,
    h + " study hours • " + q + " questions • " + t + " min • " + b + " book",
    "Practise with original questions. The official exam is separate. Verify the current edition before registration.",
  ]),
  ...[
    [
      "Airport services and accessibility",
      "Role-play check-in, accessible boarding and lost baggage tracing.",
    ],
    [
      "Cabin hospitality and aviation English",
      "Practise an announcement and respond to a complaint.",
    ],
    [
      "Flight planning and dispatch",
      "Compare synthetic schedules and record the reasons for an escalation.",
    ],
    [
      "Airline operations control",
      "Recover crew, stands and connections after a delay.",
    ],
    [
      "Private jet handling and VIP concierge",
      "Plan a discreet FBO arrival with transfer and catering.",
    ],
    [
      "Charter brokerage and scheduling",
      "Compare quotes, availability, repositioning and customer terms.",
    ],
    [
      "Air cargo and freight forwarding",
      "Reconcile a manifest and log a discrepancy.",
    ],
    [
      "Airline systems and reservations",
      "Map search, PNR, ticketing, departure control and settlement.",
    ],
    [
      "Airport IT, data and AI",
      "Check a synthetic delay forecast against actual outcomes and report bias.",
    ],
    [
      "Defensive IT and software testing",
      "Test permissions, service continuity and incident reporting on mock data.",
    ],
    [
      "Rail, transfers and airline retail",
      "Compare a through itinerary with independent tickets and record missed connection risk.",
    ],
    [
      "Aviation German and workplace communication",
      "Write a shift handover and a supervised training log in German.",
    ],
    [
      "Human factors and safety awareness",
      "Identify workload risks in a handover and propose mitigations.",
    ],
  ].map(([n, d]) => [
    "Professional",
    n,
    "Classroom workshop + simulated assessment",
    d,
  ]),
  ...[
    "Amadeus, Sabre and Travelport reservations",
    "Microsoft Power BI data analysis",
    "AWS cloud foundations",
    "CompTIA IT support",
  ].map((n) => [
    "Certification",
    n,
    "External certification preparation",
    "Build a portfolio task and verify the vendor exam and training environment separately.",
  ]),
];
export const dispatch = [
  [
    "FAA • United States",
    "21 for knowledge test, 23 for certificate. English, knowledge and practical tests, and qualifying experience or approved course. Seek a Part 65 school agreement for the approved 200-hour route.",
    "https://www.faa.gov/sites/faa.gov/files/Part_65.pdf",
  ],
  [
    "PCAA • Pakistan",
    "Confirm the FOO syllabus, examinations and site approval in writing. PIA describes prior permission and 90 days supervised OJT in an approved centre within six months before application.",
    "https://crewserver1.piac.com.pk/Documents/Manual/Common/FDM.Ed.08.Rev.00.dated.27Apr2026.pdf#page=65",
  ],
  [
    "LuftPersV • Germany",
    "Seek official recognition for Flugdienstberater training. Plan the airline introduction, theory exam and supervised practical training under §112.",
    "https://www.gesetze-im-internet.de/luftpersv/__112.html",
  ],
  [
    "CAA • United Kingdom",
    "Map operational control duties to the airline’s training and competency requirements. Agree supervision and training scope with the operator.",
    "https://regulatorylibrary.caa.co.uk/965-2012-PDF/PDF.pdf",
  ],
  [
    "GCAA • UAE",
    "Confirm current CAR requirements, FDTO approval, examinations and supervised dispatch experience before offering a licence route.",
    "https://www.gcaa.gov.ae/",
  ],
];
export const phases = [
  "Division ownership and site scope",
  "Awarding centre and programme permission",
  "Funding agreement and learner checks",
  "IATA authorisation or independent tuition terms",
  "Curriculum, tutor and assessor review",
  "DispatchDeck synthetic lab acceptance",
  "Technology lab and vendor rights",
  "Private aviation host review",
  "Provider and employer agreements",
  "Safeguarding, insurance, access and supervision",
  "Recruitment scheme and vacancy check",
  "Consent, employer feedback and outcomes",
  "Pilot evaluation and independent QA",
];
export const approvals = [
  [
    "NCFE",
    "First choice • L2 and L3",
    "Confirm centre, assessor and IQA approval for the named aviation pathways, registration dates, site and country. Ask the international team about regulated delivery outside England.",
    "https://www.ncfe.org.uk/customer-and-learner-support/become-an-approved-centre/",
  ],
  [
    "OTHM",
    "First choice • L4 to L7",
    "Request Airline, Airport and Aviation Management at L4 and L5. Apply separately for Logistics and Supply Chain Management at L6 and L7. Confirm assessment, entry criteria and programme approval.",
    "https://othm.org.uk/become-centre",
  ],
  [
    "IATA",
    "Official professional courses",
    "Ask for ATC approval or written partner scope for selected subjects, instructors, sites, learning materials, registration and exam arrangements. Independent practice grants no IATA status.",
    "https://www.iata.org/en/services/certification/training-development/authorized-training-center/",
  ],
  [
    "Highfield",
    "Optional • ancillary skills",
    "Consider approved food safety and customer service awards for airport catering and hospitality. Confirm the specific product, local centre and trainer scope.",
    "https://www.highfieldqualifications.com/become-an-approved-highfield-qualifications-centre",
  ],
  [
    "Pearson",
    "Alternative • BTEC",
    "Check vocational centre and qualification approval, UK versus International specifications, territory and last registration dates before developing an alternative pathway.",
    "https://qualifications.pearson.com/en/support/support-topics/centre-administration/becoming-a-centre.html",
  ],
  [
    "Qualifi",
    "Alternative • management",
    "Compare current awards, evidence requirements and country permissions with existing OTHM provision before taking on another awarding body.",
    "https://qualifi.net/become-an-approved-centre/",
  ],
  [
    "City & Guilds",
    "Check replacement first",
    "The Level 3 ground operations diploma 4877-03 closed for registration in December 2023. Request current alternatives and workplace assessment requirements.",
    "https://www.cityandguilds.com/qualifications-and-apprenticeships/travel-tourism-and-aviation/airport-and-airline-services/4877-aviation-operations-on-the-ground",
  ],
  [
    "UK funding",
    "England • provider agreements",
    "Check funded partner contract, qualification and learner eligibility separately. Check APAR for apprenticeship delivery.",
    "https://apply.apprenticeships.education.gov.uk/",
    "UK",
  ],
  [
    "AZAV",
    "Germany • training vouchers",
    "Use an accredited certification body to assess provider and measure. Confirm learner voucher eligibility with the relevant employment service.",
    "https://www.arbeitsagentur.de/institutionen/bildungstraeger/akkreditierung-zulassung",
    "DE",
  ],
  [
    "IHK",
    "Germany • vocational training",
    "Confirm suitability of training company, recognised occupation, trainer and chamber registration with the competent chamber.",
    "https://www.ihk.de/",
    "DE",
  ],
  [
    "PSDA",
    "Punjab • vocational registration",
    "Confirm Jhelum site and programme registration, premises and inspection requirements. Request PCAA approval separately for regulated dispatch training.",
    "https://icid.punjab.gov.pk/skills-development",
    "PK",
  ],
  ...dispatch.map(([n, d, u]) => [n, "Separate dispatch route", d, u]),
];
