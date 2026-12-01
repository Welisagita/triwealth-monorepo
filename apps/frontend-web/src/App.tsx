import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from './config/api';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Education from './pages/Education';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import EducationDetail from './pages/EducationDetail';
import Market from './pages/Market';
import Community from './pages/Community';

const parseTokenPayload = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // Cek apakah token sudah kedaluwarsa
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return null;
    }
    return payload;
  } catch {
    localStorage.removeItem('token');
    return null;
  }
};

function App() {
  const [isReady, setIsReady] = useState(false);
  const [role, setRole] = useState<string | null>(() => parseTokenPayload()?.role || null);

  useEffect(() => {
    const initDemoSession = async () => {
      const existingPayload = parseTokenPayload();
      if (existingPayload) {
        setRole(existingPayload.role);
        setIsReady(true);
        return;
      }

      // Jika belum ada token, lakukan Silent Auto-Login ke akun Demo
      try {
        const res = await axios.post(`${API_URL}/api/v1/users/demo-login`);
        const token = res.data?.data?.token;
        if (token) {
          localStorage.setItem('token', token);
          const payload = parseTokenPayload();
          setRole(payload?.role || 'USER');
        }
      } catch (error) {
        console.error('Gagal memuat sesi demo otomatis:', error);
      } finally {
        setIsReady(true);
      }
    };

    initDemoSession();
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 bg-[#21C55D] rounded-2xl flex items-center justify-center text-white font-bold text-xl animate-pulse shadow-md">
          T
        </div>
        <p className="text-sm font-medium text-gray-500">Menyiapkan TriWealth Interactive Demo...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Langsung arahkan ke Dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Navigate to="/dashboard" replace />} />
        <Route path="/register" element={<Navigate to="/dashboard" replace />} />

        {/* Rute Rahasia khusus Admin/SuperAdmin */}
        <Route path="/admin-login" element={<Login />} />

        {/* Rute Aplikasi */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/education" element={<Education />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/education/:id" element={<EducationDetail />} />
        <Route path="/market" element={<Market />} />
        <Route path="/community" element={<Community />} />

        {/* Rute khusus Admin Panel */}
        <Route
          path="/admin"
          element={['ADMIN', 'SUPERADMIN'].includes(role || '') ? <Admin /> : <Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;