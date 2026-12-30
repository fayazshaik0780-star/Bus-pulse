import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {Fleet} from '../types';
import {getFleet} from '../services/fleetService';
import {messageOf} from '../services/api';
const empty:Fleet={buses:[],drivers:[],stops:[],routes:[],trips:[]};
const Context=createContext<{fleet:Fleet;loading:boolean;error:string;reload:()=>Promise<void>}|null>(null);
export function FleetProvider({children}:{children:ReactNode}){
  const [fleet,setFleet]=useState(empty),[loading,setLoading]=useState(true),[error,setError]=useState('');
  async function reload(){setLoading(true);setError('');try{setFleet(await getFleet())}catch(e){setError(messageOf(e))}finally{setLoading(false)}}
  useEffect(()=>{void reload()},[]);
  return <Context.Provider value={{fleet,loading,error,reload}}>{children}</Context.Provider>
}
export function useFleet(){const v=useContext(Context);if(!v)throw new Error('FleetProvider is missing');return v;}
