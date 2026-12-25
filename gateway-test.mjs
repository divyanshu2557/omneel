import assert from 'node:assert/strict'
import {forward,relay,validSecret,backendOrigin,trustedIP} from './gateway.mjs'
const key='k'.repeat(64),mailKey='m'.repeat(64),origin='https://omneel-backend-test.onrender.com'
assert.equal(validSecret(key,key),true);assert.equal(validSecret('x',key),false);assert.equal(validSecret('', ''),false)
assert.equal(trustedIP('192.0.2.1'),'192.0.2.1');assert.equal(trustedIP('evil'),'unknown')
assert.throws(()=>backendOrigin('https://example.org/'));assert.throws(()=>backendOrigin('https://user@foo.onrender.com/'))
const payload=JSON.stringify({email:'member@example.com',password:'fictitious-pass'})
const req=new Request('https://www.omneeltech.world/api/login?a=1',{method:'POST',body:payload,headers:{'X-Omneel':'1','content-type':'application/json',cookie:'__Host-omneel=example','X-Omneel-Proxy-Key':'untrusted','X-Omneel-Client-IP':'untrusted','x-vercel-forwarded-for':'192.0.2.1',authorization:'untrusted'}})
const response=await forward(req,origin,key,async(url,opts)=>{
 assert.equal(url,origin+'/api/login?a=1');assert.equal(opts.headers.get('x-omneel-proxy-key'),key);assert.equal(opts.headers.get('x-omneel-client-ip'),'192.0.2.1');assert.equal(opts.headers.get('authorization'),null);assert.equal(opts.headers.get('cookie'),'__Host-omneel=example');assert.equal(opts.headers.get('x-omneel'),'1');assert.equal(opts.headers.get('content-type'),'application/json');assert.equal(opts.body.toString(),payload);assert.equal(opts.redirect,'error');return new Response('{"challenge":true}',{status:202,headers:{'Set-Cookie':'__Host-omneel=example; Secure; HttpOnly; SameSite=Lax; Path=/','Content-Type':'application/json','Cache-Control':'public'}})
});assert.equal(response.status,202);assert.match(response.headers.get('set-cookie'),/HttpOnly/);assert.equal(response.headers.get('cache-control'),'no-store');assert.deepEqual(await response.json(),{challenge:true})
assert.equal((await forward(new Request('https://www.omneeltech.world/api/mail-relay'),origin,key)).status,404)
assert.equal((await forward(new Request('https://www.omneeltech.world/api/site'),origin,'')).status,503)
assert.equal((await forward(new Request('https://www.omneeltech.world/api/work',{method:'POST',body:'x'.repeat(70001)}),origin,key)).status,413)
let sent=0
const mailReq=(body,secret=mailKey)=>new Request('https://omneel.vercel.app/api/mail-relay',{method:'POST',headers:{'Content-Type':'application/json','X-Omneel-Mail-Key':secret},body:JSON.stringify(body)})
const valid={address:'member@example.com',purpose:'sign-in',code:'12345678'}
const send=async(address,purpose,code)=>{assert.deepEqual({address,purpose,code},valid);sent++}
assert.equal((await relay(mailReq(valid,'bad'),mailKey,send)).status,403)
assert.equal((await relay(mailReq({...valid,purpose:'arbitrary'}),mailKey,send)).status,400)
assert.equal((await relay(mailReq({...valid,address:'x@example.com,other@example.com'}),mailKey,send)).status,400)
assert.equal((await relay(mailReq(valid),mailKey,send)).status,200);assert.equal(sent,1)
console.log('Gateway validates fixed origin, routes, private key, IP, body limit, cookies and mail relay authorization')
