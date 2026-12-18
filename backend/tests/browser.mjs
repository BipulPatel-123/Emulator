import {spawn,spawnSync} from 'node:child_process'
import {mkdtempSync,cpSync,appendFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
const root=mkdtempSync(join(tmpdir(),'medi-screen-'))
for(const name of ['backend','frontend'])cpSync(new URL('../../'+name,import.meta.url),join(root,name),{recursive:true,filter:f=>!f.includes('node_modules')&&!f.includes('.sqlite')})
appendFileSync(join(root,'frontend/src/app.js'),`
async function screens(){
 while(!s)await new Promise(resolve=>setTimeout(resolve,100))
 const results=[]
 for(const user of ['patient','doctor','admin','receptionist','pharmacist','lab']){
  await api('login',{email:user+'@demo.test',password:'Demo@2026'})
  await refresh(true)
  for(const text of [...document.querySelectorAll('nav button')].map(x=>x.textContent)){
   const link=[...document.querySelectorAll('nav button')].find(b=>b.textContent===text)
   link.click()
   if(!document.querySelector('main')||document.documentElement.scrollWidth>innerWidth+2)throw Error(user+' '+text+' '+document.documentElement.scrollWidth)
   results.push(text)
  }
  await api('logout',{})
  await refresh(true)
 }
 document.body.textContent='PASS '+results.length+' views'
}
screens().catch(e=>document.body.textContent='FAIL '+e.stack)
`)
const origin='http://127.0.0.1:4298'
const srv=spawn(process.execPath,['backend/server.js'],{cwd:root,env:{...process.env,DB:':memory:',PORT:'4298',ORIGIN:origin,FULL:'0',SEED:'1',MONGO_URI:'',AI_URL:''}})
try{
 await delay(1200)
 for(const width of [390,1366]){
 const r=spawnSync(process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-gpu','--no-first-run','--user-data-dir='+join(root,'profile'), '--window-size='+width+',880','--virtual-time-budget=90000','--dump-dom',origin],{encoding:'utf8',timeout:45000})
 console.log(width,r.stdout?.slice(-380),r.error||'')
 if(!r.stdout?.includes('PASS '))process.exitCode=1
 }
}finally{srv.kill();await delay(500);rmSync(root,{recursive:true,force:true,maxRetries:3})}