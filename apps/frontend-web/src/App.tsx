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
import ContactModal from './components/ContactModal';
import { isDemoUser } from './utils/demoStorage';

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

  const [isContactOpen, setIsContactOpen] = useState(false);
const [contactTrigger, setContactTrigger] = useState<'timer' | 'action' | 'manual'>('manual');

useEffect(() => {
  if (!isReady) return;

  // 1. Listener tombol manual ("Buat Platform Ini" di TopHeader)
  const handleManualOpen = () => {
    setContactTrigger('manual');
    setIsContactOpen(true);
  };
  window.addEventListener('open-contact-modal', handleManualOpen);

  // Jangan jalankan pemicu otomatis jika Admin, atau sudah pernah submit/tutup di sesi ini
  const isAlreadySubmitted = localStorage.getItem('demo_lead_submitted') === 'true';
  const isDismissedThisSession = sessionStorage.getItem('demo_modal_dismissed') === 'true';

  if (!isDemoUser() || isAlreadySubmitted || isDismissedThisSession) {
    return () => window.removeEventListener('open-contact-modal', handleManualOpen);
  }

  // 2. Pemicu Waktu: Muncul otomatis setelah 3 menit (180.000 ms)
  const timerId = window.setTimeout(() => {
    if (localStorage.getItem('demo_lead_submitted') !== 'true') {
      setContactTrigger('timer');
      setIsContactOpen(true);
    }
  }, 180000);

  // 3. Pemicu Aksi: Muncul otomatis setelah 5 aksi simulasi (Deposit, Watchlist, Trade, Post/Komen)
  const handleActionTracked = (e: Event) => {
    const customEvent = e as CustomEvent<{ count: number }>;
    if (customEvent.detail?.count >= 5 && localStorage.getItem('demo_lead_submitted') !== 'true') {
      setContactTrigger('action');
      setIsContactOpen(true);
    }
  };
  window.addEventListener('demo-action-tracked', handleActionTracked);

  return () => {
    window.clearTimeout(timerId);
    window.removeEventListener('open-contact-modal', handleManualOpen);
    window.removeEventListener('demo-action-tracked', handleActionTracked);
  };
}, [isReady]);

const handleCloseContact = () => {
  setIsContactOpen(false);
  // Jika ditutup tanpa submit, jangan munculkan otomatis lagi di tab sesi ini
  sessionStorage.setItem('demo_modal_dismissed', 'true');
};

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
      <ContactModal
      isOpen={isContactOpen}
      onClose={handleCloseContact}
      triggerReason={contactTrigger}
    />
    </BrowserRouter>
  );
}

export default App;