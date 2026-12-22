import { requireThat as must, sameKeys } from './platforms.mjs'

// Mount per preconfigured partner assignment. Route selection is not authority.
// A bearer is only ever resolved by the local server, never forwarded.
export const prefix='/aviation/v1/'
function response(status,data={error:'unavailable'}) {
  return Response.json(data,{status,headers:{'cache-control':'private, no-store','referrer-policy':'no-referrer'}})
}
async function read(req){
  must(req.headers.get('content-type')==='application/json' && !req.headers.has('content-encoding'))
  const reader=req.body.getReader(), chunks=[]
  let size=0
  try {
    for(;;){
      const {value,done}=await reader.read()
      if(done)break
      size+=value.byteLength
      must(size<=6144)
      chunks.push(value)
    }
  }finally{await reader.cancel()}
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)))
}
const commands={
  link:[],withdraw:[],launch:[],progress:['count'],submit:['attemptRef'],
  review:['attemptRef','decision'],scenario:['attemptRef'],receiptList:[]
}
export function handler(connection) {
  return async req=>{
    try {
      const url=new URL(req.url)
      if(req.method!=='POST'||url.search||!url.pathname.startsWith(prefix)) return response(404)
      const cmd=url.pathname.slice(prefix.length)
      const data=await read(req)
      if(cmd==='events'){
        must(!req.headers.has('authorization'))
        return response(200,{status:connection.accept(data)})
      }
      must(Object.hasOwn(commands,cmd))
      const token=/^Bearer ([a-zA-Z0-9_.-]{1,4096})$/.exec(req.headers.get('authorization'))?.[1]
      must(token)
      sameKeys(data,commands[cmd])
      const result=connection[cmd](token,...commands[cmd].map(k=>data[k]))
      return response(200,{result})
    }catch{return response(403)}
  }
}

// Inject a fixed transport per peer. No endpoint, discovery or ambient fetch default.
export async function deliver(connection,post) {
  const next=connection.next()
  if(!next)return 'idle'
  const res=await post(prefix+'events',{method:'POST',body:JSON.stringify(next.envelope),
    headers:{'content-type':'application/json'},credentials:'omit',cache:'no-store',
    redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)})
  must(res.status===200 && !res.redirected)
  const ack=await res.json()
  sameKeys(ack,['status'])
  must(['accepted','duplicate'].includes(ack.status))
  connection.acknowledge(next.id)
  return ack.status
}
