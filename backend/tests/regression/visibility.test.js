import test from 'node:test'
import assert from 'node:assert/strict'
import {act,view} from '../../services/domain.js'
import {scenario} from '../fixtures/scenario.js'

test("public state excludes identity and clinical collections",()=>{
 const {s}=scenario()
  const v=view(s,null)
  for(const key of ['me','users','appointments','reports','records','prescriptions','bills','audit','notifications'])assert.ok(!Object.hasOwn(v,key),key)
  assert.equal(v.capacity,12)
})

