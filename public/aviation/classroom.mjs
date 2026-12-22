import {courses} from './data.mjs'
import {parseEvidence} from './lab.mjs'
import {variant} from './cases.mjs'

function element(tag,text){
 const item=document.createElement(tag)
 item.textContent=text
 return item
}
export function classroom(root,role,request){
 const heading=element('h2','Classroom assignments'),message=element('p','Loading assignments…')
 message.setAttribute('role','status')
 const panel=element('div','')
 root.replaceChildren(heading,message,panel)
 let busy=false
 async function refresh(operation){
  if(busy)return
  busy=true
  panel.inert=true
  try{
   if(operation)await request(operation)
   const rows=await request({op:'list'})
   if(!root.isConnected)return
   if(!Array.isArray(rows))throw Error()
   panel.replaceChildren()
   message.textContent=rows.length+' records • Institution only. No automatic transfers or qualification credit.'
   if(role==='coordinator'){
    const form=element('form','')
    form.innerHTML='<h3>Assign a practice lab</h3><label>Course <select name="course"></select></label><label>Learner code <input name="learner" required pattern="[A-Za-z0-9_\\-]{2,48}"></label><label>Tutor code <input name="tutor" required pattern="[A-Za-z0-9_\\-]{2,48}"></label><button>Assign</button>'
    courses.forEach(([,name],i)=>form.querySelector('select').add(new Option(name,i)))
    form.onsubmit=e=>{e.preventDefault();refresh({op:'assign',...Object.fromEntries(new FormData(form))})}
    panel.append(form)
   }
   for(const row of rows)render(row)
  }catch{
   panel.replaceChildren()
   message.textContent=operation?'Change could not be confirmed. Refresh to check the latest revision.':'Classroom unavailable. Check service configuration and account permissions.'
   const retry=element('button','Refresh classroom')
   retry.onclick=()=>refresh()
   panel.append(retry)
  }finally{busy=false;panel.inert=false}
 }
 function render({id,course,learner,tutor,log}){
  const item=element('article',''),last=log.at(-1),status=last.status
  const change=(op,data={})=>refresh({id,revision:last.revision,op,...data})
  item.append(element('small',learner+' • Tutor '+tutor+' • '+status),element('h3',courses[course][1]))
  const history=element('details','')
  history.append(element('summary','Revision history'))
  for(const event of log){
   const {note,choice,value,marks,feedback}=event.payload
   history.append(element('p',event.revision+' · '+event.status+' · '+new Date(event.time).toISOString()))
   if(note)history.append(element('p',[value,choice,note].join(' · ')))
   if(feedback)history.append(element('p',marks.join(' + ')+' / 8 · '+feedback))
  }
  history.open=role==='tutor'||role==='reviewer'||['revision','reviewed'].includes(status)
  item.append(history)
  if(role==='learner'&&status!=='withdrawn'){
   if(status==='assigned'){
    const consent=element('button','Accept internal practice')
    item.append(element('p','Your assigned tutor can read submissions. A reviewer can see reviewed work. The coordinator sees status. Withdrawal ends future tutor and reviewer access. Audit records remain.'),consent)
    consent.onclick=()=>change('accept',{consent:true})
   }
   if(['accepted','revision'].includes(status)){
    const link=element('a','Complete the lab in a separate tab and download the practice file ↗')
    link.href='#10/'+course
    link.target='_blank';link.rel='noopener noreferrer'
    const form=element('form','')
    form.innerHTML='<label>Fictional practice file <input type="file" required accept=".json"></label><p role="status"></p><button>Submit to tutor</button>'
    form.onsubmit=async e=>{
     e.preventDefault()
     try{
      const file=form.querySelector('input').files[0]
      if(!file||file.size>8192)throw Error()
      const data=parseEvidence(JSON.parse(await file.text()))
      if(Number(data.course.slice(3))!==course+1||!root.isConnected)throw Error()
      change('submit',{note:data.note,choice:data.choice,value:data.value})
     }catch{form.querySelector('p').textContent='Choose an original file for this course, up to 8 KB.'}
    }
    item.append(link,form)
   }
   const withdraw=element('button','Withdraw')
   withdraw.onclick=()=>{if(confirm('Withdraw and end tutor and reviewer access?'))change('withdraw')}
   item.append(withdraw)
  }
  if(role==='tutor'&&status==='submitted'){
   const form=element('form',''),task=variant(course,0)
   form.innerHTML='<p>Verify the learner’s own work. Award 0 for missing, 1 for prompted and 2 for independent evidence. A zero requires revision.</p>'+
     ['Calculation','Reasoning','Handover','Ownership'].map(label=>'<label>'+label+' <select name="mark" required><option value="">Mark</option><option>0</option><option>1</option><option>2</option></select></label>').join('')+
     '<label>Feedback<textarea required minlength="8" maxlength="640"></textarea></label><button value="revision">Request revision</button> <button value="reviewed">Record formative review</button>'
   item.append(element('p','Model • '+task.answer+' • '+task.correct),form)
   form.onsubmit=e=>{
    e.preventDefault()
    const marks=new FormData(form).getAll('mark').map(Number)
    if(!e.submitter||e.submitter.value==='reviewed'&&marks.includes(0))return
    change('mark',{decision:e.submitter.value,marks,feedback:form.querySelector('textarea').value})
   }
  }
  panel.append(item)
 }
 return refresh()
}
