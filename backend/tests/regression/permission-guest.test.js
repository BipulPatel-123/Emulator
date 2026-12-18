import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("guest cannot perform toggle",()=>{
 const {s,inputs}=scenario()
  assert.throws(()=>act(s,null,"toggle",inputs["toggle"]),{status:401})
})

