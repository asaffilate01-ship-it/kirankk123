// Auth sessions stay in this tab only. No refresh tokens, email, names or answers in storage.
let config
export async function connection(){
 if(!config){
   const r=await fetch('/aviation-config',{cache:'no-store',redirect:'error'})
   if(!r.ok)throw Error('Unavailable')
   const {url,key}=await r.json()
   if(!/^https:\/\/[a-z0-9-]+\.(supabase\.co|lovable\.cloud)\/?$/.test(url)||!key)throw Error('Unavailable')
   config={url:url.replace(/\/$/,''),key}
 }
 return config
}
async function post(path,body,token){
 const {url,key}=await connection()
 const r=await fetch(url+path,{method:'POST',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',credentials:'omit',
 headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
 body:JSON.stringify(body)})
 if(!r.ok)throw Error('Request declined')
 return r
}
export async function signIn(email,password,otp){
 const result=await (await post('/auth/v1/token?grant_type=password',{email,password})).json()
 const factor=result.user.factors?.find(x=>x.status==='verified'&&x.factor_type==='totp')
 if(!factor)return result.access_token
 const base='/auth/v1/factors/'+encodeURIComponent(factor.id)
 const challenge=await (await post(base+'/challenge',{},result.access_token)).json()
 return (await (await post(base+'/verify',{challenge_id:challenge.id,code:otp},result.access_token)).json()).access_token
}
export async function signOut(token){if(token)await post('/auth/v1/logout?scope=local',{},token).catch(()=>{})}
export const call=(b,token)=>post('/rest/v1/rpc/academy_workspace',{b},token)
