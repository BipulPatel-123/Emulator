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

