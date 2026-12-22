import {notebook} from "./workbench.mjs"
import {courses} from './data.mjs'
import {cases,variant} from './cases.mjs'
import {lessons} from './lessons.mjs'

const rubric=['Correct calculation and source','Reasoned decision','Clear handover','Owner and next check']
const ids=i=>'AV-'+String(i+1).padStart(3,'0')
export function grade(i,value,choice){
 const task=variant(i,0)
 return Number(Number.isFinite(value)&&task.answer===value)+Number(choice===task.correct)
}
export function moveDesk(state,action){
 const transitions={
  quoted:{reserve:'held'},held:{timeout:'uncertain',cancel:'cancelled'},
  uncertain:{reconcile:'paid'},paid:{issue:'ticketed'},ticketed:{accept:'checked'},
  checked:{delay:'delayed'},delayed:{transfer:'referred'},referred:{ack:'closed'}
 }
 const map=transitions[state]
 return map&&Object.hasOwn(map,action)?map[action]:null
}
const notices={
 quoted:'Two travellers × 140 credits, plus 12 each and one shared transfer of 30. Hold the quote for this fictional party.',
 held:'Two seats are held. Simulate a payment timeout or cancel before payment.',
 uncertain:'The payment page timed out. Look up the existing transaction before another charge.',
 paid:'Reconciliation found one settled payment of 334 credits. Issue the simulated ticket.',
 ticketed:'Both travellers are present. The training desk has already verified their details.',
 checked:'Both travellers are checked in. Open the new disruption notice.',
 delayed:'The rail transfer will be missed. Refer the case for a revised connection.',
 referred:'The transfer desk offers the 17:30 rail service. The fictional party accepts. Record the handover.',
 closed:'Transfer accepted. The original payment was reconciled once. No real booking was made.',
 cancelled:'The hold was released before payment.'
}
function desk(root){
 let state='quoted',trail=[state]
 root.innerHTML='<h2>Reservation to transfer</h2><p>Practice record · R7 / AX21 / rail connection · No supplier connection</p><article><h3 id="deskStage"></h3><p id="deskBrief"></p><div class="row" id="deskActions"></div><p role="status" id="deskFeedback"></p><ol id="trail"></ol><button id="deskReset">New practice record</button></article>'
 const at=id=>root.querySelector('#'+id)
 const actions={reserve:'Hold seats',timeout:'Attempt payment',cancel:'Release hold',reconcile:'Check settlement',issue:'Issue ticket',accept:'Check in',delay:'Read delay notice',transfer:'Refer to transfers',ack:'Confirm handover'}
 function paint(){
  at('deskStage').textContent='R7 • '+state.toUpperCase()
  at('deskBrief').textContent=notices[state]
  at('trail').replaceChildren(...trail.map(x=>Object.assign(document.createElement('li'),{textContent:x})))
  at('deskActions').replaceChildren()
  if(['closed','cancelled'].includes(state))return
  for(const [key,name] of Object.entries(actions)){
   const b=Object.assign(document.createElement('button'),{textContent:name})
   b.onclick=()=>{
    const next=moveDesk(state,key)
    if(!next){at('deskFeedback').textContent='No change. Check the current record and resolve the open action first.';return}
    state=next;trail.push(state);paint();at('deskFeedback').textContent=notices[state]
   }
   at('deskActions').append(b)
  }
 }
 at('deskReset').onclick=()=>desk(root)
 paint()
}
function save(data){
 const a=document.createElement('a')
 a.download=data.course+'-practice.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
export function parseEvidence(e){
 const i=cases.findIndex((_,idx)=>ids(idx)===e?.course)
 if(i<0||e.schema!=='academy-lab-practice-v1'||!Number.isSafeInteger(e.value)||typeof e.note!=='string'||
   e.note.trim().length<20||e.note.length>640||!variant(i,0).choices.includes(e.choice))throw Error('Invalid exercise')
 return {schema:e.schema,course:ids(i),value:e.value,choice:e.choice,note:e.note}
}
function review(root){
 root.innerHTML='<h2>Review a practice record</h2><p>Offline coaching only. Verify the original work with the learner before recording any formal observation. Files stay on this device.</p><input aria-label="Practice JSON" type="file" accept=".json"><div id="preview" aria-live="polite"></div>'
 const output=root.querySelector('#preview')
 let request=0
 root.querySelector('input').onchange=async e=>{
  const current=++request
  output.replaceChildren()
  try{
   const file=e.target.files[0]
   if(!file||file.size>8192)throw Error()
   const data=parseEvidence(JSON.parse(await file.text()))
   if(request!==current)return
   const id=Number(data.course.slice(3))-1
   output.innerHTML='<article><h3></h3><p></p><blockquote></blockquote><form>'+rubric.map((t,i)=>'<label>'+t+' <select name="mark'+i+'" required><option value="">Choose</option><option value="0">0 · Missing</option><option value="1">1 · Prompted</option><option value="2">2 · Independent</option></select></label><br>').join('')+'<label>Feedback and next action<textarea required maxlength="640"></textarea></label><button>Download coaching notes</button></form></article>'
   output.querySelector('h3').textContent=data.course+' · '+courses[id][1]
   output.querySelector('p').textContent='Submitted '+data.value+' • '+data.choice+' • Recalculated practice '+grade(id,data.value,data.choice)+'/2'
   output.querySelector('blockquote').textContent=data.note
   output.querySelector('form').onsubmit=ev=>{
    ev.preventDefault()
    const marks=Array.from(output.querySelectorAll('select'),x=>Number(x.value))
    save({schema:'unsigned-coaching-notes-v1',course:data.course,practice:data,rubric,marks,score:marks.reduce((a,b)=>a+b),maximum:8,feedback:output.querySelector('textarea').value})
   }
  }catch{if(current===request)output.textContent='Select an original practice JSON file under 8 KB.'}
 }
}
function planner(root){
 root.innerHTML='<h2>Lesson studio</h2><p>Prepare a local teaching brief. Use fictional records only. Print or save a PDF for academic review.</p><label>Course <select id="planCourse">'+courses.map((c,i)=>'<option value="'+i+'">'+c[1]+'</option>').join('')+'</select></label><div id="plan"></div>'
 const select=root.querySelector('select'),panel=root.querySelector('#plan')
 select.onchange=()=>{
  const i=Number(select.value),task=variant(i,0)
  panel.innerHTML='<article><h3>'+task.title+'</h3><p>10 min • Brief the group. 20 min • Demonstrate a case. 20 min • Pair exercise. 10 min • Feedback.</p><label>Topic <select>'+lessons[i].map(x=>'<option>'+x[0]+'</option>').join('')+'</select></label><p id="objective"></p><p>'+task.brief+' '+task.question+'</p><label>Local teaching prompt<textarea maxlength="600"></textarea></label><h3>Observation checklist</h3>'+rubric.map(x=>'<p>□ '+x+'</p>').join('')+'<p id="printPrompt"></p><div class="row"><a href="#10/'+i+'">Open lab</a><button id="printBrief">Print lesson</button></div></article>'
  const topic=panel.querySelector('select')
  topic.onchange=()=>{panel.querySelector('#objective').textContent=lessons[i][topic.selectedIndex].slice(1).join(' ')}
  topic.onchange()
  panel.querySelector('#printBrief').onclick=()=>{panel.querySelector('#printPrompt').textContent=panel.querySelector('textarea').value;window.print()}
 }
 select.onchange()
}
export function lab(root){
 const key=location.hash.split('/')[1]
 root.innerHTML='<div class="row labnav"><a href="#10">All labs</a><a href="#10/desk">Booking desk</a><a href="#10/plan">Lesson studio</a><a href="#10/review">Review practice</a></div><div id="bench"></div>'
 const bench=root.querySelector('#bench')
 if(key==='desk')return desk(bench)
 if(key==='plan')return planner(bench)
 if(key==='review')return review(bench)
 const id=Number(key)
 if(!Number.isInteger(id)||!cases[id]){
  bench.innerHTML='<h2>Practice labs</h2><p>Work a case, respond to a change and write a handover. Practice is independent and uses fictional data. Nothing is sent automatically.</p><div class="grid">'+cases.map(([name],i)=>'<article><small>'+ids(i)+' / '+courses[i][0]+'</small><h3>'+name+'</h3><p>'+courses[i][1]+'</p><a href="#10/'+i+'">Start exercise →</a></article>').join('')+'</div>'
  return
 }
 let round=0
 function start(){
  const task=variant(id,round++)
  bench.innerHTML='<div class="row"><small>'+ids(id)+' • '+courses[id][1]+'</small><a href="#9/'+id+'">Study and mock exam</a></div><h2>'+task.title+'</h2><article><small>01 / Review the case</small><p>'+task.brief+'</p><form id="calc"><label>'+task.question+' <input required type="number" min="0" max="999999" step="1"></label> <button>Read update</button></form><div id="update" aria-live="polite"></div></article><p>Fictional training only. Do not enter real names, payment information or operational data.</p>'+([14,15].includes(id)?'<a href="https://dispatchdeck.co.uk/academy" referrerpolicy="no-referrer">Continue separately in DispatchDeck ↗</a>':'')
  notebook(bench,id)
  const form=bench.querySelector('#calc'),out=bench.querySelector('#update')
  form.onsubmit=e=>{
   e.preventDefault()
   const value=form.querySelector('input').valueAsNumber
   form.replaceWith(Object.assign(document.createElement('p'),{textContent:'Your calculation • '+value}))
   out.innerHTML='<form id="decision"><fieldset><legend>02 / '+task.update+'</legend>'+task.choices.map((x,i)=>'<label><input type="radio" required name="choice" value="'+i+'"> '+x+'</label>').join('')+'</fieldset><label>03 / Handover • Explain why, who takes ownership and when to check again<textarea required minlength="20" maxlength="640" rows="4"></textarea></label><button>Review decision</button></form>'
   out.querySelector('input').focus()
   out.querySelector('form').onsubmit=ev=>{
    ev.preventDefault()
    const note=out.querySelector('textarea').value.trim()
    if(note.length<20){out.querySelector('textarea').focus();return}
    const choice=task.choices[out.querySelector(':checked').value]
    const record=parseEvidence({schema:'academy-lab-practice-v1',course:ids(id),value,choice,note})
    const score=grade(id,value,choice)

    out.innerHTML='<h3>Practice • '+score+'/2</h3><p>Expected figure • '+task.answer+'</p><p>'+task.correct+'. '+task.reason+'</p><p>Handover for discussion • Ungraded</p><blockquote></blockquote><div class="row"><button id="record">Download practice</button><button id="again">Repeat</button><a href="#10/review">Review file</a></div>'
    out.querySelector('blockquote').textContent=note
    out.querySelector('#record').onclick=()=>save(record)
    out.querySelector('#again').onclick=start
   }
  }
 }
 start()
}
