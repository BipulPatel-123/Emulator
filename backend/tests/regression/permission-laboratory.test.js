import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("doctor cannot perform test",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"test",inputs["test"]),{status:403})
})

test("patient cannot perform test",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"test",inputs["test"]),{status:403})
})

test("receptionist cannot perform test",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"test",inputs["test"]),{status:403})
})

test("pharmacist cannot perform test",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"test",inputs["test"]),{status:403})
})

test("doctor cannot perform progress",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"progress",inputs["progress"]),{status:403})
})

test("patient cannot perform progress",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"progress",inputs["progress"]),{status:403})
})

test("receptionist cannot perform progress",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"progress",inputs["progress"]),{status:403})
})

test("pharmacist cannot perform progress",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"progress",inputs["progress"]),{status:403})
})

