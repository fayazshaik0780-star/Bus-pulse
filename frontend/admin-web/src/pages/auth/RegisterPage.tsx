import {useState} from 'react';import {Link,useNavigate} from 'react-router-dom';import {UserRoundPlus,ArrowRight} from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';import {Alert,AuthAlternatives,AuthInput,AuthSubmit} from '../../components/common/AuthParts';
import {isDemo,messageOf} from '../../services/api';import {completeRegistration,validateRegistration,DEMO_OTP,type Registration} from '../../services/authService';import {useAuth} from '../../context/AuthContext';
const regions=['Bengaluru (BLR)','Hyderabad (HYD)','Chennai (MAA)','Mumbai (BOM)','Delhi (DEL)','Pune (PNQ)'];
export default function RegisterPage(){
 const [data,setData]=useState<Registration>({name:'',email:'',phone:'',region:regions[0],password:''}),[sent,setSent]=useState(false),[verified,setVerified]=useState(false),[otp,setOtp]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);const auth=useAuth(),navigate=useNavigate();
 const update=(field:keyof Registration,value:string)=>setData(v=>({...v,[field]:value}));
 return <AuthLayout title="Create Account" subtitle="Register your regional BusPulse fleet administrator account">
 {!isDemo?<><Alert message="Admin accounts are provisioned by an authorized operator. Ask your team lead for access; public admin self-registration is disabled."/><p className="auth-footer"><Link to="/admin/login">Back to Sign In</Link></p></>:<>
 <form className="auth-form" onSubmit={async e=>{e.preventDefault();setError('');setBusy(true);try{if(!sent){validateRegistration(data);setSent(true)}else{const user=await completeRegistration(data,otp);auth.accept(user);setVerified(true)}}catch(err){setError(messageOf(err))}finally{setBusy(false)}}}>
 <Alert message={error}/>{verified&&<div className="registration-success"><span>Account verified successfully.</span><button type="button" onClick={()=>navigate('/admin/dashboard')}>Open Dashboard <ArrowRight size={13}/></button></div>}
 {sent&&!verified&&<Alert success message={'Demo OTP for +91 '+data.phone.replace(/^\+91\s*/,'')+': '+DEMO_OTP+' (not sent by SMS)'}/>}
 <AuthInput label="Full name" autoComplete="name" placeholder="Aarav Sharma" value={data.name} onChange={e=>update('name',e.target.value)} required disabled={sent}/>
 <AuthInput label="Email address" type="email" autoComplete="email" placeholder="aarav.sharma@buspulse.in" value={data.email} onChange={e=>update('email',e.target.value)} required disabled={sent}/>
 <div className="auth-pair"><label className="auth-input phone-field"><span>+91</span><input aria-label="Mobile number" autoComplete="tel-national" type="tel" placeholder="98450 11223" value={data.phone} onChange={e=>update('phone',e.target.value)} required disabled={sent}/></label><select aria-label="Region" className="auth-input" value={data.region} onChange={e=>update('region',e.target.value)} disabled={sent}>{regions.map(r=><option key={r}>{r}</option>)}</select></div>
 <AuthInput label="Password" type="password" autoComplete="new-password" placeholder="Password (8+ characters)" value={data.password} onChange={e=>update('password',e.target.value)} required minLength={8} disabled={sent}/>
 {sent&&!verified&&<AuthInput label="Verification code" inputMode="numeric" placeholder="Enter 6-digit verification code" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value)} required/>}
 {!verified&&(sent?<AuthSubmit busy={busy}>Verify OTP</AuthSubmit>:<button className="auth-submit" type="submit" disabled={busy}>Create Account <UserRoundPlus size={16}/></button>)}
 {sent&&!verified&&<button type="button" className="text-link" onClick={()=>{setSent(false);setOtp('');setError('')}}>Change registration details</button>}
 </form><AuthAlternatives/><p className="auth-footer">Already have an account? <Link to="/admin/login">Sign In</Link></p><p className="demo-note">Demo registration only · no real administrator account is created</p></>}
 </AuthLayout>
}
