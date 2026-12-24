import assert from 'node:assert/strict'
import {verifyBadge} from './badge.mjs'
import {onboarding} from './hire.mjs'
import {change} from './workspace.mjs'
const owner={role:'owner',email:'owner@example.com'}
let [row]=onboarding({name:'Test Person',department:'PR',position:'Manager',day:'2026-12-25',email:'person@example.com',accepted:true},owner)
let enabled=true
const db={collection:name=>({findOne:q=>name==='workspace'?Object.keys(q).every(k=>row[k]===q[k])?row:null:enabled?{_id:1}:null})}
const id=row.fields['Employee ID'],token=row.badgeToken
assert.match(id,/^OM-[A-F0-9]{12}$/)
assert((await verifyBadge(db,token)).onboarding)
row=change({...row,status:'Active',fields:{Department:'Design','Employee ID':'FAKE'}},row,owner)
assert.equal(row.fields['Employee ID'],id)
assert.equal((await verifyBadge(db,token)).department,'Design')
assert(!('email' in await verifyBadge(db,token)))
enabled=false
assert.equal(await verifyBadge(db,token),null)
enabled=true
row=change({...row,reissueBadge:true},row,owner)
assert.equal(await verifyBadge(db,token),null)
const second=row.badgeToken
assert(await verifyBadge(db,second))
row=change({...row,status:'Offboarded'},row,owner)
assert.equal(await verifyBadge(db,second),null)
row=change({...row,status:'Active'},row,owner)
assert.notEqual(row.badgeToken,second)
assert.equal(row.fields['Employee ID'],id)
console.log('ID assignment, transfer, privacy, suspension, rotation and offboarding passed')
