import {handle} from '../backend.mjs'
import {webHandler} from '../bridge.mjs'
import {forward,relay} from '../gateway.mjs'
import {smtp} from '../verification.mjs'
const direct=webHandler(handle)
export default {fetch:async request=>{
 if(new URL(request.url).pathname==='/api/mail-relay')return relay(request,process.env.OMNEEL_MAIL_RELAY_SECRET,(...args)=>smtp()(...args))
 if(process.env.OMNEEL_BACKEND_URL)return forward(request,process.env.OMNEEL_BACKEND_URL,process.env.OMNEEL_PROXY_SECRET)
 return direct(request)
}}
