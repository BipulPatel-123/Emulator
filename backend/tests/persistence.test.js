import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {act,view,seed} from '../services/domain.js'
import {blank} from '../models/store.js'
import {identify} from '../services/auth.js'
test('survives process restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'medi-db-'))
 try{
 for(const step of ["db.write(s=>s.departments.push({name:'Demo'}))","if(db.read().departments[0].name!=='Demo')throw Error('lost')"]){
 const result=spawnSync(process.execPath,['--input-type=module','-e',"import {open} from './models/store.js';const db=await open();"+step],{cwd:new URL('../',import.meta.url),env:{...process.env,MONGO_URI:'',DB:join(dir,'test.sqlite')}})
 assert.equal(result.status,0,result.stderr.toString())
 }
 }finally{rmSync(dir,{recursive:true,force:true})}
})
test('recovery revokes session, code is single-use and session expires',()=>{
 const s=blank(),email='demo@example.test',password='Demo1234'
 const {key}=act(s,null,'register',{email,password,name:'Test'})
 act(s,null,'verify',{email,key})
 const {token}=act(s,null,'login',{email,password})
 const reset=act(s,null,'forgot',{email})
 const data={email,key:reset.key,password:'Demo5678'}
 act(s,null,'reset',data)
 assert.ok(!identify(s,token))
 assert.throws(()=>act(s,null,'reset',data))
 const fresh=act(s,null,'login',data)
 assert.ok(identify(s,fresh.token))
 s.users[0].expires=0
 assert.ok(!identify(s,fresh.token))
})
test('reschedule, cancel, reuse slot and hide unreviewed text',()=>{
 const s=blank();seed(s)
 const patient=s.users.find(v=>v.role==='patient'),doctor=s.doctors[0].user
 const booking={doctor,slot:'2099-01-01T09:00'}
 act(s,patient,'book',booking)
 const id=s.appointments[0].id
 act(s,patient,'move',{id,slot:'2099-01-01T11:15'})
 act(s,patient,'status',{id,status:'Cancelled'})
 act(s,patient,'book',{doctor,slot:'2099-01-01T11:15'})
 s.reports.push({patient:patient.id,doctor,status:'Review',text:'restricted'})
 assert.equal(view(s,patient).reports.length,0)
 assert.equal(view(s,patient).appointments.filter(a=>a.active).length,1)
})