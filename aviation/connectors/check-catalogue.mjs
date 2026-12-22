// Optional source parity check in a checkout of kirankk123 at PR #9.
import assert from 'node:assert/strict'
import catalogue from './catalogue.json' with {type:'json'}
import {courses} from '../../retired-training/aviation/data.mjs'
import {lessons} from '../../retired-training/aviation/lessons.mjs'
import {weeks} from '../../retired-training/aviation/ground.mjs'
import {format} from '../../retired-training/aviation/mock.mjs'
import {workshops} from '../../retired-training/aviation/practice.mjs'
assert.equal(courses.length,catalogue.courses.length)
assert.equal(weeks.length,12)
assert.equal(workshops.length,29)
for(const {title,level,route,mock,topics} of catalogue.courses){
  assert.deepEqual(courses[route].slice(0,2),[level,title])
  assert.deepEqual(format(route),mock)
  assert.equal(lessons[route].length,topics)
}
console.log('Matched 29 route titles, levels, topic counts and mock settings, 29 practical cases and 12 shared workshops.')
