import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("patient cannot cancel another patient's appointment",()=>{
 const {s,other,appointment}=scenario()
  assert.throws(()=>act(s,other,'status',{id:appointment.id,status:'Cancelled'}),{status:403})
})

test("patient cannot accept their own appointment",()=>{
 const {s,user,appointment}=scenario()
  assert.throws(()=>act(s,user('patient'),'status',{id:appointment.id,status:'Accepted'}),{status:403})
})

test("doctor cannot move another doctor's appointment",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user('doctor2'),'move',inputs.move),{status:403})
})

test("booking cannot occupy an existing doctor's slot",()=>{
 const {s,other,doctor,appointment}=scenario()
  assert.throws(()=>act(s,other,'book',{doctor:doctor.id,slot:appointment.slot}),{status:409})
})

