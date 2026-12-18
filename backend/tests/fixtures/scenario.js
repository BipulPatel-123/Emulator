import {blank} from '../../models/store.js'
import {act,seed} from '../../services/domain.js'

const template=blank()
process.env.SEED='1'
seed(template)
const actor=role=>template.users.find(u=>u.email===role+'@demo.test')
act(template,actor('admin'),'create',{name:'Demo visitor',email:'visitor@example.test',password:'Demo@2026',role:'patient'})
const visitor=template.users.find(u=>u.email==='visitor@example.test')
const patient=actor('patient'),doctor=actor('doctor')
const time='2099-01-01T10:00'
act(template,patient,'book',{doctor:doctor.id,slot:time})
const a=template.appointments[0]
act(template,doctor,'status',{id:a.id,status:'Accepted'})
act(template,doctor,'record',{id:a.id,text:'Fictional consultation'})
act(template,doctor,'prescribe',{id:a.id,text:'Fictional sample only'})
act(template,doctor,'request',{id:a.id,test:template.tests[0].id})
const report=template.reports[0]
for(let i=0;i<3;i++)act(template,actor('lab'),'progress',{id:report.id,slot:time})
act(template,actor('lab'),'progress',{id:report.id,attachment:{data:'JVBERi0=',hasFile:true},text:'Fictional lab transcription'})
act(template,actor('receptionist'),'reserve',{id:template.beds[0].id,patient:patient.id})
act(template,actor('receptionist'),'bill',{patient:visitor.id,name:'Fictional desk service',amount:'100'})
template.medicines[0].expiry='2099-01-01'

export function scenario(){
 const s=structuredClone(template)
 const user=role=>s.users.find(u=>u.email===role+'@demo.test')
 const other=s.users.find(u=>u.id===visitor.id)
 const patient=user('patient'),doctor=user('doctor')
 const appointment=s.appointments[0],report=s.reports[0],medicine=s.medicines[0],admission=s.admissions[0],bill=s.bills.find(b=>b.source==='Desk'),rx=s.prescriptions[0]
 const medicineInput={id:medicine.id,name:'Demo item',category:'Demo',supplier:s.suppliers[0].id,stock:'9',amount:'25',expiry:'2099-01-01'}
 const inputs={
  profile:{name:'Demo name',phone:'12345'},
  create:{name:'Sample user',email:'new@example.test',password:'Demo@2026',role:'patient'},
  toggle:{id:other.id},department:{name:'Demo department'},announce:{text:'Demo notice'},emergency:{text:'Demo coordination'},
  hours:{start:'10',end:'18'},book:{patient:other.id,doctor:doctor.id,slot:'2099-01-01T11:00'},
  move:{id:appointment.id,slot:'2099-01-01T11:00'},status:{id:appointment.id,status:'Accepted'},
  record:{id:appointment.id,text:'Demo report'},prescribe:{id:appointment.id,text:'Demo prescription'},request:{id:appointment.id,test:s.tests[0].id},
  test:{name:'Demo lab test',amount:'100'},progress:{id:report.id,slot:'2099-01-01T12:00'},
  draft:{id:report.id,generated:'Unverified demo draft'},review:{id:report.id,text:'Reviewed by doctor'},
  room:{name:'Sample room'},supplier:{name:'Sample supplier'},bed:{name:'Sample bed',room:s.rooms[0].id},
  reserve:{id:s.beds[1].id,patient:other.id},admit:{id:s.beds[1].id,patient:other.id},
  confirm:{id:admission.id},discharge:{id:admission.id},medicine:medicineInput,remove:{id:medicine.id},
  sell:{id:medicine.id,rx:rx.id,qty:'1'},bill:{patient:other.id,name:'Demo bill',amount:'300'},pay:{id:bill.id},logout:{}
 }
 return {s,user,other,patient,doctor,appointment,report,medicine,admission,bill,rx,inputs}
}
