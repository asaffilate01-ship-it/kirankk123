import {groundLab} from './ground.mjs'
import {courses} from './data.mjs'
import {lessons} from './lessons.mjs'
import {workshops} from './practice.mjs'
import {exam,format,mark,isIata} from './mock.mjs'
let stop=()=>{}
export function clearStudy(){stop();stop=()=>{}}
export function library(main,region,report){
 const id=Number(location.hash.split('/')[1]),course=courses[id]
 const $=x=>main.querySelector('#'+x)
 if(!course){
 main.innerHTML='<h2>Independent study library</h2><p>Pick a route for lessons, worked examples, an assessed classroom exercise and timed practice. Materials are in English. No external award, exam booking or licence is included.</p><div class="grid">'+courses.map(([level,name],i)=>'<article><small>'+level+' • '+lessons[i].length+' topics</small><h3>'+name+'</h3><a href="#9/'+i+'">Study and practise →</a></article>').join('')+'</div>'
 return
 }
 const plan=format(id),topics=lessons[id],work=workshops[id]
 function outline(){
  clearStudy()
  main.innerHTML='<a href="#9">← All study routes</a><h2>'+course[1]+'</h2><p>'+course[3]+'</p>'+
   (region==='PK'?'<div class="notice"><strong>Jhelum classroom</strong> • Discuss in English or Urdu. Use the language and assessment format required by the awarding body for any formal assessment. Local and awarding-body approvals are pending.</div>':'')+
   '<p>Read each principle, cover the model response, and write down your own decision and reason. Use only fictional details.</p><div class="row"><label>Topics reviewed <progress id="prog" value="0" max="'+topics.length+'"></progress></label><button id="print">Print workbook</button></div>'+
   topics.map(([name,rule,task,action],i)=>'<article class="unit"><small>Lesson '+(i+1)+'</small><h3>'+name+'</h3><p>'+rule+'</p><p><b>Try it</b> · '+task+'</p><details><summary>Worked response</summary><p>'+action+'</p><p>'+rule+'</p></details><label><input type="checkbox"> I can explain this decision</label></article>').join('')+
   '<article class="unit"><h3>Practical assessment</h3><p>'+work[1]+'</p><p>'+work[2]+'</p><details><summary>Teaching and marking guide</summary><p>Brief the class for five minutes. Give pairs 15 minutes to work through the case and swap roles. Allow ten minutes for feedback. Each learner should submit an individual decision log.</p><p>'+work[3]+'</p><p>Score each area from 0 (absent) to 2 (independent and supported) for accuracy, use of evidence, communication and escalation. Ask for a repeat where any criterion is missing. This internal rubric carries no awarding-body credit.</p></details></article>'+
   '<h3>Timed mock exam</h3><p>'+plan.count+' questions • '+plan.minutes+' minutes • '+plan.book+' book practice. '+(isIata(id)?'The format follows the listed IATA duration and length. Independent questions revisit the same topics in different formats.':'Short internal progress test.')+' Your answers stay in this tab. Leaving this page ends the attempt. You can review all answers after submission.</p><button id="start">Begin timed mock</button>' + ([0,8].includes(id)?groundLab():'')
  main.querySelectorAll('input').forEach(x=>x.onchange=()=>{$('prog').value=main.querySelectorAll('input:checked').length})
  $('print').onclick=()=>window.print()
  $('start').onclick=run
  main.scrollIntoView()
 }
 function run(){
  const questions=exam(id),answers={},flagged=new Set(),end=Date.now()+plan.minutes*60000
  let i=0,closed=false,clock
  const count=()=>Object.keys(answers).length
  stop=()=>{closed=true;clearInterval(clock)}
  function finish(){
   if(closed)return
   stop()
   const result=mark(questions,answers)
   report({...result,kind:'study',course:id})
   main.innerHTML='<h2>Practice result · '+result.score+' / '+result.total+' ('+result.percent+'%)</h2><p>'+course[1]+' • '+(result.total-count())+' unanswered. Independent practice only. No official grade or certificate.</p><div class="row"><button id="again">Return to lessons</button><button id="review">Show missed questions</button><a href="#7">Save with academy account</a></div>'+questions.map((q,j)=>'<article class="unit" data-correct="'+(answers[j]===q.answer)+'"><small>'+(answers[j]===q.answer?'Correct':'Revisit')+' • '+q.topic+'</small><h3>'+(j+1)+'. '+q.prompt+'</h3><p>Your answer • '+(answers[j]??'Unanswered')+'</p><p><b>Answer</b> · '+q.answer+'</p><p>'+q.why+'</p></article>').join('')
   $('again').onclick=outline
   let only=false
   $('review').onclick=()=>{only=!only;main.querySelectorAll('[data-correct=true]').forEach(x=>x.style.display=only?'none':'flex');$('review').textContent=only?'Show all':'Show missed questions'}
   main.scrollIntoView()
  }
  function tick(){
   if(closed)return
   const t=Math.ceil((end-Date.now())/1000)
   if(t<=0){finish();return}
   $('time').textContent=Math.floor(t/60)+'m '+String(t%60).padStart(2,'0')+'s remaining'
  }
  function draw(){
   if(closed||Date.now()>=end){finish();return}
   const q=questions[i]
   main.innerHTML='<div class="row"><strong id="time"></strong><label>Question <select id="jump">'+questions.map((_,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+(j+1)+(flagged.has(j)?' • flagged':'')+(answers[j]?' ✓':'')+'</option>').join('')+'</select> of '+questions.length+'</label></div><progress id="answered" max="'+questions.length+'" value="'+count()+'" aria-label="Answered"></progress><fieldset><legend>'+q.prompt+'</legend>'+q.options.map((x,j)=>'<label><input type="radio" name="answer" value="'+j+'" '+(answers[i]===x?'checked':'')+'> '+x+'</label>').join('')+'</fieldset><div class="row"><button id="prev" '+(!i?'disabled':'')+'>Previous</button><button id="flag">'+(flagged.has(i)?'Remove flag':'Flag for review')+'</button><button id="next" '+(i===questions.length-1?'disabled':'')+'>Next</button><button id="submit">Submit mock</button></div><p id="summary"></p>'
   const summary=()=>{$('summary').textContent=count()+' answered • '+(questions.length-count())+' remaining • '+flagged.size+' flagged'}
   main.querySelectorAll('input').forEach(el=>el.onchange=()=>{if(Date.now()>=end)return finish();answers[i]=q.options[Number(el.value)];$('answered').value=count();summary()})
   $('jump').onchange=e=>{i=Number(e.target.value);draw()}
   $('prev').onclick=()=>{if(i>0)i--;draw()}
   $('next').onclick=()=>{if(i<questions.length-1)i++;draw()}
   $('flag').onclick=()=>{if(flagged.has(i))flagged.delete(i);else flagged.add(i);draw()}
   $('submit').onclick=()=>{if(confirm('Finish this attempt with '+count()+' answers and '+flagged.size+' flags?'))finish()}
   summary();tick();main.scrollIntoView()
  }
  draw();clock=setInterval(tick,1000)
 }
 outline()
}
