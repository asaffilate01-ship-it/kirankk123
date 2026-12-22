// Offline reference implementation. One private SQLite file per independent system.
// None of these functions register public routes or load credentials.
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { checkEnrolment, homes, requireThat as must, sameKeys, uuid, scenarioSummary, course } from './platforms.mjs'
import { binding, digest, schema, validatePair, validateEvent, seal, open } from './protocol.mjs'

export function createNode(system, file, clock=()=>Math.floor(Date.now()/1000)) {
  must(system==='academy'||system==='dispatchdeck'||Object.hasOwn(homes,system))
  const db=new DatabaseSync(file)
  db.exec(`
    PRAGMA busy_timeout=2500;
    CREATE TABLE IF NOT EXISTS identity(system TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS pairs(id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, context TEXT NOT NULL,
      linked INTEGER DEFAULT 0, withdrawn INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY, pair TEXT NOT NULL REFERENCES pairs(id),
      direction TEXT, kind TEXT, attempt TEXT, body TEXT, proof TEXT, state TEXT, tries INTEGER DEFAULT 0,
      UNIQUE(pair, direction, kind, attempt));
    CREATE TABLE IF NOT EXISTS evidence(pair TEXT, attempt TEXT, body TEXT, state TEXT,
      review TEXT, PRIMARY KEY(pair,attempt));
    CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY, pair TEXT, action TEXT,
      ref TEXT, stamp INTEGER);`)
  const one=(sql,...args)=>db.prepare(sql).get(...args)
  const run=(sql,...args)=>db.prepare(sql).run(...args)
  run('INSERT INTO identity SELECT ? WHERE NOT EXISTS(SELECT 1 FROM identity)',system)
  must(one('SELECT system FROM identity').system===system)
  function atomic(fn){
    db.exec('BEGIN IMMEDIATE')
    try {const v=fn(); db.exec('COMMIT'); return v}
    catch {db.exec('ROLLBACK'); throw Error('Unavailable')}
  }
  function attach(mapping,resolve) {
    const p=structuredClone(mapping)
    validatePair(p)
    must(system==='academy'||system===p.peer)
    const id=p.assignmentRef, dd=p.peer==='dispatchdeck'
    const parent=dd?p.academyAssignment:id
    must(uuid(parent) && (!dd || parent!==id))
    must(typeof p.local?.institution==='string' && p.local.institution.length &&
      typeof p.local.learner==='string' && p.local.learner.length)
    if(system==='academy') must(uuid(p.academyTenant) && uuid(p.learnerUid) && uuid(p.tutorUid) &&
      p.learnerCode && p.tutorCode && p.local.learner===p.learnerUid && p.local.institution===p.academyTenant)
    const fingerprint=digest(JSON.stringify(p))
    const context=digest(JSON.stringify([p.academyTenant,p.region,p.home,p.learnerUid,p.courseId,p.learnerCode]))
    const state=()=>one('SELECT * FROM pairs WHERE id=?',id)
    atomic(()=>{
      run('INSERT OR IGNORE INTO pairs(id,fingerprint,context) VALUES(?,?,?)',id,fingerprint,context)
      must(state().fingerprint===fingerprint)
    })
    const audit=(action,ref)=>run('INSERT INTO audit(pair,action,ref,stamp) VALUES(?,?,?,?)',id,action,ref,clock())
    // This synchronous resolver is a trusted host port, never an HTTP body.
    // It must return fresh local policy, key, consent, membership and session.
    function policy(token,revoking=false) {
      const r=resolve(token)
      must(r?.enabled===true && r.key?.enabled===true && uuid(r.key.id) &&
        r.key.from===(system==='academy'?p.peer:'academy') && r.key.to===system &&
        r.key.tenantRef===p.tenantRef && r.key.region===p.region &&
        r.key.validFrom<=clock() && r.key.validUntil>clock() && r.key.publicKey?.type==='public' &&
        r.key.publicKey.asymmetricKeyType==='ed25519')
      if(revoking) return r
      must(!state().withdrawn && r.agreementUntil>clock() && r.active===true &&
        r.consent?.granted===true && r.consent.expires>clock() &&
        r.consent.purpose===(dd?'simulator-summary':'formative-exchange') &&
        Object.entries(binding(p)).every(([k,v])=>r.consent[k]===v) &&
        r.consent.peer===p.peer && r.consent.home===p.home)
      if(Object.hasOwn(homes,system)) checkEnrolment(system,p.local,r.enrolment)
      if(system==='academy'){
        const m=r.learner
        must(m?.enabled===true && m.kind==='learner' && m.code===p.learnerCode &&
          m.tenant===p.academyTenant && m.region===p.region && m.uid===p.learnerUid)
        if(dd) {
          const a=one('SELECT * FROM pairs WHERE id=?',parent)
          must(a?.linked && !a.withdrawn && r.parentActive===true &&
            context===a.context)
        }
      }
      return r
    }
    function actor(token,role,revoking=false) {
      must(typeof token==='string' && token.length>0)
      const r=policy(token,revoking), s=r.session
      must(s?.verified===true && s.expires>clock() && s.assignmentRef===id &&
        s.region===p.region && s.role===role && s.tenant===p.local.institution &&
        s.uid===(role==='tutor'?p.tutorUid:p.local.learner))
      if(system==='academy') {
        const m=role==='tutor'?r.tutor:r.learner
        must(m?.uid===s.uid && m.tenant===s.tenant && m.tenant===p.academyTenant &&
          m.region===s.region && m.kind===role && m.enabled===true)
        if(role==='tutor') must(s.aal==='aal2' && m.code===p.tutorCode &&
          p.tutorUid!==p.learnerUid && r.assignedTutor===m.uid)
      }
      return r
    }
    function linked(){must(state().linked && !state().withdrawn)}
    function put(e,direction,proof=null) {
      validateEvent(e,p)
      run('INSERT INTO events(id,pair,direction,kind,attempt,body,proof,state) VALUES(?,?,?,?,?,?,?,?)',
        e.eventId,id,direction,e.kind,e.data.attemptRef??e.kind,JSON.stringify(e),proof,direction==='in'?'accepted':'pending')
      audit(direction+'.'+e.kind,e.eventId)
    }
    function queue(kind,data) {
      const eventId=randomUUID()
      put({schema,issuer:system,audience:system==='academy'?p.peer:'academy',
        eventId,...binding(p),kind,occurredAt:clock(),data},'out')
      return eventId
    }
    function withdrawLocal(){
      run('UPDATE pairs SET withdrawn=1 WHERE id=?',id)
      run("UPDATE events SET state='cancelled' WHERE pair=? AND state='pending' AND kind!='withdraw'",id)
      run("UPDATE evidence SET state='cancelled' WHERE pair=? AND state='pending'",id)
    }
    function candidate(data) {
      must(uuid(data.attemptRef) && typeof data.evidenceDigest==='string' &&
        /^[a-f0-9]{64}$/.test(data.evidenceDigest))
      run("INSERT INTO evidence VALUES(?,?,?,'pending',NULL)",parent,data.attemptRef,JSON.stringify(data))
      audit('candidate',data.attemptRef)
    }
    function accept(envelope) {
      return atomic(()=>{
        const key=policy(null,true).key
        const e=open(envelope,key,clock())
        validateEvent(e,p)
        must(e.audience===system)
        const old=one('SELECT * FROM events WHERE id=?',e.eventId)
        if(old) {
          must(old.pair===id && old.direction==='in' && old.body===JSON.stringify(e))
          return 'duplicate'
        }
        if(e.kind==='withdraw') withdrawLocal()
        else {
          policy(null)
          if(e.kind==='link') run('UPDATE pairs SET linked=1 WHERE id=?',id)
          else if(e.kind==='scenario') {
            // A fresh Academy alias and local evidence commitment prevent the
            // two partners from receiving a common attempt ID or content hash.
            const alias=policy(null).mapScenario(e.data.attemptRef,e.data.evidenceDigest,parent)
            must(alias?.attemptRef!==e.data.attemptRef && alias?.digest!==e.data.evidenceDigest)
            candidate({attemptRef:alias.attemptRef,evidenceDigest:alias.digest,
              activity:'simulator',week:0,origin:id})
          }
          else linked()
        }
        put(e,'in',JSON.stringify(envelope))
        return 'accepted'
      })
    }
    return {
      link:token=>atomic(()=>{
        must(Object.hasOwn(homes,system))
        actor(token,'learner')
        const ref=queue('link',{})
        run('UPDATE pairs SET linked=1 WHERE id=?',id)
        return ref
      }),
      withdraw:token=>atomic(()=>{
        must(Object.hasOwn(homes,system))
        actor(token,'learner',true)
        withdrawLocal()
        return queue('withdraw',{})
      }),
      launch:token=>atomic(()=>{
        must(system==='academy'&&!dd)
        actor(token,'learner'); linked()
        audit('launch',id)
        return {courseId:p.courseId,path:'/aviation.html?country='+p.region+'#9/'+course(p.courseId).route}
      }),
      progress:(token,count)=>atomic(()=>{
        actor(token,'learner'); linked()
        return queue('progress',{attemptRef:randomUUID(),topicCount:count,source:'self-reported'})
      }),
      submit:(token,attemptRef)=>atomic(()=>{
        must(system==='academy'&&!dd && uuid(attemptRef))
        const r=actor(token,'learner'); linked()
        const a=r.evidence(attemptRef)
        must(a?.owner===p.learnerUid && a.assignment===id && a.synthetic===true && a.origin===id &&
          a.source==='controlled-exercise' &&
          ['ground','practical','observed-mock'].includes(a.activity))
        const c=course(p.courseId)
        must(a.activity==='ground'?c.ground && Number.isInteger(a.week) && a.week>=1 && a.week<=12:a.week===0)
        candidate({attemptRef,evidenceDigest:a.digest,activity:a.activity,week:a.week,origin:id})
        return 'pending'
      }),
      scenario:(token,ref)=>atomic(()=>{
        must(dd && system==='dispatchdeck' && uuid(ref))
        const e=actor(token,'learner').evidence(ref)
        must(e?.owner===p.local.learner && e.assignment===id && e.synthetic===true)
        return queue('scenario',scenarioSummary(e.record,ref,e.digest))
      }),
      review:(token,attemptRef,decision)=>atomic(()=>{
        must(system==='academy'&&!dd && uuid(attemptRef))
        const r=actor(token,'tutor'); linked()
        const row=one("SELECT * FROM evidence WHERE pair=? AND attempt=? AND state='pending'",id,attemptRef)
        must(row)
        const a=JSON.parse(row.body), current=r.evidence(attemptRef)
        must(current?.owner===p.learnerUid && current.assignment===id && current.synthetic===true &&
          current.digest===a.evidenceDigest && current.activity===a.activity && current.week===a.week &&
          current.origin===a.origin && (a.origin===id ? current.source==='controlled-exercise' :
            current.source==='simulator-observation' && r.simulatorActive(a.origin)===true))
        sameKeys(decision,['outcome','marks','observationRef','repeat'])
        const {outcome,marks,observationRef,repeat}=decision
        must(uuid(observationRef) && typeof repeat==='boolean' &&
          r.observed(observationRef,attemptRef,a.evidenceDigest,p.tutorUid,decision)===true)
        const ground=a.activity==='ground', mock=a.activity==='observed-mock'
        const maximum=mock?course(p.courseId).mock.count:ground?10:8
        must(Array.isArray(marks) && marks.length===(mock?1:maximum/2) &&
          Array.from(marks).every(x=>Number.isInteger(x) && x>=0 && x<=(mock?maximum:2)))
        must(outcome==='revise'||(outcome==='approve'&&!repeat && (mock||!marks.includes(0))))
        const reviewRef=randomUUID()
        run('UPDATE evidence SET state=?, review=? WHERE pair=? AND attempt=?',
          outcome,JSON.stringify({...decision,reviewRef,tutor:p.tutorCode,at:clock()}),id,attemptRef)
        audit(outcome,reviewRef)
        if(outcome==='revise') return 'revision-requested'
        return queue('result',{attemptRef,activity:a.activity,week:a.week,score:marks.reduce((x,y)=>x+y,0),
          maximum,reviewRef,evidenceDigest:a.evidenceDigest,review:'tutor-reviewed',purpose:'formative-only'})
      }),
      next:()=>atomic(()=>{
        const row=one("SELECT * FROM events WHERE pair=? AND state='pending' ORDER BY rowid LIMIT 1",id)
        if(!row)return null
        const r=policy(null,row.kind==='withdraw'), e=JSON.parse(row.body)
        validateEvent(e,p)
        must(e.issuer===system && e.eventId===row.id)
        if(row.kind==='scenario'){
          const src=r.evidence(row.attempt)
          must(src?.owner===p.local.learner && src.assignment===id && src.synthetic===true &&
            src.digest===e.data.evidenceDigest && src.record?.revealed===true)
        }
        if(row.kind==='result'){
          const a=JSON.parse(one('SELECT body FROM evidence WHERE pair=? AND attempt=?',id,row.attempt).body)
          const current=r.evidence(row.attempt)
          must(current?.digest===a.evidenceDigest && current.assignment===id &&
            current.owner===p.learnerUid && current.synthetic===true && current.origin===a.origin &&
            current.activity===a.activity && current.week===a.week &&
            r.reviewActive(e.data.reviewRef,a.attemptRef,a.evidenceDigest)===true &&
            r.tutor?.enabled===true && r.tutor.uid===p.tutorUid && r.tutor.kind==='tutor' &&
            r.tutor.tenant===p.academyTenant && r.tutor.code===p.tutorCode && r.tutor.region===p.region &&
            r.assignedTutor===p.tutorUid &&
            (a.origin===id || r.simulatorActive(a.origin)===true))
        }
        must((row.kind==='withdraw'||e.occurredAt>=clock()-86400) && r.signing?.enabled===true && uuid(r.signing.id) &&
          r.signing.from===system && r.signing.to===e.audience && r.signing.tenantRef===p.tenantRef &&
          r.signing.region===p.region && r.signing.validFrom<=clock() && r.signing.validUntil>clock())
        run('UPDATE events SET tries=tries+1 WHERE id=?',row.id)
        audit('send',row.id)
        return {id:row.id, envelope:seal(e,r.signing,clock())}
      }),
      // Acknowledge only after the pinned transport confirms a committed write.
      acknowledge:ref=>atomic(()=>{
        must(run("UPDATE events SET state='sent' WHERE id=? AND pair=? AND state='pending'",ref,id).changes===1)
        audit('ack',ref)
      }),
      receiptList:token=>atomic(()=>{
        must(Object.hasOwn(homes,system))
        actor(token,'learner'); linked()
        return db.prepare("SELECT body FROM events WHERE pair=? AND direction='in' ORDER BY rowid").all(id)
          .map(x=>JSON.parse(x.body))
      }),
      reconcile:()=>db.prepare("SELECT id,kind,direction,state,tries FROM events WHERE pair=? ORDER BY rowid").all(id),
      accept
    }
  }
  return {attach,close:()=>db.close()}
}
