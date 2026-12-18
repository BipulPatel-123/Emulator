import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import {blank,validate} from '../models/store.js'
const base='http://127.0.0.1:4197/api/'
const cookies={}
async function api(who,path,body,status=200){
 const r=await fetch(base+path,{method:body?'POST':'GET',headers:{cookie:cookies[who]||'','content-type':'application/json','x-medi':'1'},body:body&&JSON.stringify(body)})
 if(r.headers.has('set-cookie'))cookies[who]=r.headers.get('set-cookie').split(';')[0]
 const data=r.headers.get('content-type')==='application/pdf'?await r.text():await r.json()
 if(status)assert.equal(r.status,status,path+' '+JSON.stringify(data).slice(0,120))
 return status?data:r.status
}
test('database rejects duplicate active beds',()=>{
 const s=blank();s.admissions=[1,2].map(patient=>({patient,bed:'x',active:true}));assert.throws(()=>validate(s))
})
test('six roles, verification, booking and bed races, private reports, billing and stock',async t=>{
 const proc=spawn(process.execPath,['server.js'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'4197',DB:':memory:',FULL:'0',SEED:'1',MONGO_URI:'',ORIGIN:'',AI_URL:'',DEMO_MAIL:'1'}})
 t.after(()=>proc.kill())
 for(let i=0;i<60;i++){try{await fetch(base+'state');break}catch{await wait(100)}}
 const state=w=>api(w,'state')
 const {doctors}=await state('guest')
 assert.equal(doctors.length,3)
 const password='Demo@2026',email='other@example.test'
 const {demoCode:key}=await api('other','register',{name:'Other',email,password})
 await api('other','login',{email,password},403)
 await api('other','verify',{email,key})
 await api('other','login',{email,password})
 for(const who of ['patient','doctor','lab','admin','receptionist','pharmacist'])await api(who,'login',{email:who+'@demo.test',password})
 await api('patient','department',{name:'Denied'},403)
 const p=(await state('patient')).me.id,d=doctors[0].user
 const booking={doctor:d,slot:'2099-01-01T10:00'}
 assert.deepEqual((await Promise.all([1,2].map(()=>api('patient','book',booking,0)))).sort(),[200,409])
 await api('other','book',booking,409)
 const {appointments:[{id}],tests}=await state('doctor')
 await api('other','status',{id,status:'Cancelled'},403)
 await api('doctor','status',{id,status:'Accepted'})
 await api('doctor','prescribe',{id,text:'Fictional prescription'})
 await api('doctor','request',{id,test:tests[0].id})
 const report=(await state('lab')).reports[0].id
 for(let i=0;i<3;i++)await api('lab','progress',{id:report,slot:booking.slot})
 await api('lab','progress',{id:report,pdf:Buffer.from('%PDF-demo').toString('base64'),text:'Fictional result'})
 await api('patient','download?id='+report,null,403)
 await api('doctor','draft',{id:report})
 await api('doctor','review',{id:report,text:'Checked'})
 assert.equal(await api('patient','download?id='+report),'%PDF-demo')
 await api('other','download?id='+report,null,403)
 const {medicines,prescriptions}=await state('pharmacist')
 await api('pharmacist','sell',{id:medicines[0].id,rx:prescriptions[0].id,qty:'2'})
 assert.equal((await state('pharmacist')).medicines[0].stock,6)
 const bills=(await state('patient')).bills
 assert.equal(bills.length,2)
 await api('patient','pay',{id:bills[0].id})
 await api('patient','pay',{id:bills[0].id},409)
 const bed=(await state('admin')).beds[0].id
 assert.deepEqual((await Promise.all([p,(await state('other')).me.id].map(patient=>api('receptionist','admit',{id:bed,patient},0)))).sort(),[200,409])
 await api('receptionist','discharge',{id:(await state('admin')).admissions[0].id})
 assert.equal((await state('guest')).available,12)
 await api('patient','logout',{})
 assert.equal((await state('patient')).me,undefined)
})