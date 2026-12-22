import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,variant} from '../public/aviation/cases.mjs'
import {grade,moveDesk,parseEvidence} from '../public/aviation/lab.mjs'
import catalogue from './connectors/catalogue.json' with {type:'json'}
import './connectors/check-catalogue.mjs'
import './connectors/connector.test.mjs'
test('every course has an exercise and round-trip practice file',()=>{
 assert.equal(cases.length,catalogue.courses.length)
 for(const {route:i,courseId:course} of catalogue.courses){
  const {answer,correct,choices}=variant(i,0)
  assert.equal(grade(i,answer,correct),2)
  assert.equal(grade(i,answer+1,choices.find(x=>x!==correct)),0)
  const file={course,value:answer,choice:correct,schema:'academy-lab-practice-v1',note:'An invented desk referral with a deadline.'}
  assert.deepEqual(parseEvidence({...file,score:900,official:true}),file)
  assert.throws(()=>parseEvidence({...file,note:''}))
  assert.throws(()=>parseEvidence({...file,choice:'changed'}))
 }
})
test('unknown settlement prevents duplicate charging and premature ticketing',()=>{
 assert.equal(moveDesk('uncertain','timeout'),null)
 assert.equal(moveDesk('uncertain','issue'),null)
 assert.equal(moveDesk('held','cancel'),'cancelled')
 assert.equal(moveDesk('cancelled','issue'),null)
 assert.equal('reserve timeout reconcile issue accept delay transfer ack'.split(' ').reduce(moveDesk,'quoted'),'closed')
})
