import React from 'react'
import {createRoot} from 'react-dom/client'
import {motion} from 'framer-motion'
import {Activity} from 'lucide-react'
import {QRCodeSVG} from 'qrcode.react'
import {LineChart,Line,BarChart,Bar,PieChart,Pie,Tooltip,XAxis,ResponsiveContainer} from 'recharts'
import {io} from 'socket.io-client'
import './theme.css'
const root=createRoot(document.querySelector('#root'))
function Charts({data}){
 return <div className="grid gap-4 md:grid-cols-3">
 {['line','bar','pie'].map(kind=><ResponsiveContainer key={kind} width="100%" height={200}>
 {kind==='line'?<LineChart data={data}><XAxis dataKey="name"/><Tooltip/><Line dataKey="count" stroke="#3486fa"/></LineChart>:kind==='bar'?<BarChart data={data}><XAxis dataKey="name"/><Tooltip/><Bar dataKey="count" fill="#0aa995"/></BarChart>:<PieChart><Pie data={data} dataKey="count" nameKey="name" fill="#4280eb"/><Tooltip/></PieChart>}
 </ResponsiveContainer>)}</div>
}
window.kit={h:React.createElement,Charts,Activity,QR:QRCodeSVG,socket:io(),render:tree=>root.render(<motion.div initial={{opacity:0}} animate={{opacity:1}}>{tree}</motion.div>)}
import('./app.js')