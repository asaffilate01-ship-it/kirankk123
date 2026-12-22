// Each line is a teaching unit. Within a unit, the entries give a term,
// a rule in plain language, an example to diagnose and a learner action.
export const units = [
`Turnaround|A turnaround joins the inbound arrival to the next departure. Finish time depends on the last necessary task, even when other work is complete.|Cleaning is complete at 10:05 but catering is not confirmed until 10:13.|Mark 10:13 as the earliest completion of these two tasks only.
Stand allocation|Stand occupancy is an interval, so an overlap requires reconciliation even if both flights have valid reservations.|One service ends at 11:20 and the next begins at 11:12 at the same stand.|Mark eight conflicting minutes and refer to the allocator.
Bag reconciliation|A scan documents a custody event. A missing scan creates uncertainty, not proof that an item was lost.|The system shows 82 accepted bags and 81 verified handovers.|Open one discrepancy and retain the original counts.
Shift handover|Give the receiving person the last verified state, unresolved action, named owner and next update time.|An inbound aircraft is delayed while a team changes shifts.|Write a timestamped transfer and request acknowledgement.`,
`Cabin service roles|Cabin preparation covers passenger care and communication. Safety duties require the operator’s approved training and assigned authority.|An applicant presents a service workshop badge as evidence of safety qualification.|Explain which separate operator checks remain.
Briefing|A shared brief identifies the intended service, roles and exceptions without broadcasting personal details.|Two crew members have different service plans for the same row.|Confirm the current plan with the lead before starting.
Service recovery|Acknowledge the effect on the customer before offering only options within your authority.|A family was separated after an equipment change.|Listen privately and ask the authorised colleague about alternatives.
Reporting|A useful report separates observations from interpretation and records time and follow-up.|Two witnesses disagree about what a customer said.|Record each account separately without deciding intent.`,
`Journey mapping|A passenger journey links discovery, purchase, airport processing, travel and arrival. Mark where ownership changes.|A booked wheelchair service stops at the terminal entrance.|Assign an onward handover and check that the traveller agrees.
Fare comparison|Compare complete trip prices for equivalent services in one currency, including required extras.|Fare A is 86 plus 30 in extras and fare B is 110 inclusive.|Choose B on cost alone and explain the saving of six.
Protected connections|Separate bookings can shift missed-connection risk to the traveller. Check the terms before promising a remedy.|Two tickets have different references and a short transfer.|Verify the connection terms and disclose remaining risk.
Evidence portfolio|Match each claim to an artefact, date and personal contribution. A group output alone may not show individual competence.|Four people submit the same route map.|Add individual reasoning and an observed explanation.`,
`Passenger segmentation|Group journeys by relevant needs such as flexibility, assistance and connection time. Avoid assumptions about individuals.|A business traveller values a refundable fare over a small saving.|Compare the change conditions as well as the fare.
Service performance|A rate uses a defined numerator, denominator, period and inclusion rule.|Of 120 eligible flights, 18 missed target.|Report 85% meeting target with the sample period.
Cause analysis|Timing alone cannot show causation. Compare like routes, demand and staffing before drawing conclusions.|Complaints rose after a schedule change during a holiday peak.|Compare matched weeks and identify missing evidence.
Improvement trial|Predefine a measurable outcome, review date and stopping condition before changing a process.|A gate team wants to pilot new queue signs.|Test one boarding area and compare wait times and missed calls.`,
`Airline economics|Passenger load factor measures occupied seat capacity. Profit also depends on yield and cost.|An airline sells 144 of 180 seats but discounts most of them.|Calculate 80% occupancy and request revenue and cost data.
Airport capacity|The smallest effective capacity in a chain limits sustainable throughput.|A desk processes 75 people per hour, while the next stage handles 60.|Forecast a queue growing by 15 per hour at full inflow.
Cargo operations|A service promise spans acceptance, transport, transfer and delivery. Each stage has a distinct responsible party.|A consignment reaches the airport on time but misses collection.|Map the acceptance window to the assigned handler.
Market positioning|A proposition names a customer need and evidence that the proposed service meets it.|A new route targets time-sensitive customers with late arrivals.|Compare arrival times with onward transport availability.`,
`Network resilience|A disruption at a hub can affect aircraft rotations, staff and onward journeys across multiple locations.|One late inbound affects three onward services.|Map dependencies before ranking recovery options.
Commercial evaluation|Use incremental costs and benefits on a consistent time horizon. Account separately for hard-to-price impacts.|A proposed recovery costs 900 and avoids 1200 in estimated disruption costs.|Report a 300 estimated benefit and test the assumptions.
Supplier assurance|A service agreement needs a definition, threshold, evidence source and response to failure.|A handler promises fast delivery but defines no clock start.|Define the measured interval and exception process.
Governance review|Document the decision, authority, alternatives, residual risks and a review owner.|A pilot improves averages but worsens accessibility outcomes.|Escalate the distributional impact before expanding.`,
`Multimodal costing|Landed cost combines direct transport, handling, storage and foreseeable transfer costs.|Rail saves 140 on line haul but adds two transfers costing 85 each.|Compare a net increase of 30 against alternatives.
Inventory exposure|Longer lead times tie up stock and increase uncertainty around demand and supply.|A shipment uses 20 units daily and its lead time increases by three days.|Estimate 60 additional units of consumption before arrival.
Supplier scoring|Weight criteria before seeing supplier results and test whether plausible weight changes reverse the choice.|Two suppliers trade reliability against lower cost.|Show both raw measures and the weighted result.
Sensitivity analysis|Vary one assumption first, then test correlated shocks to expose fragile recommendations.|A cheaper transfer fails if a single freight connection is missed.|Calculate the break-even delay cost and propose a fallback.`,
`Strategic options|Compare the baseline with alternatives using common horizons, discount assumptions and service objectives.|A new hub is compared with expanding the present hub.|Build a comparable cash-flow and capacity table.
Risk concentration|Two suppliers sharing one vulnerable facility do not provide independent resilience.|Both contingency routes depend on the same sorting centre.|Identify the common failure and evaluate an independent route.
Research design|State a testable question, sampling frame, measurement bias and competing explanations.|A survey includes only customers who accepted compensation.|Explain selection bias and design a wider sample.
Board defence|A strategic recommendation states thresholds that would reverse it and names the decision owner.|A proposal depends on a single customer renewing a contract.|Present the loss-of-customer scenario and a staged decision.`,
null,null,null,null,
`Accessible communication|Address the traveller directly and ask which form of assistance works for them.|A companion answers every question on behalf of the traveller.|Invite the traveller to state their preference.
Service continuity|Assistance needs an agreed meeting point, next contact and fallback.|The arrival gate changes after assistance was booked.|Confirm an accessible route with the receiving team.
Baggage tracing|A retained bag tag connects a customer report to an item. Appearance alone rarely distinguishes it.|Three similar cases arrive on the same belt.|Use the reference in an authorised tracing workflow.
Complaint closure|Separate acknowledgement from resolution. A case needs an agreed owner and next update.|An earlier agent promised a callback without a time.|Agree a realistic update and record it.`,
`Plain language|Short sentences and concrete actions reduce ambiguity in a busy public space.|An announcement uses an unexplained airport abbreviation.|Rewrite it with the place, action and time.
Listening|Reflect what the passenger said before suggesting a remedy.|A passenger asks about a missed medical appointment after a delay.|Summarise the specific concern and ask what support is needed.
Privacy|Share sensitive service requirements privately with people who need them for their task.|A colleague asks about a traveller’s condition in a public queue.|Move the conversation and minimise detail.
Announcement review|Distinguish confirmed information from a forecast and name the next update time.|No departure time is available after a disruption.|Give an honest holding announcement with a review time.`,
`UTC timeline|Use a common time reference and preserve the date when an interval passes midnight.|A fictional exercise starts at 23:35 UTC and lasts 80 minutes.|Record 00:55 UTC on the next date.
Information currency|A planning input needs a source, issue time and applicability period. Stale inputs remain unresolved.|A weather summary expires before the fictional arrival window.|Flag the missing coverage and request current information.
Scenario comparison|Record assumptions and open constraints for each alternative. Simulation outputs carry no release authority.|Two synthetic plans use different departure assumptions.|Normalise their start times and label unresolved assumptions.
Dispatch briefing|A briefing communicates the baseline, changes, implications and matters for authorised review.|A new restriction arrives after an exercise brief.|Version the brief and escalate the change without issuing a release.`,
`Control desk|An operations control centre connects fleet, crew, airports and passenger recovery. Each desk owns distinct decisions.|A stand change affects a crew transfer and a boarding group.|Notify each owner and track acknowledgements.
Rotation|A late arrival can consume scheduled ground time and affect later sectors.|A delay exceeds the available buffer by 25 minutes.|Mark 25 minutes as an initial exposure pending review.
Crew coordination|Only authorised scheduling staff can confirm availability against the relevant duty limits.|A replacement crew appears available on an outdated list.|Request crew control confirmation.
Recovery log|Record when a proposal was made, who approved it and what evidence changed.|Two desks publish conflicting recovery estimates.|Reconcile the latest approved timeline and preserve history.`,
`FBO reception|A fixed-base operator coordinates ground services for business aircraft and visiting passengers.|A charter client requests lounge access, catering and transport.|Create a service sheet with named suppliers and times.
Discretion|Use the minimum identifying information with an authorised recipient.|A driver requests the complete passenger manifest.|Provide only authorised pickup information after verification.
VIP coordination|Supplier acknowledgements are distinct from requested services.|A client changes the arrival time after catering was ordered.|Reconfirm affected services and record responses.
Service review|Compare requested and delivered items before resolving disputed charges.|The invoice includes an unused vehicle.|Check cancellation terms and evidence of provision.`,
`Charter roles|The broker arranges a service while the operating carrier retains operational responsibility.|A quote names the broker but omits the operating carrier.|Obtain the operator identity before comparison.
Quote comparison|Compare repositioning, waiting, handling and cancellation exposure as well as the flight price.|A lower headline rate omits an additional positioning charge.|Build a like-for-like total and label exclusions.
Availability|A quote with an expiry time does not itself reserve the aircraft.|A customer accepts after the quoted validity period.|Reconfirm availability and price before committing.
Client handover|A confirmed itinerary should separate commercial terms from operational updates.|A client requests an extra stop after confirmation.|Obtain a revised quote and authorised feasibility check.`,
`Freight forwarding|The forwarder arranges transport and documentation while other parties may perform physical handling.|A shipment changes custody at an intermediate warehouse.|Identify the custodian and obtain a time-stamped receipt.
Document control|Compare piece count, weight, marks and routing across records before acceptance.|A packing list shows nine items while the handover shows eight.|Open a discrepancy and preserve both records.
Chargeable mass|Under a higher-of tariff compare gross and volumetric mass in identical units.|The tariff gives a gross mass of 96 kg and volume mass of 112 kg.|Price 112 kg before applying the stated rounding rule.
Special handling|Requirements for restricted or temperature-sensitive goods must be checked by qualified staff.|A shipper declares a battery after presenting the goods.|Refer the consignment for specialist review.`,
`Inventory|Availability describes a current selling opportunity. It can change before confirmation.|A fare disappears between search and selection.|Recheck availability before promising the old price.
Reservation record|A PNR records the itinerary and booking details. Ticket issue is a separate event.|An itinerary exists with no ticket reference.|Check the ticket record before describing it as issued.
Departure control|A departure control system manages passenger processing and boarding status.|The booking is confirmed but the traveller has not checked in.|Distinguish commercial confirmation from airport status.
Settlement|Payment, refund and ticket events need a common reference for reconciliation.|A payment is captured twice after a delayed reply.|Check the original transaction before any further charge.`,
`Airport data|Identify the owner, time zone and meaning of each field before combining flight records.|One dataset uses local time and another uses UTC.|Normalise time zones and preserve source values.
Forecast accuracy|Mean absolute error averages the size of errors regardless of direction.|Three errors are minus five, plus ten and zero minutes.|Report a mean absolute error of five minutes.
Model bias|Overall accuracy may conceal poor results for small groups.|The model predicts well for main hubs and poorly for regional airports.|Compare error distributions by airport and sample size.
Human oversight|Forecasts are decision support. Define who can act and how corrections enter the record.|An alert conflicts with current information from the duty team.|Escalate for review and log the outcome.`,
`Least privilege|Grant only the records and actions a role needs, for the required period.|A training host sees unrelated learner details.|Remove excess access and request a permissions review.
Synthetic testing|Create artificial cases covering normal, missing, duplicate and rejected events.|A training demo requests a live passenger list.|Use a fictional dataset with defined expected outcomes.
Continuity|A recovery plan names service owners and a verified method for reconciling interrupted work.|A rehearsal stops halfway through a simulated booking.|Compare checkpoint and final states before resuming.
Incident reporting|Preserve timestamps and relevant evidence while limiting disclosure.|A user reports a misdirected training document.|Notify the designated response team through the approved channel.`,
`Journey search|Compare door-to-door times, accessibility and included services across options.|A cheaper flight lands after the last train.|Include the onward journey in the comparison.
Transfer margin|Subtract the required transfer interval from the available window.|There are 35 minutes available and the transfer needs 45.|Flag a ten-minute shortfall.
Ticket protection|Independent rail and air contracts may provide different rights after disruption.|A flight delay affects a separately purchased rail ticket.|Check each contract before explaining options.
Ground pickup|Pickup confirmation needs a current arrival point, time and authorised reference.|The original pickup point closes during a delay.|Reconfirm the meeting location with both parties.`,
`Ankunft|Ankunft refers to arrival. Abflug refers to flight departure.|A passenger asks when the incoming flight arrives.|Ask “Wann ist die Ankunft?” and confirm the date.
Verspätung|Verspätung describes a delay. Use a clear time reference when giving an estimate.|A service is delayed by twenty minutes.|Say “Der Flug hat zwanzig Minuten Verspätung.”
Umsteigen|Umsteigen means changing services. Confirm where the change occurs.|A traveller must change trains at the airport.|Ask “Wo muss ich umsteigen?” and repeat the location.
Übergabe|A shift handover states the open task, named owner and next action.|A group still needs assistance at a changed gate.|Write “Die Betreuung am neuen Gate ist noch offen.” and assign follow-up.`,
`Workload|Competing demands can displace important pending tasks from memory.|One person handles a queue and three unresolved callbacks.|Use a visible queue and request support.
Confirmation bias|An early explanation can cause people to ignore conflicting observations.|A team assumes every delay is due to weather despite a conflicting report.|Actively seek a second source and record the difference.
Closed-loop communication|The receiver repeats the message and the sender verifies the interpretation.|Two similar flight identifiers are read during a handover.|Request a read-back and correct any mismatch.
Learning culture|A review should identify contributing conditions and test improvements.|A report blames an individual while ignoring a confusing form.|Redesign the ambiguous field and test it with users.`,
`Distribution systems|A global distribution system connects sellers to travel products. Content can vary by provider and agreement.|Two agency screens show different fare families.|Check distribution rules and compare included services.
Fare rules|Changes, refunds, baggage and validity matter when evaluating a fare.|An inexpensive fare excludes a required change.|Evaluate the expected cost of changing dates.
Booking lifecycle|Search, price, reserve and ticket are distinct states with separate evidence.|A held segment reaches its ticketing deadline.|Check current status before making commitments.
Training rights|A vendor sandbox has its own permissions, data and permitted activities.|A tutor receives a production booking login for a demonstration.|Request authorised training access and use fictitious travellers.`,
`Data grain|Define what one row represents before aggregating measures.|A flight appears once per passenger in a sales table.|Count distinct flight identifiers for a flight total.
Relationships|A dimension should have a stable key on the one side of a one-to-many relationship.|Two airport rows share a key and double the counts.|Resolve duplicate dimension keys before joining.
Measures|A proportion must be recomputed from totals under the chosen filters.|Two stations report different sample sizes and on-time percentages.|Divide total on-time services by total eligible services.
Report design|A decision-ready chart states its period, units, scope and source.|A monthly trend mixes partial and complete months.|Flag the incomplete period or compare matching windows.`,
`Shared responsibility|Cloud providers and customers control different layers. Document who owns access and configuration.|A project assumes the provider manages its staff permissions.|Assign application-level access reviews to the customer team.
Storage selection|Select storage by access pattern, retention and recovery needs.|A training archive is read only a few times per year.|Compare retrieval delay and total cost before choosing a tier.
Resilience|Redundancy supports continuity while backups support recovery of earlier states.|A change is copied immediately to every replica.|Use a tested independent recovery point.
Cost management|Attach ownership and budgets to resources and compare usage with baseline demand.|An unused training environment runs through the weekend.|Schedule approved shutdowns and verify the next session.`,
`Support intake|Record the reported symptom, scope and start time before changing anything.|A check-in training terminal stops printing while others work.|Document that only one station is affected.
Triage|Prioritise by impact and urgency using the agreed service policy.|One cosmetic issue and a centre-wide outage arrive together.|Route the outage first and acknowledge both.
Change control|A change needs an owner, approval, recovery plan and verification step.|A fix is proposed before a large teaching session.|Test in the training environment and prepare a rollback.
Resolution|Confirm restoration with the user and record a reproducible summary.|A support ticket is marked fixed without a follow-up.|Obtain confirmation and add the outcome to the case.`
]
units[8]=`Reservation|A PNR ties a traveller to booked segments and service requests.|An itinerary contains multiple sectors under a common reference.|Find the relevant sector in the reservation.
Ticketing|A ticket record gives evidence of issuance independently of reservation status.|A booking is visible without proof of issue.|Verify the ticket status separately.
Identity check|When documents and records disagree, an authorised process resolves discrepancies.|The spelling in the booking differs from the travel document.|Refer the mismatch through the approved check.
Check-in|Check-in records a traveller for departure and is distinct from boarding.|A passenger has a boarding pass but no gate scan.|Confirm the airport processing state before counting boardings.
Baggage allowance|The applicable fare and carrier determine included baggage.|Two passengers on the same service have different fare families.|Check each fare’s baggage conditions.
Bag tagging|A bag tag links a physical item to its journey and tracing record.|A passenger has several similar cases.|Match the unique tag to each case.
Transfer|A connecting journey can require additional processing or collection.|A traveller changes carriers with separate tickets.|Confirm collection requirements and the connection terms.
Assistance|Accessible service requires direct communication about the person’s preferences.|A traveller wants help finding an accessible route.|Ask what assistance they prefer and agree a meeting point.
Seat allocation|Suitability and availability must be checked before promising a seat.|A family requests adjacent seats on a busy service.|Ask the authorised desk for suitable options.
Gate change|A changed departure point affects wayfinding and assistance handovers.|A group is waiting at the previous departure gate.|Update directions and confirm support at the new gate.
Boarding control|An unexpected duplicate scan is a discrepancy requiring reconciliation.|The scanner shows the pass as already used.|Pause processing that record and involve the gate lead.
Delay communication|Separate confirmed facts from estimates and give a next update.|The disruption has no reliable end time.|Announce the known facts and a review time.
Cancellation|Remedies depend on applicable rules and booking terms.|A service is withdrawn before departure.|Identify the available remedies through the carrier process.
Overbooking|A confirmed reservation does not authorise arbitrary selection of passengers to refuse.|There are more customers than available seats.|Escalate for the carrier’s approved oversales process.
Lost baggage|Trace delayed items using references and authorised contact data.|A checked case fails to arrive.|Start a trace and give a case reference.
Privacy|Itineraries are personal information and require verified authority to disclose.|A caller asks for a relative’s onward flight.|Verify permission before sharing information.
Complaint handling|Identify impact and requested resolution before offering a remedy.|A customer reports an earlier unfulfilled promise.|Acknowledge the issue and assign a follow-up owner.
Unaccompanied travel|Supervised travel relies on documented authorised handovers.|An unexpected adult arrives to collect a young traveller.|Refer to the designated safeguarding lead for verification.
Queue planning|Throughput is completed passengers per unit of time.|Arrivals consistently exceed processing capacity.|Compare arrival and service rates and request support.
Shift transfer|Open cases need ownership and deadlines across shifts.|An unresolved rebooking is still waiting for confirmation.|Hand over the reference, status, owner and next review.`
units[9]=`Work area awareness|Controlled areas require permission, supervision and local training.|A visitor asks to join an active stand without clearance.|Refer the request to the authorised escort team.
Foreign object debris|Loose objects can become hazards on operational surfaces.|Loose packaging is reported near a stand.|Report the hazard through the local approved process.
Personal protection|Required protective equipment is defined by local risk controls.|A visitor lacks a required item.|Hold access until the designated team confirms compliance.
Equipment authorisation|Equipment familiarity does not establish permission to operate it.|A new starter is asked to move unfamiliar equipment.|Request a qualified authorised operator.
Stand allocation|Overlapping stand assignments need formal resolution.|Two services occupy the same stand in the planning display.|Refer the conflict to the resource planner.
Turnaround milestone|Planned completion and verified completion are different states.|A scheduled service time has passed without a report.|Keep the task pending until confirmation.
Critical dependency|A required unfinished task can delay dependent work.|A revised timetable assumes an outstanding service is complete.|Recalculate the forecast with the dependency open.
Ground service provider|The contracted team remains responsible for confirming its service.|A catering request is logged without acknowledgement.|Obtain confirmation from the service owner.
Baggage custody|Handover records preserve accountability between teams.|The dispatch count and receipt count differ.|Reconcile the two records before closing the transfer.
Special baggage|Oversized items may need a different authorised handling route.|A large sports case does not fit the usual intake.|Check the applicable specialist handling arrangements.
Load information|Changes to declared load require authorised review.|A late item is reported after the training manifest was prepared.|Notify the designated load-control team.
Unit load device|An identified container or pallet groups cargo or baggage for aircraft use.|The container number differs between records.|Verify the ULD identity against the source record.
Damage report|Observed damage needs timely reporting and documented assessment.|A defect is noticed during a training walk-through.|Notify the supervisor and await appropriate assessment.
Weather interruption|Restrictions resume or end only under the locally authorised process.|A colleague assumes an alert has expired.|Confirm the current restriction with the responsible team.
Human factors|Workload can undermine handovers when several tasks compete.|A coordinator keeps several pending calls in memory.|Record outstanding actions and request support.
Noise exposure|Communication methods should suit the environment and local procedures.|A verbal instruction cannot be heard clearly.|Request confirmation through the approved channel.
Access control|An identification badge does not necessarily cover every work area.|A contractor requests access outside the assigned zone.|Check the scope with access control staff.
Spill awareness|Unidentified substances require trained specialist attention.|A liquid of unknown origin is reported.|Escalate under the site response plan without handling it.
Delay logging|The recorded reason must be supported by evidence.|Two teams attribute a delay to different causes.|Preserve both accounts and request reconciliation.
Post-turn review|Review actual milestones against plan and identify improvements.|The same handover delay occurs repeatedly.|Measure the variance and assign an improvement owner.`
units[10]=`Journey brief|An effective search starts with constraints, dates and preferences.|A traveller has a fixed arrival deadline and flexible departure.|Use the arrival deadline to filter choices.
Airport identification|City and airport codes can describe different scopes.|A city has multiple airports far apart.|Confirm the exact airport for each segment.
Global distribution system|A GDS connects travel sellers with bookable supplier content.|An agency compares inventory across several carriers.|Identify the distribution platform used for the search.
Availability|A search result is a snapshot of what can be offered.|A selected seat disappears during a price check.|Revalidate the option before committing.
Booking class|An inventory class may carry conditions distinct from the cabin.|Two economy fares have different flexibility.|Inspect the rules for each booking class.
Fare basis|A fare identifier links to applicable pricing conditions.|An agent needs to explain a change fee.|Consult the associated fare conditions.
Passenger name record|The booking record connects passenger details and itinerary segments.|A traveller needs a reference for an existing itinerary.|Retrieve the appropriate PNR in the training system.
Ticket issuance|A ticket number and issue record are distinct from a held booking.|A seat is held but no ticket is recorded.|Check issuance and the ticketing deadline.
Ancillary service|Optional extras change the total journey cost.|One price excludes a required checked bag.|Add the selected extras before comparing fares.
Connection risk|A self-transfer can require separate checks and baggage collection.|Two separate tickets have a tight transfer window.|Explain the transfer risk and compare alternatives.
Schedule change|Revised times can affect other components of a package.|A change makes a booked transfer impossible.|Review the entire itinerary and seek customer agreement.
Exchange|Changing a ticket can involve both fare differences and fees.|A customer asks to travel a day later.|Quote the total change cost before confirmation.
Refund|A cancellation request does not determine the refundable amount.|A customer asks for the full purchase price back.|Check the applicable conditions and itemise the calculation.
Currency comparison|Prices in different currencies need one stated conversion basis.|A quote mixes domestic and foreign charges.|Use a documented rate and disclose extra fees.
Travel documentation|Entry requirements depend on the individual and journey.|A passenger has a transit point in a third country.|Check applicable official travel and transit guidance.
Service request|A requested service can be pending rather than confirmed.|A traveller requests special assistance.|Verify supplier acceptance before promising the service.
Supplier confirmation|Each component of a package requires its own status.|A hotel voucher exists but a transfer is pending.|Check the outstanding supplier acknowledgement.
Agency records|Payment events should reconcile to the correct booking.|A payment is captured but the booking screen times out.|Verify the original transaction before retrying.
Sales ethics|Disclose restrictions and relevant alternatives before purchase.|A cheaper offer has substantial exclusions.|Explain the material differences in plain language.
Training environment|Training commands and data require authorised sandbox access.|A student wants to practise with a real itinerary.|Use a fictional passenger in an authorised learning environment.`
units[11]=`Shipper|The consignor provides accurate shipment information at origin.|The description of goods is incomplete.|Request clarification from the sender.
Consignee|The named receiver is distinct from the party collecting on its behalf.|A third-party driver asks for release of a shipment.|Verify delegated collection authority.
Freight forwarder|A forwarder coordinates transport and documentation for the customer.|A shipper needs collection and carriage involving multiple suppliers.|Map the services arranged by the intermediary.
Air waybill|The AWB records key details of the air cargo carriage.|A consignment reference differs across paperwork.|Match the air waybill record before proceeding.
Consolidation|Multiple consignments can be grouped under a master shipment.|A consolidated load contains several customer deliveries.|Match house records to the master record.
Piece count|Accepted and transferred quantities must reconcile.|A receipt shows fewer packages than the manifest.|Record and investigate the shortfall.
Gross weight|Gross mass includes packaging under the stated exercise conditions.|A carton weighs more after protective packing is added.|Use the packaged mass in the exercise.
Volume weight|A tariff can convert volume into an equivalent pricing weight.|A bulky lightweight shipment fills considerable space.|Apply the stated divisor in consistent units.
Chargeable weight|Under a higher-of tariff the greater of gross and volume weight governs.|The computed volume weight exceeds the gross value.|Select the volume value under the supplied rule.
Rate comparison|Minimum charges can override a simple weight-times-rate calculation.|The calculated price falls below the agreed minimum.|Apply the minimum before separately listed extras.
Routing|The shortest flight need not be the quickest delivery.|A fast segment misses the next warehouse receiving window.|Compare end-to-end delivery times.
Booking capacity|Requested cargo space must be confirmed by the relevant provider.|A booking request has no accepted allocation.|Obtain confirmation before promising uplift.
Special handling|Temperature-sensitive cargo needs agreed controls across handovers.|A refrigerated consignment awaits onward collection.|Confirm the handling arrangements with trained personnel.
Dangerous goods awareness|Possible restricted contents require qualified classification.|A sender reports an undeclared battery.|Stop routine processing and refer to a qualified specialist.
Security status|A status must be evidenced by an authorised party.|A security record is absent from the handover.|Refer the missing evidence to the responsible security team.
Customs|Border clearance requires the applicable authorised release process.|The customer asks to collect before release is confirmed.|Verify clearance through the authorised channel.
Packing integrity|Visible damage needs an exception record and appropriate inspection.|A carton arrives with a torn outer surface.|Document the condition and seek assessment.
Warehouse location|Each custody move should update the authorised location record.|An item is scanned into a different bay than planned.|Reconcile its actual and recorded positions.
Proof of delivery|Delivery evidence connects a shipment to its verified recipient and time.|A customer disputes a completed delivery.|Review the delivery record and preserve the audit trail.
Service performance|Measure the agreed delivery window against actual receipt.|A consignment lands on time but reaches the recipient late.|Report arrival and final delivery as distinct milestones.`
export const lessons=units.map(unit=>unit.split('\n').map(line=>line.split('|')))
