import {CircleMarker,MapContainer,Polyline,TileLayer,Tooltip,useMap} from 'react-leaflet';
import {useEffect} from 'react';
import type { Location, Stop } from '../../types';
import 'leaflet/dist/leaflet.css';
function Fit({points}:{points:[number,number][]}){const map=useMap();const key=JSON.stringify(points);useEffect(()=>{if(points.length>1)map.fitBounds(points,{padding:[35,35],maxZoom:15});else if(points.length===1)map.setView(points[0],14)},[map,key]);return null}
export default function TrackingMap({stops,location}:{stops:Stop[];location?:Location}){
 const points=stops.map(s=>[s.latitude,s.longitude] as [number,number]);const bus=location?[location.latitude,location.longitude] as [number,number]:undefined;
 return <><MapContainer className="tracking-map" center={bus||points[0]||[12.9716,77.5946]} zoom={12} scrollWheelZoom={false}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/><Fit points={bus?[...points,bus]:points}/>{points.length>1&&<Polyline positions={points} pathOptions={{color:'#5de178',weight:4,dashArray:'7 6'}}/>}{stops.map((s,i)=><CircleMarker key={s.id} center={points[i]} radius={6} pathOptions={{color:'#172f43',fillColor:'#fff',fillOpacity:1}}><Tooltip>{i+1}. {s.name}</Tooltip></CircleMarker>)}{bus&&<CircleMarker center={bus} radius={11} pathOptions={{color:'#fff',weight:3,fillColor:'#59df79',fillOpacity:1}}><Tooltip permanent>Last reported bus location</Tooltip></CircleMarker>}</MapContainer><p className="map-note">Dashed line is a stop-to-stop approximation, not road geometry. Map tiles require internet access.</p></>
}
