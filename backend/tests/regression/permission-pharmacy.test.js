import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("doctor cannot perform medicine",()=>{
 const {s,user,inputs}=scenario()
  assert.throws(()=>act(s,user("doctor"),"medicine",inputs["medicine"]),{status:403})
})

