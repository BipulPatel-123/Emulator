import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
export const names='users patients doctors staff departments appointments prescriptions records medicines suppliers transactions tests reports beds rooms admissions bills payments notifications feedback audit'.split(' ')
export const blank=()=>Object.fromEntries(names.map(k=>[k,[]]))
export const id=()=>randomUUID()
export function validate(s){
 for(const [rows,keys] of [[s.users,['email']],[s.appointments.filter(a=>a.active),['doctor slot','patient slot']],[s.admissions.filter(a=>a.active),['bed','patient']],[s.payments,['bill']]]){
  for(const key of keys)if(new Set(rows.map(r=>key.split(' ').map(k=>r[k]).join('|'))).size!==rows.length)throw Error('conflict')
 }
}
export async function open(){
 if(!process.env.MONGO_URI){
  const db=new DatabaseSync(process.env.DB||'hospital.sqlite')
  db.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY, data TEXT)')
  const read=()=>JSON.parse(db.prepare('SELECT data FROM state WHERE id=1').get()?.data||'null')||blank()
  return {read,write(fn){
   db.exec('BEGIN IMMEDIATE')
   try{const s=read(), result=fn(s);validate(s)
    db.prepare('REPLACE INTO state VALUES (1,?)').run(JSON.stringify(s));db.exec('COMMIT');return result
   }catch(e){db.exec('ROLLBACK');throw e}
  }}
 }
 const {default:m}=await import('mongoose')
 await m.connect(process.env.MONGO_URI)
 const models={}
 for(const name of names){
  const schema=new m.Schema({_id:String,created:String,patient:{type:String,ref:'users'},doctor:{type:String,ref:'users'},active:Boolean,slot:String,bed:{type:String,ref:'beds'},email:String,bill:{type:String,ref:'bills'},stock:{type:Number,min:0}},{strict:false,versionKey:false,collection:name})
  const unique={unique:true,partialFilterExpression:{active:true}}
  if(name==='users')schema.index({email:1},{unique:true})
  if(name==='appointments'){schema.index({doctor:1,slot:1},unique);schema.index({patient:1,slot:1},unique)}
  if(name==='admissions'){schema.index({bed:1},unique);schema.index({patient:1},unique)}
  if(name==='payments')schema.index({bill:1},{unique:true})
  schema.index({created:-1})
  models[name]=m.model(name,schema);await models[name].init()
 }
 const lock=m.model('Revision',new m.Schema({_id:String,n:Number}))
 await lock.updateOne({_id:'main'},{$setOnInsert:{n:0}},{upsert:true})
 async function load(session){
  const s=blank()
  for(const k of names)s[k]=(await models[k].find().session(session).lean()).map(({_id,...r})=>({...r,id:_id}))
  return s
 }
 const run=fn=>m.connection.transaction(async session=>{
  if(fn)await lock.updateOne({_id:'main'},{$inc:{n:1}},{session})
  const s=await load(session)
  if(!fn)return s
  const old=structuredClone(s),result=fn(s);validate(s)
  for(const k of names){
   const before=new Map(old[k].map(r=>[r.id,JSON.stringify(r)]))
   for(const r of s[k]){
    if(before.get(r.id)!==JSON.stringify(r)){
     const {id,...doc}=r
     await models[k].replaceOne({_id:id},{...doc,_id:id},{upsert:true,session,runValidators:true})
    }
    before.delete(r.id)
   }
   if(before.size)await models[k].deleteMany({_id:{$in:[...before.keys()]}},{session})
  }
  return result
 })
 return {read:()=>run(),write:run}
}