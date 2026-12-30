import { CalendarDays, MapPin, BellRing, Route } from 'lucide-react';
import type { ReactNode } from 'react';
export function Brand({stacked=false}:{stacked?:boolean}) {
  return <div className={stacked?'brand brand-stacked':'brand'}><img src="/buspulse-logo.webp" alt="BusPulse logo"/><div><strong>Bus<span>Pulse</span></strong><small>REAL-TIME BUS TRACKING</small></div></div>
}
const features=[{Icon:MapPin,label:'Live Tracking'},{Icon:CalendarDays,label:'Trip Schedules'},{Icon:BellRing,label:'Service Alerts'},{Icon:Route,label:'Routes & Stops'}];
export default function AuthLayout({children,title,subtitle}:{children:ReactNode;title:string;subtitle:string}){
  return <main className="auth-screen"><section className="auth-stage"><div className="auth-hero"><Brand/><h1>Track, Plan &amp; Travel with <span>BusPulse</span></h1><p>Real-time bus tracking, live GPS telemetry, and smarter Indian corridor dispatch for fleet administrators.</p><div className="features">{features.map(({Icon,label})=><div key={label} className="feature"><Icon size={22}/><strong>{label}</strong></div>)}</div></div><div className="auth-card"><Brand stacked/><h2>{title}</h2><p className="auth-subtitle">{subtitle}</p>{children}</div></section></main>
}
