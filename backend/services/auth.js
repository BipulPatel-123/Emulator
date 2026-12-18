import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto'
export const full=process.env.FULL==='1'
const bcrypt=full?(await import('bcryptjs')).default:null
const jwt=full?(await import('jsonwebtoken')).default:null
const secret=process.env.JWT_SECRET||randomBytes(48).toString('hex')
export const digest=x=>createHash('sha256').update(x).digest('hex')
export function hash(p,s=randomBytes(16).toString('hex')){
 return bcrypt?bcrypt.hashSync(p,12):s+'.'+scryptSync(p,s,32).toString('hex')
}
export function match(p,h){
 return bcrypt?bcrypt.compareSync(p,h):timingSafeEqual(Buffer.from(hash(p,h.split('.')[0])),Buffer.from(h))
}
export function issue(u){
 const key=randomBytes(32).toString('hex')
 u.session=digest(key); u.expires=Date.now()+3600000
 return jwt?jwt.sign({key},secret,{expiresIn:'1h'}):key
}
export function identify(s,token){
 try{const h=digest(jwt?jwt.verify(token,secret).key:token)
 return s.users.find(u=>u.session===h&&u.expires>Date.now()&&!u.disabled)}catch{return null}
}