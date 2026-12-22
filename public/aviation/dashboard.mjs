import {courses} from './data.mjs'
import {lessons} from './lessons.mjs'
import {routeFinder} from './routes.mjs'

const memory=new Map()
function load(region){
 const key='academy:study:1:'+region
 try{
  const state=JSON.parse(sessionStorage.getItem(key))
  if(state&&Array.isArray(state.checked)&&Number.isInteger(state.id)&&courses[state.id])
   return {id:state.id,checked:state.checked.filter(x=>Number.isInteger(x)&&lessons[state.id][x])}
 }catch{}
 return memory.get(key)||{id:8,checked:[]}
}
function save(region,state){
 const key='academy:study:1:'+region
 memory.set(key,state)
 try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
}
export function track(root,region){
 const id=Number(location.hash.split('/')[1])
 if(!Number.isInteger(id)||!courses[id])return
 const inputs=[...root.querySelectorAll('.unit input[type=checkbox]')].slice(0,lessons[id].length)
 if(!inputs.length)return
 const state=load(region)
 if(state.id===id)inputs.forEach((x,i)=>x.checked=state.checked.includes(i))
 function update(){
  const checked=inputs.flatMap((x,i)=>x.checked?[i]:[])
  root.querySelector('#prog').value=checked.length
  save(region,{id,checked})
 }
 inputs.forEach(x=>x.addEventListener('change',update))
 update()
}
export function dashboard(root,region){
 const {id,checked}=load(region)
 const topics=lessons[id]
 const next=topics.findIndex((_,i)=>!checked.includes(i))
 root.innerHTML=`<div class="feature"><small>STUDY DASHBOARD / ${region}</small>
 <h2>${courses[id][1]}</h2><p>${checked.length} of ${topics.length} topics self-reviewed · Last course in this tab</p>
 <progress value="${checked.length}" max="${topics.length}" aria-label="Self-review"></progress>
 <p></p><div class="row"><a href="#9/${id}">${next<0?'Try a mock exam':'Continue study'} →</a><a href="#10/${id}">Open lab →</a><button id="clearStudy">Clear progress</button></div></div>
 <div class="grid"><article><small>Retrieval practice</small><h3 id="topic"></h3><p id="challenge"></p><details><summary>Compare your answer</summary><p id="model"></p></details><button id="cycle">Next prompt</button></article>
 <article><small>Tutor desk</small><h3>Prepare a session</h3><a href="#10/plan">Lesson planning</a><a href="#10/review">Practice rubric</a><a href="#7">Assignments and reviews</a></article>
 <article><small>Careers</small><h3>From study to work</h3><a href="#5">Plan work experience</a><a href="#1">Explore funding</a><a href="#8">Check approvals</a>${region==='PK'?'<a href="#11">Dispatch training record</a>':''}</article></div><div id="finder"></div>`
 let i=Math.max(0,next)
 const get=s=>root.querySelector(s)
 function show(){
  const [title,rule,task,action]=topics[i]
  get('#topic').textContent=title
  get('#challenge').textContent=task
  get('#model').textContent=action+' '+rule
  get('details').open=false
 }
 show()
 get('#cycle').onclick=()=>{i=(i+1)%topics.length;show()}
 get('#clearStudy').onclick=()=>{save(region,{id:8,checked:[]});dashboard(root,region)}
 routeFinder(get('#finder'),region)
}
export function dock(n,region){
 let bar=document.querySelector('#academyDock')
 if(!bar){
  bar=document.createElement('div')
  bar.id='academyDock'
  bar.setAttribute('role','navigation')
  bar.setAttribute('aria-label','Quick access')
  document.body.append(bar)
 }
 bar.innerHTML=[[12,'My study'],[0,'Courses'],[10,'Labs'],[5,'Careers'],[7,'Account']].map(([i,t])=>
  '<a href="#'+i+'" '+(i===n?'aria-current="page"':'')+'>'+t+'</a>').join('')
}
