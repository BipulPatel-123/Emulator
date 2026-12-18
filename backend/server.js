import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {open} from './models/store.js'
import {act,view,seed,check,clean} from './services/domain.js'
import {full,identify} from './services/auth.js'
import {compute,faq} from './services/intelligence.js'
const env=process.env,db=await open()
await db.write(seed)
const port=Number(env.PORT||4173),origin=env.ORIGIN||'http://localhost:'+port
const cloud=env.CLOUDINARY_URL&&full?(await import('cloudinary')).v2:null
const smtp=env.SMTP_URL&&full?(await import('nodemailer')).default.createTransport(env.SMTP_URL):null
const limits=new Map()
let io
async function handle(req,res){
 const send=(data,type='application/json')=>{res.setHeader('Content-Type',type);res.end(type==='application/json'?JSON.stringify(data):data)}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
 try{
 const url=new URL(req.url,'http://localhost'),path=url.pathname
 if(!path.startsWith('/api/')){
  const root=full?'dist':''
  check(full?/^\/(index.html|assets\/[\w.-]+|logo.svg|manifest.webmanifest|sw.js)?$/.test(path):['/','/src/app.js','/src/style.css','/logo.svg','/manifest.webmanifest','/sw.js'].includes(path),'Not found',404)
  const file=path==='/'?(full?'/index.html':'/local.html'):path
  const base=root||(['/logo.svg','/manifest.webmanifest','/sw.js'].includes(path)?'public':'')
  return send(await readFile(new URL('../frontend/'+base+file,import.meta.url)),{js:'text/javascript',css:'text/css',svg:'image/svg+xml',webmanifest:'application/manifest+json',html:'text/html'}[file.split('.').pop()])
 }
 const op=path.slice(5),token=req.headers.cookie?.match(/(?:^|; *)mc=([^;]+)/)?.[1]||''
 const key=req.socket.remoteAddress+(['login','register','forgot','reset','verify'].includes(op)?'auth':'api')
 const bucket=limits.get(key)||{until:0}
 if(bucket.until<Date.now()){bucket.until=Date.now()+60000;bucket.n=0}
 limits.set(key,bucket);check(++bucket.n<=(key.endsWith('auth')?40:600),'Please wait one minute',429)
 if(req.headers.origin)check(req.headers.origin===origin||!env.ORIGIN&&req.headers.origin==='http://127.0.0.1:'+port)
 const s=await db.read(),u=identify(s,token)
 if(req.method==='GET'){
  if(op==='state')return send(view(s,u))
  check(u,'Sign in',401)
  if(op==='download'){
   const a=[...s.reports,...s.records].find(x=>x.id===url.searchParams.get('id'))
   check(a&&(a.doctor===u.id||a.patient===u.id&&(!a.status||a.status==='Reviewed')))
   res.setHeader('Content-Disposition','attachment; filename="document.pdf"')
   if(a.file){
    const url=cloud.utils.private_download_url(a.file,'pdf',{resource_type:'image',type:'authenticated',expires_at:Math.floor(Date.now()/1000)+60})
    const r=await fetch(url);check(r.ok,'Storage unavailable',502);return send(Buffer.from(await r.arrayBuffer()),'application/pdf')
   }
   check(a.data,'No file',404);return send(Buffer.from(a.data,'base64'),'application/pdf')
  }
  const rows=view(s,u)[op];check(Array.isArray(rows),'Unknown list',404)
  const q=url.searchParams.get('q')?.toLowerCase()||'',page=Math.max(1,parseInt(url.searchParams.get('page'))||1)
  const filtered=rows.filter(x=>JSON.stringify(x).toLowerCase().includes(q)).sort((a,b)=>String(b.created).localeCompare(a.created))
  if(url.searchParams.get('sort')==='asc')filtered.reverse()
  return send({total:filtered.length,page,items:filtered.slice((page-1)*25,page*25)})
 }
 check(req.method==='POST'&&req.headers['content-type']==='application/json'&&req.headers['x-medi']==='1')
 let raw=''
 req.setEncoding('utf8')
 for await(const chunk of req){raw+=chunk;check(raw.length<3000000,'Maximum PDF size is 2 MB',413)}
 let b
 try{b=JSON.parse(raw)}catch{check(false,'Invalid JSON',400)}
 check(b&&Object.getPrototypeOf(b)===Object.prototype&&Object.values(b).every(x=>typeof x==='string'),'Expected text fields',400)
 delete b.attachment;delete b.generated
 if(op==='chat')return send(await compute(op,{question:clean(b.question,300),faq}))
 if(op==='forecast'){
  check(['admin','pharmacist'].includes(u?.role))
  const hours=Array(24).fill(0)
  if(u.role==='admin')for(const a of s.appointments)if(!['Cancelled','Rejected'].includes(a.status))hours[Number(a.slot.slice(11,13))]++
  const series=s.medicines.map(m=>{
   const xs=Array(28).fill(0)
   for(const a of s.transactions.filter(a=>a.action==='sell'&&a.medicine===m.id)){
    const i=27-Math.floor((Date.now()-Date.parse(a.created))/86400000)
    if(i>=0)xs[i]-=a.delta
   }
   return xs
  })
  return send(await compute(op,{hours,series}))
 }
 if(op==='draft'){
  const a=s.reports.find(a=>a.id===b.id&&a.doctor===u?.id&&a.status==='Review');check(a)
  const result=await compute(op,{text:a.text});b.generated=result.mode+' • '+result.answer
 }
 if(b.pdf){
  check(op==='record'&&u?.role==='doctor'&&s.appointments.some(a=>a.id===b.id&&a.doctor===u.id&&a.status==='Accepted')||op==='progress'&&['admin','lab'].includes(u?.role)&&s.reports.some(r=>r.id===b.id&&r.status==='Processing'))
  const bytes=Buffer.from(b.pdf,'base64')
  check(bytes.length<=2000000&&bytes.subarray(0,5).toString()==='%PDF-','Use a PDF below 2 MB',400)
  b.attachment=cloud?{file:(await cloud.uploader.upload('data:application/pdf;base64,'+b.pdf,{type:'authenticated',resource_type:'image'})).public_id,hasFile:true}:{data:b.pdf,hasFile:true}
 }
 const result=await db.write(state=>{
  const offset=state.notifications.length
  const response=act(state,identify(state,token),op,b)
  if(smtp)response.recipients=state.notifications.slice(offset).map(n=>state.users.find(v=>v.id===n.user&&v.verified&&!v.disabled)?.email).filter(Boolean)
  return response
 })
 for(const address of result.recipients||[])smtp.sendMail({from:env.MAIL_FROM,to:address,subject:'MediConnect update',text:'Sign in to review your latest hospital notification.'}).catch(()=>console.warn('Notification delivery failed'))
 if(result.token||op==='logout')res.setHeader('Set-Cookie','mc='+(result.token||'')+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+(result.token?3600:0)+(origin.startsWith('https:')?'; Secure':''))
 if(result.mail&&smtp)await smtp.sendMail({from:env.MAIL_FROM,to:result.mail,subject:'MediConnect '+result.type,text:'Your 15-minute code is '+result.key})
 io?.emit('refresh')
 send({ok:true,...(result.mail&&!smtp&&env.DEMO_MAIL!=='0'&&!origin.startsWith('https:')?{demoCode:result.key,type:result.type}:{})})
 }catch(e){res.statusCode=e.status||500;send({error:e.status?e.message:'Request failed. Check service configuration.'})}
}
const app=full?(await import('express')).default():null
if(app){app.disable('x-powered-by');app.use(handle)}
const server=http.createServer(app||handle)
if(full)io=new (await import('socket.io')).Server(server,{cors:{origin}})
server.listen(port,env.HOST||'127.0.0.1',()=>console.log('MediConnect '+origin))