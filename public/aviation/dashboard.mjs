import {courses} from './data.mjs'
import {lessons} from './lessons.mjs'
import {routeFinder} from './routes.mjs'

const memory=new Map()
function load(region){
 const key='academy:study:1:'+region
 try{
  const state=JSON.parse(sessionStorage.getItem(key))
  if(state&&Array.isArray(state.checked)&&Number.isInteger(state.id)&&courses[state.id])
   return {id:state.id,checked:state.checked.filter(x=>Number.isInteger(x)&&lessons[state.id][x])}
 }catch{}
 return memory.get(key)||{id:8,checked:[]}
}
function save(region,state){
 const key='academy:study:1:'+region
 memory.set(key,state)
 try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
}
export function track(root,region){
 const id=Number(location.hash.split('/')[1])
 if(!Number.isInteger(id)||!courses[id])return
 const inputs=[...root.querySelectorAll('.unit input[type=checkbox]')].slice(0,lessons[id].length)
 if(!inputs.length)return
 const state=load(region)
 if(state.id===id)inputs.forEach((x,i)=>x.checked=state.checked.includes(i))
 function update(){
  const checked=inputs.flatMap((x,i)=>x.checked?[i]:[])
  root.querySelector('#prog').value=checked.length
  save(region,{id,checked})
 }
 inputs.forEach(x=>x.addEventListener('change',update))
 update()
}
export function dashboard(root,region){
 const {id,checked}=load(region)
 const topics=lessons[id]
 const next=topics.findIndex((_,i)=>!checked.includes(i))
 root.innerHTML=`<div class="feature"><small>STUDY DASHBOARD / ${region}</small>
 <h2>${courses[id][1]}</h2><p>${checked.length} of ${topics.length} topics self-reviewed · Last course in this tab</p>
 <progress value="${checked.length}" max="${topics.length}" aria-label="Self-review"></progress>
 <p></p><div class="row"><a href="#9/${id}">${next<0?'Try a mock exam':'Continue study'} →</a><a href="#10/${id}">Open lab →</a><button id="clearStudy">Clear progress</button></div></div>
 <div class="grid"><article><small>Retrieval practice</small><h3 id="topic"></h3><p id="challenge"></p><details><summary>Compare your answer</summary><p id="model"></p></details><button id="cycle">Next prompt</button></article>
 <article><small>Tutor desk</small><h3>Prepare a session</h3><a href="#10/plan">Lesson planning</a><a href="#10/review">Practice rubric</a><a href="#7">Assignments and reviews</a></article>
 <article><small>Careers</small><h3>From study to work</h3><a href="#5">Plan work experience</a><a href="#1">Explore funding</a><a href="#8">Check approvals</a>${region==='PK'?'<a href="#11">Dispatch training record</a>':''}</article></div><div id="finder"></div>`
 let i=Math.max(0,next)
 const get=s=>root.querySelector(s)
 function show(){
  const [title,rule,task,action]=topics[i]
  get('#topic').textContent=title
  get('#challenge').textContent=task
  get('#model').textContent=action+' '+rule
  get('details').open=false
 }
 show()
 get('#cycle').onclick=()=>{i=(i+1)%topics.length;show()}
 get('#clearStudy').onclick=()=>{save(region,{id:8,checked:[]});dashboard(root,region)}
 routeFinder(get('#finder'),region)
 careerGuide(get('#finder'),region)
}
export function dock(n,region){
 let bar=document.querySelector('#academyDock')
 if(!bar){
  bar=document.createElement('div')
  bar.id='academyDock'
  bar.setAttribute('role','navigation')
  bar.setAttribute('aria-label','Quick access')
  document.body.append(bar)
 }
 bar.innerHTML=[[12,'My study'],[0,'Courses'],[10,'Labs'],[5,'Careers'],[7,'Account']].map(([i,t])=>
  '<a href="#'+i+'" '+(i===n?'aria-current="page"':'')+'>'+t+'</a>').join('')
}

const careers=[
 ['Pilot · recreational, commercial and airline','Flight school','Confirm medical eligibility, licence pathway, approved training and flight hour requirements.',14],
 ['Air traffic control and flight information','Air navigation service provider','Ask about recruitment, language assessment, medical standards and unit training. IATA training centre status is unrelated.',24],
 ['Aircraft maintenance and avionics','Maintenance organisation','Check licence category, approved training, workplace logbook and independent examination arrangements.',21],
 ['Drones and unmanned aircraft','Civil aviation authority','Check the aircraft category, local restrictions and operator and pilot permissions before any practical activity.',24],
 ['Airport fire and rescue','Airport fire service','Ask about fitness, medical standards and employer training. Request a supervised careers visit.',12],
 ['Aviation security and screening','Airport security employer','Confirm vetting, authorised instruction and restricted area access before a placement.',0],
 ['Ramp, load control and turnaround','Ground handler','Ask which tasks require company authorisation, equipment training and a supervised shift.',9],
 ['Cargo and dangerous goods','Cargo operator','Confirm the precise job function, competency training, assessment and recurrent requirements.',11],
 ['Cabin crew and passenger services','Airline recruitment','Check language, medical, operator training and any attestation requirements.',13],
 ['Dispatch and operations control','Airline operations centre','Ask for supervised trainee duties and accepted evidence. Establish local licensing requirements separately.',15],
 ['Business aviation, charter and FBO','Charter operator','Agree a fictional itinerary exercise or supervised observation with confidentiality safeguards.',17],
 ['Reservations, ticketing and distribution','Travel technology supplier','Ask for a training environment, GDS access and a named mentor. Keep booking and payment credentials separate.',25],
 ['Airport software, data and systems','Airport IT or software provider','Propose a synthetic flight information dashboard and a supervised testing project.',20],
 ['Airport hospitality, catering and lounges','Catering or lounge provider','Verify local hygiene, allergen training, shift rules and any employer assessment.',12],
 ['Airline finance, commercial and revenue management','Airline commercial team','Request a fictional demand forecast, fare comparison and mentor review.',26],
 ['Airport sustainability and infrastructure','Airport planning team','Propose a public-data surface access study with measurable outcomes.',22]
]
function careerGuide(root,region){
 const [authority,url]={
 UK:['UK CAA','https://www.caa.co.uk/'],DE:['Luftfahrt-Bundesamt','https://www.lba.de/'],PK:['Pakistan CAA','https://www.pcaa.gov.pk/']
 }[region]
 const article=document.createElement('article')
 article.className='unit'
 article.innerHTML=`<small>CAREER EXPLORER / ${region}</small><h2>Explore aviation roles</h2>
 <p>Career research only. Related exercises provide general skills practice. Confirm the responsible authority and current entry criteria with the employer.</p>
 <label>Career area <select></select></label><h3></h3><p role="status"></p>
 <div class="row"><a href="${url}">${authority} ↗</a><a href="#5">Placement brief</a><a id="exercise">Related exercise</a></div>`
 const select=article.querySelector('select')
 for(const [name] of careers)select.add(new Option(name))
 select.onchange=()=>{
  const [,host,brief,id]=careers[select.selectedIndex]
  article.querySelector('h3').textContent=host
  article.querySelector('[role=status]').textContent=brief
  article.querySelector('#exercise').href='#10/'+id
 }
 select.onchange()
 root.before(article)
}
