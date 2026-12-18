import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("admin cannot perform hours",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("admin"),"hours",inputs["hours"]),{status:403})
})

test("patient cannot perform hours",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"hours",inputs["hours"]),{status:403})
})

test("receptionist cannot perform hours",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"hours",inputs["hours"]),{status:403})
})

test("pharmacist cannot perform hours",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"hours",inputs["hours"]),{status:403})
})

test("lab cannot perform hours",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"hours",inputs["hours"]),{status:403})
})

test("admin cannot perform record",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("admin"),"record",inputs["record"]),{status:403})
})

test("patient cannot perform record",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"record",inputs["record"]),{status:403})
})

test("receptionist cannot perform record",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"record",inputs["record"]),{status:403})
})

test("pharmacist cannot perform record",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"record",inputs["record"]),{status:403})
})

test("lab cannot perform record",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"record",inputs["record"]),{status:403})
})

test("admin cannot perform prescribe",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("admin"),"prescribe",inputs["prescribe"]),{status:403})
})

test("patient cannot perform prescribe",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"prescribe",inputs["prescribe"]),{status:403})
})

test("receptionist cannot perform prescribe",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"prescribe",inputs["prescribe"]),{status:403})
})

test("pharmacist cannot perform prescribe",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"prescribe",inputs["prescribe"]),{status:403})
})

test("lab cannot perform prescribe",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"prescribe",inputs["prescribe"]),{status:403})
})

test("admin cannot perform request",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("admin"),"request",inputs["request"]),{status:403})
})

test("patient cannot perform request",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"request",inputs["request"]),{status:403})
})

test("receptionist cannot perform request",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"request",inputs["request"]),{status:403})
})

test("pharmacist cannot perform request",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"request",inputs["request"]),{status:403})
})

test("lab cannot perform request",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"request",inputs["request"]),{status:403})
})

test("admin cannot perform draft",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("admin"),"draft",inputs["draft"]),{status:403})
})

test("patient cannot perform draft",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"draft",inputs["draft"]),{status:403})
})

test("receptionist cannot perform draft",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"draft",inputs["draft"]),{status:403})
})

test("pharmacist cannot perform draft",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"draft",inputs["draft"]),{status:403})
})

test("lab cannot perform draft",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"draft",inputs["draft"]),{status:403})
})

test("admin cannot perform review",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("admin"),"review",inputs["review"]),{status:403})
})

test("patient cannot perform review",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"review",inputs["review"]),{status:403})
})

test("receptionist cannot perform review",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("receptionist"),"review",inputs["review"]),{status:403})
})

test("pharmacist cannot perform review",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"review",inputs["review"]),{status:403})
})

test("lab cannot perform review",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"review",inputs["review"]),{status:403})
})

