import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import App from './App';
import { StudioDataProvider } from './context/StudioDataContext';
import { AuthProvider, useAuth } from './admin/context/AuthContext';

const Dashboard = lazy(() => import('./admin/components/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
const Login = lazy(() => import('./admin/components/AdminLogin').then(module => ({ default: module.AdminLogin })));
const loading = <div className="min-h-screen bg-[#0a0a0c] text-white flex items-center justify-center">Checking session...</div>;

function AdminRoute({ login = false }: { login?: boolean }) {
  const { isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  if (isLoading) return loading;
  if (login) return isAuthenticated ? <Navigate to="/admin" replace /> : <Login onSwitchToPublic={() => navigate('/')} />;
  return isAuthenticated ? <Dashboard onSwitchToPublic={() => navigate('/')} /> : <Navigate to="/admin/login" replace />;
}

function SearchMetadata() {
  const {pathname}=useLocation();
  useEffect(()=>{
    const isPublic=pathname==='/';
    document.title=isPublic?'Design Forge | Architectural Visualization Studio':pathname.startsWith('/admin')?'Design Forge | Admin':'Page not found | Design Forge';
    let robots=document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots);}
    robots.content=isPublic?'index, follow, max-image-preview:large':'noindex, nofollow';
    let canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if(isPublic){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href='https://designforge3d.com/';}
    else canonical?.remove();
  },[pathname]);
  return null;
}
function NotFound() {
  return <main className="min-h-screen bg-[#0d0d0d] text-white flex flex-col items-center justify-center gap-4 p-6"><h1 className="text-3xl">Page not found</h1><p>The page you requested does not exist.</p><a href="/" className="underline">Return to Design Forge</a></main>;
}
export default function Router() {
  return <BrowserRouter><SearchMetadata /><AuthProvider><Suspense fallback={loading}><Routes>
    <Route path="/" element={<StudioDataProvider><App /></StudioDataProvider>} />
    <Route path="/admin/login" element={<AdminRoute login />} />
    <Route path="/admin/*" element={<AdminRoute />} />
    <Route path="*" element={<NotFound />} />
  </Routes></Suspense></AuthProvider></BrowserRouter>;
}
