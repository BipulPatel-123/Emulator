import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("doctor cannot perform toggle",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"toggle",inputs["toggle"]),{status:403})
})

test("patient cannot perform toggle",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"toggle",inputs["toggle"]),{status:403})
})

test("receptionist cannot perform toggle",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"toggle",inputs["toggle"]),{status:403})
})

test("pharmacist cannot perform toggle",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"toggle",inputs["toggle"]),{status:403})
})

test("lab cannot perform toggle",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"toggle",inputs["toggle"]),{status:403})
})

test("doctor cannot perform department",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"department",inputs["department"]),{status:403})
})

test("patient cannot perform department",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"department",inputs["department"]),{status:403})
})

test("receptionist cannot perform department",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"department",inputs["department"]),{status:403})
})

test("pharmacist cannot perform department",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"department",inputs["department"]),{status:403})
})

test("lab cannot perform department",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"department",inputs["department"]),{status:403})
})

test("doctor cannot perform announce",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"announce",inputs["announce"]),{status:403})
})

test("patient cannot perform announce",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"announce",inputs["announce"]),{status:403})
})

test("receptionist cannot perform announce",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"announce",inputs["announce"]),{status:403})
})

test("pharmacist cannot perform announce",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"announce",inputs["announce"]),{status:403})
})

test("lab cannot perform announce",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"announce",inputs["announce"]),{status:403})
})

test("doctor cannot perform room",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"room",inputs["room"]),{status:403})
})

test("patient cannot perform room",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"room",inputs["room"]),{status:403})
})

test("receptionist cannot perform room",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"room",inputs["room"]),{status:403})
})

test("pharmacist cannot perform room",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"room",inputs["room"]),{status:403})
})

test("lab cannot perform room",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"room",inputs["room"]),{status:403})
})

test("doctor cannot perform bed",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"bed",inputs["bed"]),{status:403})
})

test("patient cannot perform bed",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"bed",inputs["bed"]),{status:403})
})

test("receptionist cannot perform bed",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"bed",inputs["bed"]),{status:403})
})

test("pharmacist cannot perform bed",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"bed",inputs["bed"]),{status:403})
})

test("lab cannot perform bed",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"bed",inputs["bed"]),{status:403})
})

