import type { User } from '../types';
import { api, isDemo, setAccessToken, unwrap } from './api';
export const DEMO_EMAIL = 'admin@buspulse.in';
export const DEMO_PASSWORD = 'BusPulse@123';
export const DEMO_OTP = '123456';
const demoUser: User = {id:'admin-demo',name:'Aarav Sharma',email:DEMO_EMAIL,role:'ADMIN',region:'Bengaluru (BLR)'};
type DemoAccount = { user:User; salt:string; hash:string; phone:string };
const accountKey='buspulse.demo.accounts.v1';
const sessionKey='buspulse.demo.session.v1';
const accounts=():DemoAccount[]=>{try{return JSON.parse(localStorage.getItem(accountKey)||'[]')}catch{return []}};
function saveSession(user:User, remember:boolean) {
  localStorage.removeItem(sessionKey); sessionStorage.removeItem(sessionKey);
  (remember?localStorage:sessionStorage).setItem(sessionKey,JSON.stringify(user));
}
async function hash(password:string,salt:string) {
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256);
  return Array.from(new Uint8Array(bits),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function login(email:string,password:string,remember:boolean):Promise<User> {
  email=email.trim().toLowerCase();
  if(isDemo) {
    const account=accounts().find(a=>a.user.email===email);
    const user=email===DEMO_EMAIL && password===DEMO_PASSWORD ? demoUser : account && await hash(password,account.salt)===account.hash ? account.user : null;
    if(!user) throw new Error('Invalid email or password.');
    saveSession(user,remember); return user;
  }
  const result=unwrap<{accessToken:string;user:User}>(await api.post('/auth/login',{email,password}));
  if(result.user.role!=='ADMIN'||result.user.isActive===false){await api.post('/auth/logout').catch(()=>{});throw new Error('This portal is restricted to active administrators.');}
  setAccessToken(result.accessToken);return result.user;
}
export async function restore():Promise<User|null> {
  if(isDemo){try{return JSON.parse(sessionStorage.getItem(sessionKey)||localStorage.getItem(sessionKey)||'null')}catch{return null}}
  const result=unwrap<{accessToken:string;user?:User}>(await api.post('/auth/refresh'));
  setAccessToken(result.accessToken);
  const user=result.user||unwrap<User>(await api.get('/auth/me'));
  if(user.role!=='ADMIN'||user.isActive===false){setAccessToken('');return null} return user;
}
export async function logout() {
  if(isDemo){localStorage.removeItem(sessionKey);sessionStorage.removeItem(sessionKey)}
  else { try { await api.post('/auth/logout'); } finally {setAccessToken('')} }
}
export interface Registration {name:string;email:string;phone:string;region:string;password:string}
export function validateRegistration(data:Registration) {
  if(!isDemo)throw new Error('Admin accounts must be provisioned by an authorized operator.');
  const email=data.email.trim().toLowerCase();
  if(email===DEMO_EMAIL||accounts().some(a=>a.user.email===email)) throw new Error('This email is already registered.');
  if(data.name.trim().length<2||!/^\S+@\S+\.\S+$/.test(email)|| !/^\d{10}$/.test(data.phone.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,''))||data.password.length<8||!data.region)throw new Error('Enter a valid name, email, Indian mobile number, region and password (8+ characters).');
}
export async function completeRegistration(data:Registration,otp:string):Promise<User> {
  validateRegistration(data); if(otp!==DEMO_OTP)throw new Error('Incorrect verification code.');
  const user:User={id:crypto.randomUUID(),name:data.name.trim(),email:data.email.trim().toLowerCase(),region:data.region,role:'ADMIN'};
  const salt=crypto.randomUUID();const hashValue=await hash(data.password,salt);
  localStorage.setItem(accountKey,JSON.stringify([...accounts(),{user,phone:data.phone,salt,hash:hashValue}]));
  saveSession(user,false);return user;
}
export function otpAccount(emailOrPhone:string):User {
  if(!isDemo)throw new Error('OTP sign-in requires your approved backend integration.');
  const input=emailOrPhone.trim().toLowerCase();
  const found=input===DEMO_EMAIL||input.replace(/\D/g,'')==='9876543210'?demoUser:accounts().find(a=>a.user.email===input||a.phone.replace(/\D/g,'')===input.replace(/\D/g,''))?.user;
  if(!found) throw new Error('Demo account not found. Use the demo email or your registered email.');
  return found;
}
export function otpLogin(input:string,otp:string):User {const user=otpAccount(input);if(otp!==DEMO_OTP)throw new Error('Incorrect verification code.');saveSession(user,false);return user;}
export async function resetDemoPassword(email:string,otp:string,password:string) {
  if(!isDemo)throw new Error('Ask your administrator to reset your account.');
  if(otp!==DEMO_OTP||password.length<8)throw new Error('Enter the demo code and a password of 8+ characters.');
  const all=accounts(),account=all.find(a=>a.user.email===email.trim().toLowerCase());
  if(!account)throw new Error('Only locally registered demo accounts can be reset. The built-in demo password is BusPulse@123.');
  account.salt=crypto.randomUUID();account.hash=await hash(password,account.salt);localStorage.setItem(accountKey,JSON.stringify(all));
}
