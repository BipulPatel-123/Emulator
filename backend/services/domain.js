import {id} from '../models/store.js'
import {hash,match,issue,digest} from './auth.js'
export const roles=['admin','doctor','patient','receptionist','pharmacist','lab']
export function check(ok,message='Access denied',status=403){
 if(!ok)throw Object.assign(Error(message),{status})
}
export function clean(x,max=150){
 check(typeof x==='string'&&x.trim()&&x.length<=max&&!x.includes('\0'),'Check the required fields',400)
 return x.trim()
}
const row=(s,k,data)=>{const item={id:id(),created:new Date().toISOString(),...data};s[k].push(item);return item}
const get=(s,k,key)=>{const v=s[k].find(r=>r.id===key);check(v,'Record unavailable',404);return v}
const pick=(x,options)=>{check(options.includes(x),'Invalid selection',400);return x}
const email=x=>{x=clean(x).toLowerCase();check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x),'Invalid email',400);return x}
const password=x=>{check(typeof x==='string'&&x.length>=8&&Buffer.byteLength(x)<=72,'Use 8–72 password bytes',400);return hash(x)}
const code=(u,type)=>{const key=id();Object.assign(u,{code:digest(key),purpose:type,until:Date.now()+900000});return {mail:u.email,key,type}}
function account(s,b,role,verified=false){
 const address=email(b.email)
 check(!s.users.some(u=>u.email===address),'Email already registered',409)
 const u=row(s,'users',{name:clean(b.name),email:address,role,verified,hash:password(clean(b.password))})
 if(role==='doctor')row(s,'doctors',{user:u.id,department:get(s,'departments',b.department).id,start:9,end:17})
 else row(s,role==='patient'?'patients':'staff',{user:u.id})
 return u
}
export function seed(s){
 if(s.users.length||process.env.SEED==='0')return
 const deps=['General Medicine','Cardiology','Paediatrics'].map(name=>row(s,'departments',{name}))
 ;['Arjun Rao','Dr Meera Sen','Aarav Kapoor','Tara Jain','Kabir Shah','Neha Roy','Dr Rishi Das','Dr Maya Sinha'].forEach((name,i)=>{
 const role=roles[i]||'doctor'
 account(s,{name,email:(roles[i]||'doctor'+(i-4))+'@demo.test',password:'Demo@2026',department:deps[Math.max(0,i-5)].id},role,true)
 })
 for(const ward of ['ICU','General','Private']){
 const room=row(s,'rooms',{name:ward})
 for(let i=1;i<=4;i++)row(s,'beds',{name:ward+' '+i,room:room.id})
 }
 row(s,'tests',{name:'Sample panel',amount:450})
 const supplier=row(s,'suppliers',{name:'Demo Supply'})
 row(s,'medicines',{name:'Demo item A',category:'Demo',supplier:supplier.id,stock:8,expiry:'2030-01-01',amount:25})
}
export function view(s,u){
 const users=s.users.filter(v=>!v.disabled)
 const doctors=s.doctors.filter(d=>users.some(v=>v.id===d.user)).map(d=>({...d,name:users.find(v=>v.id===d.user).name}))
 const pub={doctors,departments:s.departments,tests:s.tests,capacity:s.beds.length,available:s.beds.length-s.admissions.filter(a=>a.active).length}
 if(!u)return pub
 const role=u.role,admin=role==='admin',desk=admin||role==='receptionist',doc=role==='doctor',lab=role==='lab',rx=role==='pharmacist'
 const related=a=>doc?a.doctor===u.id:role==='patient'&&a.patient===u.id
 const appointments=s.appointments.filter(a=>desk||related(a)).map(a=>({...a,wait:a.active?15*s.appointments.filter(v=>v.active&&v.doctor===a.doctor&&v.slot.slice(0,10)===a.slot.slice(0,10)&&order(v)<order(a)).length:0}))
 const reports=s.reports.filter(a=>admin||lab||doc&&related(a)||related(a)&&a.status==="Reviewed").map(({data,file,draft,...r})=>({...r,...(admin?{text:undefined,summary:undefined}:{}),...(doc?{draft}:{})}))
 const prescriptions=s.prescriptions.filter(a=>rx||related(a))
 const ids=new Set([...appointments,...reports,...prescriptions].map(a=>a.patient))
 return {...pub,me:{id:u.id,name:u.name,email:u.email,phone:u.phone,role},
 users:s.users.filter(v=>admin||v.role==='patient'&&(desk||ids.has(v.id)||v.id===u.id)).map(({id,name,role,disabled,email,phone})=>({id,name,role,disabled,...(desk?{email,phone}:{})})),
 appointments,busy:s.appointments.filter(a=>a.active).map(({doctor,slot})=>({doctor,slot})),
 reports,prescriptions,records:s.records.filter(related).map(({data,file,...r})=>r),
 bills:s.bills.filter(a=>desk||a.patient===u.id||a.owner===u.id),
 notifications:s.notifications.filter(a=>!a.user||a.user===u.id),
 ...(desk?{beds:s.beds,rooms:s.rooms,admissions:s.admissions}:{}),
 ...(admin||rx?{medicines:s.medicines,suppliers:s.suppliers,transactions:s.transactions}:{}),
 ...(admin?{audit:s.audit,feedback:s.feedback,payments:s.payments}:{})}
}
function order(a){return (a.priority?'0':'1')+a.slot}
export function act(s,u,op,b){
 const t=k=>clean(b[k]), num=(k,min=0,max=1000000)=>{const n=Number(t(k));check(Number.isSafeInteger(n)&&n>=min&&n<=max,'Invalid '+k,400);return n}
 const notify=(text,user)=>row(s,'notifications',{text,user})
 const audit=()=>row(s,'audit',{action:op,user:u?.id,target:b.id||''})
 if(op==='register')return code(account(s,b,'patient'),'verify')
 if(op==='feedback'){row(s,'feedback',{name:t('name'),text:clean(b.text,1500),rating:num('rating',1,5)});return {}}
 if(['login','forgot','verify','reset'].includes(op)){
  const address=email(b.email);u=s.users.find(v=>v.email===address&&!v.disabled)
  if(op==='forgot')return u?code(u,u.verified?'reset':'verify'):{}
  check(u,'Account or credentials invalid',401)
  if(op==='login'){
   check(match(t('password'),u.hash),'Account or credentials invalid',401)
   check(u.verified,'Verify your email first');audit();return {token:issue(u)}
  }
  check(u.purpose===op&&u.code===digest(t('key'))&&u.until>Date.now(),'Invalid or expired code',400)
  if(op==='reset')u.hash=password(clean(b.password))
  u.verified=true;delete u.code;delete u.session;audit();return {}
 }
 check(u,'Please sign in',401)
 const allow=(...allowed)=>check(allowed.includes(u.role))
 const desk=()=>allow('admin','receptionist')
 const patient=()=>{const p=get(s,'users',u.role==='patient'?u.id:b.patient);check(p.role==='patient'&&!p.disabled);return p.id}
 const one=k=>get(s,k,t('id'))
 const own=a=>{if(u.role==='doctor')check(a.doctor===u.id);else if(u.role==='patient')check(a.patient===u.id);else desk()}
 const conflict=(ok,msg)=>check(ok,msg,409)
 const bill=(patient,name,amount,source)=>row(s,'bills',{patient,name,amount,source,owner:u.id,paid:false})
 const link=a=>({patient:a.patient,doctor:a.doctor,appointment:a.id})
 const slot=(patient,doctor,except)=>{
  const value=t('slot'),hour=Number(value.slice(11,13)),d=s.doctors.find(d=>d.user===doctor)
  check(d&&!get(s,'users',doctor).disabled&&/^\d{4}-\d\d-\d\dT\d\d:(00|15|30|45)$/.test(value)&&Date.parse(value+':00+05:30')>Date.now()&&hour>=d.start&&hour<d.end,'Select a future 15-minute slot inside consultation hours (IST)',400)
  conflict(!s.appointments.some(a=>a.id!==except&&a.active&&a.slot===value&&(a.doctor===doctor||a.patient===patient)),'Slot already booked')
  return value
 }
 audit()
 switch(op){
 case 'logout':delete u.session;break
 case 'profile':u.name=t('name');u.phone=t('phone');break
 case 'create':desk();account(s,b,u.role==='admin'?pick(b.role,roles):'patient',true);break
 case 'toggle':{allow('admin');const v=one('users');check(v!==u);v.disabled=!v.disabled;delete v.session;break}
 case 'department':allow('admin');row(s,'departments',{name:t('name')});break
 case 'announce':allow('admin');notify(t('text'));break
 case 'emergency':desk();for(const v of s.users.filter(v=>v.role!=='patient'))notify('Staff coordination • '+t('text'),v.id);break
 case 'hours':{allow('doctor');const start=num('start',0,22),end=num('end',1,23);check(end>start,'Invalid hours',400);Object.assign(s.doctors.find(d=>d.user===u.id),{start,end});break}
 case 'book':{
  const doctor=u.role==='doctor'?u.id:t('doctor'),p=patient()
  if(u.role==='doctor')check(s.appointments.some(a=>a.doctor===doctor&&a.patient===p&&['Accepted','Complete'].includes(a.status)))
  else if(u.role!=='patient')desk()
  const a=row(s,'appointments',{patient:p,doctor,slot:slot(p,doctor),token:s.appointments.length+1,active:true,status:'Requested'})
  notify('Booking #'+a.token+' • '+a.slot,p);notify('New request #'+a.token,doctor);break
 }
 case 'move':case 'status':{
  const a=one('appointments');own(a);conflict(a.active,'Appointment closed')
  if(op==='move'){a.slot=slot(a.patient,a.doctor,a.id);a.status='Requested'}
  else if(b.status==='Priority'){allow('admin','doctor','receptionist');a.priority=!a.priority}
  else{
   const status=pick(b.status,['Accepted','Rejected','Cancelled','Complete'])
   if(u.role==='patient')check(status==='Cancelled')
   if(status==='Complete')check(a.status==='Accepted'&&u.role==='doctor')
   a.status=status;a.active=status==='Accepted'
  }
  notify('#'+a.token+' '+a.status+' • '+a.slot,a.patient);break
 }
 case 'record':case 'prescribe':case 'request':{
  allow('doctor');const a=one('appointments');own(a);check(a.status==='Accepted')
  if(op==='request'){
   const test=get(s,'tests',t('test'));row(s,'reports',{...link(a),name:test.name,status:'Requested'});bill(a.patient,test.name,test.amount,'Lab')
  }else row(s,op==='record'?'records':'prescriptions',{...link(a),text:clean(b.text,4000),...(op==='record'?b.attachment:{})})
  break
 }
 case 'test':allow('admin','lab');row(s,'tests',{name:t('name'),amount:num('amount',1)});break
 case 'progress':{
  allow('admin','lab');const a=one('reports')
  const next={Requested:'Scheduled',Scheduled:'Collected',Collected:'Processing',Processing:'Review'}[a.status]
  conflict(next,'Report already submitted')
  if(next==='Scheduled'){a.slot=t('slot');check(Date.parse(a.slot+':00+05:30')>Date.now(),'Choose a future time',400)}
  if(next==='Review'){check(b.attachment,'Upload a PDF',400);Object.assign(a,b.attachment,{text:clean(b.text,4000)});notify('Report awaiting review',a.doctor)}
  a.status=next;break
 }
 case 'draft':case 'review':{
  allow('doctor');const a=one('reports');own(a);check(a.status==='Review')
  if(op==='draft')a.draft=clean(b.generated,5000)
  else{a.summary=clean(b.text,4000);a.status='Reviewed';notify('Report reviewed',a.patient)}
  break
 }
 case 'room':case 'supplier':allow('admin',op==='supplier'?'pharmacist':'admin');row(s,op==='room'?'rooms':'suppliers',{name:t('name')});break
 case 'bed':allow('admin');row(s,'beds',{name:t('name'),room:get(s,'rooms',t('room')).id});break
 case 'reserve':case 'admit':{
  desk();const bed=one('beds').id,p=patient()
  conflict(!s.admissions.some(a=>a.active&&(a.patient===p||a.bed===bed)),'Bed or patient already assigned')
  row(s,'admissions',{bed,patient:p,active:true,status:op==='reserve'?'Reserved':'Admitted'});break
 }
 case 'confirm':case 'discharge':{
  desk();const a=one('admissions');conflict(a.active,'Already released')
  a.active=op==='confirm';a.status=a.active?'Admitted':'Released';a.updated=new Date().toISOString();break
 }
 case 'medicine':case 'remove':case 'sell':{
  allow('admin','pharmacist');const m=b.id?one('medicines'):row(s,'medicines',{})
  const before=m.stock||0;check(!m.removed)
  if(op==='remove'){m.removed=true;m.stock=0}
  if(op==='medicine'){
   check(/^\d{4}-\d\d-\d\d$/.test(t('expiry')),'Invalid expiry',400)
   Object.assign(m,{name:t('name'),category:t('category'),supplier:get(s,'suppliers',t('supplier')).id,stock:num('stock'),expiry:b.expiry,amount:num('amount',1)})
  }
  if(op==='sell'){
   const rx=get(s,'prescriptions',t('rx')),qty=num('qty',1)
   conflict(m.stock>=qty&&Date.parse(m.expiry)>Date.now(),'Stock expired or insufficient')
   m.stock-=qty;bill(rx.patient,m.name+' × '+qty,m.amount*qty,'Pharmacy')
  }
  row(s,'transactions',{medicine:m.id,name:m.name,delta:m.stock-before,action:op});break
 }
 case 'bill':desk();bill(patient(),t('name'),num('amount',1),'Desk');break
 case 'pay':{
  const a=one('bills');if(u.role==='patient')check(a.patient===u.id);else if(a.owner!==u.id)desk()
  conflict(!a.paid,'Already paid');a.paid=true;row(s,'payments',{bill:a.id,amount:a.amount,source:a.source});break
 }
 default:check(false,'Unknown operation',404)
 }
 return {}
}
