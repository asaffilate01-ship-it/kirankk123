import {dashboard,track,dock} from "./dashboard.mjs";
import {planner} from "./dispatch-path.mjs";
import {dispatchLog} from "./dispatch-log.mjs";
import {connection,signIn,signOut,call} from "./cloud.mjs";
import {classroom} from "./classroom.mjs";
import {lab} from "./lab.mjs";
import {library,clearStudy} from "./study.mjs";
import {
  countries,
  approvals,
  courses,
  sources,
  partners,
  sectors,
  dispatch,
  phases,
} from "./data.mjs";
import { banks, labs, workshops } from "./practice.mjs";
const $ = (id) => document.getElementById(id),
  main = $("main"),
  country = $("country");
const tabs = [
  "Courses",
  "Funding",
  "IATA prep",
  "Simulations",
  "Dispatch",
  "Work experience",
  "Travel systems",
  "Workspace",
  "Approvals","Study & exams","Practice labs","Pakistan OJT","My study",
];
const options = (items) =>
  items.map((x, i) => '<option value="' + i + '">' + x + "</option>").join("");
const grid = (items) => '<div class="grid">' + items.join("") + "</div>";
const link = (url, title) => '<a href="' + url + '">' + title + " ↗</a>";
const card = (group, title, body, action = "") =>
  "<article><small>" +
  group +
  "</small><h3>" +
  title +
  "</h3><p>" +
  body +
  "</p>" +
  action +
  "</article>";
const notice = (x) => '<div class="notice">' + x + "</div>";
const button = (label, key, i) =>
  "<button data-" + key + '="' + i + '">' + label + "</button>";
const query = new URLSearchParams(location.search);
let region = Object.hasOwn(countries, query.get("country"))
    ? query.get("country")
    : "UK",
  timer,
  active,
  attempt = 0,
  session = null;
country.innerHTML = Object.entries(countries)
  .map(([k, v]) => '<option value="' + k + '">' + v[0] + "</option>")
  .join("");
country.value = region;
country.onchange = () => {
  const url = new URL(location.href);
  url.searchParams.set("country", country.value);
  url.hash = "0";
  location.assign(url);
};
$("links").innerHTML =
  Object.values(countries)
    .map((x) => link(x[2], x[1]))
    .join("") +
  link("https://aldermerecollege.co.uk", "Aldermere College") +
  link("https://dispatchdeck.co.uk/academy", "DispatchDeck");
const deck = "https://dispatchdeck.co.uk/";
const iata = (i) =>
  "https://www.iata.org/en/training/courses/" + sources[i][5] + "/en/";
const funding = (i) =>
  "https://www.qualifications.education.gov.uk/Qualification/" + courses[i][4];
function catalogue() {
  main.innerHTML =
    '<div class="feature"><small>AVIATION ACADEMY / '+region+'</small><h2>Choose your next session</h2><div class="row"><a href="#12">My study &amp; country routes →</a><a href="#10">Practice labs →</a><a href="#7">Private workspace →</a></div></div><h2>Plan your learning route</h2><p>Explore proposed courses and partner awards. Levels refer to UK qualifications. Local delivery, recognition and entry requirements need confirmation.</p><div class="row"><input type="search" aria-label="Find courses" id="find" placeholder="Search subjects or skills"><select aria-label="Course type" id="type">' +
    options(["All routes", ...new Set(courses.map((x) => x[0]))]) +
    '</select><select aria-label="Delivery" id="mode">' +
    options(["Private tuition", "Employer cohort", "Funding review"]) +
    '</select></div><div id="result" aria-live="polite"></div>';
  function filter() {
    const type = $("type"),
      mode = $("mode").selectedIndex;
    const cards = courses.flatMap(([l, n, h, d, id], i) => {
      if (
        (type.selectedIndex && l !== type.selectedOptions[0].text) ||
        !courses[i]
          .join(" ")
          .toLowerCase()
          .includes($("find").value.trim().toLowerCase())
      )
        return [];
      const next =
        l === "IATA"
          ? 2
          : n.includes("dispatch")
            ? 4
            : n.startsWith("Rail") || n.startsWith("Airline systems")
              ? 6
              : 3;
      const route =
        mode === 2
          ? (region === "UK" && id
              ? link(funding(i), "England funding record")
              : "No public funding verified") +
            ' · <a href="#1">Check options</a>'
          : mode === 1
            ? 'Employer brief + supervisor review · <a href="#5">Plan experience</a>'
            : "Private study · verify tuition and exam fees separately";
      return [
        card(
          l,
          n,
          h +
            "</p><p>" +
            d +
            "</p><details><summary>Classroom exercise</summary><p>" +
            workshops[i][1] +
            "</p><p>" +
            workshops[i][2] +
            "</p><details><summary>Review criteria</summary>" +
            workshops[i][3] +
            "</details></details><p>" +
            route,
          '<a href="#10/'+i+'">Open practice lab →</a><a href="#9/'+i+'">Study and mock exam →</a><a href="#' + next + '">' + tabs[next] + " →</a>",
        ),
      ];
    });
    $("result").innerHTML = "<p>" + cards.length + " routes</p>" + grid(cards);
  }
  for (const id of ["find", "type", "mode"]) $(id).oninput = filter;
  filter();
}
function funds() {
  main.innerHTML =
    "<h2>Funding check · " +
    countries[region][0] +
    "</h2>" +
    notice(
      countries[region][3] +
        " " +
        link(countries[region][4], "Provider guidance"),
    ) +
    '<label>Age group <select id="age">' +
    options(["Under 16", "16–18", "19–23", "24+"]) +
    '</select></label><p id="guide" aria-live="polite"></p>' +
    (region === "UK"
      ? grid(
          courses
            .slice(0, 4)
            .map(([l, n], i) =>
              card(
                l,
                n,
                "Listed to 31 July 2027 • 16–19 and " +
                  (i < 2
                    ? "adult local flexibilities"
                    : "Advanced Learner Loans under the parent qualification"),
                link(funding(i), "Check approved dates"),
              ),
            ),
        )
      : "") +
    grid([
      card(
        "Private",
        "Individual study",
        "Ask for a written breakdown of tuition, exams, resits and equipment.",
      ),
      card(
        "Employer",
        "Sponsored learning",
        "Agree the job description, protected study time, supervision and payment before starting.",
      ),
    ]);
  $("age").onchange = () => {
    const a = $("age").selectedIndex;
    $("guide").textContent = !a
      ? "Explore careers with a school or guardian."
      : region === "UK"
        ? a === 1
          ? "Ask a funded school or college about its 16–19 programme and placement arrangements."
          : "Ask an adult provider about funding eligibility and loan alternatives. Jobseekers can ask a work coach about SWAP."
        : region === "DE"
          ? a === 1
            ? "Ask a local employer about Ausbildung and school requirements."
            : "Request a training consultation before signing a contract."
          : "Check centre approval, guardian requirements and employer sponsorship locally.";
  };
  $("age").onchange();
}
function prep() {
  main.innerHTML =
    "<h2>IATA exam preparation</h2>" +
    notice(
      "For full-length mocks open Study &amp; exams. Independent five-question diagnostics with original questions and explanations. Official exams are separately registered. Listed official pass mark 60%, two attempts. Check current rules with IATA.",
    ) +
    grid(
      sources.map(([name, h, q, t, b], i) =>
        card(
          "Study plan • " + h + " hours",
          name,
          q +
            " questions · " +
            t +
            " minutes · " +
            b +
            " course book</p><p>" +
            link(iata(i), "Official course"),
          button("Start 5-minute drill", "bank", i) + '<a href="#9/'+(i+8)+'">Study and take full mock →</a>',
        ),
      ),
    );
}
function simulation() {
  main.innerHTML =
    "<h2>Scenario workshop</h2><p>Fictional cases for discussion. Explain your decision to your tutor and compare it with the feedback.</p>" +
    grid(
      labs.map(([name, task], i) =>
        card("Lab " + (i + 1), name, task, button("Try case", "lab", i)),
      ),
    );
}
function quiz(rows, name, kind) {
  const shuffled = (a) => {
    const copy = a.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  main.innerHTML =
    "<h2>" +
    name +
    '</h2><strong id="clock"></strong><form id="quiz">' +
    rows
      .map(
        ([q, ...ans], i) =>
          "<fieldset><legend>" +
          (i + 1) +
          ". " +
          q +
          "</legend>" +
          shuffled(ans.slice(0, -1))
            .map(
              (v) =>
                '<label><input type="radio" name="q' +
                i +
                '" value="' +
                ans.indexOf(v) +
                '"> ' +
                v +
                "</label>",
            )
            .join("") +
          "</fieldset>",
      )
      .join("") +
    "<button>Review answers</button></form>";
  const end = Date.now() + 300000;
  function finish() {
    clearInterval(timer);
    const data = new FormData($("quiz"));
    let score = 0;
    const result = rows.map((r, i) => {
      const ok = data.get("q" + i) === "0";
      if (ok) score++;
      return card(ok ? "Correct" : "Review", r[0], r[1] + ". " + r.at(-1));
    });
    active = { kind, score, total: rows.length };
    main.innerHTML =
      "<h2>" +
      name +
      " · " +
      score +
      "/" +
      rows.length +
      "</h2><p>Practice result only. Tutor verification required.</p>" +
      grid(result) +
      '<div class="row">' +
      button("Try again", "retry", 0) +
      '<a href="#7">Share with assigned tutor</a></div>';
    main.focus();
    main.scrollIntoView();
    $("main").querySelector("button").onclick = () => quiz(rows, name, kind);
  }
  $("quiz").onsubmit = (e) => {
    e.preventDefault();
    finish();
  };
  if (rows.length > 1)
    timer = setInterval(() => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) finish();
      else $("clock").textContent = left + " seconds left";
    }, 250);
  main.focus();
  main.scrollIntoView();
}
function licences() {
  main.innerHTML =
    "<h2>Flight planning and dispatcher pathways</h2>" +
    notice(
      "Use fictional flights only. DispatchDeck runs separately. No real flight release, licensing credit or automated transfer of learner data.",
    ) +
    '<div class="row">' +
    '<a href="#11">Pakistan dispatch experience →</a>' +
    link(deck + "academy", "DispatchDeck Academy") +
    link(deck + "control", "Operations control") +
    link(deck + "academy/exam", "Dispatch practice exam") +
    "</div>" +
    grid(
      dispatch.map(([n, d, url]) =>
        card("Approval required", n, d, link(url, "Reference")),
      ),
    );
}
const referrals = {
  UK: [
    [
      "British Airways • school and college experience",
      "https://careers.ba.com/stepping-into-work-experience",
    ],
    [
      "Luton Airport • careers and partners",
      "https://www.london-luton.co.uk/careers",
    ],
    [
      "Crosby Aviation • operations training",
      "https://www.crosbyaviation.co.uk/ukoma",
    ],
    [
      "Jobcentre Plus • recruitment",
      "https://www.gov.uk/jobcentre-plus-help-for-recruiters/work-experience-apprenticeships",
    ],
  ],
  DE: [
    [
      "Fraport • Ausbildung",
      "https://www.fraport.com/de/newsroom/pressemitteilungen/2026/q2/fraport-oeffnet-bewerbungsportal.html",
    ],
    [
      "Bundesagentur • provider approval",
      "https://www.arbeitsagentur.de/institutionen/bildungstraeger/akkreditierung-zulassung",
    ],
  ],
  PK: [
    [
      "PIA • IATA training",
      "https://www.iata.org/en/training/courses/partner-network/pakistan-international-airlines/145653/",
    ],
    [
      "UMT • flight dispatcher course",
      "https://ias.umt.edu.pk/Walton-Aviation-TRG-School/Aviation-Courses.aspx",
    ],
    [
      "Menzies • Islamabad",
      "https://menziesaviation.com/our-network/islamabad-isb/",
    ],
    ["AirSial • jobs", "https://www.airsial.com/careers"],
  ],
};
function experience() {
  main.innerHTML =
    '<a href="#11">Pakistan dispatch pathway →</a><h2>Build a placement brief</h2><p>Research targets only. No affiliation, vacancy or placement is implied.</p><div class="row"><select aria-label="Sector" id="sector">' +
    options(sectors) +
    '</select><select aria-label="Experience type" id="route">' +
    options([
      "Site visit",
      "Shadowing",
      "Employer project",
      "Supervised placement",
      "Paid internship",
      "Apprenticeship",
      "Interview",
    ]) +
    '</select><button id="print">Print brief</button></div><div id="brief"></div>' +
    grid(
      partners[region].map((x, i) =>
        card(
          sectors[i],
          x,
          "Prospective contact",
          button("Plan with this sector", "sector", i),
        ),
      ),
    );
  main.innerHTML +=
    '<h3>Research providers and careers</h3><div class="row">' +
    referrals[region].map(([n, url]) => link(url, n)).join("") +
    "</div>";
  function brief() {
    const s = $("sector").selectedIndex;
    $("brief").innerHTML = notice(
      "<h3>" +
        $("route").selectedOptions[0].text +
        " • " +
        sectors[s] +
        "</h3><p>" +
        partners[region][s] +
        "</p><p>Proposed evidence — " +
        [
          "stand allocation review",
          "disruption timeline",
          "anonymised VIP itinerary",
          "turnaround log",
          "software QA report",
          "ticket change comparison",
          "service handover",
          "supervised learning plan",
        ][s] +
        ".</p>Agree objectives, named supervisor, age and safeguarding checks, pay status, insurance, access, consent and feedback before attendance. Start landside unless cleared.",
    );
  }
  $("sector").onchange = $("route").onchange = brief;
  $("print").onclick = () => window.print();
  brief();
}
function travel() {
  main.innerHTML =
    "<h2>iTech Travel • journey systems</h2><p>Follow a fictional booking across the proposed country sites. No real availability or reservations.</p>" +
    grid(
      [
        "FlightLounge • compare fares",
        "Travnexa • itinerary",
        "Train bookings • rail connection",
        "Viazeno • onward transfer",
      ].map((x, i) =>
        card(
          "Stage " + (i + 1),
          x,
          [
            "Compare fare rules, baggage and fees.",
            "Record service requests and transfers.",
            "Check protection across separate tickets.",
            "Review pickup timing and access needs.",
          ][i],
        ),
      ),
    ) +
    '<h3>Airline systems sandbox</h3><p>Trace the dependencies from search to reconciliation. Select a delay and see which services need review.</p><label>Delay in minutes <input type="number" id="delay" min="0" max="600" value="0"></label><div id="trace"></div>';
  $("delay").oninput = () => {
    const n = $("delay").valueAsNumber;
    if (!Number.isFinite(n) || n < 0 || n > 600) {
      $("trace").textContent = "Enter 0–600 minutes";
      return;
    }
    $("trace").innerHTML =
      notice(
        "Search → inventory → reservation TRAIN-01 → ticket → check-in → boarding → baggage → OCC → settlement",
      ) +
      grid([
        card(
          "Flight",
          "Arrival +" + n + " min",
          "Review departure control and notify travellers.",
        ),
        card(
          "Rail",
          n > 30 ? "Review rebooking" : "Connection feasible",
          "50 minutes scheduled • 20 minutes required",
        ),
        card(
          "Transfer",
          n > 30 ? "Reconfirm pickup" : "Keep pickup",
          "Confirm the final itinerary before settlement.",
        ),
      ]);
  };
  $("delay").oninput();
}
const fields = (keys) =>
  keys
    .map(
      (k) =>
        '<label><input type="checkbox" required name="' +
        k +
        '"> Confirm ' +
        k +
        "</label>",
    )
    .join("");
const evidence =
  '<input name="evidence" aria-label="Evidence reference" placeholder="Evidence reference" pattern="[A-Za-z0-9_\\-]{2,48}" required>';
async function workspace(body = { action: "read" }) {
  const version = ++attempt;
  main.innerHTML = "<h2>Placement workspace</h2>";
  if(!session){
    const pilot=['127.0.0.1','localhost'].includes(location.hostname)
    if(!pilot){
      try{await connection()}catch{if(version===attempt)main.innerHTML+=notice('Private workspace is awaiting its hosted connection. Open Study & exams for public practice.');return}
    }
    if(version!==attempt)return
    main.innerHTML+='<p>Approved academy accounts only. Registration and live placements are closed.</p><form id="login">'+(pilot?'<label>Local pilot key <input name="key" type="password" required></label>':'<label>Email <input name="email" type="email" autocomplete="username" required></label><label>Password <input name="password" type="password" autocomplete="current-password" required></label><label>Authenticator code if enrolled <input name="otp" inputmode="numeric" autocomplete="one-time-code"></label>')+'<button>Open workspace</button></form><p role="alert" id="problem"></p>'
    $("login").onsubmit=async e=>{
      e.preventDefault()
      const f=new FormData(e.target)
      e.target.reset()
      e.target.querySelector("button").disabled=true
      try{
        const token=pilot?f.get("key"):await signIn(f.get("email"),f.get("password"),f.get("otp"))
        if(version!==attempt)return
        session=token
        workspace()
      }catch{
        if(version===attempt){$("problem").textContent="Sign-in unavailable. Check your details and authenticator.";$("login").querySelector("button").disabled=false}
      }
    }
    return
  }
  try {
    const r = ['127.0.0.1','localhost'].includes(location.hostname)?await fetch("/aviation-api",{method:"POST",cache:"no-store",credentials:"omit",redirect:"error",headers:{Authorization:"Bearer "+session,"Content-Type":"application/json"},body:JSON.stringify(body)}):await call(body,session)
    if (version !== attempt) return;
    if (!r.ok) throw Error();
    const result = await r.json();
    if (version !== attempt) return;
    if (body.action !== "read") return workspace();
    const { rows, user, people } = result;
    if (user.region !== region) throw Error();
    const role = user.role;
    const pick = (k) =>
      "<label>" +
      k +
      ' <select required name="' +
      k +
      '">' +
      people
        .filter((x) => x.role === k)
        .map((x) => "<option>" + x.id + "</option>")
        .join("") +
      "</select></label>";
    main.innerHTML +=
      '<div class="row"><strong>' +
      user.region +
      " · " +
      role +
      " · " +
      user.id +
      '</strong><button id="exit">Sign out</button></div><p>Use only pseudonymous pilot references. Keep the supporting evidence in the authorised system.</p>';
    if (role==="learner"){
      const scores=rows.filter(e=>Number.isInteger(e.module))
      main.innerHTML+=grid(scores.map(e=>card("Self-reported practice",courses[e.module][1],e.score+"/"+e.total)))
      if(active?.kind==="study")main.innerHTML+='<form data-action="study"><p>Save practice only • '+courses[active.course][1]+' '+active.score+'/'+active.total+'</p><button>Save to my record</button></form>'
    }
    if (role === "learner")
      main.innerHTML +=
        '<form class="notice" data-action="apply"><label>Course <select name="course">' +
        options(courses.map((c) => c[1])) +
        '</select></label><label>Sector <select name="sector">' +
        options(sectors) +
        "</select></label><button>Request experience</button></form>";
    if (["reviewer", "coordinator"].includes(role))
      main.innerHTML +=
        "<details><summary>P0–P12 evidence register</summary>" +
        grid(
          phases.map((p, i) => {
            let e = rows.find((x) => x.phase === i);
            return card(
              "P" + i,
              p,
              (e?.state || "Outstanding") + " " + (e?.evidence || ""),
              role === "coordinator" || e?.state === "submitted"
                ? '<form data-action="gate" data-seq="' +
                    (e?.seq || 0) +
                    '" data-phase="' +
                    i +
                    '">' +
                    evidence +
                    "<button>" +
                    (role === "coordinator" ? "Submit" : "Verify") +
                    "</button></form>"
                : "",
            );
          }),
        ) +
        "</details>";
    if (["coordinator", "reviewer"].includes(role)) {
      const hosts = rows.filter((e) => e.host);
      main.innerHTML +=
        "<details><summary>Employer and provider agreements</summary><p>Assign each employer code to a single organisation. Verify the external agreement, site, sector and expiry before matching. Pause an agreement to stop employer access and progression.</p>" +
        (role === "coordinator"
          ? '<form data-action="agreement" data-stage="proposed" data-seq="0">' +
            pick("employer").replace('name="employer"', 'name="host"') +
            '<label>Sector <select name="sector">' +
            options(sectors) +
            "</select></label>" +
            evidence +
            "<button>Propose host</button></form>"
          : "") +
        grid(
          hosts.map((e) => {
            const stage =
              role === "coordinator"
                ? e.state === "paused"
                  ? "proposed"
                  : "paused"
                : e.state === "proposed"
                  ? "verified"
                  : null;
            return card(
              sectors[e.sector],
              e.host,
              e.state + " • " + e.evidence,
              stage
                ? '<form data-action="agreement" data-stage="' +
                    stage +
                    '" data-seq="' +
                    e.seq +
                    '" data-sector="' +
                    e.sector +
                    '" data-host="' +
                    e.host +
                    '">' +
                    evidence +
                    "<button>Mark " +
                    stage +
                    "</button></form>"
                : "",
            );
          }),
        ) +
        "</details>";
    }
    if (["coordinator", "reviewer"].includes(role)) {
      main.innerHTML +=
        "<details><summary>Site and programme approval register</summary><p>Record the site and award as a unique controlled scope code. Verify authority, permitted delivery mode and review date externally. Internal review never confers approval.</p>" +
        (role === "coordinator"
          ? '<form data-action="permit" data-seq="0"><label>Body <select name="bodyId">' +
            approvals
              .map(([n, , , , r], i) =>
                !r || r === region
                  ? '<option value="' + i + '">' + n + "</option>"
                  : "",
              )
              .join("") +
            '</select></label><label>Scope code <input required name="scope" pattern="[A-Za-z0-9_]{2,48}"></label>' +
            evidence +
            '<label>Review by <input required type="date" name="due"></label><button>Log evidence</button></form>'
          : "") +
        grid(
          rows
            .filter((x) => x.scope)
            .map((e) =>
              card(
                approvals[e.bodyId][0],
                e.scope,
                e.state +
                  " • " +
                  e.evidence +
                  " • " +
                  (e.due < new Date().toISOString().slice(0, 10)
                    ? "Overdue "
                    : "Review by ") +
                  e.due,
                role === "coordinator" || e.state === "logged"
                  ? '<form data-action="permit" data-scope="' +
                      e.scope +
                      '" data-body-id="' +
                      e.bodyId +
                      '" data-seq="' +
                      e.seq +
                      '">' +
                      evidence +
                      (role === "coordinator"
                        ? '<label>Review by <input required type="date" name="due"></label>'
                        : "") +
                      "<button>" +
                      (role === "coordinator"
                        ? "Replace evidence"
                        : "Record internal check") +
                      "</button></form>"
                  : "",
              ),
            ),
        ) +
        "</details>";
    }
    const placements = rows.filter((e) => Number.isInteger(e.course));
    main.innerHTML += placements.length
      ? grid(
          placements.map((e) => {
            const attr = ' data-ref="' + e.ref + '" data-seq="' + e.seq + '"';
            let actions = "";
            if (e.next)
              actions =
                '<form data-action="advance"' +
                attr +
                ">" +
                (e.state === "requested"
                  ? pick("tutor") + pick("employer")
                  : e.state === "accepted"
                    ? fields([
                        "age",
                        "safeguarding",
                        "insurance",
                        "pay",
                        "access",
                        "supervision",
                      ])
                    : e.state === "offered"
                      ? "<p>Share case reference, sector, course and stage with employer " +
                        e.employer +
                        ". Withdraw to remove future access.</p>" +
                        fields(["consent"])
                      : e.state === "supervised"
                        ? '<select name="outcome"><option>revise</option><option>met</option></select>'
                        : e.state === "reviewed"
                          ? '<select name="outcome"><option>noVacancy</option><option>interview</option><option>furtherTraining</option></select>'
                          : "") +
                evidence +
                "<button>Record " +
                e.next +
                "</button></form>";
            if (
              role === "learner" &&
              !["closed", "withdrawn"].includes(e.state)
            ) {
              if (
                active && active.kind!=="study" &&
                ["requested", "screened", "prepared"].includes(e.state)
              )
                actions +=
                  '<form data-action="practice"' +
                  attr +
                  "><button>Attach self-reported " +
                  active.kind +
                  " " +
                  active.score +
                  "/" +
                  active.total +
                  "</button></form>";
              actions +=
                '<form data-action="withdraw"' +
                attr +
                "><button>Withdraw request</button></form>";
            }
            return card(
              sectors[e.sector] + " • " + e.state,
              courses[e.course][1],
              e.ref +
                (e.practice
                  ? "<br>Unverified drill " +
                    e.practice.kind +
                    " " +
                    e.practice.score +
                    "/" +
                    e.practice.total
                  : "") +
                (e.assessment ? "<br>Assessment " + e.assessment : "") +
                (e.feedback ? "<br>Feedback " + e.feedback : "") +
                (e.evidence ? "<br>Latest evidence " + e.evidence : "") +
                (e.history
                  ? "<details><summary>Case history</summary>" +
                    e.history.map((x) => x.join(" · ")).join("<br>") +
                    "</details>"
                  : ""),
              actions,
            );
          }),
        )
      : "<p>No placement cases in this view.</p>";
    $("exit").onclick = () => {
      void signOut(session);
      session = null;
      active = null;
      workspace();
    };
    main.querySelectorAll("form").forEach(
      (form) =>
        (form.onsubmit = (event) => {
          event.preventDefault();
          const b = {
            ...form.dataset,
            ...Object.fromEntries(new FormData(form)),
          };
          for (const k of ["course", "sector", "seq", "phase", "bodyId"])
            if (k in b) b[k] = Number(b[k]);
          for (const k of [
            "consent",
            "age",
            "safeguarding",
            "insurance",
            "pay",
            "access",
            "supervision",
          ])
            if (b[k] === "on") b[k] = true;
          if(b.action==="study")Object.assign(b,active);
          if (b.action === "practice") b.practice = active;
          if (
            b.action !== "withdraw" ||
            confirm("Withdraw this placement and revoke employer access?")
          )
            workspace(b);
        }),
    );
    if(!['127.0.0.1','localhost'].includes(location.hostname)){
      const host=document.createElement('section')
      host.id="classroom"
      main.querySelector("#exit").parentElement.after(host)
      const ticket=session
      const request=async (rpc,payload)=>{
        if(ticket!==session||!host.isConnected)throw Error()
        const {connection}=await import("./cloud.mjs")
        const {url,key}=await connection()
        const res=await fetch(url+'/rest/v1/rpc/'+rpc,{method:'POST',credentials:'omit',
          cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
          headers:{apikey:key,Authorization:'Bearer '+ticket,'Content-Type':'application/json'},body:JSON.stringify({b:payload})})
        if(!res.ok)throw Error()
        return res.json()
      }
      if(role!=="employer")classroom(host,role,payload=>request("academy_classroom",payload))
      if(region==="PK")for(const entry of placements){
        if(![14,15].includes(entry.course)||![1,2].includes(entry.sector)||!["cleared","supervised","assessed","reviewed","feedback","closed"].includes(entry.state))continue
        const panel=document.createElement("section")
        host.after(panel)
        dispatchLog(panel,entry,role,payload=>request("academy_dispatch_log",payload))
      }
    }
  } catch {
    if (version === attempt) {
      void signOut(session);session = null;
      workspace();
      main.insertAdjacentHTML(
        "beforeend",
        notice(
          "Workspace unavailable or action declined. Check the country, key, case stage and service configuration. Refresh before retrying.",
        ),
      );
    }
  }
}
main.onclick = (e) => {
  const t = e.target.dataset;
  if(t.study!==undefined){location.hash='9/'+t.study;return}
  if (t.bank !== undefined)
    quiz(banks[t.bank], sources[t.bank][0], "bank-" + t.bank);
  if (t.lab !== undefined)
    quiz([labs[t.lab].slice(1)], labs[t.lab][0], "lab-" + t.lab);
  if (t.sector !== undefined) {
    $("sector").selectedIndex = +t.sector;
    $("sector").onchange();
    $("brief").scrollIntoView();
  }
};
function approvalView() {
  main.innerHTML =
    '<div class="row"><h2>Provider approvals · ' +
    countries[region][0] +
    '</h2><button id="print">Print checklist</button></div>' +
    notice(
      "Select the awarding organisation for each course. Confirm approval for the exact legal entity, location, mode and programme before advertising. No provider relationship is implied.",
    ) +
    "<h3>Prepare once for each site</h3><p>Legal registration, facilities and insurance, organisation chart, tutor and assessor CVs, independent quality assurance, safeguarding and complaints, reasonable adjustments, exam controls, delivery plans, learner records and employer agreements.</p>" +
    grid(
      approvals
        .filter((a) => !a[4] || a[4] === region)
        .map(([n, t, d, url]) =>
          card(t, n, d, link(url, "Check requirements")),
        ),
    );
}
function render() {
  clearStudy();
  attempt++;
  clearInterval(timer);
  const match = /^#([0-9]|10|11|12)(?:\/(?:\d{1,2}|desk|plan|review))?$/.exec(location.hash);
  const n = match ? Number(match[1]) : 0;
  if (n !== 7 && session) {void signOut(session);session=null;}
  $("intro").textContent =
    countries[region][1] +
    " • " +
    countries[region][0] +
    "  /  Classroom, employer training and practical labs";
  $("nav").innerHTML = tabs
    .map(
      (t, i) =>
        '<a href="#' +
        i +
        '" ' +
        (n === i ? 'aria-current="page"' : "") +
        ">" +
        t +
        "</a>",
    )
    .join("");
  [
    catalogue,
    funds,
    prep,
    simulation,
    licences,
    experience,
    travel,
    workspace,
    approvalView,
    ()=>library(main,region,x=>{active=x}),
    ()=>{active=null;lab(main)},
    ()=>{active=null;planner(main)},
    ()=>dashboard(main,region),
  ][n]();
  dock(n,region)
  if(n===9)track(main,region)
  window.scrollTo(0, 0);
}
window.onhashchange = render;
window.addEventListener("pagehide", () => {
  clearStudy();
  attempt++;
  session = null;
  active = null;
  main.replaceChildren();
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) render();
});
render();
