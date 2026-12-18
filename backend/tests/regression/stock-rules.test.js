import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("pharmacy refuses sale beyond available stock",()=>{
 const {s,user,medicine,inputs}=scenario()
  assert.throws(()=>act(s,user('pharmacist'),'sell',{...inputs.sell,qty:String(medicine.stock+1)}),{status:409})
})

