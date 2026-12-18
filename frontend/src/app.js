const kit=window.kit||{}
const $=s=>document.querySelector(s)
function dom(tag,props,...args){
 const el=document.createElement(tag)
 for(const [key,v] of Object.entries(props||{})){
  if(key.startsWith('on'))el.addEventListener(key.slice(2).toLowerCase(),v)
  else if(key==='defaultValue')el.value=v
  else if(key==='className')el.className=v
  else if(v!==false&&v!=null)el.setAttribute(key,v)
 }
 el.append(...args.flat(Infinity).filter(v=>v!=null&&typeof v!=='boolean'))
 if(props?.defaultValue!=null)el.value=props.defaultValue
 return el
}
const h=kit.h||dom
const el=tag=>(...children)=>h(tag,null,...children.flat(Infinity))
const title=el('h1'),sub=el('h2'),strong=el('strong'),p=el('p'),small=el('small')
const div=cls=>(...children)=>h('div',{className:cls},...children.flat(Infinity))
const card=div('card'),grid=div('gridbox'),row=div('row'),pill=div('pill')
const btn=(text,fn,cls='')=>h('button',{type:'button',onClick:fn,className:cls},text)
let revision=0,s,me,role,page='',selected,answer='',forecast,dirty=false,search='',timer,busy=false
const toast=text=>{clearTimeout(timer);$('#toast').textContent=text;timer=setTimeout(()=>$('#toast').textContent='',5500)}
async function api(op,body){
 const r=await fetch('/api/'+op,body?{method:'POST',headers:{'Content-Type':'application/json','X-Medi':'1'},body:JSON.stringify(body)}:{})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
function go(name,value){page=name;selected=value;dirty=false;search='';render();scrollTo(0,0)}
const nav=(label,to=label,value)=>btn(label,()=>go(to,value),page===to?'active':'quiet')
const money=n=>'₹'+n.toLocaleString('en-IN')
const date=x=>x?.replace('T',' ').slice(0,16)
const name=id=>s.users?.find(x=>x.id===id)?.name||s.doctors.find(x=>x.user===id)?.name||'Account'
const dep=d=>s.departments.find(x=>x.id===d.department)?.name
const desk=()=>['admin','receptionist'].includes(role)
const opts=arr=>arr.map(x=>[x.id,x.name])
const patients=()=>opts(s.users.filter(x=>x.role==='patient'&&!x.disabled))
const field=(key,label=key,type='text',value='',optional=false)=>h('label',null,label,
 Array.isArray(type)?h('select',{name:key,required:true,defaultValue:value},h('option',{value:''},'Choose…'),...type.map(([id,text])=>h('option',{key:id,value:id},text))):
 type==='area'?h('textarea',{name:key,required:true,defaultValue:value,rows:3}):
 h('input',{name:key,type,required:!optional,defaultValue:value,...(type==='file'?{accept:'application/pdf'}:{}),...(type==='datetime-local'?{step:900}:{}),...(type==='password'?{minLength:8}:{})}))
const slot=()=>field('slot','Time · IST, 15 min intervals','datetime-local')
function form(op,label,fields,extra={}){
 return h('form',{onSubmit:async e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  if(data.pdf){
   if(data.pdf.size>2000000)return toast('Maximum 2 MB')
   if(data.pdf.size)data.pdf=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(data.pdf)})
   else delete data.pdf
  }
  await run(op,{...data,...extra})
 }},...fields,h('button',{type:'submit'},label))
}
const action=(label,op,id,extra={})=>btn(label,()=>{if(confirm(label+'?'))run(op,{id,...extra})})
const details=(label,...items)=>h('details',null,h('summary',null,label),...items)
const list=(rows,fn)=>rows.length?rows.map(fn):p('No entries yet.')
const printable=(...items)=>card(...items,btn('Print / Save PDF',e=>{
 e.currentTarget.closest('.card').classList.add('printme');window.print();document.querySelector('.printme')?.classList.remove('printme')
},'quiet'))
async function refresh(force=false){
 const data=await api('state')
 if(!force&&data.me?.id===me?.id&&(dirty||busy||$('details[open]')||search||JSON.stringify(data)===JSON.stringify(s)))return
 const changed=me?.id!==data.me?.id
 revision++;s=data;me=s.me;role=me?.role
 if(changed||!page){page=me?'Overview':'Home';selected=null;forecast=null;answer='';search='';dirty=false}
 if(['admin','pharmacist'].includes(role))forecast=await api('forecast',{})
 render()
}
async function run(op,data){
 if(busy)return
 busy=true
 try{
  const result=await api(op,data)
  if(op==='chat'){answer=result.mode+' · '+result.answer;render();return}
  if(op==='register'||op==='forgot'){
   go(result.type==='verify'||op==='register'?'Verify':'Reset',{email:data.email,key:result.demoCode})
   toast(result.demoCode?'Demo mailbox • code filled in':'Check your email for a code');return
  }
  if(['verify','reset'].includes(op))go('Login')
  if(op==='book')page='Visits'
  dirty=false;search=''
  await refresh(true);toast(op==='pay'?'Demo payment recorded':'Saved successfully')
 }catch(e){toast(e.message)}finally{busy=false}
}
function auth(){
 const mode=page.toLowerCase(),code=['reset','verify'].includes(mode)
 return div('narrow')(card(title(page),selected?.key&&pill('Local demo mailbox • auto-filled'),
 form(mode,page,[mode==='register'&&field('name','Full name'),field('email','Email','email',selected?.email||''),code&&field('key','Email code','text',selected?.key||''),!['forgot','verify'].includes(mode)&&field('password','Password','password')]),
 row(...['Login','Register','Forgot','Verify','Reset'].filter(x=>x!==page).map(x=>nav(x))),
 mode==='login'&&details('Fictional demo accounts',p('All use Demo@2026'),...['patient','doctor','admin','receptionist','pharmacist','lab'].map(x=>btn(x,()=>run('login',{email:x+'@demo.test',password:'Demo@2026'}),'quiet')))))
}
function physician(d){
 return card(div('avatar')(d.name.split(' ').slice(-2).map(x=>x[0]).join('')),sub(d.name),pill(dep(d)),p(d.start+':00 – '+d.end+':00 IST'),row(nav('Profile & slots','Doctor',d.user),nav('Book visit',me?'Visits':'Login',d.user)))
}
function directory(){
 const current=s.doctors.find(d=>d.user===selected)
 if(page==='Doctor'&&current){
 const today=new Date(Date.now()+19800000).toISOString().slice(0,10)
 return [nav('← Directory','Directory'),physician(current),sub('Reserved times · IST'),p('Other future quarter-hour slots within the listed hours are open, subject to confirmation.'),
 me?list(s.busy.filter(a=>a.doctor===selected&&a.slot>=today),a=>pill(date(a.slot))):nav('Sign in for availability','Login')]
 }
 return [title('Find a doctor'),p('Search by name or department.'),grid(s.doctors.map(physician))]
}
function home(){
 return [div('hero')(div('intro')(pill('TEACHING HOSPITAL  /  FICTIONAL DATA'),title('Your hospital,',h('br'),h('span',null,'in one place.')),p('Find a specialist, plan your next visit and keep your hospital records together.'),row(nav('Book an appointment','Login'),nav('Meet the doctors →','Directory'))),
 div('panel')(small('LIVE  •  DEMO CAPACITY'),div('ring')(strong(s.available),small('beds free')),row(strong(s.capacity+' beds'),strong(s.doctors.length+' doctors'),strong(s.departments.length+' departments')))),
 sub('Our specialists'),grid(s.doctors.slice(0,3).map(physician)),sub('Hospital services'),grid(['Outpatient visits','Laboratory reports','Pharmacy & billing'].map(x=>card(strong(x),p('Available through your patient account.'),nav('Explore services','Services')))),card(p('“I could follow my appointment and find my bill in the same place.”'),small('Demo testimonial • fictional patient'))]
}
function services(){
 return [title('About MediConnect'),p('A fictional teaching hospital for exploring outpatient and inpatient workflows.'),grid(card(sub('Departments'),s.departments.map(d=>p(d.name))),card(sub('Lab services'),s.tests.map(t=>p(t.name+' · '+money(t.amount)))),card(sub('Facilities'),p('General ward, private rooms and ICU. Reception coordinates beds, invoices and admission.'))),
 card(sub('Emergency contacts'),p('No ambulance dispatch or emergency monitoring. For a real emergency, contact local emergency services directly. This fictional hospital has no live contact number.')),
 card(sub('Frequently asked questions'),details('How do I book?',p('Register, verify your email, then choose Visits.')),details('When are reports available?',p('Open Lab after doctor review.')),details('Are payments real?',p('All transactions are simulated.'))),
 card(sub('Contact the demo desk'),p('Messages go to the administrator dashboard. Use fictional details only.'),form('feedback','Send feedback',[field('name','Name'),field('rating','Rating', [5,4,3,2,1].map(x=>[x,x+' stars'])),field('text','Message','area')]))]
}
function visits(){
 const docs=s.doctors.filter(d=>role!=='doctor'||d.user===me.id)
 const rows=[...s.appointments].sort((a,b)=>Number(b.active)-Number(a.active)||Number(!!b.priority)-Number(!!a.priority)||a.slot.localeCompare(b.slot))
 return [title('Visits'),card(sub(role==='doctor'?'Schedule follow-up':'Book a visit'),
 form('book','Request appointment',[role!=='patient'&&field('patient','Patient',patients()),field('doctor','Doctor',docs.map(d=>[d.user,d.name+' · '+dep(d)+' · '+d.start+'–'+d.end]),selected||docs[0]?.user),slot()]),
 details('Reserved slots',...s.busy.map(x=>p(name(x.doctor)+' · '+date(x.slot))))),
 sub('Queue & history'),h('label',null,'Filter by visit date',h('input',{type:'date',onChange:e=>{
 document.querySelectorAll('[data-day]').forEach(node=>node.hidden=!!e.target.value&&node.dataset.day!==e.target.value)
 }})),list(rows,a=>{
 const status=x=>action(x,'status',a.id,{status:x})
 return h('div',{className:'card','data-day':a.slot.slice(0,10)},row(pill('#'+a.token+' · '+a.status),strong(date(a.slot)+' IST'),a.priority&&pill('Priority')),sub(name(a.patient)+' / '+name(a.doctor)),a.active&&p('Estimated queue wait '+a.wait+' min · 15 min per prior active visit'),
 a.active&&row(role!=='patient'&&[a.status==='Requested'&&status('Accepted'),status('Rejected'),status('Priority')],status('Cancelled'),details('Reschedule',form('move','Move',[slot()],{id:a.id}))),
 role==='doctor'&&a.status==='Accepted'&&row(details('Consultation',form('record','Save note',[field('text','Notes','area'),field('pdf','Optional PDF','file','',true)],{id:a.id})),details('Prescription',form('prescribe','Issue',[field('text','Fictional prescription','area')],{id:a.id})),details('Lab request',form('request','Request',[field('test','Test',opts(s.tests))],{id:a.id})),status('Complete')))
 })]
}
function download(a){return a.hasFile&&h('a',{href:'/api/download?id='+a.id},'Download private PDF')}
function records(){
 return [title('Records'),sub('Prescriptions'),list(s.prescriptions,a=>printable(strong(name(a.patient)+' · '+name(a.doctor)),p(date(a.created)+' UTC'),p(a.text))),sub('Consultations'),list(s.records,a=>card(strong(name(a.patient)+' · '+name(a.doctor)),p(a.text),download(a)))]
}
function lab(){
 const tech=['admin','lab'].includes(role)
 return [title('Laboratory'),tech&&card(form('test','Add test',[field('name','Test'),field('amount','Price ₹','number')]),s.tests.map(a=>pill(a.name+' · '+money(a.amount)))),
 list(s.reports,a=>card(pill(a.status),sub(a.name+' · '+name(a.patient)),p(date(a.slot)),p(a.text),a.summary&&p('Doctor reviewed • '+a.summary),
 (role==='doctor'||role==='patient'&&a.status==='Reviewed')&&download(a),
 tech&&['Requested','Scheduled','Collected','Processing'].includes(a.status)&&form('progress',({Requested:'Schedule',Scheduled:'Mark collected',Collected:'Start processing',Processing:'Submit for review'})[a.status],a.status==='Requested'?[slot()]:a.status==='Processing'?[field('pdf','PDF','file'),field('text','Report transcription for summary','area')]:[],{id:a.id}),
 role==='doctor'&&a.status==='Review'&&[action('Generate draft','draft',a.id),a.draft&&p('Unverified draft · '+a.draft),form('review','Verify & release',[field('text','Doctor review','area',a.draft||'')],{id:a.id})]))]
}
function beds(){
 return [title('Bed board'),p(s.available+' of '+s.capacity+' free · checked '+new Date().toLocaleTimeString()),
 role==='admin'&&card(form('room','Add room',[field('name','Room')]),form('bed','Add bed',[field('name','Bed'),field('room','Room',opts(s.rooms))])),
 card(form('emergency','Notify staff',[field('text','Internal coordination only • no emergency dispatch')])),
 grid(s.beds.map(b=>{
 const a=s.admissions.find(a=>a.active&&a.bed===b.id)
 return card(pill(a?.status||'Available'),sub(b.name),a?[p(name(a.patient)),a.status==='Reserved'&&action('Admit','confirm',a.id),action('Release','discharge',a.id)]:
 details('Assign',...['reserve','admit'].map(op=>form(op,op,[field('patient','Patient',patients())],{id:b.id}))))
 })),sub('Admission history'),s.admissions.map(a=>p(name(a.patient)+' · '+s.beds.find(b=>b.id===a.bed)?.name+' · '+a.status+' · '+date(a.created)))]
}
function pharmacy(){
 const edit=m=>form('medicine','Save item',[field('name','Item','text',m.name),field('category','Category','text',m.category),field('supplier','Supplier',opts(s.suppliers),m.supplier),field('stock','Stock','number',m.stock),field('amount','Unit ₹','number',m.amount),field('expiry','Expiry','date',m.expiry)],m.id?{id:m.id}:{})
 return [title('Pharmacy'),card(details('New medicine',edit({})),details('Suppliers',...s.suppliers.map(a=>p(a.name)),form('supplier','Add supplier',[field('name','Supplier')]))),
 p(forecast?.mode+' · weekly demand uses the last 28 days of simulated sales, missing days count as zero.'),
 grid(s.medicines.map((m,i)=>!m.removed&&card(sub(m.name),p(m.category+' · '+money(m.amount)),pill(m.stock+' in stock'),m.stock<=Math.max(10,forecast?.demand[i]||0)&&strong(' Low stock'),p('Expires '+m.expiry+(Date.parse(m.expiry)<Date.now()+2592000000?' • Check expiry':'')),p('Estimated weekly demand '+forecast?.demand[i]),details('Edit',edit(m)),details('Sale',form('sell','Create bill',[field('rx','Prescription',s.prescriptions.map(a=>[a.id,name(a.patient)+' · '+a.text])),field('qty','Quantity','number')],{id:m.id})),action('Remove','remove',m.id)))),
 sub('Stock history'),s.transactions.map(a=>p(date(a.created)+' · '+a.name+' · '+a.action+' '+a.delta))]
}
function billing(){
 const total=s.bills.filter(a=>a.paid&&(!['pharmacist','lab'].includes(role)||a.source===(role==='lab'?'Lab':'Pharmacy'))).reduce((sum,a)=>sum+a.amount,0)
 return [title('Billing'),pill('Paid · '+money(total)),desk()&&card(form('bill','Create invoice',[field('patient','Patient',patients()),field('name','Service'),field('amount','Amount ₹','number')])),
 list(s.bills,a=>printable(pill(a.paid?'Paid':'Due'),sub(a.name+' · '+money(a.amount)),p(name(a.patient)+' · '+a.source),small('Invoice '+a.id+' / '+date(a.created)+' UTC'),!a.paid&&action('Pay · demo only','pay',a.id)))]
}
function team(){
 const admin=role==='admin'
 return [title('People'),card(details('Register account',form('create','Create',[field('name','Full name'),field('email','Email','email'),field('password','Temporary password','password'),admin&&field('role','Role',['patient','doctor','lab','receptionist','pharmacist','admin'].map(x=>[x,x]),'patient'),admin&&field('department','Department (doctors only)',opts(s.departments),s.departments[0]?.id)])),
 admin&&form('department','Add department',[field('name','Department')])),
 grid(s.users.map(a=>printable(pill(a.role),sub(a.name),p(a.email),p(a.phone),small(a.id),admin&&a.id!==me.id&&action(a.disabled?'Enable':'Disable','toggle',a.id))))]
}
function csv(){
 const data=[['Patient','Doctor','Time IST','Status'],...s.appointments.map(a=>[name(a.patient),name(a.doctor),a.slot,a.status])]
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([data.map(r=>r.map(x=>'"'+x.replace(/^[=+@\s-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n')],{type:'text/csv'}))
 link.download='visits.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function overview(){
 const admin=role==='admin',today=new Date(Date.now()+19800000).toISOString().slice(0,10)
 const active=s.appointments.filter(a=>a.active).sort((a,b)=>a.slot.localeCompare(b.slot))
 const revenue=prefix=>money(s.payments.filter(a=>new Date(Date.parse(a.created)+19800000).toISOString().startsWith(prefix)).reduce((n,a)=>n+a.amount,0))
 const metrics=[['Open visits',active.length],['Free beds',s.available],['Doctors',s.doctors.length],['Reports',s.reports.length]]
 if(admin)metrics.push(['Patients',patients().length],['Other staff',s.users.filter(a=>!['patient','doctor'].includes(a.role)).length],['Today',revenue(today)],['This month',revenue(today.slice(0,7))],['Beds in use / reserved',Math.round(100*(1-s.available/s.capacity))+'%'])
 const data=['Requested','Accepted','Complete','Rejected','Cancelled'].map(status=>({name:status,count:s.appointments.filter(a=>a.status===status).length}))
 return [pill(today+'  /  IST'),title('Welcome, '+me.name),grid(metrics.map(([key,value])=>card(small(key),sub(value)))),
 role==='patient'&&row(nav('Book a visit','Visits'),nav('Find a doctor','Directory')),
 ['admin','doctor'].includes(role)&&printable(sub('Visit activity · '+s.appointments.length),kit.Charts?h(kit.Charts,{data}):data.map(x=>row(small(x.name),h('meter',{min:0,max:s.appointments.length||1,value:x.count}),strong(x.count))),admin&&btn('CSV',csv)),
 admin&&forecast&&card(sub('Hourly patient volume'),p(forecast.mode),div('bars')(forecast.hours.map((v,i)=>h('div',{key:i,title:i+':00 · '+v,style:{height:4+100*v/Math.max(...forecast.hours,1)+'px'}}))),small('00:00 — 23:00 IST · '+(Math.max(...forecast.hours)?'Peak '+forecast.hours.indexOf(Math.max(...forecast.hours))+':00':'No activity'))),
 active.length>0&&card(sub('Upcoming visits'),active.map(a=>p(date(a.slot)+' IST · '+name(a.doctor)+' · #'+a.token+' · '+a.status))),
 card(sub('Updates'),admin&&form('announce','Post',[field('text','Announcement')]),list([...s.notifications].reverse(),a=>p(a.text))),
 admin&&card(details('Feedback',...s.feedback.map(a=>p(a.name+' · '+a.rating+'/5 · '+a.text))),details('Audit history',...s.audit.slice().reverse().map(a=>p(date(a.created)+' UTC · '+name(a.user)+' · '+a.action))))]
}
function profile(){
 const d=s.doctors.find(a=>a.user===me.id)
 return [title('My account'),card(p(me.email),small(me.id),role==='patient'&&kit.QR&&h(kit.QR,{value:me.id}),form('profile','Update',[field('name','Name','text',me.name),field('phone','Phone','tel',me.phone)]),d&&form('hours','Update hours',[field('start','Start hour IST','number',d.start),field('end','End hour IST','number',d.end)]))]
}
function globalSearch(){
 const groups=['users','doctors','departments','tests','appointments','prescriptions','records','reports','medicines','beds','bills']
 const hits=div('results')()
 const searchInput=h('input',{type:'search',placeholder:'Name, token, ID or service','aria-label':'Search accessible data',onInput:e=>{
 const q=e.target.value.trim().toLowerCase()
 const target=$('.results')
 target.replaceChildren()
 if(!q)return
 for(const group of groups){
 const found=(s[group]||[]).filter(item=>[...Object.values(item),item.patient&&name(item.patient),item.doctor&&name(item.doctor)].join(' ').toLowerCase().includes(q))
 if(found.length)target.append(dom('h2',null,group+' ('+found.length+')'),...found.slice(0,25).map(item=>dom('p',null,[item.name,item.patient&&name(item.patient),item.slot,item.status,item.text,item.id].filter(Boolean).join(' · '))))
 }
 if(!target.childElementCount)target.textContent='No matches'
 }})
 return [title('Search accessible records'),searchInput,hits]
}
const routes={Search:globalSearch,Home:home,Services:services,Directory:directory,Doctor:directory,Overview:overview,Visits:visits,Records:records,Lab:lab,Beds:beds,Pharmacy:pharmacy,Billing:billing,People:team,Account:profile,Assistant:()=>[title('Hospital assistant'),card(p('English / हिन्दी · Services only. Keep personal and medical information out of chat.'),form('chat','Ask',[field('question','Ask about booking, bills, beds, departments or reports')]),p(answer))]}
function render(){
 const tabs={admin:'Visits People Beds Pharmacy Lab Billing',patient:'Directory Visits Records Lab Billing',doctor:'Visits Records Lab',lab:'Lab',pharmacist:'Pharmacy Billing',receptionist:'Visits People Beds Billing'}
 const links=me?['Overview',...tabs[role].split(' '),'Search','Account','Assistant','Services']:['Home','Directory','Services','Assistant','Login','Register']
 const searchBox=h('input',{placeholder:'Search this page…','aria-label':'Search this page',type:'search',defaultValue:search,onInput:e=>{
 search=e.target.value.toLowerCase()
 document.querySelectorAll('.card').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(search))
 }})
 const tree=div(me?'workspace':'public')(h('header',null,row(me&&btn('☰',()=>document.body.classList.toggle('collapsed'),'quiet'),h('img',{src:'/logo.svg',width:36,alt:''}),strong('MediConnect ',h('span',null,'AI'))),row(searchBox,btn('◐ Theme',()=>{document.body.classList.toggle('dark');localStorage.dark=document.body.classList.contains('dark')},'quiet'),me&&btn('Sign out',()=>run('logout',{}),'quiet'))),
 h('nav',null,me&&pill(role),...links.map(x=>nav(x))),
 h('main',{key:page+revision},...([ (routes[page]||auth)() ]).flat(Infinity)),
 h('footer',null,kit.Activity&&h(kit.Activity,{size:16}),' MediConnect AI · Educational demo only · Fictional data · No emergency service'))
 if(kit.render)kit.render(tree);else $('#root').replaceChildren(tree)
}
document.body.classList.toggle('dark',localStorage.dark==='true')
document.addEventListener('input',e=>{if(e.target.closest('form'))dirty=true})
refresh(true).catch(e=>toast(e.message))
const update=()=>refresh().catch(()=>toast('Connection interrupted'))
kit.socket?.on('refresh',update)
setInterval(update,kit.socket?30000:7000)
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
