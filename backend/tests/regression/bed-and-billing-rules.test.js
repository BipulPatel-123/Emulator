import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("already reserved bed cannot be assigned to another patient",()=>{
 const {s,user,other,admission}=scenario()
  assert.throws(()=>act(s,user('receptionist'),'admit',{id:admission.bed,patient:other.id}),{status:409})
})

