import {useEffect,useState} from 'react';
export default function useLocationFreshness(recordedAt?:string){const [now,setNow]=useState(Date.now());useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),5000);return()=>clearInterval(timer)},[]);if(!recordedAt||!Number.isFinite(Date.parse(recordedAt)))return 'UNAVAILABLE';return now-Date.parse(recordedAt)<30000?'RECENT':'STALE'}
