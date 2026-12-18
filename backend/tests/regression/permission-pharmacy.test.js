import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("doctor cannot perform medicine",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"medicine",inputs["medicine"]),{status:403})
})

test("patient cannot perform medicine",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"medicine",inputs["medicine"]),{status:403})
})

test("receptionist cannot perform medicine",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"medicine",inputs["medicine"]),{status:403})
})

test("lab cannot perform medicine",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"medicine",inputs["medicine"]),{status:403})
})

test("doctor cannot perform remove",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"remove",inputs["remove"]),{status:403})
})

test("patient cannot perform remove",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"remove",inputs["remove"]),{status:403})
})

test("receptionist cannot perform remove",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"remove",inputs["remove"]),{status:403})
})

test("lab cannot perform remove",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"remove",inputs["remove"]),{status:403})
})

test("doctor cannot perform sell",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"sell",inputs["sell"]),{status:403})
})

test("patient cannot perform sell",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"sell",inputs["sell"]),{status:403})
})

test("receptionist cannot perform sell",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"sell",inputs["sell"]),{status:403})
})

test("lab cannot perform sell",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"sell",inputs["sell"]),{status:403})
})

test("doctor cannot perform supplier",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"supplier",inputs["supplier"]),{status:403})
})

test("patient cannot perform supplier",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"supplier",inputs["supplier"]),{status:403})
})

test("receptionist cannot perform supplier",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"supplier",inputs["supplier"]),{status:403})
})

test("lab cannot perform supplier",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"supplier",inputs["supplier"]),{status:403})
})

