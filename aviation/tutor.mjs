// Local stdio only. No learner records, network access, arbitrary prompts or write tools.
import {createInterface} from 'node:readline'
import {pathToFileURL} from 'node:url'
import {courses} from '../retired-training/aviation/data.mjs'
import {lessons} from '../retired-training/aviation/lessons.mjs'
import {national,shared} from '../retired-training/aviation/routes.mjs'
const tools=[
 ['list_routes','Get regional options and course identifiers for independent study.',{}],
 ['study_prompt','Retrieve a fictional exercise, principle and source for one lesson.',{course:{type:'integer',minimum:0,maximum:courses.length-1},topic:{type:'integer',minimum:0}}],
 ['session_plan','Build a retrieval, practice and feedback plan. Tutor review required.',{course:{type:'integer',minimum:0,maximum:courses.length-1}}]
].map(([name,description,props])=>({
 name,description,annotations:{readOnlyHint:true,openWorldHint:false},
 inputSchema:{type:'object',properties:{country:{type:'string',enum:Object.keys(national)},...props},required:['country',...Object.keys(props)],additionalProperties:false}
}))
export function callTutor(name,args){
 const spec=tools.find(t=>t.name===name)?.inputSchema
 if(!spec||!args||typeof args.country!=='string'||!Object.hasOwn(national,args.country)||
    Object.keys(args).length!==spec.required.length||!spec.required.every(k=>Object.hasOwn(args,k)))throw Error()
 const {country,course,topic}=args
 const base='/aviation.html?country='+country+'#'
 if(name==='list_routes')return {courses:courses.map(([level,title],id)=>({id,title,level,topics:lessons[id].length})),
    pathways:[...national[country],...shared].map(([name,check,,url])=>({name,check,url:typeof url==='string'?url:base+url}))}
 if(!Number.isInteger(course)||!courses[course])throw Error()
 const units=lessons[course]
 if(name==='study_prompt'){
  if(!Number.isInteger(topic)||!units[topic])throw Error()
  const [title,principle,exercise]=units[topic]
  return {title,principle,exercise,source:base+'9/'+course}
 }
 return {title:courses[course][1],steps:[
  {minutes:5,activity:'Recall '+units[0][0]+' without notes.',source:base+'9/'+course},
  {minutes:15,activity:units.at(-1)[2],source:base+'10/'+course},
  {minutes:10,activity:'Ask a peer to challenge the evidence. Refer disagreements to the tutor.',source:base+'10/review'}
 ]}
}
export function reply(msg){
 const {method,id,params}=msg??{}
 if(id===undefined)return
 const result=data=>({jsonrpc:'2.0',id,result:data})
 const error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}})
 if(msg.jsonrpc!=='2.0')return error(-32600,'Invalid request')
 if(method==='initialize')return result({protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'aviation-study',version:'1.0.0'}})
 if(method==='ping')return result({})
 if(method==='tools/list')return result({tools})
 if(method!=='tools/call')return error(-32601,'Method unavailable')
 try{
  const data=callTutor(params.name,params.arguments)
  return result({content:[{type:'text',text:JSON.stringify({scope:'Independent practice. Tutor review required. No operational or licensing decisions.',data})}]})
 }catch{return error(-32602,'Unknown tool or invalid study selection')}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for await(const line of createInterface({input:process.stdin})){
  try{
   if(line.length>16384)throw Error()
   const message=reply(JSON.parse(line))
   if(message)console.log(JSON.stringify(message))
  }catch{console.log(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid message'}}))}
 }
}
