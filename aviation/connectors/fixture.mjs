// Synthetic host ports. Never use these resolvers, role tokens or keys for real accounts.
import { generateKeyPairSync, randomUUID as id } from 'node:crypto'
import { createNode } from './connector.mjs'
import { version, homes } from './platforms.mjs'
import { binding, digest } from './protocol.mjs'
import { handler, deliver, prefix } from './api.mjs'

export const postTo=c=>(path,init)=>handler(c)(new Request('http://localhost'+path,init))
export const send=(a,b)=>deliver(a,postTo(b))
export function api(c,name,body={},token='learner'){
  return postTo(c)(prefix+name,{method:'POST',headers:{'content-type':'application/json',
    authorization:'Bearer '+token},body:JSON.stringify(body)})
}

export function fixture(t,home='unipathway',courseId='AV-009',file=':memory:',shared,tenant=id()){
  let now=1800000000
  const clock=()=>now
  let school=createNode(home,file,clock)
  const academy=shared??createNode('academy',':memory:',clock)
  const simulator=createNode('dispatchdeck',':memory:',clock)
  t.after(()=>{school.close(); if(!shared)academy.close();simulator.close()})
  const local={institution:id(),learner:'same-local-id',programme:id(),enrolment:id(),
    activeStatuses:['active'],learnerRole:'learner'}
  const native={
    unipathway:{tenant_id:local.institution,student_id:local.learner,programme_id:local.programme,
      id:local.enrolment,status:'active'},
    skillfinch:{organisation_id:local.institution,user_id:local.learner,course_id:local.programme,
      id:local.enrolment,status:'assigned'},
    aldermere:{cohort:{institution:local.institution,programme:local.programme,id:local.enrolment,closed:false},
      member:{cohort:local.enrolment,person:local.learner,active:true,role:'learner'}}
  }
  const edge=peer=>({home,peer,region:homes[home],courseId,catalogue:version,
    assignmentRef:id(),subjectRef:id(),tenantRef:id(),consentRef:id()})
  const base=edge(home)
  const ac={academyTenant:tenant,learnerUid:id(),tutorUid:id(),learnerCode:'L01',tutorCode:'T01'}
  ac.local={institution:tenant,learner:ac.learnerUid}
  const keys=(p,from,to)=>{
    const {publicKey,privateKey}=generateKeyPairSync('ed25519')
    const info={enabled:true,id:id(),tenantRef:p.tenantRef,from,to,region:p.region,validFrom:now-1,validUntil:now+200000}
    return [{...info,privateKey},{...info,publicKey}]
  }
  const evidence=new Map(), observations=new Map()
  function connect(p,left,localMap){
    const [toAcademy,fromPeer]=keys(p,p.peer,'academy')
    const [toPeer,fromAcademy]=keys(p,'academy',p.peer)
    const sessions=(map)=>Object.fromEntries(['learner','tutor'].map(role=>[role,{
      verified:true,role,tenant:map.institution,region:p.region,assignmentRef:p.assignmentRef,
      uid:role==='learner'?map.learner:ac.tutorUid,aal:role==='learner'?'aal1':'aal2',expires:now+200000
    }]))
    const common=()=>({enabled:true,active:true,agreementUntil:now+200000,
      consent:{...binding(p),home,peer:p.peer,granted:true,expires:now+200000,
        purpose:p.peer===home?'formative-exchange':'simulator-summary'}})
    const host={...common(),sessions:sessions(localMap),key:fromAcademy,signing:toAcademy,
      enrolment:native[home]??native.unipathway,evidence:k=>evidence.get('dd'+k)}
    const member=kind=>({kind,enabled:true,region:p.region,uid:ac[kind+'Uid'],code:ac[kind+'Code'],tenant})
    const hub={...common(),key:fromPeer,signing:toPeer,sessions:sessions(ac.local),
      learner:member('learner'),tutor:member('tutor'),assignedTutor:ac.tutorUid,parentActive:true,
      reviewActive:()=>true,simulatorActive:()=>true,evidence:k=>evidence.get(k),
      observed:(ref,attempt,hash,uid,d)=>observations.get(ref)===JSON.stringify([attempt,hash,uid,d])}
    const resolve=r=>token=>({...r,session:Object.hasOwn(r.sessions,token)?r.sessions[token]:null})
    const attach=n=>n.attach({...p,local:localMap},resolve(host))
    const pair={host,hub,from:attach(left),to:academy.attach({...p,...ac},resolve(hub)),p,attach}
    return pair
  }
  const pair=connect(base,school,local)
  function dispatch(){
    const dp={...edge('dispatchdeck'),academyAssignment:base.assignmentRef}
    const d=connect(dp,simulator,{institution:id(),learner:id()})
    d.hub.parentActive=pair.hub.consent.granted
    d.hub.mapScenario=(ref,hash,parent)=>{
      const src=evidence.get('dd'+ref)
      if(src?.digest===hash && parent===base.assignmentRef) return src.alias
    }
    pair.hub.simulatorActive=origin=>origin===dp.assignmentRef && d.hub.consent.granted &&
      d.hub.consent.expires>now && d.hub.active
    return d
  }
  function candidate(activity='practical',week=0,dd){
    const ref=id(), hash=digest('synthetic evidence '+ref)
    const a={activity,week,source:dd?"simulator-observation":"controlled-exercise",owner:ac.learnerUid,assignment:base.assignmentRef,synthetic:true,
      digest:hash,origin:dd?.p.assignmentRef??base.assignmentRef}
    evidence.set(ref,a)
    if(dd){
      const alias=id()
      const localDigest=digest('private Academy commitment '+alias)
      dd.localRef=alias
      evidence.set(alias,{...a,digest:localDigest})
      evidence.delete(ref)
      evidence.set('dd'+ref,{owner:dd.host.sessions.learner.uid,assignment:dd.p.assignmentRef,
        alias:{attemptRef:alias,digest:localDigest},
        synthetic:true,digest:hash,record:{at:now,response:'PRIVATE simulator notes',revealed:true}})
    }
    return ref
  }
  function decision(ref,marks=[2,2,1,2],outcome='approve',repeat=false){
    const d={marks,outcome,observationRef:id(),repeat}
    observations.set(d.observationRef,JSON.stringify([ref,evidence.get(ref).digest,ac.tutorUid,d]))
    return d
  }
  return Object.assign(pair,{clock,academy,ac,evidence,candidate,decision,dispatch,advance:n=>{now+=n},
    async start(){pair.from.link('learner');await send(pair.from,pair.to)},
    reopen(){school.close(); school=createNode(home,file,clock);pair.from=pair.attach(school)}})
}
