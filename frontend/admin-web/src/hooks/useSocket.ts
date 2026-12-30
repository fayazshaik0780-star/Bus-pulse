import {useEffect,useState} from 'react';
import {io} from 'socket.io-client';
import type {Location} from '../types';
import {getAccessToken,isDemo} from '../services/api';
// Event contract must be finalized against the backend's authorized trip-room implementation.
export default function useSocket(tripId:string|undefined,onLocation:(location:Location)=>void,onReconnect:()=>void){const [connected,setConnected]=useState(false);useEffect(()=>{if(isDemo||!tripId)return;const socket=io(import.meta.env.VITE_SOCKET_URL||'http://localhost:5000',{auth:{token:getAccessToken()},withCredentials:true});socket.on('connect',()=>{socket.emit('tracking:join',{tripId});setConnected(true);onReconnect()});socket.on('disconnect',()=>setConnected(false));socket.on('bus:location',(event:Location&{tripId:string})=>{if(event.tripId===tripId&&Number.isFinite(event.latitude)&&Number.isFinite(event.longitude)&&event.recordedAt)onLocation(event)});return()=>{if(socket.connected)socket.emit('tracking:leave',{tripId});socket.disconnect();setConnected(false)}},[tripId,onLocation,onReconnect]);return connected}
