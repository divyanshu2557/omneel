import {Readable} from 'node:stream'
export function webHandler(handle){
 return async request=>{
 const u=new URL(request.url)
 const req=request.body?Readable.fromWeb(request.body):Readable.from([])
 req.url=u.pathname+u.search
 req.method=request.method
 req.headers=Object.fromEntries(request.headers)
 req.socket={remoteAddress:request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown'}
 const headers=new Headers()
 let response
 const res={
 writableEnded:false,
 setHeader:(k,v)=>headers.set(k,v),
 writeHead(status,fields){
 this.status=status
 for(const [key,value] of Object.entries(fields))headers.set(key,value)
 },
 end(body){
 response=new Response(body,{status:this.status,headers})
 this.writableEnded=true
 }
 }
 await handle(req,res)
 return response||new Response(null,{status:500})
 }
}
