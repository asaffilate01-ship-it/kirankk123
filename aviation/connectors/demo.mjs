// Self-contained synthetic round trip. No HTTP listener, external API or account.
import {fixture, send, api} from './fixture.mjs'
import assert from 'node:assert/strict'
const close=[]
try {
  const x=fixture({after:fn=>close.push(fn)},'unipathway','AV-015')
  await x.start()
  const launch=await api(x.to,'launch')
  assert.equal(launch.status,200)
  x.to.progress('learner',2)
  await send(x.to,x.from)
  const dd=x.dispatch()
  const source=x.candidate('simulator',0,dd)
  dd.from.scenario('learner',source)
  await send(dd.from,dd.to)
  assert.equal(x.to.next(),null)
  const observed=x.decision(dd.localRef,[2,2,1,2])
  x.to.review('tutor',dd.localRef,observed)
  const response=await send(x.to,x.from)
  const messages=x.from.receiptList('learner')
  assert.equal(messages.length,2)
  const {activity,score,maximum,review,purpose}=messages[1].data
  x.from.withdraw('learner')
  await send(x.from,x.to)
  const closed=await api(x.to,'launch')
  assert.equal(closed.status,403)
  console.log(JSON.stringify({synthetic:true,launch:(await launch.json()).result,
    progress:messages[0].data.topicCount,response,activity,score,maximum,review,purpose,
    afterWithdrawal:closed.status},null,2))
} finally {for(const fn of close)fn()}
