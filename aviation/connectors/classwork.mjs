// Server-side only. Inputs must be current, transactionally consistent native rows.
// Never pass browser JSON, uploaded coaching notes or self-declared identity here.
import {course,uuid,requireThat as check} from './platforms.mjs'
import {digest} from './protocol.mjs'
import {parseEvidence} from '../../retired-training/aviation/lab.mjs'

export function classroomEvidence(pair,assignment,history,map){
 const cid=course(pair.courseId)
 check(uuid(assignment.id)&&assignment.id===map.classId&&assignment.tenant===pair.academyTenant&&
  assignment.region===pair.region&&assignment.course===cid.route&&assignment.learner===pair.learnerUid&&
  assignment.tutor===pair.tutorUid&&assignment.learner!==assignment.tutor&&map.assignment===pair.assignmentRef&&
  uuid(map.attempt)&&uuid(map.observation)&&map.observation!==map.attempt&&map.exerciseOnly===true)
 check(Array.isArray(history)&&history.length>=4)
 let state=null
 for(const [i,row] of history.entries()){
  check(row.assignment===assignment.id&&row.revision===i+1)
  if(!state)check(row.status==='assigned'&&row.actor===assignment.created_by)
  else if(state==='assigned')check(row.status==='accepted'&&row.actor===assignment.learner&&
    row.payload.purpose==='institutional-practice-only')
  else if(state==='accepted'||state==='revision')check(row.status==='submitted'&&row.actor===assignment.learner)
  else if(state==='submitted')check(['reviewed','revision'].includes(row.status)&&row.actor===assignment.tutor)
  else check(false)
  state=row.status
 }
 const submission=history.at(-2),review=history.at(-1)
 check(state==='reviewed'&&submission.revision===map.submissionRevision&&review.payload.purpose==='formative-only')
 const record=parseEvidence({...submission.payload,course:pair.courseId,schema:'academy-lab-practice-v1'})
 const marks=review.payload.marks
 check(Array.isArray(marks)&&marks.length===4&&marks.every(x=>x===1||x===2))
 const hash=digest(JSON.stringify([map.attempt,record,submission.revision,review.revision,marks,review.payload.feedback]))
 const evidence={activity:'practical',week:0,owner:assignment.learner,assignment:pair.assignmentRef,
  source:'controlled-exercise',origin:pair.assignmentRef,synthetic:true,digest:hash}
 return {
  evidence:ref=>ref===map.attempt?{...evidence}:undefined,
  observed:(ref,attempt,value,tutor,decision)=>ref===map.observation&&attempt===map.attempt&&
    value===hash&&tutor===assignment.tutor&&decision?.outcome==='approve'&&decision.repeat===false&&
    decision.observationRef===ref&&JSON.stringify(decision.marks)===JSON.stringify(marks),
  decision:{observationRef:map.observation,marks:[...marks],repeat:false,outcome:'approve'}
 }
}
