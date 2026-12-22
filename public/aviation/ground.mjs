// Original classroom cases. These fictional local rules are not operator procedures.
export const weeks = [
  ['From booking to boarding','Booking R7 is paid. The traveller has a seat request but no boarding card. A rail ticket to the terminal shows a different reference.',
   'Separate payment, reservation and acceptance for travel. Evidence of one step does not establish the next.',
   'Draw a journey map showing the owner of each record. Explain to a partner what the rail reference proves. Add a missed train and identify who checks the booking conditions.',
   'Keep the train and airline records separate. Payment does not confirm the seat request. Ask the airline desk to check acceptance. Do not promise that the rail operator will pay for a missed flight.'],
  ['A safer queue','A water spill blocks one of two marked routes. A customer with luggage is approaching it. The other route is clear. A cleaning request is pending.',
   'An incident record distinguishes what you saw from what someone reported. A request for help does not establish that the problem has been resolved.',
   'Sketch both routes. Role-play a warning and a call to the duty lead. Write an incident log at 09:05 and add a follow-up at 09:15 when no response has arrived.',
   'Warn people and use the clear route within your role. Escalate under the site plan. Record location, times, owner and unresolved status. Do not declare the route safe without confirmation.'],
  ['Privacy at the counter','A caller supplies a booking code and asks whether a relative checked in. Flight status is public. Passenger records are restricted.',
   'Knowing an identifier is different from having authority to access a record. Disclosing absence can reveal as much as confirming presence.',
   'Draft a public response, an internal escalation and a minimal log. Swap roles and repeat when the caller claims urgency.',
   'Share public flight status only. Refer urgent welfare concerns through an authorised channel. Avoid confirming or denying travel. Log the reason for referral without copying unrelated personal details.'],
  ['When records disagree','A printed itinerary gives Gate 4. A colleague says Gate 6. The authorised display says “Gate pending”. The desk lead will check at 10:10.',
   'Check source, time and responsibility before repeating a change. A confident colleague may be using an older version.',
   'Rank the three sources. Prepare a short announcement and a private handover. The lead later confirms Gate 8. Update both messages with the time.',
   'Announce the pending status and the next update time. Record the conflicting sources privately. After confirmation replace the old instruction, identify Gate 8 clearly and check that waiting passengers heard it.'],
  ['Accessible communication','P18 requests written information and quieter seating. Desk B can check availability. The public board is difficult to see from the quiet area.',
   'Ask what support works. A referral has three parts — request, acceptance and confirmation that the person received the service.',
   'Offer a choice without asking for a diagnosis. Create an update card and a desk handover. Repeat when Desk B has no seats.',
   'Agree the communication method privately. Give written flight details and the next update time. Confirm seating before promising it. Ask the duty lead for an alternative if full and retain ownership until acknowledged.'],
  ['Shift change','At 11:50 two cases are open. R2 awaits fare confirmation by noon. R3 needs a written boarding update at 12:05. Shift change is at 11:55.',
   'A handover transfers responsibility only when the receiving person understands and accepts the next action.',
   'Create a two-row action log. Ask the receiving colleague to read back both deadlines. At 11:58 the fare desk reports a delay. Amend the record.',
   'Prioritise the noon contact. Tell R2 that confirmation is still pending and agree the next contact. Keep the R3 deadline visible. Record who accepted each action, when and how it will be checked.'],
  ['Simulated check-in','Record J3 covers two travellers. One is present. The second has requested a different name spelling. This fictional desk can flag discrepancies but cannot amend names.',
   'A group booking links records. It does not remove the need to establish each person’s status separately.',
   'Build two status cards. Role-play explaining the unresolved issue without exposing the second record. Route the correction and record what remains pending.',
   'Check the present traveller separately under the fictional rules. Leave the absent traveller pending. Route the mismatch to authorised support. Do not change the record or mark both travellers accepted.'],
  ['A baggage query','For this simulation one bag up to 20 kg is included. The fictional price is PKR 900 for each extra whole kilogram. Bag A weighs 23 kg. Bag B has no matching tag.',
   'An illustrative quote is separate from an authorised charge. An unmatched record needs reconciliation before further action.',
   'Calculate the estimate for A. Explain it in plain language. Write a discrepancy note for B. Repeat if a verified allowance of 25 kg is later supplied for A.',
   'A is 3 kg over, giving PKR 2,700. The verified higher allowance reduces the estimate to zero. Record the change. Keep B unresolved and refer to the designated baggage team. Never invent a replacement identity.'],
  ['Booking technology','The airline shows reference T6 as confirmed. The agency screen timed out. The payment service shows one authorisation and no settlement confirmation.',
   'Reservation, payment and ticket issuance can change independently. Retrying an uncertain payment may duplicate the transaction.',
   'Draw the three system states. Write a support ticket with an invented reference, time, expected result and observed result. Decide what the customer should hear.',
   'Reconcile T6 and the existing payment with the responsible teams before any retry. Explain the uncertainty. Exclude payment details and avoid claiming that a ticket has been issued.'],
  ['Private aviation handover','A charter guest requests a quiet lounge and a car. The car supplier has acknowledged the request but has no confirmed driver. A photographer asks for the arrival time.',
   'Separate a supplier acknowledgement from a confirmed service. A third-party request does not establish permission to disclose an itinerary.',
   'Write a supplier request with only the necessary details. Role-play a discreet guest update. Add a fallback if the car is still unconfirmed in ten minutes.',
   'Check lounge availability. Report the driver as pending. Set a named follow-up and ask the authorised coordinator about alternatives. Decline the itinerary request and use the agreed private channel.'],
  ['The delayed connection','AX21 was due out at 14:00. It is now expected at 14:55 for departure. Allow 75 minutes in transit and 35 minutes to reach the next gate. The gate closes at 16:30. Use one time zone.',
   'A connection decision depends on the gate deadline and transfer time. Comparing the first arrival with the second departure misses both constraints.',
   'Show the earliest gate arrival. Repeat for a 15:15 departure. Prepare an announcement of 45 words or fewer. The 17:30 alternative is full and the next update is due at 14:20.',
   '14:55 plus 75 minutes gives 16:10, then 16:45 at the gate, 15 minutes late. The revised arrival at the gate is 17:05, 35 minutes late. Refer to transfers, avoid promises and include the next update.'],
  ['Final desk simulation','The delayed passenger also needs written information. A caller asks about their journey. The transfer team is still checking alternatives at shift change.',
   'A good service recovery keeps public information, individual support and internal actions separate. A colleague should be able to continue the case without starting again.',
   'Run an eight-minute role-play with an observer. Submit a public message, a private written update, the calculation from week 11 and a handover with owner and deadline. Repeat after feedback.',
   'Keep individual details out of the public message. Do not disclose passenger status. State what remains uncertain in writing. Record the transfer team contact, named follow-up and acknowledged receipt. Retain both attempts and explain the improvement.']
]

export function groundLab(){
 return `<section><h2>Ground services • 12 classroom workshops</h2>
 <p>Independent practice for groups of three. Allow 90 minutes each week. These 18 hours of exercises are part of a proposed longer programme. They do not confer a qualification or operational authority. Use fictional records only.</p>
 <p>Spend 15 minutes on the case, 30 rotating through passenger, agent and observer roles, 20 on a written record, 15 on peer review and 10 repeating the hardest decision. Keep your own portfolio offline.</p>
 <p>Observer guide • For accuracy, communication, privacy, service and handover, award 0 for missing evidence, 1 for a prompted correction or 2 for an independent response. Record one direct observation per score. Repeat any disclosure or unsupported promise.</p>
 ${weeks.map(([title,brief,concept,task,key],i)=>`<article class="workshop"><small>Week ${i+1} • 90 minutes</small><h3>${title}</h3><p>${brief}</p><p><strong>Teaching point</strong> • ${concept}</p><p><strong>Portfolio task</strong> • ${task}</p><details><summary>Compare your work after the exercise</summary><p>${key}</p></details></article>`).join('')}</section>`
}
