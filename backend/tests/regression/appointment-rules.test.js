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

test("patient cannot book two doctors in the same slot",()=>{
 const {s,patient,user,appointment}=scenario()
  assert.throws(()=>act(s,patient,'book',{doctor:user('doctor2').id,slot:appointment.slot}),{status:409})
})

test("doctor cannot create a follow-up without patient history",()=>{
 const {s,doctor,inputs}=scenario()
  assert.throws(()=>act(s,doctor,'book',inputs.book),{status:403})
})

test("booking rejects invalid quarter-hour boundaries",()=>{
 const {s,other,inputs}=scenario()
  assert.throws(()=>act(s,other,'book',{...inputs.book,slot:'2099-01-01T11:07'}),{status:400})
})

test("booking rejects an elapsed slot",()=>{
 const {s,other,inputs}=scenario()
  assert.throws(()=>act(s,other,'book',{...inputs.book,slot:'2000-01-01T11:00'}),{status:400})
})

test("booking rejects a slot outside consultation hours",()=>{
 const {s,other,inputs}=scenario()
  assert.throws(()=>act(s,other,'book',{...inputs.book,slot:'2099-01-01T18:00'}),{status:400})
})

test("rescheduling preserves the token and requests confirmation",()=>{
 const {s,patient,appointment,inputs}=scenario()
  const token=appointment.token
  act(s,patient,'move',inputs.move)
  assert.equal(appointment.token,token)
  assert.equal(appointment.slot,inputs.move.slot)
  assert.equal(appointment.status,'Requested')
})

test("cancelling releases the slot for another patient",()=>{
 const {s,patient,other,doctor,appointment}=scenario()
  act(s,patient,'status',{id:appointment.id,status:'Cancelled'})
  act(s,other,'book',{doctor:doctor.id,slot:appointment.slot})
  assert.equal(s.appointments.filter(a=>a.active).length,1)
})

test("patient cannot assign queue priority",()=>{
 const {s,patient,appointment}=scenario()
  assert.throws(()=>act(s,patient,'status',{id:appointment.id,status:'Priority'}),{status:403})
})

test("reception can toggle manual queue priority",()=>{
 const {s,user,appointment}=scenario()
  act(s,user('receptionist'),'status',{id:appointment.id,status:'Priority'})
  assert.equal(appointment.priority,true)
  act(s,user('receptionist'),'status',{id:appointment.id,status:'Priority'})
  assert.equal(appointment.priority,false)
})

test("only a doctor may complete an accepted consultation",()=>{
 const {s,user,appointment}=scenario()
  assert.throws(()=>act(s,user('admin'),'status',{id:appointment.id,status:'Complete'}),{status:403})
})

test("doctor completion closes the appointment",()=>{
 const {s,doctor,appointment}=scenario()
  act(s,doctor,'status',{id:appointment.id,status:'Complete'})
  assert.equal(appointment.active,false)
  assert.equal(appointment.status,'Complete')
})

test("doctor cannot record consultation after appointment completion",()=>{
 const {s,doctor,appointment,inputs}=scenario()
  act(s,doctor,'status',{id:appointment.id,status:'Complete'})
  assert.throws(()=>act(s,doctor,'record',inputs.record),{status:403})
})

test("doctor hours must have an increasing range",()=>{
 const {s,doctor}=scenario()
  assert.throws(()=>act(s,doctor,'hours',{start:'18',end:'10'}),{status:400})
})

