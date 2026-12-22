// A client is created per request by the host against its own fixed Supabase project.
// Client credentials and user tokens never enter the shared journal.
import {randomUUID} from 'node:crypto'
import {requireThat as must,uuid,checkEnrolment} from './platforms.mjs'

export async function verifyLocal({client,issuer,token,pair,actor,now=Math.floor(Date.now()/1000)}){
 must(uuid(actor.authUid)&&typeof issuer==='string'&&issuer.startsWith('https://')&&
   typeof token==='string'&&token.length>0&&token.length<=4096)
 const verified=await client.auth.getClaims(token)
 const claims=verified.data?.claims
 must(!verified.error&&claims?.iss===issuer&&claims.aud==='authenticated'&&claims.role==='authenticated'&&
   claims.sub===actor.authUid&&claims.is_anonymous===false&&Number.isSafeInteger(claims.exp)&&claims.exp>now)
 const user=await client.auth.getUser(token)
 must(!user.error&&user.data?.user?.id===actor.authUid&&user.data.user.is_anonymous!==true)
 must(actor.enabled===true&&actor.tenant===pair.local.institution&&actor.region===pair.region&&
   actor.assignmentRef===pair.assignmentRef)
 if(actor.role==='learner')must(actor.uid===pair.local.learner)
 else must(actor.role==='tutor'&&claims.aal==='aal2'&&actor.uid===pair.tutorUid&&pair.tutorUid!==pair.learnerUid)
 return {verified:true,expires:claims.exp,aal:claims.aal,assignmentRef:pair.assignmentRef,
   role:actor.role,uid:actor.uid,tenant:actor.tenant,region:pair.region}
}

// User-scoped Supabase client only. A missing or RLS-hidden row denies access.
// For Aldermere, use its private LMS repository through the host's native port.
export async function enrolment(client,pair){
 const m=pair.local
 const skill=pair.home==='skillfinch'
 must(pair.peer===pair.home&&['skillfinch','unipathway','traindirekt'].includes(pair.home))
 const columns=skill?'id,organisation_id,user_id,course_id,status,completed_at':'id,tenant_id,student_id,programme_id,status,completed_at'
 const {data,error}=await client.from(skill?'enrollments':'student_enrolments')
  .select(columns).eq('id',m.enrolment).eq(skill?'organisation_id':'tenant_id',m.institution)
  .eq(skill?'user_id':'student_id',m.learner).eq(skill?'course_id':'programme_id',m.programme).maybeSingle()
 must(!error&&data&&data.completed_at===null)
 checkEnrolment(pair.home,m,data)
 return data
}

// Per-channel closure. The real bearer is replaced by a request-scoped opaque handle.
// Policy must be synchronous, fresh and independent of the client input, including on queue retries.
export function authenticatedChannel({node,pair,policy,clientFor,actorFor,issuer,post}){
 const pending=new Map()
 const connection=node.attach(pair,handle=>({...policy(),session:pending.get(handle)??null}))
 async function authorize(req,run){
  const token=/^Bearer ([a-zA-Z0-9_.-]{1,4096})$/.exec(req.headers.get('authorization'))?.[1]
  must(token)
  const client=clientFor(token)
  const {data,error}=await client.auth.getUser(token)
  must(!error&&uuid(data?.user?.id))
  const actor=await actorFor(data.user.id,pair.assignmentRef)
  const session=await verifyLocal({client,issuer,token,pair,actor})
  const handle=randomUUID()
  pending.set(handle,session)
  try{
   const headers=new Headers(req.headers)
   headers.set('authorization','Bearer '+handle)
   return await run(new Request(req,{headers}))
  }finally{pending.delete(handle)}
 }
 return {assignment:pair.assignmentRef,connection,post,authorize}
}
