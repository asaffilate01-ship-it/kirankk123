import { sign, verify, createHash } from 'node:crypto'
import { course, homes, requireThat as must, sameKeys, uuid, version } from './platforms.mjs'

export const schema='aviation-formative-v1'
export const digest = b => createHash('sha256').update(b).digest('hex')
const scope=['tenantRef','subjectRef','assignmentRef','consentRef','region','courseId','catalogue']
const refs=scope.slice(0,4)
export function validatePair(p) {
  must(refs.every(k=>uuid(p[k])) && new Set(refs.map(k=>p[k])).size===4 &&
    p.catalogue===version && Object.hasOwn(homes,p.home) && homes[p.home]===p.region)
  const c=course(p.courseId)
  must(p.peer===p.home || (p.peer==='dispatchdeck' && c.dispatch))
}
export function binding(p) {
  return Object.fromEntries(scope.map(k=>[k,p[k]]))
}
const allowed={
  link:'college',withdraw:'college',scenario:'dispatchdeck',
  progress:'academy',result:'academy'
}
export function validateEvent(e,p) {
  sameKeys(e,['schema','issuer','audience','eventId',...scope,'kind','occurredAt','data'])
  must(e.schema===schema && uuid(e.eventId) && scope.every(k=>e[k]===p[k]) &&
    Number.isSafeInteger(e.occurredAt) && e.occurredAt>0)
  must(Object.hasOwn(allowed,e.kind))
  const from=allowed[e.kind]==='college'?p.home:allowed[e.kind]
  must(e.issuer===from && e.audience===(from==='academy'?p.home:'academy') &&
    (e.kind==='scenario'?p.peer==='dispatchdeck':p.peer===p.home))
  const d=e.data, c=course(p.courseId)
  if(e.kind==='link'||e.kind==='withdraw') return sameKeys(d,[])
  must(uuid(d.attemptRef))
  if(e.kind==='progress'){
    sameKeys(d,['attemptRef','topicCount','source'])
    must(Number.isInteger(d.topicCount) && d.topicCount>=0 && d.topicCount<=c.topics &&
      d.source==='self-reported')
    return
  }
  must(typeof d.evidenceDigest==='string' && /^[a-f0-9]{64}$/.test(d.evidenceDigest))
  if(e.kind==='scenario'){
    sameKeys(d,['attemptRef','evidenceDigest','source'])
    must(c.dispatch && d.source==='synthetic-scenario')
    return
  }
  sameKeys(d,['attemptRef','evidenceDigest','reviewRef','activity','week','score','maximum','review','purpose'])
  must(uuid(d.reviewRef) && d.review==='tutor-reviewed' && d.purpose==='formative-only' &&
    Number.isInteger(d.score) && Number.isInteger(d.maximum) && d.score>=0 && d.score<=d.maximum)
  const ground=d.activity==='ground'
  must(ground ? c.ground && Number.isInteger(d.week) && d.week>=1 && d.week<=12 : d.week===0)
  must(['ground','practical','simulator','observed-mock'].includes(d.activity) &&
    (d.activity!=='simulator'||c.dispatch))
  const max=d.activity==='observed-mock'?c.mock.count:ground?10:8
  must(d.maximum===max && (d.activity==='observed-mock'||d.score>=max/2))
}

function bytes(payload){ return Buffer.from(schema+'.'+payload,'ascii') }
export function seal(event,key,now) {
  must(key.privateKey?.asymmetricKeyType==='ed25519' && key.privateKey.type==='private')
  const payload=Buffer.from(JSON.stringify({keyId:key.id,issuedAt:now,expiresAt:now+300,event})).toString('base64url')
  return {payload,signature:sign(null,bytes(payload),key.privateKey).toString('base64url')}
}
function decode(s,limit) {
  must(typeof s==='string' && s.length<=limit && /^[A-Za-z0-9_-]+$/.test(s))
  const b=Buffer.from(s,'base64url')
  must(b.toString('base64url')===s)
  return b
}
export function open(envelope,key,now) {
  sameKeys(envelope,['payload','signature'])
  const data=decode(envelope.payload,4096), sig=decode(envelope.signature,86)
  must(key.publicKey?.asymmetricKeyType==='ed25519' && key.publicKey.type==='public' &&
    sig.length===64 && verify(null,bytes(envelope.payload),key.publicKey,sig))
  const o=JSON.parse(data.toString('utf8'))
  sameKeys(o,['keyId','issuedAt','expiresAt','event'])
  must(Buffer.from(JSON.stringify(o)).equals(data) && o.keyId===key.id &&
    Number.isSafeInteger(o.issuedAt) && o.issuedAt>=key.validFrom && o.issuedAt<=now+30 && o.issuedAt>=now-300 &&
    o.expiresAt===o.issuedAt+300 && o.expiresAt>now &&
    o.event.occurredAt<=o.issuedAt && (o.event.kind==='withdraw'||o.event.occurredAt>=now-86400))
  return o.event
}
