import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("pharmacist cannot perform book",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"book",inputs["book"]),{status:403})
})

test("lab cannot perform book",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"book",inputs["book"]),{status:403})
})

test("pharmacist cannot perform move",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"move",inputs["move"]),{status:403})
})

test("lab cannot perform move",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"move",inputs["move"]),{status:403})
})

test("pharmacist cannot perform status",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"status",inputs["status"]),{status:403})
})

test("lab cannot perform status",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"status",inputs["status"]),{status:403})
})

