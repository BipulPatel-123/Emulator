import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("registration rejects case-insensitive duplicate email",()=>{
 const {s}=scenario()
  assert.throws(()=>act(s,null,'register',{name:'New',email:'PATIENT@demo.test',password:'Demo@2026'}),{status:409})
})

