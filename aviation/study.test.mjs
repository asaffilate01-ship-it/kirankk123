import test from 'node:test'
import assert from 'node:assert/strict'
import {exam,format,mark} from '../retired-training/aviation/mock.mjs'
import {lessons} from '../retired-training/aviation/lessons.mjs'
import {courses} from '../retired-training/aviation/data.mjs'
test('29 routes have complete teaching examples, unique mock prompts and valid answer keys',()=>{
 assert.equal(lessons.length,courses.length)
 assert.equal(lessons.flat().length,180)
 courses.forEach((_,i)=>{
  for(const r of lessons[i])assert.ok(r.length===4&&r.every(Boolean))
  for(let n=0;n<20;n++){
   const q=exam(i)
   assert.equal(q.length,format(i).count)
   assert.equal(new Set(q.map(x=>x.prompt)).size,q.length)
   assert.equal(mark(q,{}).score,0)
   assert.equal(mark(q,q.map(x=>x.answer)).percent,100)
   q.forEach(x=>assert.ok(x.options.includes(x.answer)&&new Set(x.options).size===4&&x.why))
  }
 })
})
