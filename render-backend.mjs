import {createServer} from 'node:http'
import {handle} from './backend.mjs'
import {validSecret,trustedIP} from './gateway.mjs'
const secret=process.env.OMNEEL_PROXY_SECRET
if(!secret||secret.length<32)throw Error('Set OMNEEL_PROXY_SECRET')
createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(path==='/healthz'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json'});return res.end('{"ok":true}')}
 if(!path.startsWith('/api/')||path==='/api/mail-relay'){res.writeHead(404);return res.end()}
 if(!validSecret(req.headers['x-omneel-proxy-key'],secret)){res.writeHead(403,{'Content-Type':'application/json'});return res.end('{"error":"Forbidden"}')}
 req.omneelClientIp=trustedIP(req.headers['x-omneel-client-ip'])
 return handle(req,res)
}).listen(Number(process.env.PORT||10000),'0.0.0.0')
