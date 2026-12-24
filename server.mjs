import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {handle} from './backend.mjs'
const html=await readFile('dist/index.html')
const mime={js:'application/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp',png:'image/png'}
const pages=new Set(['/','/verify','/community','/index.html','/admin','/login','/explore','/explore/index.html'])
createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(path.startsWith('/api/'))return handle(req,res)
 if(['HEAD','GET'].includes(req.method)){
  if(pages.has(path.replace(/\/+$/,'')||'/')){
   res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'})
   return res.end(html)
  }
  const asset=path.match(/^\/assets\/[\w.-]+\.(js|css|svg|woff2|webp|png)$/)
  if(asset||path==='/brand.svg'){
   try{
    const data=await readFile('dist'+path)
    res.writeHead(200,{'Content-Type':mime[asset?.[1]||'svg'],'Cache-Control':asset?'public,max-age=31536000,immutable':'no-cache'})
    return res.end(data)
   }catch{}
  }
 }
 res.writeHead(404,{'Content-Type':'text/html;charset=utf-8'})
 res.end('<title>Page not found | OMNEEL TECH</title><h1>Page not found</h1><a href="/">Company home</a>')
}).listen(Number(process.env.PORT||3000))
