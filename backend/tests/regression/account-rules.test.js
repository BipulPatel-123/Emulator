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

test("reception-created account stays patient even when body requests admin",()=>{
 const {s,user,inputs}=scenario()
  act(s,user('receptionist'),'create',{...inputs.create,role:'admin'})
  assert.equal(s.users.find(u=>u.email===inputs.create.email).role,'patient')
})

test("login rejects wrong password",()=>{
 const {s}=scenario()
  assert.throws(()=>act(s,null,'login',{email:'patient@demo.test',password:'Wrong@2026'}),{status:401})
})

test("disabled account cannot log in",()=>{
 const {s,user,patient}=scenario()
  act(s,user('admin'),'toggle',{id:patient.id})
  assert.throws(()=>act(s,null,'login',{email:patient.email,password:'Demo@2026'}),{status:401})
})

