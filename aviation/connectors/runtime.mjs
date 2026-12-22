// Node 24 service. Private listener behind the institution's TLS reverse proxy.
// Mount one instance per system. Only the approved local host provides identity and policy.
import {createServer} from 'node:http'
import {handler,deliver,prefix} from './api.mjs'
import {requireThat as must,uuid} from './platforms.mjs'
export function pinnedTransport(url,assignment){
 const base=new URL(url)
 must(uuid(assignment)&&base.protocol==='https:'&&base.pathname==='/'&&!base.search&&!base.hash&&!base.username&&!base.password)
 return (path,init)=>{
  must(path===prefix+'events'&&!init.headers.authorization)
  return fetch(base.origin+path,{...init,headers:{...init.headers,'x-academy-assignment':assignment}})
 }
}
export function gateway(channels){
 const routes=new Map(),running=new Set(),retry=new Map()
 for(const {assignment,connection,post,authorize} of channels){
  must(uuid(assignment)&&!routes.has(assignment)&&typeof post==='function')
  routes.set(assignment,{run:handler(connection),connection,post,authorize})
 }
 async function request(req){
  const pair=routes.get(req.headers.get('x-academy-assignment'))
  if(!pair||req.headers.has('cookie'))return new Response(null,{status:403,headers:{'cache-control':'no-store'}})
  if(!pair.authorize||new URL(req.url).pathname===prefix+'events')return pair.run(req)
  try{return await pair.authorize(req,pair.run)}catch{return new Response(null,{status:403,headers:{'cache-control':'no-store'}})}
 }
 async function flush(id){
  must(routes.has(id))
  if(running.has(id))return 'busy'
  running.add(id)
  try{
   const {connection,post}=routes.get(id)
   const result=await deliver(connection,post)
   retry.delete(id)
   return result
  }finally{running.delete(id)}
 }
 async function tick(now=Date.now()){
  const counts={attempted:0,failed:0,delayed:0}
  for(const id of routes.keys()){
   const entry=retry.get(id)
   if(entry?.due>now){counts.delayed++;continue}
   try{counts.attempted++;await flush(id)}
   catch{
    const delay=Math.min(300000,(entry?.delay||500)*2)
    retry.set(id,{due:now+delay,delay});counts.failed++
   }
  }
  return counts
 }
 function listen(port=0){
  const server=createServer({requestTimeout:10000,headersTimeout:5000},async(req,res)=>{
   res.setHeader('Cache-Control','private, no-store')
   try{
    must(req.method==='POST'&&/^\/aviation\/v1\/[a-zA-Z]+$/.test(req.url))
    const parts=[]
    let size=0
    for await(const chunk of req){size+=chunk.length;must(size<=6144);parts.push(chunk)}
    const response=await request(new Request('http://localhost'+req.url,{method:'POST',body:Buffer.concat(parts),headers:req.headers}))
    res.writeHead(response.status,Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
   }catch{res.writeHead(403);res.end()}
  })
  return server.listen(port,'127.0.0.1')
 }
 return {request,flush,tick,listen}
}
