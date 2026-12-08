import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NominatePage from './pages/NominatePage';
import MyNominationsPage from './pages/MyNominationsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminNominationsPage from './pages/AdminNominationsPage';
import AdminAwardsPage from './pages/AdminAwardsPage';
import AdminUsersPage from './pages/AdminUsersPage';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    const lenis = new Lenis({ autoRaf: false, anchors: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (seconds) => lenis.raf(seconds * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
    };
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/nominate"
                element={
                  <ProtectedRoute role="user">
                    <NominatePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-nominations"
                element={
                  <ProtectedRoute role="user">
                    <MyNominationsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/nominations"
                element={
                  <ProtectedRoute role="admin">
                    <AdminNominationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/awards"
                element={
                  <ProtectedRoute role="admin">
                    <AdminAwardsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute role="admin">
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="site-footer">
            <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <span>OCAI Awards 2026 — Nomination &amp; Management System</span>
              <span>IdiaOne Events · Fictional Sample Environment</span>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
