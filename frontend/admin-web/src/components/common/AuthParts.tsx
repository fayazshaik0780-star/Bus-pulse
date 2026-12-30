import { ArrowRight, BusFront, Eye, EyeOff, LockKeyhole, MessageSquare, UserRound } from 'lucide-react';
import {useState,type InputHTMLAttributes} from 'react';
import {Link} from 'react-router-dom';
export function AuthInput({label,icon,...props}:InputHTMLAttributes<HTMLInputElement>&{label:string;icon?:'user'|'lock'}){
 const [show,setShow]=useState(false);const Icon=icon==='user'?UserRound:icon==='lock'?LockKeyhole:null;const password=props.type==='password';
 return <label className="auth-input"><span className="sr-only">{label}</span>{Icon&&<Icon size={16}/>}<input {...props} type={password&&show?'text':props.type} aria-label={label}/>{password&&icon&&<button type="button" className="icon-button" onClick={()=>setShow(!show)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button>}</label>
}
export function AuthAlternatives(){return <><div className="separator"><span>or continue with</span></div><div className="auth-alternatives"><Link to="/admin/otp"><MessageSquare size={15}/>Continue with OTP</Link><Link to="/track"><BusFront size={15}/>Track Bus (Guest)</Link></div></>}
export function AuthSubmit({children,busy=false}:{children:React.ReactNode;busy?:boolean}){return <button className="auth-submit" disabled={busy} type="submit">{busy?'Please wait…':children}<ArrowRight size={16}/></button>}
export function Alert({message,success=false}:{message:string;success?:boolean}){return message?<div role={success?'status':'alert'} className={'alert '+(success?'success':'error')}>{message}</div>:null}
