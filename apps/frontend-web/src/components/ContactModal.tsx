import { useState } from 'react';
import axios from 'axios';
import { X, Send, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { API_URL } from '../config/api';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerReason?: 'timer' | 'action' | 'manual';
}

export default function ContactModal({ isOpen, onClose, triggerReason = 'manual' }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const getSubtitle = () => {
    if (triggerReason === 'action') {
      return 'Anda sudah aktif mencoba berbagai fitur simulasi TriWealth! Tertarik membangun platform finansial atau web app kustom seperti ini?';
    }
    if (triggerReason === 'timer') {
      return 'Terima kasih sudah menjelajahi TriWealth Interactive Demo. Ingin membangun sistem serupa untuk bisnis atau proyek Anda?';
    }
    return 'Tinggalkan nama dan email Anda, saya akan segera menghubungi Anda untuk berdiskusi lebih lanjut.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      await axios.post(`${API_URL}/api/v1/leads`, {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });

      // Tandai sudah submit agar pop-up otomatis tidak muncul lagi
      localStorage.setItem('demo_lead_submitted', 'true');
      setIsSuccess(true);
    } catch (error: any) {
      setErrorMsg(error.response?.data?.message || 'Gagal mengirim pesan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSuccess) {
      setIsSuccess(false);
      setName('');
      setEmail('');
      setMessage('');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative">
        {/* Tombol Tutup */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-500 transition z-10"
          title="Tutup"
        >
          <X size={18} />
        </button>

        {isSuccess ? (
          <div className="p-10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 size={40} className="text-[#21C55D]" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Pesan Terkirim!</h3>
            <p className="text-sm text-gray-500 mb-6">
              Terima kasih, <strong>{name}</strong>. Data Anda telah masuk ke email saya dan saya akan segera menghubungi Anda kembali.
            </p>
            <button
              onClick={handleClose}
              className="w-full py-3 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition"
            >
              Lanjutkan Eksplorasi
            </button>
          </div>
        ) : (
          <div className="p-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-4">
              <Sparkles size={13} className="text-emerald-500" />
              <span>Bangun Platform Seperti Ini</span>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">Hubungi Saya</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">{getSubtitle()}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Alamat Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="budi@perusahaan.com"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Pesan / Kebutuhan (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan singkat proyek atau platform yang ingin Anda bangun..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-gray-900 outline-none resize-none transition"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-xl p-3 text-center">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !name.trim() || !email.trim()}
                className="w-full py-3.5 bg-gray-900 hover:bg-black disabled:bg-gray-400 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition shadow-md mt-2"
              >
                {isSubmitting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    <Send size={16} />
                    <span>Kirim Pesan</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}