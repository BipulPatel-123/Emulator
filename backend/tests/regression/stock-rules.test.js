import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("pharmacy refuses sale beyond available stock",()=>{
 const {s,user,medicine,inputs}=scenario()
  assert.throws(()=>act(s,user('pharmacist'),'sell',{...inputs.sell,qty:String(medicine.stock+1)}),{status:409})
})

test("expired inventory cannot be sold",()=>{
 const {s,user,medicine,inputs}=scenario()
  medicine.expiry='2000-01-01'
  assert.throws(()=>act(s,user('pharmacist'),'sell',inputs.sell),{status:409})
})

test("medicine creation rejects negative stock",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user('pharmacist'),'medicine',{...inputs.medicine,stock:'-1'}),{status:400})
})

test("sale creates stock transaction and invoice",()=>{
 const {s,user,medicine,inputs,patient}=scenario()
  const count=s.bills.length,stock=medicine.stock
  act(s,user('pharmacist'),'sell',inputs.sell)
  assert.equal(medicine.stock,stock-1)
  assert.equal(s.transactions.at(-1).delta,-1)
  assert.equal(s.bills.length,count+1)
  assert.equal(s.bills.at(-1).patient,patient.id)
})

test("removed stock cannot be edited through normal inventory update",()=>{
 const {s,user,inputs}=scenario()
  act(s,user('pharmacist'),'remove',inputs.remove)
  assert.throws(()=>act(s,user('pharmacist'),'medicine',inputs.medicine),{status:403})
})

