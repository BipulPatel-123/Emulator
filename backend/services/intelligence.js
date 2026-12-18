export const faq=[
 ['book appointment booking अपॉइंटमेंट बुक','Sign in as a patient, choose Visits, a doctor and a free time in IST. मरीज खाते में Visits से डॉक्टर और समय चुनें।'],
 ['lab report रिपोर्ट जांच','Reviewed PDFs appear under Lab. समीक्षा के बाद रिपोर्ट Lab में मिलेगी।'],
 ['bill payment बिल भुगतान','Billing uses simulated payments only. भुगतान केवल डेमो है।'],
 ['bed room beds बेड कमरा','The directory shows demo bed counts. Staff handle reservations. बेड आरक्षण स्टाफ करता है।'],
 ['department doctors विभाग डॉक्टर','Browse the directory for departments and hours. विभाग और समय के लिए Directory देखें।']
]
export async function compute(op,payload){
 if(process.env.AI_URL){
  try{
   const res=await fetch(process.env.AI_URL+'/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(5000)})
   if(res.ok)return await res.json()
  }catch{}
 }
 if(op==='chat'){
  const words=payload.question.toLowerCase().split(/[\s?.,।]+/)
  return {answer:faq.find(([keys])=>keys.split(' ').some(k=>words.includes(k)))?.[1]||'Hospital navigation only. Ask about booking, departments, beds, bills or reports. केवल अस्पताल संबंधी जानकारी।',mode:'Local FAQ'}
 }
 if(op==='draft')return {answer:payload.text.slice(0,400),mode:'Local excerpt'}
 return {mode:'Offline baseline • observed counts only, no trained prediction',hours:payload.hours,demand:payload.series.map(xs=>Math.ceil(xs.reduce((a,b)=>a+b,0)/4))}
}