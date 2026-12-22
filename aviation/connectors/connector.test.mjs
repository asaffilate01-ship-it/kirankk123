import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID as id } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { fixture, send, api } from './fixture.mjs'
import { handler, deliver } from './api.mjs'
import { seal } from './protocol.mjs'
import { homes } from './platforms.mjs'
import catalogue from './catalogue.json' with {type:'json'}

const get=e=>JSON.parse(Buffer.from(e.payload,'base64url')).event
function prepare(x){
  const ref=x.candidate()
  x.to.submit('learner',ref)
  x.to.review('tutor',ref,x.decision(ref))
  return x.to.next().envelope
}
test('frozen registry covers the merged 29 routes, 180 topics and four special routes',()=>{
  assert.equal(new Set(catalogue.courses.map(c=>c.courseId)).size,29)
  assert.deepEqual(catalogue.courses.map(c=>c.route),Array.from({length:29},(_,i)=>i))
  assert.equal(catalogue.courses.reduce((n,c)=>n+c.topics,0),180)
  for(const [flag,routes] of [['ground',[0,8]],['dispatch',[14,15]]])
    assert.deepEqual(catalogue.courses.filter(c=>c[flag]).map(c=>c.route),routes)
})
for(const h of Object.keys(homes)){
  test(h+' signed link, local launch, progress, observed ground exercise and withdrawal',async t=>{
    const x=fixture(t,h)
    assert.equal((await api(x.to,'launch')).status,403)
    assert.equal((await api(x.from,'link')).status,200)
    assert.equal(await send(x.from,x.to),'accepted')
    const launch=await (await api(x.to,'launch')).json()
    assert.equal(launch.result.path,'/aviation.html?country='+homes[h]+'#9/8')
    assert.equal((await api(x.to,'progress',{count:2})).status,200)
    await send(x.to,x.from)
    const attemptRef=x.candidate('ground',12)
    assert.equal((await api(x.to,'submit',{attemptRef})).status,200)
    assert.equal(x.to.next(),null)
    const decision=x.decision(attemptRef,[2,1,2,2,1])
    assert.equal((await api(x.to,'review',{attemptRef,decision},'tutor')).status,200)
    await send(x.to,x.from)
    const list=(await (await api(x.from,'receiptList')).json()).result
    assert.equal(list[0].data.source,'self-reported')
    assert.equal(list[1].data.purpose,'formative-only')
    assert.equal(list[1].data.score,8)
    assert.equal(list[1].data.maximum,10)
    assert.doesNotMatch(JSON.stringify(list),/same-local-id|T01|officialGrade|observationRef|document|email/)
    x.from.withdraw('learner')
    await send(x.from,x.to)
    assert.throws(()=>x.to.launch('learner'))
    assert.throws(()=>x.from.receiptList('learner'))
  })
  test(h+' rejects wrong local enrolment before creating any event',t=>{
    const x=fixture(t,h)
    x.host.enrolment={}
    assert.throws(()=>x.from.link('learner'))
    assert.equal(x.from.reconcile().length,0)
  })
}
test('same region and identical local codes remain institution-scoped in one Academy store',async t=>{
  const a=fixture(t,'skillfinch'), b=fixture(t,'aldermere','AV-009',':memory:',a.academy)
  const c=fixture(t,'skillfinch','AV-009',':memory:',a.academy)
  await a.start(); await b.start(); await c.start()
  const message=prepare(a)
  for(const x of [b,c]){
    assert.throws(()=>x.from.accept(message))
    assert.equal(x.from.receiptList('learner').length,0)
    x.hub.sessions.learner.tenant=a.ac.academyTenant
    assert.throws(()=>x.to.launch('learner'))
    assert.throws(()=>x.to.review('tutor',get(message).data.attemptRef,{}))
  }
})
test('fails closed for disabled key, policy, membership, consent, agreement and expired session',async t=>{
  const x=fixture(t);await x.start()
  for(const [o,k,v] of [[x.hub,'enabled',false],[x.hub,'active',false],[x.hub.key,'enabled',false],
    [x.hub,'agreementUntil',0],[x.hub.consent,'granted',false],[x.hub.consent,'expires',0],
    [x.hub.consent,'courseId','AV-001'],[x.hub.consent,'purpose','marketing'],[x.hub.learner,'enabled',false],
    [x.hub.learner,'code','new'],[x.hub.sessions.learner,'expires',0],[x.hub.sessions.learner,'verified',false]]){
    const old=o[k];o[k]=v;assert.throws(()=>x.to.launch('learner'));o[k]=old
  }
  assert.throws(()=>x.to.launch('unknown'))
})
test('review needs assigned active tutor with AAL2, unchanged evidence and exact observation',async t=>{
  const x=fixture(t);await x.start()
  const a=x.candidate();x.to.submit('learner',a)
  const d=x.decision(a), review=()=>x.to.review('tutor',a,d)
  assert.throws(()=>x.to.review('learner',a,d))
  for(const [o,k,v] of [[x.hub.sessions.tutor,'aal','aal1'],[x.hub.tutor,'enabled',false],
    [x.hub,'assignedTutor',id()],[x.hub.tutor,'tenant',id()],[x.evidence.get(a),'digest','0'.repeat(64)],
    [d,'observationRef',id()],[d,'marks',[2,2,2,2]]]){
    const old=o[k];o[k]=v;assert.throws(review);o[k]=old
  }
  for(const marks of [[2,2,0,2],[3,1,2,2],[1],[1.2,2,1,1]])
    assert.throws(()=>x.to.review('tutor',a,x.decision(a,marks)))
  assert.throws(()=>x.to.review('tutor',a,x.decision(a,undefined,'approve',true)))
  assert.equal(x.to.next(),null);review();assert.throws(review)
  x.hub.reviewActive=()=>false;assert.throws(()=>x.to.next())
})
test('revision stays local, with a new attempt required for further review',async t=>{
  const x=fixture(t);await x.start()
  const a=x.candidate();x.to.submit('learner',a)
  assert.equal(x.to.review('tutor',a,x.decision(a,[0,1,1,1],'revise')),'revision-requested')
  assert.throws(()=>x.to.submit('learner',a))
  assert.equal(x.to.next(),null);prepare(x)
})
test('observed mock uses actual course maximum and rejects client score and wrong range',async t=>{
  const x=fixture(t,'unipathway','AV-011');await x.start()
  const a=x.candidate('observed-mock')
  assert.equal((await api(x.to,'submit',{attemptRef:a,score:80})).status,403)
  x.to.submit('learner',a)
  assert.throws(()=>x.to.review('tutor',a,x.decision(a,[81])))
  x.to.review('tutor',a,x.decision(a,[0]))
  assert.equal(get(x.to.next().envelope).data.maximum,80)
})
test('rejects unexpected fields, altered signatures, wrong audience, stale and future receipts',async t=>{
  const x=fixture(t);await x.start();const env=prepare(x),e=get(env)
  const reject=m=>assert.throws(()=>x.from.accept(m))
  reject({...env,signature:(env.signature[0]==='a'?'b':'a')+env.signature.slice(1)})
  reject({...env,other:1})
  for(const change of [{audience:'skillfinch'},{issuer:'dispatchdeck'},{tenantRef:id()},{region:'UK'},
    {assignmentRef:id()},{subjectRef:id()},{courseId:'AV-014'},{consentRef:id()},{catalogue:'future'},
    {data:{...e.data,grade:'pass'}},{data:{...e.data,score:100}},{data:{...e.data,review:'pending'}}])
    reject(seal({...e,...change},x.hub.signing,x.clock()))
  reject(seal(e,x.hub.signing,x.clock()+31))
  x.host.key.enabled=false;reject(env);x.host.key.enabled=true
  x.hub.signing.enabled=false;assert.throws(()=>x.to.next());x.hub.signing.enabled=true
  x.advance(300);reject(env)
  assert.equal(await send(x.to,x.from),'accepted')
  assert.throws(()=>x.from.accept(seal({...e,eventId:id()},x.hub.signing,x.clock())))
})
test('persisted replay suppression, retry after lost acknowledgement and event conflict',async t=>{
  const dir=mkdtempSync(tmpdir()+'/aviation-')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const x=fixture(t,'skillfinch','AV-001',dir+'/home.db')
  await x.start();const env=prepare(x)
  assert.equal(x.from.accept(env),'accepted')
  x.reopen();x.advance(305)
  assert.equal(await send(x.to,x.from),'duplicate')
  const e=get(env);e.data.score=6
  assert.throws(()=>x.from.accept(seal(e,x.hub.signing,x.clock())))
  assert.equal(x.from.receiptList('learner').length,1)
  assert.equal(await send(x.to,x.from),'idle')
})
test('consent withdrawal cancels queued work, blocks late delivery and cannot reopen a pair',async t=>{
  const x=fixture(t);x.from.link('learner');const old=x.from.next().envelope
  await send(x.from,x.to)
  const env=prepare(x)
  x.host.consent.granted=false;x.hub.consent.granted=false
  assert.throws(()=>x.from.accept(env));assert.throws(()=>x.to.next())
  x.from.withdraw('learner');await send(x.from,x.to)
  x.hub.consent.granted=true;x.host.consent.granted=true
  assert.equal(x.to.next(),null)
  assert.equal(x.to.accept(old),'duplicate')
  assert.throws(()=>x.to.launch('learner'));assert.throws(()=>x.from.link('learner'))
})
for(const course of ['AV-015','AV-016'])test('DispatchDeck '+course+' retains source records and returns a separately reviewed observation',async t=>{
  const x=fixture(t,'traindirekt',course);await x.start()
  const dd=x.dispatch(),a=x.candidate('simulator',0,dd)
  dd.host.consent.granted=false;assert.throws(()=>dd.from.scenario('learner',a));dd.host.consent.granted=true
  dd.from.scenario('learner',a)
  const env=dd.from.next().envelope
  assert.doesNotMatch(JSON.stringify(get(env)),/PRIVATE|response|flight|roster|score|revealed/)
  assert.throws(()=>x.to.accept(env));await send(dd.from,dd.to)
  assert.equal(x.to.next(),null)
  dd.hub.consent.granted=false
  assert.throws(()=>x.to.review('tutor',dd.localRef,x.decision(dd.localRef)))
  dd.hub.consent.granted=true
  x.to.review('tutor',dd.localRef,x.decision(dd.localRef))
  await send(x.to,x.from)
  const result=x.from.receiptList('learner')[0]
  assert.equal(result.data.activity,'simulator')
  assert.notEqual(result.data.attemptRef,a)
  assert.notEqual(result.data.evidenceDigest,get(env).data.evidenceDigest)
  assert.equal(result.subjectRef,x.p.subjectRef)
  assert.notEqual(result.subjectRef,dd.p.subjectRef)
  assert.equal(result.data.maximum,8)
})
test('no simulator mapping for non-dispatch courses, out-of-scope labs or invalid progress',async t=>{
  const x=fixture(t,'aldermere','AV-005');await x.start()
  assert.throws(()=>x.dispatch())
  assert.throws(()=>x.to.submit('learner',x.candidate('ground',1)))
  for(const n of [-1,999,'5',0.1])assert.throws(()=>x.to.progress('learner',n))
})
test('HTTP rejects untrusted claims, oversized bodies, unknown routes, redirects and malformed events',async t=>{
  const x=fixture(t)
  for(const [k,b] of [['link',{role:'learner'}],['link',{pad:'x'.repeat(6500)}],['events',{}],['accept',{}],['next',{}],['link?country=UK',{}]]){
    const r=await api(x.from,k,b);assert.ok(r.status>=400);assert.match(r.headers.get('cache-control'),/no-store/)
  }
  x.from.link('learner')
  await assert.rejects(deliver(x.from,async()=>Response.redirect('https://example.invalid')))
  assert.equal(x.from.reconcile()[0].state,'pending')
  await send(x.from,x.to)
})
test('actual HTTP loopback with an isolated server and no cookies',async t=>{
  const x=fixture(t),server=createServer(async (req,res)=>{
    const url='http://127.0.0.1'+req.url
    const r=await handler(x.to)(new Request(url,{method:req.method,headers:req.headers,body:req,duplex:'half'}))
    res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())
  })
  server.listen(0,'127.0.0.1');await once(server,'listening')
  t.after(()=>server.close())
  x.from.link('learner')
  const url='http://127.0.0.1:'+server.address().port
  assert.equal(await deliver(x.from,(path,init)=>fetch(url+path,init)),'accepted')
  assert.equal(x.to.launch('learner').courseId,'AV-009')
})
test('self-reported mock records and mismatched learner evidence never enter the review queue',async t=>{
  const x=fixture(t);await x.start()
  const a=x.candidate('observed-mock'),rec=x.evidence.get(a)
  for(const [k,v] of [['source','study'],['assignment',id()],['owner',id()],['synthetic',false],['digest','document.pdf']]){
    const old=rec[k];rec[k]=v;assert.throws(()=>x.to.submit('learner',a));rec[k]=old
  }
  assert.equal(x.to.next(),null)
})
test('simulator consent is rechecked before export and raw notes alone are never sufficient',async t=>{
  const x=fixture(t,'unipathway','AV-015');await x.start()
  const d=x.dispatch(), a=x.candidate('simulator',0,d)
  const r=x.evidence.get('dd'+a)
  r.record.revealed=false;assert.throws(()=>d.from.scenario('learner',a));r.record.revealed=true
  d.from.scenario('learner',a)
  const ok=d.hub.mapScenario
  d.hub.mapScenario=(ref,hash)=>({attemptRef:ref,digest:hash})
  await assert.rejects(send(d.from,d.to))
  d.hub.mapScenario=ok;await send(d.from,d.to)
  x.to.review('tutor',d.localRef,x.decision(d.localRef))
  d.hub.consent.granted=false
  assert.throws(()=>x.to.next())
})
test('stale delivery is held for reconciliation but a delayed withdrawal can still close access',async t=>{
  const x=fixture(t);await x.start();prepare(x)
  x.from.withdraw('learner');x.advance(86401)
  assert.throws(()=>x.to.next())
  assert.equal(await send(x.from,x.to),'accepted')
  assert.equal(x.to.next(),null)
})
test('disabled tutor prevents signing an already queued result',async t=>{
  const x=fixture(t);await x.start();prepare(x)
  x.hub.tutor.enabled=false;assert.throws(()=>x.to.next())
})
test('out of order withdrawal prevents a delayed link',async t=>{
  const x=fixture(t);x.from.link('learner')
  const early=x.from.next().envelope
  x.from.withdraw('learner')
  await send(x.from,x.to)
  assert.throws(()=>x.to.accept(early))
  assert.throws(()=>x.to.launch('learner'))
})
test('a changed evidence record after approval blocks delivery',async t=>{
  const x=fixture(t);await x.start()
  const a=get(prepare(x)).data.attemptRef
  x.evidence.get(a).digest='a'.repeat(64)
  assert.throws(()=>x.to.next())
})
test('a withdrawn simulator source cannot be sent from its queue',async t=>{
  const x=fixture(t,'skillfinch','AV-015');await x.start()
  const dd=x.dispatch(), a=x.candidate('simulator',0,dd)
  dd.from.scenario('learner',a)
  x.evidence.delete('dd'+a)
  assert.throws(()=>dd.from.next())
})
