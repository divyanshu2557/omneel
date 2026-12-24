import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {handle} from './backend.mjs'
const html=await readFile('dist/index.html')
createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method==='GET'&&['/','/community','/community/','/index.html','/admin','/admin/','/login','/login/','/explore/','/explore'].includes(path)){
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
 return res.end(html)
 }
 await handle(req,res)
}).listen(Number(process.env.PORT||3000))
