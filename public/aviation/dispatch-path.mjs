// No applicant identifiers, credentials or operational data in the public planner.
export const paths = {
 fresh: ['FAA certificate • no dispatch employment','Ask PCAA whether your FAA training can be credited towards initial training and which exams must precede supervised work. Seek trainee or assistant posts.'],
 experienced: ['FAA certificate • documented employment','Request a written foreign licence assessment. Supply issuer verification and employer confirmation of duties and dates through the authorised channel. Ask about the exam, recurrent training and competency test.'],
 assistant: ['Dispatch assistant','Document your start date, duties and supervision. Ask whether two years of assistant service qualifies for an abbreviated course and examinations.'],
 initial: ['Starting without a certificate','Confirm entry criteria with an approved provider and ask for the initial course, examinations, supervised experience and final assessment schedule.']
}
const tasks = [
 ['Establish the route','Collect the training transcript and any employment confirmation. Separate classroom hours from work shifts.'],
 ['Request a decision','Ask PCAA Personnel Licensing for a written decision on recognition, exemptions and exam entry before paying for a course.'],
 ['Plan training','Check the provider’s current scope. Arrange initial, abbreviated or recurrent training and a competency check as directed.'],
 ['Prepare for examination','Confirm the required papers and keep the official result separately. An academy mock carries no licence credit.'],
 ['Find a host','Ask PIA Training Centre about private candidates. Ask Airblue, AirSial or Fly Jinnah about trainee dispatch or operations control roles. No vacancies or partnerships are confirmed.'],
 ['Check the placement','Verify centre approval, authority to provide on-the-job training (OJT), supervisor credentials, safeguarding, insurance, access, pay and consent.'],
 ['Obtain permission','Secure written PCAA authorisation before starting. Confirm dates, supervisor and which activities count.'],
 ['Record supervised duties','Use the prescribed CAAF-075-LCXX record. Ask the supervisor to sign each duty and keep a secure reference. Exclude visits, shadowing and simulator practice from totals.'],
 ['Arrange final review','Ask the centre to assess competence and issue its completion certificate if appropriate. Confirm the final oral or skills test with PCAA. Instructor approval is separate.']
]
export function planner(root){
 root.innerHTML=`<section id="bench"><small>PAKISTAN / PROFESSIONAL DISPATCH</small>
 <h2>From training to supervised experience</h2>
 <p>Choose a starting point. Tick what you have checked, then print your plan before leaving. This page does not save personal information or apply for a placement.</p>
 <article><label>My starting point <select id="track"></select></label>
 <p id="advice" role="status"></p><div class="row"><a href="#9/14">Study dispatch</a><a href="#10/15">Practise operations control</a>
 <a href="https://dispatchdeck.co.uk/academy" referrerpolicy="no-referrer">DispatchDeck simulation ↗</a></div></article>
 <div class="row"><h3 id="remaining" aria-live="polite"></h3><progress max="9" aria-label="Planning checks"></progress></div>
 <div id="checks" class="grid"></div>
 <article><h3>Enquiry draft</h3><label>Address to <select id="recipient"><option>Pakistan CAA Personnel Licensing</option><option>Training centre</option><option>Airline training manager</option></select></label>
 <blockquote id="letter"></blockquote><button id="save">Download enquiry</button> <button id="printPlan">Print plan</button></article>
 <p>For initial training, PIA describes 90 supervised days in the six months before application, including five domestic and five international dispatches. Confirm current rules and any foreign licence conditions in writing. Recurrent training does not establish employment history.</p>
 <div class="row"><a href="https://www.pcaa.gov.pk/">PCAA ↗</a><a href="https://crewserver1.piac.com.pk/Documents/Manual/Common/FDTM.Ed06.Rev01.pdf">PIA manual §3.7 ↗</a><a href="#5">Placement brief</a><a href="#7">Private workspace</a></div>
 <p>For approved Pakistan accounts, use a Flight planning or Operations control placement in the airline or private aviation sector. The separate log becomes available after clearance and service commissioning.</p></section>`
 const get=s=>root.querySelector(s),track=get('#track'),recipient=get('#recipient')
 for(const [key,[label]] of Object.entries(paths))track.add(new Option(label,key))
 function letter(){
  const questions=['Which route applies to me? Please confirm accepted evidence, any training credit, examinations, recurrent training, competency tests and prior permission for supervised duties.',
  'Do you accept private candidates? Please confirm your approval scope, entry requirements, fees, dates and whether an authorised dispatch centre can provide supervised experience.',
  'Do you offer trainee dispatcher or dispatch assistant positions? Please confirm tasks, shifts, pay, supervision, centre authorisation and how you document experience.'][recipient.selectedIndex]
  get('#letter').textContent='Dear '+recipient.value+',\n\nMy starting point is '+paths[track.value][0]+'. '+questions+'\n\nPlease advise how to provide supporting documents securely.\n\nKind regards'
 }
 recipient.onchange=letter
 get('#save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([get('#letter').textContent],{type:'text/plain'}))
  a.download='dispatch-enquiry.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 get('#printPlan').onclick=()=>window.print()
 function count(){
  const n=root.querySelectorAll('#checks input:checked').length
  get('progress').value=n
  get('#remaining').textContent=n+' of 9 planning checks • self-reported'
 }
 get('#checks').onchange=count
 track.onchange=()=>{
  get('#advice').textContent=paths[track.value][1]
  get('#checks').innerHTML=tasks.map(([title,detail],i)=>`<article><small>STEP 0${i+1}</small><h3>${title}</h3><p>${detail}</p><label><input type="checkbox"> Checked · ${title}</label></article>`).join('')
  count()
  letter()
 }
 track.onchange()
}
