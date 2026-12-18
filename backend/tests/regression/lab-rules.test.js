import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("unrelated doctor cannot verify a report",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user('doctor2'),'review',inputs.review),{status:403})
})

test("reviewed report is available to its patient",()=>{
 const {s,doctor,patient,inputs,report}=scenario()
  act(s,doctor,'review',inputs.review)
  assert.equal(report.status,'Reviewed')
  assert.equal(view(s,patient).reports[0].summary,inputs.review.text)
})

test("draft remains hidden from patient until doctor approval",()=>{
 const {s,doctor,patient,inputs,report}=scenario()
  act(s,doctor,'draft',inputs.draft)
  assert.equal(report.status,'Review')
  assert.equal(report.draft,inputs.draft.generated)
  assert.equal(view(s,patient).reports.length,0)
})

test("report ready for review cannot be advanced again by lab",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user('lab'),'progress',inputs.progress),{status:409})
})

test("laboratory test cannot have a zero price",()=>{
 const {s,user}=scenario()
  assert.throws(()=>act(s,user('lab'),'test',{name:'Demo test',amount:'0'}),{status:400})
})

