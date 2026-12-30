import {Navigate,Outlet} from 'react-router-dom';import {useAuth} from '../context/AuthContext';
export default function ProtectedRoute(){const {user,loading}=useAuth();if(loading)return <div className="loading-screen">Loading BusPulse…</div>;return user?.role==='ADMIN'&&user.isActive!==false?<Outlet/>:<Navigate to="/admin/login" replace/>}
