import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("registration rejects case-insensitive duplicate email",()=>{
 const {s}=scenario()
  assert.throws(()=>act(s,null,'register',{name:'New',email:'PATIENT@demo.test',password:'Demo@2026'}),{status:409})
})

test("new registration requires a valid email",()=>{
 const {s}=scenario()
  assert.throws(()=>act(s,null,'register',{name:'New',email:'not-an-email',password:'Demo@2026'}),{status:400})
})

test("registration rejects short passwords",()=>{
 const {s}=scenario()
  assert.throws(()=>act(s,null,'register',{name:'New',email:'abc@example.test',password:'short'}),{status:400})
})

test("admin cannot disable the currently signed-in account",()=>{
 const {s,user}=scenario()
  assert.throws(()=>act(s,user('admin'),'toggle',{id:user('admin').id}),{status:403})
})

