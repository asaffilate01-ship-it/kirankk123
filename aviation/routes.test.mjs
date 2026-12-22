import test from 'node:test'
import assert from 'node:assert/strict'
import {reply,callTutor} from './tutor.mjs'
import {totals} from '../retired-training/aviation/dispatch-log.mjs'
import {national,shared} from '../retired-training/aviation/routes.mjs'
import {lessons} from '../retired-training/aviation/lessons.mjs'
test('country mappings and all public lesson references resolve',()=>{
 for(const country of ['UK','PK','DE']){
  for(const [,,id] of [...national[country],...shared])assert.ok(lessons[id])
  for(const {id,topics} of callTutor('list_routes',{country}).courses){
   assert.equal(callTutor('session_plan',{country,course:id}).steps.length,3)
   for(let topic=0;topic<topics;topic++)assert.ok(callTutor('study_prompt',{country,course:id,topic}).exercise)
  }
 }
})
test('MCP restricts input and exposes only three read-only tools',()=>{
 const rpc=(method,params)=>reply({method,params,jsonrpc:'2.0',id:0})
 assert.equal(rpc('initialize').result.serverInfo.name,'aviation-study')
 assert.equal(rpc('tools/list').result.tools.length,3)
 for(const args of [{country:'UK',course:0,learner:'AA'},{country:'__proto__',course:1},{country:'DE',course:-1}]){
  assert.equal(rpc('tools/call',{name:'session_plan',arguments:args}).error.code,-32602)
 }
 assert.throws(()=>callTutor('issue_certificate',{country:'PK'}))
})
test('only recent checked duties contribute to the internal estimate',()=>{
 const duty={state:'check',dom:2,intl:3,recent:true}
 assert.deepEqual(totals([duty,{...duty,recent:false},{...duty,state:'submit'},{...duty,state:'return'},{...duty,state:'practice'}]),[1,2,3])
})
