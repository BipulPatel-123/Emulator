import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("unrelated doctor cannot verify a report",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user('doctor2'),'review',inputs.review),{status:403})
})

