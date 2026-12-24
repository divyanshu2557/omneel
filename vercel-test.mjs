import assert from 'node:assert/strict'
import {webHandler} from './bridge.mjs'
import api from './api/[action].js'
const endpoint=webHandler(async(req,res)=>{
 assert.equal(req.url,'/api/users?role=employee')
 assert.equal(req.headers['x-omneel'],'1')
 assert.equal(req.method,'POST')
 assert.equal(req.socket.remoteAddress,'192.0.2.1')
 let text=''
 for await(const part of req)text+=part.toString()
 assert.equal(text,'{"ok":true}')
 res.setHeader('Set-Cookie','test=example; Secure; HttpOnly')
 res.writeHead(201,{'Content-Type':'application/json'})
 res.end(text)
})
const r=await endpoint(new Request('https://example.com/api/users?role=employee',{method:'POST',headers:{'X-Omneel':'1','x-vercel-forwarded-for':'192.0.2.1'},body:'{"ok":true}'}))
assert.equal(r.status,201)
assert.match(r.headers.get('set-cookie'),/HttpOnly/)
assert.deepEqual(await r.json(),{ok:true})
delete process.env.MONGODB_URI
const absent=await api.fetch(new Request('https://example.com/api/site'))
assert.equal(absent.status,503)
assert.deepEqual(await absent.json(),{error:'Service unavailable'})
console.log('Function bridge, cookie, routing and missing configuration tests passed')

// Public settings must be readable before mail or owner credentials exist.
import {MongoClient} from 'mongodb'
import {connectApi} from './backend.mjs'
const connect=MongoClient.prototype.connect,db=MongoClient.prototype.db
try{
 process.env.MONGODB_URI='mongodb://localhost:27017'
 delete process.env.SMTP_HOST
 MongoClient.prototype.connect=async function(){return this}
 MongoClient.prototype.db=()=>({collection:name=>({findOne:async()=>{assert.equal(name,'website');return {line1:'Test'}}})})
 const app=webHandler(await connectApi())
 const read=async path=>app(new Request('https://example.com/api/'+path))
 assert.deepEqual(await (await read('site')).json(),{line1:'Test'})
 assert.equal((await read('me')).status,503)
 assert.equal((await read('site')).status,200)
 console.log('Public settings remain available when account setup fails')
}finally{
 MongoClient.prototype.connect=connect
 MongoClient.prototype.db=db
}
