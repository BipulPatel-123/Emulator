import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("guest cannot perform toggle",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"toggle",inputs["toggle"]),{status:401})
})

test("guest cannot perform department",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"department",inputs["department"]),{status:401})
})

test("guest cannot perform announce",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"announce",inputs["announce"]),{status:401})
})

test("guest cannot perform room",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"room",inputs["room"]),{status:401})
})

test("guest cannot perform bed",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"bed",inputs["bed"]),{status:401})
})

test("guest cannot perform create",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"create",inputs["create"]),{status:401})
})

test("guest cannot perform emergency",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"emergency",inputs["emergency"]),{status:401})
})

test("guest cannot perform reserve",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"reserve",inputs["reserve"]),{status:401})
})

test("guest cannot perform admit",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"admit",inputs["admit"]),{status:401})
})

test("guest cannot perform confirm",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"confirm",inputs["confirm"]),{status:401})
})

test("guest cannot perform discharge",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"discharge",inputs["discharge"]),{status:401})
})

test("guest cannot perform bill",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"bill",inputs["bill"]),{status:401})
})

test("guest cannot perform hours",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"hours",inputs["hours"]),{status:401})
})

test("guest cannot perform record",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"record",inputs["record"]),{status:401})
})

test("guest cannot perform prescribe",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"prescribe",inputs["prescribe"]),{status:401})
})

test("guest cannot perform request",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"request",inputs["request"]),{status:401})
})

test("guest cannot perform draft",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"draft",inputs["draft"]),{status:401})
})

test("guest cannot perform review",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"review",inputs["review"]),{status:401})
})

test("guest cannot perform medicine",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"medicine",inputs["medicine"]),{status:401})
})

test("guest cannot perform remove",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"remove",inputs["remove"]),{status:401})
})

test("guest cannot perform sell",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"sell",inputs["sell"]),{status:401})
})

test("guest cannot perform supplier",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"supplier",inputs["supplier"]),{status:401})
})

test("guest cannot perform test",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"test",inputs["test"]),{status:401})
})

test("guest cannot perform progress",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"progress",inputs["progress"]),{status:401})
})

test("guest cannot perform book",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"book",inputs["book"]),{status:401})
})

test("guest cannot perform move",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"move",inputs["move"]),{status:401})
})

test("guest cannot perform status",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"status",inputs["status"]),{status:401})
})

test("guest cannot perform profile",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"profile",inputs["profile"]),{status:401})
})

test("guest cannot perform pay",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"pay",inputs["pay"]),{status:401})
})

test("guest cannot perform logout",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"logout",inputs["logout"]),{status:401})
})

