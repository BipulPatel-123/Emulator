import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("doctor cannot perform create",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"create",inputs["create"]),{status:403})
})

test("patient cannot perform create",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"create",inputs["create"]),{status:403})
})

test("pharmacist cannot perform create",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"create",inputs["create"]),{status:403})
})

test("lab cannot perform create",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"create",inputs["create"]),{status:403})
})

test("doctor cannot perform emergency",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"emergency",inputs["emergency"]),{status:403})
})

test("patient cannot perform emergency",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"emergency",inputs["emergency"]),{status:403})
})

test("pharmacist cannot perform emergency",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"emergency",inputs["emergency"]),{status:403})
})

test("lab cannot perform emergency",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"emergency",inputs["emergency"]),{status:403})
})

test("doctor cannot perform reserve",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"reserve",inputs["reserve"]),{status:403})
})

test("patient cannot perform reserve",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"reserve",inputs["reserve"]),{status:403})
})

test("pharmacist cannot perform reserve",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"reserve",inputs["reserve"]),{status:403})
})

test("lab cannot perform reserve",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"reserve",inputs["reserve"]),{status:403})
})

test("doctor cannot perform admit",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"admit",inputs["admit"]),{status:403})
})

test("patient cannot perform admit",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"admit",inputs["admit"]),{status:403})
})

test("pharmacist cannot perform admit",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"admit",inputs["admit"]),{status:403})
})

test("lab cannot perform admit",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"admit",inputs["admit"]),{status:403})
})

test("doctor cannot perform confirm",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"confirm",inputs["confirm"]),{status:403})
})

test("patient cannot perform confirm",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"confirm",inputs["confirm"]),{status:403})
})

test("pharmacist cannot perform confirm",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"confirm",inputs["confirm"]),{status:403})
})

test("lab cannot perform confirm",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"confirm",inputs["confirm"]),{status:403})
})

test("doctor cannot perform discharge",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"discharge",inputs["discharge"]),{status:403})
})

test("patient cannot perform discharge",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"discharge",inputs["discharge"]),{status:403})
})

test("pharmacist cannot perform discharge",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"discharge",inputs["discharge"]),{status:403})
})

test("lab cannot perform discharge",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"discharge",inputs["discharge"]),{status:403})
})

test("doctor cannot perform bill",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"bill",inputs["bill"]),{status:403})
})

test("patient cannot perform bill",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("patient"),"bill",inputs["bill"]),{status:403})
})

test("pharmacist cannot perform bill",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("pharmacist"),"bill",inputs["bill"]),{status:403})
})

test("lab cannot perform bill",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("lab"),"bill",inputs["bill"]),{status:403})
})

