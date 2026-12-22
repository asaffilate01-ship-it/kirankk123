import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './fixture.mjs'
import {gateway,pinnedTransport} from './runtime.mjs'
import {homes} from './platforms.mjs'
const call=(url,id,cmd,body={},user='learner')=>fetch(url+'/aviation/v1/'+cmd,{method:'POST',
 headers:{'x-academy-assignment':id,'Content-Type':'application/json',authorization:'Bearer '+user},body:JSON.stringify(body)})
async function listen(t,g){
 const s=g.listen()
 t.after(()=>s.close())
 await once(s,'listening')
 return 'http://127.0.0.1:'+s.address().port
}
for(const school of Object.keys(homes)){
 test('private network round trip • '+school,async t=>{
  const x=fixture(t,school,'AV-015')
  const d=x.dispatch(),id=x.p.assignmentRef,did=d.p.assignmentRef
  const post=(url,key)=>(path,init)=>fetch(url+path,{...init,headers:{...init.headers,'x-academy-assignment':key}})
  let homeURL,offline=true
  const academy=gateway([{assignment:id,connection:x.to,post:(...args)=>post(homeURL,id)(...args)},
   {assignment:did,connection:d.to,post:()=>{throw Error()}}])
  const url=await listen(t,academy)
  const home=gateway([{assignment:id,connection:x.from,post:(...args)=>{if(offline)throw Error();return post(url,id)(...args)}}])
  homeURL=await listen(t,home)
  const deck=gateway([{assignment:did,connection:d.from,post:post(url,did)}])
  const deckURL=await listen(t,deck)
  assert.equal((await call(homeURL,randomUUID(),'link')).status,403)
  assert.equal((await call(homeURL,id,'link')).status,200)
  assert.equal((await home.tick(0)).failed,1)
  offline=false
  assert.equal((await home.tick(500)).delayed,1)
  assert.equal((await home.tick(1000)).failed,0)
  assert.equal((await call(url,id,'launch')).status,200)
  const ref=x.candidate('simulator',0,d)
  assert.equal((await call(deckURL,did,'scenario',{attemptRef:ref})).status,200)
  assert.equal(await deck.flush(did),'accepted')
  assert.equal(await academy.flush(id),'idle')
  const decision=x.decision(d.localRef)
  assert.equal((await call(url,id,'review',{attemptRef:d.localRef,decision},'tutor')).status,200)
  assert.equal(await academy.flush(id),'accepted')
  const out=await (await call(homeURL,id,'receiptList')).json()
  assert.equal(out.result[0].data.score,7)
  assert.equal(JSON.stringify(out).includes('PRIVATE'),false)
  await call(homeURL,id,'withdraw')
  await home.flush(id)
  assert.equal((await call(url,id,'launch')).status,403)
 })
}
test('peer transport refuses plain HTTP and paths',()=>{
 for(const u of ['http://localhost','https://example.org/redirect'])assert.throws(()=>pinnedTransport(u,randomUUID()))
})

import {classroomEvidence} from './classwork.mjs'
import {variant} from '../../public/aviation/cases.mjs'
import {send} from './fixture.mjs'
test('classroom handover becomes a signed summary only after mapped review',async t=>{
 const x=fixture(t),p={...x.p,...x.ac}
 await x.start()
 const assignment={id:randomUUID(),tenant:p.academyTenant,region:p.region,learner:p.learnerUid,tutor:p.tutorUid,course:8,created_by:randomUUID()}
 const map={assignment:p.assignmentRef,classId:assignment.id,submissionRevision:3,exerciseOnly:true,attempt:randomUUID(),observation:randomUUID()}
 const history=[
  ['assigned',assignment.created_by,{}],
  ['accepted',assignment.learner,{purpose:'institutional-practice-only'}],
  ['submitted',assignment.learner,{value:20,choice:variant(8,0).correct,note:'Private local fictional handover'}],
  ['reviewed',assignment.tutor,{marks:[1,2,2,2],feedback:'Tutor private note',purpose:'formative-only'}]
 ].map(([status,actor,payload],i)=>({assignment:assignment.id,revision:i+1,status,actor,payload}))
 const build=()=>classroomEvidence(p,assignment,history,map)
 assert.throws(()=>classroomEvidence(p,assignment,history.slice(0,3),map))
 assert.throws(()=>classroomEvidence(p,{...assignment,tenant:randomUUID()},history,map))
 const trusted=build()
 x.hub.evidence=trusted.evidence
 x.hub.observed=trusted.observed
 x.to.submit('learner',map.attempt)
 assert.throws(()=>x.to.review('tutor',map.attempt,{...trusted.decision,marks:[2,2,2,2]}))
 x.to.review('tutor',map.attempt,trusted.decision)
 await send(x.to,x.from)
 const results=x.from.receiptList('learner')
 assert.equal(results[0].data.score,7)
 assert.doesNotMatch(JSON.stringify(results),/private|handover/i)
 history.push({assignment:assignment.id,revision:5,status:'withdrawn',actor:assignment.learner})
 assert.throws(build)
})
