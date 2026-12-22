export function totals(days){
 const checked=days.filter(d=>d.state==='check'&&d.recent)
 return [checked.length,...['dom','intl'].map(k=>checked.reduce((n,d)=>n+d[k],0))]
}
export function dispatchLog(root,entry,role,request){
 const ref=entry.ref
 const read=()=>request({op:'read',ref})
 let busy=false
 const proof='<label>Evidence reference <input required name="proof" pattern="[A-Za-z0-9_\\-]{3,48}"></label>'
 const attest='<label><input required type="checkbox" name="verified"> I checked the signed source records. No simulator or shadowing credit.</label>'
 async function refresh(payload){
  if(busy)return
  busy=true
  root.inert=true
  try{
   if(payload)await request({...payload,ref})
   const data=await read()
   const [days,dom,intl]=totals(data.days)
   const editable=entry.state==='cleared'
   root.innerHTML=`<article class="journal"><small>PAKISTAN • INTERNAL OJT REVIEW</small><h3>Dispatch record</h3>
   <p>${ref}</p><p>${editable&&data.valid?'Recording enabled':'Recording paused or awaiting clearance'} · As of ${data.today} in Pakistan</p>
   <strong>${days}/90 days · ${dom}/5 domestic · ${intl}/5 international</strong>
   <p>Checked duties in the six months before today. Planning figures only. The approved centre retains signed CAAF-075-LCXX records. General placement closure grants no credit. Use opaque references only.</p></article>`
   const card=root.firstChild
   const form=(op,title,html,date)=>{
    const f=document.createElement('form')
    f.innerHTML=html+proof+'<button>'+title+'</button>'
    f.onsubmit=e=>{
     e.preventDefault()
     const fields=Object.fromEntries(new FormData(f))
     refresh({...fields,verified:fields.verified==='on',date:date||fields.date,op,revision:data.revision})
    }
    card.append(f)
   }
   if(data.config){
    const p=document.createElement('p')
    p.textContent='Latest control record · '+Object.values(data.config).join(' · ')
    card.append(p)
   }
   if(editable&&role==='coordinator'){
    form('setup','Record permission',`<h3>Check written PCAA permission</h3>
      <label>Centre and OJT authority reference <input required name="centre" maxlength="48"></label>
      <label>Supervisor credential reference <input required name="supervisor" maxlength="48"></label>
      <label>Start <input type="date" required name="start" min="${data.today}"></label>
      <label>Last authorised day <input type="date" required name="until" min="${data.today}"></label>${attest}`)
    if(data.start)form('pause','Pause recording','')
   }
   if(editable&&role==='employer'&&data.valid)form('submit','Submit supervised day',`
    <label>Duty date <input required type="date" min="${data.start}" max="${data.today}" name="date"></label>
    <label>Domestic <input type="number" min="0" max="99" name="dom" required></label>
    <label>International <input type="number" min="0" max="99" name="intl" required></label>${attest}`)
   for(const d of data.days){
    const p=document.createElement('p')
    p.textContent=[d.date,{check:'Checked',submit:'Awaiting review',return:'Returned'}[d.state],d.dom+' domestic',d.intl+' international',d.proof].filter(Boolean).join(' · ')
    card.append(p)
    if(editable&&role==='reviewer'&&d.state!=='return'){
     if(d.state==='submit'&&data.valid)form('check','Confirm '+d.date,'',d.date)
     form('return','Return '+d.date,'',d.date)
    }
   }
  }catch{
   root.innerHTML='<p role="status">Dispatch record unavailable or change unconfirmed. Check access, dates and evidence before retrying.</p><button>Reload log</button>'
   root.querySelector('button').onclick=()=>refresh()
  }finally{root.inert=false;busy=false}
 }
 refresh()
}
