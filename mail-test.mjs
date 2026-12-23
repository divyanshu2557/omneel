import assert from 'node:assert/strict'
import {createVerifier} from './verification.mjs'
let row,code
const col={createIndex(){},updateOne(f,u){
 if(u.$set){row={_id:f._id,...u.$set};return}
 if(row?._id!==f._id||row.expires<=f.expires.$gt||row.attempts>=f.attempts.$lt)return {matchedCount:0}
 row.attempts++
 return {matchedCount:1}
},deleteOne(f){
 if(row?._id!==f._id||row.digest!==f.digest||row.expires<=f.expires.$gt)return {deletedCount:0}
 row=null;return {deletedCount:1}
}}
const verify=await createVerifier({collection:()=>col},(a,p,c)=>code=c,'x'.repeat(32))
const login=c=>verify('test@example.com','/api/login',c)
assert.equal(await login(),null)
assert.equal(await verify('test@example.com','/api/reset',code),false)
assert.equal(await login(code),true)
assert.equal(await login(code),false)
await login()
row.expires=new Date(0)
assert.equal(await login(code),false)
await login()
for(let i=0;i<5;i++)assert.equal(await login(code==='00000000'?'00000001':'00000000'),false)
assert.equal(await login(code),false)
console.log('Code purpose, use, replay, expiry and attempt cap passed')
