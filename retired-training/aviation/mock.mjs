import {lessons} from './lessons.mjs'
import {sources} from './data.mjs'
export const isIata=i=>i>=8&&i<=11
export function format(i){
 const s=sources[i-8]
 return s?{count:s[2],minutes:s[3],book:s[4]}:{count:12,minutes:18,book:'Closed'}
}
function mix(values,rand){
 const a=[...values]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function arithmetic(course,index,rand){
 const n=1+Math.floor(9*rand()),a=10+index*2+n,b=3+n
 const row=course===8?[
 ['A service has '+a+' passengers checked in and '+(a-b)+' boarded. How many check-ins lack a boarding event?',b,'Subtract completed boardings from check-ins.'],
 ['Three desks each process '+a+' customers per hour. How many can they process in two hours at that rate?',6*a,'Multiply rate by desks and hours.'],
 ['A transfer takes '+a+' min and the window is '+(a+b)+' min. What is the margin in minutes?',b,'Subtract required time from available time.'],
 ['A group of '+a+' customers each checks two bags. A further '+b+' bags are added. What is the count?',2*a+b,'Double the group count and add the extras.']
 ]:course===9?[
 ['Two parallel training tasks last '+a+' and '+(a+b)+' minutes. When are both complete in minutes from start?',a+b,'Use the later completion when both start together.'],
 ['A handover shows '+(a+b)+' items sent and '+a+' received. How many need reconciling?',b,'Compare the custody counts.'],
 ['A training timeline includes sequential tasks lasting '+a+' and '+b+' minutes. What is their combined duration?',a+b,'Sequential task durations add.'],
 ['A planned buffer of '+a+' minutes is reduced by '+b+' minutes. How much remains?',a-b,'Subtract the consumed buffer.']
 ]:course===10?[
 ['A return fare is '+a+' units and a bag costs '+b+' each way. What is the total with one bag both ways?',a+2*b,'Add both baggage charges.'],
 ['A replacement fare costs '+(a+10)+', with '+a+' already credited. A fee of '+b+' applies. What is due?',10+b,'Add the fare difference and fee.'],
 ['Each of three travellers pays '+a+' plus a single group charge of '+b+'. What is the total?',3*a+b,'Apply the group charge once.'],
 ['At a stated exchange rate of 2 local units per foreign unit, convert '+a+' foreign units plus a local fee of '+b+'.',a*2+b,'Convert first and add the local fee.']
 ]:[
 ['A consignment has '+a+' kg gross and '+(a+b)+' kg volume weight. Under a higher-of rule which number of kg applies?',a+b,'Use the greater mass.'],
 ['A tariff uses 6,000 cubic cm per kg. What volume weight in kg corresponds to '+(a*6000)+' cubic cm?',a,'Divide the volume by 6,000.'],
 ['There are '+b+' boxes each weighing '+a+' kg. Find the total gross mass in kg.',a*b,'Multiply identical package weights by the count.'],
 ['A minimum of '+(a+b)+' applies to a calculated freight price of '+a+'. With an extra document charge of 4 what is payable?',a+b+4,'Apply the minimum before the extra charge.']
 ]
 const [prompt,value,why]=row[index%4]
 return {prompt:prompt+' [Exercise '+(index+1)+']',options:mix([value,value+1,value-2,value+5].map(String),rand),answer:String(value),why,topic:'Applied numeracy'}
}
export function exam(course,rand=Math.random){
 const all=lessons[course],questions=[]
 const modes=[[2,3,'Choose the best response.'],[1,0,'Which concept does this describe?'],[0,1,'Which principle best explains this term?'],[3,2,'Which case most directly calls for this action?']]
 for(const [q,a,instruction] of modes.slice(0,isIata(course)?course===10?3:4:3)){
  all.forEach((row,index)=>{
   const choices=mix(all.filter((_,i)=>i!==index),rand).slice(0,3).map(r=>r[a])
   questions.push({prompt:instruction+' '+row[q],answer:row[a],options:mix([...choices,row[a]],rand),topic:row[0],why:row[1]+' '+row[3]})
  })
 }
 if(isIata(course))for(let i=0;i<20;i++)questions.push(arithmetic(course,i,rand))
 return mix(questions,rand)
}
export function mark(questions,answers){
 const score=questions.filter((q,i)=>answers[i]===q.answer).length
 return {score,total:questions.length,percent:Math.floor(score*100/questions.length)}
}
