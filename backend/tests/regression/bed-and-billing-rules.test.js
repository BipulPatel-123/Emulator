import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("already reserved bed cannot be assigned to another patient",()=>{
 const {s,user,other,admission}=scenario()
  assert.throws(()=>act(s,user('receptionist'),'admit',{id:admission.bed,patient:other.id}),{status:409})
})

test("patient with active admission cannot reserve a second bed",()=>{
 const {s,user,patient}=scenario()
  assert.throws(()=>act(s,user('receptionist'),'reserve',{id:s.beds[1].id,patient:patient.id}),{status:409})
})

test("reception can confirm a reservation",()=>{
 const {s,user,admission,inputs}=scenario()
  act(s,user('receptionist'),'confirm',inputs.confirm)
  assert.equal(admission.status,'Admitted')
  assert.equal(admission.active,true)
})

test("discharged bed can be reused",()=>{
 const {s,user,admission,other,inputs}=scenario()
  act(s,user('receptionist'),'discharge',inputs.discharge)
  act(s,user('receptionist'),'admit',{id:admission.bed,patient:other.id})
  assert.equal(s.admissions.filter(a=>a.active).length,1)
})

test("payment cannot settle another patient's bill",()=>{
 const {s,patient,inputs}=scenario()
  assert.throws(()=>act(s,patient,'pay',inputs.pay),{status:403})
})

test("patient can settle their own bill exactly once",()=>{
 const {s,other,inputs,bill}=scenario()
  act(s,other,'pay',inputs.pay)
  assert.equal(bill.paid,true)
  assert.equal(s.payments[0].amount,bill.amount)
  assert.throws(()=>act(s,other,'pay',inputs.pay),{status:409})
})

