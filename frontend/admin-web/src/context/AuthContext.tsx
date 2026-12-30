import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '../types';
import * as auth from '../services/authService';
type AuthContextValue={user:User|null;loading:boolean;signIn:(email:string,password:string,remember:boolean)=>Promise<void>;accept:(user:User)=>void;signOut:()=>Promise<void>};
const AuthContext=createContext<AuthContextValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}) {
  const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true);
  useEffect(()=>{let mounted=true;auth.restore().then(u=>{if(mounted)setUser(u)}).catch(()=>{}).finally(()=>{if(mounted)setLoading(false)});return()=>{mounted=false}},[]);
  return <AuthContext.Provider value={{user,loading,signIn:async(e,p,r)=>setUser(await auth.login(e,p,r)),accept:setUser,signOut:async()=>{try{await auth.logout()}finally{setUser(null)}}}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('AuthProvider is missing');return value}
