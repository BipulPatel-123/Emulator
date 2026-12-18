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

test("patient view omits another patient's invoices",()=>{
 const {s,patient,bill}=scenario()
  assert.ok(!view(s,patient).bills.some(b=>b.id===bill.id))
})

test("unrelated patient sees no consultation notes",()=>{
 const {s,other}=scenario()
  assert.equal(view(s,other).records.length,0)
})

test("unrelated doctor sees no patient records",()=>{
 const {s,user}=scenario()
  assert.equal(view(s,user('doctor2')).records.length,0)
})

test("patients cannot read unreviewed report text",()=>{
 const {s,patient}=scenario()
  assert.equal(view(s,patient).reports.length,0)
})

test("doctor state excludes raw private PDF bytes",()=>{
 const {s,doctor}=scenario()
  const r=view(s,doctor).reports[0]
  assert.ok(!Object.hasOwn(r,'data'))
  assert.ok(!Object.hasOwn(r,'file'))
})

test("admin view hides clinical report transcription",()=>{
 const {s,user}=scenario()
  const r=view(s,user('admin')).reports[0]
  assert.equal(r.text,undefined)
  assert.equal(r.summary,undefined)
})

test("pharmacist can see prescription but not consultation notes",()=>{
 const {s,user}=scenario()
  const v=view(s,user('pharmacist'))
  assert.equal(v.prescriptions.length,1)
  assert.equal(v.records.length,0)
})

test("lab role cannot see private consultation notes",()=>{
 const {s,user}=scenario()
  assert.equal(view(s,user('lab')).records.length,0)
})

test("disabled physician disappears from public directory",()=>{
 const {s,user,doctor}=scenario()
  act(s,user('admin'),'toggle',{id:doctor.id})
  assert.ok(!view(s,null).doctors.some(x=>x.user===doctor.id))
})

test("state projection never exposes password hashes",()=>{
 const {s,user}=scenario()
  const users=view(s,user('admin')).users
  for(const u of users){assert.ok(!Object.hasOwn(u,'hash'));assert.ok(!Object.hasOwn(u,'session'));assert.ok(!Object.hasOwn(u,'code'))}
})

