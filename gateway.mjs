import {createHash,timingSafeEqual} from 'node:crypto'
import {isIP} from 'node:net'
const sha=value=>createHash('sha256').update(value).digest()
export const validSecret=(value,expected)=>typeof value==='string'&&typeof expected==='string'&&expected.length>=32&&value.length===expected.length&&timingSafeEqual(sha(value),sha(expected))
const routes=new Set(['site','me','community','saved','verify','requests','admin','login','register','reset','logout','teams','work','hire','revoke','users'])
const methods=new Set(['GET','POST','PUT','PATCH','DELETE'])
const json=(status,error)=>Response.json({error},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
export const trustedIP=value=>typeof value==='string'&&isIP(value)?value:'unknown'
export function backendOrigin(value){
 const url=new URL(value)
 if(url.protocol!=='https:'||!/^[-a-z0-9]+\.onrender\.com$/.test(url.hostname)||url.port||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Invalid backend origin')
 return url.origin
}
export async function boundedBody(request,max){
 if(!request.body)return Buffer.alloc(0)
 const reader=request.body.getReader();let size=0;const chunks=[]
 try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error('Body too large')}chunks.push(value)}}finally{reader.releaseLock()}
 return Buffer.concat(chunks)
}
export async function forward(request,origin,secret,fetcher=fetch){
 const u=new URL(request.url),action=u.pathname.match(/^\/api\/([a-z-]+)$/)?.[1]
 if(!routes.has(action)||!methods.has(request.method))return json(404,'Not found')
 if(typeof secret!=='string'||secret.length<32)return json(503,'Service unavailable')
 let base;try{base=backendOrigin(origin)}catch{return json(503,'Service unavailable')}
 const headers=new Headers({'X-Omneel-Proxy-Key':secret,'X-Omneel-Client-IP':trustedIP(request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim())})
 for(const k of ['cookie','content-type','x-omneel']){const v=request.headers.get(k);if(v!==null)headers.set(k,v)}
 let body;try{if(request.method!=='GET')body=await boundedBody(request,70000)}catch{return json(413,'Request too large')}
 try{
  const result=await fetcher(base+u.pathname+u.search,{method:request.method,headers,body,redirect:'error',signal:AbortSignal.timeout(85000)})
  const outgoing=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  for(const k of ['content-type','set-cookie']){const v=result.headers.get(k);if(v!==null)outgoing.set(k,v)}
  return new Response(result.body,{status:result.status,headers:outgoing})
 }catch{return json(503,'Service unavailable')}
}
export async function relay(request,secret,send){
 if(request.method!=='POST')return json(405,'Method not allowed')
 if(!validSecret(request.headers.get('x-omneel-mail-key'),secret))return json(403,'Forbidden')
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json(415,'Unsupported content type')
 let data;try{data=JSON.parse((await boundedBody(request,2048)).toString())}catch{return json(400,'Invalid request')}
 const {address,purpose,code}=data||{}
 if(typeof address!=='string'||address.length>254||! /^[a-z0-9._+%-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(address)||!['sign-in','password reset','registration'].includes(purpose)||typeof code!=='string'||!/^\d{8}$/.test(code))return json(400,'Invalid request')
 try{await send(address,purpose,code);return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}})}catch{return json(503,'Mail unavailable')}
}
