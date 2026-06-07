import React, { useState, useEffect } from 'react';
import api from './utils/api';
import QuizInterface from './components/QuizInterface.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import { motion, AnimatePresence } from 'framer-motion';

// 25 Variasi Tema Warna Pixel Retro 8-Bit Eksklusif Global
const PIXEL_THEMES = [
  'pixel-cyberpunk', 'pixel-classic-green', 'pixel-lava-fire', 'pixel-ocean-blue', 
  'pixel-pastel-retro', 'pixel-purple-void', 'pixel-chocolate-box', 'pixel-monochrome', 
  'pixel-aurora', 'pixel-desert-gold', 'pixel-bubblegum', 'pixel-vampire-castle', 
  'pixel-deep-sea', 'pixel-sunset-glow', 'pixel-matrix-core', 'pixel-toxic-sludge', 'pixel-ice-blizzard', 'pixel-cotton-candy', 'pixel-forest-moss', 'pixel-royal-gold',
  'pixel-cyber-orange', 'pixel-milky-way', 'pixel-autumn-leaf', 'pixel-steampunk-copper', 'pixel-ghost-ectoplasm'
];

const AVATAR_LIBRARY = ['🦊', '🦁', '🤖', '🐱', '🐸', '🐼', '🦄', '🐯', '🐧', '🐲', '🧙', '🥷'];

// Gaya Font Pixel Retro Konsisten Global
const pixelFontStyle = { fontFamily: '"Press Start 2P", monospace', imageRendering: 'pixelated' };

// ==========================================
// KUSTOM COMPONENT: PIXEL MODAL NOTIFIKASI (8-BIT)
// ==========================================
function PixelAlert({ message, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" style={pixelFontStyle}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-slate-900 border-4 border-red-600 p-6 max-w-sm w-full text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)]"
      >
        <div className="text-red-500 font-bold text-xs mb-4">⚠️ SISTEM PESAN</div>
        <p className="text-[9px] text-white leading-relaxed uppercase mb-6">{message}</p>
        <button 
          onClick={onClose}
          className="px-4 py-2 bg-red-600 text-white font-bold text-[8px] border-b-4 border-red-800 hover:bg-red-500 active:translate-y-1 active:border-b-0 transition-all cursor-pointer"
        >
          OK (TERIMA)
        </button>
      </motion.div>
    </div>
  );
}

// ==========================================
// INDEPENDENT COMPONENT: AVATAR SELECTION
// ==========================================
function EmbeddedAvatarSelection({ onAvatarSelected, customAlert }) {
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSaveAvatar = async () => {
    if (!selected) return;
    setLoading(true);
    
    const rawToken = localStorage.getItem('quiz_token');
    const cleanToken = rawToken ? rawToken.trim() : '';

    try {
      await api.post('/user/avatar', 
        { avatar: selected },
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${cleanToken}`
          }
        }
      );
      onAvatarSelected(selected);
    } catch (err) {
      console.error(err.response);
      customAlert('Autentikasi gagal atau sesi kedaluwarsa. Sistem akan memuat ulang.');
      localStorage.clear();
      window.location.reload();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-slate-950 relative" style={pixelFontStyle}>
      <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-purple-600/10 rounded-full filter blur-[100px] pointer-events-none -translate-x-1/2 -translate-y-1/2"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900/80 border-4 border-slate-700 rounded-none p-8 max-w-md w-full text-center relative z-10 shadow-2xl"
      >
        <h2 className="text-md font-bold text-white tracking-tight uppercase leading-relaxed">INISIALISASI IDENTITAS</h2>
        <p className="text-[9px] text-indigo-400 mt-3 tracking-wide uppercase font-bold leading-normal">Pilih Representasi Visual Anda Hari Ini</p>
        
        <div className="grid grid-cols-4 gap-4 my-8">
          {AVATAR_LIBRARY.map((avatar) => (
            <button 
              key={avatar} 
              type="button"
              onClick={() => setSelected(avatar)} 
              className={`text-2xl p-2 rounded-none transition-all border-4 duration-300 cursor-pointer ${selected === avatar ? 'bg-linear-to-br from-indigo-500 to-purple-600 border-indigo-400 scale-105' : 'bg-slate-950 border-slate-800 text-white hover:bg-slate-800/50'}`}
            >
              {avatar}
            </button>
          ))}
        </div>
        
        <button 
          type="button"
          onClick={handleSaveAvatar} 
          disabled={!selected || loading} 
          className="w-full py-4 bg-linear-to-r from-indigo-500 to-purple-600 text-white font-bold text-[10px] tracking-widest rounded-none border-b-4 border-purple-800 disabled:opacity-40 transition-all uppercase cursor-pointer"
        >
          {loading ? 'MENGUNCI...' : 'TERAPKAN IDENTITAS'}
        </button>
      </motion.div>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT: APP
// ==========================================
export default function App() {
  const [token, setToken] = useState(localStorage.getItem('quiz_token'));
  const [userRole, setUserRole] = useState(localStorage.getItem('user_role'));
  const [mustChooseAvatar, setMustChooseAvatar] = useState(localStorage.getItem('must_choose_avatar') === 'true');
  const [userAvatar, setUserAvatar] = useState(localStorage.getItem('user_avatar') || '👤');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [dashboard, setDashboard] = useState(null);
  const [quizSession, setQuizSession] = useState(null);
  const [quizMessage, setQuizMessage] = useState('');
  
  const [greeting, setGreeting] = useState('Selamat Hari');

  // State Manajemen Kustom Popup Notifikasi Pixel
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const triggerAlert = (msg) => {
    setAlertMessage(msg);
    setAlertOpen(true);
  };

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    const randomPixelTheme = PIXEL_THEMES[Math.floor(Math.random() * PIXEL_THEMES.length)];
    document.documentElement.setAttribute('data-theme', randomPixelTheme);
  }, [token, userRole, quizSession, mustChooseAvatar]); 

  useEffect(() => {
    if (token && userRole === 'user' && !mustChooseAvatar) {
      fetchDashboard();
    }
  }, [token, userRole, mustChooseAvatar]);

  useEffect(() => {
    const jam = new Date().getHours();
    if (jam >= 4 && jam < 11) {
      setGreeting('Selamat Pagi');
    } else if (jam >= 11 && jam < 15) {
      setGreeting('Selamat Siang');
    } else if (jam >= 15 && jam < 18) {
      setGreeting('Selamat Sore');
    } else {
      setGreeting('Selamat Malam');
    }
  }, [dashboard]);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard');
      setDashboard(res.data);
    } catch (err) {
      handleLogout();
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/login', { email, password });
      
      localStorage.setItem('quiz_token', res.data.token);
      localStorage.setItem('user_role', res.data.user.role);
      localStorage.setItem('must_choose_avatar', res.data.user.must_choose_avatar ? 'true' : 'false');
      localStorage.setItem('user_avatar', res.data.user.avatar || '👤');
      localStorage.setItem('user_name', res.data.user.name || ''); 
      
      setToken(res.data.token);
      setUserRole(res.data.user.role);
      setMustChooseAvatar(res.data.user.must_choose_avatar);
      setUserAvatar(res.data.user.avatar || '👤');
    } catch (err) {
      // PERBAIKAN: Mengganti alert() dengan pemicu modal pixel kustom
      triggerAlert('Akses Ditolak, periksa kembali identitas Anda.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setUserRole(null);
    setMustChooseAvatar(false);
    setDashboard(null);
    setQuizSession(null);
    setEmail('');
    setPassword('');
  };

  const handleAvatarDone = (selectedAvatar) => {
    localStorage.setItem('must_choose_avatar', 'false');
    localStorage.setItem('user_avatar', selectedAvatar);
    setMustChooseAvatar(false);
    setUserAvatar(selectedAvatar);
  };

  const startQuiz = async () => {
    try {
      const res = await api.post('/quiz/start');
      setQuizSession(res.data);
      setQuizMessage('');
    } catch (err) {
      // PERBAIKAN: Mengganti alert() dengan pemicu modal pixel kustom
      triggerAlert(err.response?.data?.message || 'Gagal menginisialisasi arena kuis.');
    }
  };

  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-screen px-4 bg-slate-950 relative overflow-hidden" style={pixelFontStyle}>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full filter blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full filter blur-[120px] pointer-events-none"></div>

        <div className="p-8 max-w-sm w-full rounded-none bg-slate-900/80 border-4 border-slate-700 shadow-2xl relative z-10 backdrop-blur-xl">
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold tracking-tight text-white leading-normal">QUIZ ARENA</h2>
            <p className="text-[8px] text-indigo-400 mt-3 font-bold uppercase tracking-widest leading-normal">Kuis Gamifikasi</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5 text-[9px]">
            <div>
              <label className="font-bold tracking-wider uppercase text-slate-400">Alamat Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3.5 rounded-none mt-2 bg-slate-950 border-4 border-slate-800 text-white font-medium focus:border-indigo-500 focus:outline-none" placeholder="nama@email.com" required />
            </div>
            <div>
              <label className="font-bold tracking-wider uppercase text-slate-400">Kata Sandi / Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3.5 rounded-none mt-2 bg-slate-950 border-4 border-slate-800 text-white font-medium focus:border-indigo-500 focus:outline-none" placeholder="Isi password Anda" required />
            </div>
            
            <button type="submit" className="w-full py-3.5 mt-4 bg-linear-to-r from-indigo-500 to-purple-600 text-white text-[9px] font-bold rounded-none border-b-4 border-purple-800 cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all uppercase tracking-wider">
              Masuk
            </button>
          </form>
        </div>
        {/* Render Jaring Pengaman Alert Kustom */}
        <AnimatePresence>
          {alertOpen && <PixelAlert message={alertMessage} onClose={() => setAlertOpen(false)} />}
        </AnimatePresence>
      </div>
    );
  }

  if (userRole === 'admin') return <AdminDashboard onLogout={handleLogout} />;
  if (mustChooseAvatar) return <EmbeddedAvatarSelection onAvatarSelected={handleAvatarDone} customAlert={triggerAlert} />;
  
  if (quizSession) {
    return (
      <QuizInterface sessionId={quizSession.session_id} questions={quizSession.questions} onQuizOver={(msg) => { setQuizSession(null); setQuizMessage(msg); fetchDashboard(); }} />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white" style={pixelFontStyle}>
      <div className="max-w-6xl mx-auto py-8 px-4 space-y-8">
        
        <header className="flex justify-between items-center p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl shadow-xl">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-slate-950 rounded-none flex items-center justify-center text-2xl shadow-inner border-4 border-slate-800">{userAvatar}</div>
            <div>
              <h1 className="text-xs font-bold tracking-tight text-white uppercase leading-normal">
                {greeting}, {localStorage.getItem('user_name') || 'Pemain'}
              </h1>
              <p className="text-[8px] text-indigo-400 font-bold uppercase tracking-wider mt-2">Status: Pemain Aktif</p>
            </div>
          </div>
          <button onClick={handleLogout} className="px-4 py-2.5 bg-red-500/10 border-4 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-none font-bold text-[8px] uppercase tracking-wider transition-all cursor-pointer">Keluar Sesi</button>
        </header>

        {quizMessage && (
          <div className="p-4 bg-linear-to-r from-orange-500 to-red-600 text-white font-bold text-[9px] text-center rounded-none shadow-lg uppercase tracking-wide leading-relaxed">
            {quizMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-[9px]">
          
          <div className="p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div>
              <h3 className="text-[10px] font-bold text-white uppercase tracking-widest mb-4 flex items-center">
                <span className="mr-2">🎮</span> Operasional
              </h3>
              <div className="space-y-4 bg-slate-950/60 p-4 rounded-none border-4 border-slate-800/80 leading-relaxed">
                <div className="flex flex-col space-y-1 border-b border-slate-900 pb-2"><span className="text-slate-400 font-medium">Akses Kuis:</span><span className="font-bold text-indigo-400">08:00 - 17:00 WITA</span></div>
                <div className="flex justify-between border-b border-slate-900 pb-2"><span className="text-slate-400 font-medium">Kuota:</span><span className="font-bold text-slate-200">1 / Hari</span></div>
                <div className="flex justify-between border-b border-slate-900 pb-2"><span className="text-slate-400 font-medium">Waktu:</span><span className="font-bold text-slate-200">25s / Soal</span></div>
                <div className="flex flex-col space-y-1 pt-1"><span className="text-slate-400 font-medium">Penalti:</span><span className="font-bold text-red-400">3x Salah = Gugur</span></div>
              </div>
            </div>
            
            {dashboard?.can_play ? (
              <button onClick={startQuiz} className="w-full mt-6 py-4 bg-linear-to-r from-emerald-500 to-teal-600 text-white font-bold text-[9px] rounded-none border-b-4 border-emerald-800 tracking-widest shadow-lg shadow-emerald-500/10 cursor-pointer hover:opacity-90 active:scale-95 transition-all uppercase">
                Masuk Arena Kuis
              </button>
            ) : (
              <div className="w-full mt-6 p-4 bg-red-500/10 border-4 border-red-500/20 text-red-400 text-center font-bold rounded-none text-[8px] uppercase tracking-widest leading-relaxed">
                🔒 TERKUNCI: {dashboard?.time_reason}
              </div>
            )}
          </div>

          <div className="p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl shadow-xl">
            <h3 className="text-[10px] font-bold text-white uppercase tracking-widest mb-5 flex items-center">
              <span className="mr-2">🏆</span> Klasemen
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {dashboard?.leaderboard?.map((row, idx) => (
                <div key={row.id} className="flex justify-between items-center p-3 bg-slate-950/40 rounded-none border-4 border-slate-800/60 hover:bg-slate-800/40 transition-all">
                  <div className="flex items-center space-x-2">
                    <span className={`font-bold text-[8px] ${idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-slate-400' : 'text-slate-500'}`}>#{idx + 1}</span>
                    <span className="text-base">{row.user?.avatar}</span>
                    <span className="font-bold text-slate-200 truncate max-w-20">{row.user?.name}</span>
                  </div>
                  <div className="text-right"><span className="font-bold text-indigo-400 tracking-wider">{row.total_score} PTS</span></div>
                </div>
              ))}
              {dashboard?.leaderboard?.length === 0 && (
                <p className="text-center text-slate-500 py-8 font-medium">Kosong.</p>
              )}
            </div>
          </div>

          <div className="p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl shadow-xl">
            <h3 className="text-[10px] font-bold text-white uppercase tracking-widest mb-5 flex items-center">
              <span className="mr-2">📜</span> Riwayat
            </h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {dashboard?.history?.map((hist) => (
                <div key={hist.id} className="p-3 bg-slate-950/40 rounded-none border-4 border-slate-800/60 flex flex-col space-y-2 text-[8px]">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-300">{hist.quiz_date}</span>
                    <span className="font-bold text-emerald-400">+{hist.correct_answers * 10} PTS</span>
                  </div>
                  <span className={`text-[7px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-none text-center ${hist.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-2 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-2 border-red-500/20'}`}>{hist.status === 'completed' ? 'Selesai' : 'Gagal'}</span>
                </div>
              ))}
              {dashboard?.history?.length === 0 && (
                <p className="text-center text-slate-500 py-8 font-medium">Belum ada sesi.</p>
              )}
            </div>
          </div>

        </div>

        <div className="p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl shadow-xl text-[8px]">
          <h3 className="text-[10px] font-bold uppercase text-amber-400 tracking-widest mb-6 flex items-center">
            <span className="mr-2">📁</span> Arsip Musim Lalu
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-amber-500/5 text-amber-400 font-bold uppercase tracking-widest">
                  <th className="p-3 border-b-4 border-slate-800">Periode</th>
                  <th className="p-3 border-b-4 border-slate-800">Kontestan</th>
                  <th className="p-3 border-b-4 border-slate-800 text-center">Skor</th>
                  <th className="p-3 border-b-4 border-slate-800 text-center">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {dashboard?.archive && dashboard.archive.length > 0 ? (
                  dashboard.archive.map((row) => (
                    <tr key={row.id} className="border-b border-slate-900/60 text-slate-300 font-medium hover:bg-white/1 transition-all">
                      <td className="p-3 text-amber-500/80 font-bold uppercase tracking-wider">{row.period}</td>
                      <td className="p-3 flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-none bg-slate-950 flex items-center justify-center border-2 border-slate-800 text-xs">{row.user?.avatar || '👤'}</span>
                        <span className="text-white font-semibold truncate max-w-17.5">{row.user?.name || 'User'}</span>
                      </td>
                      <td className="p-3 text-center font-bold text-emerald-400">{row.total_score} POIN</td>
                      <td className="p-3 text-center text-slate-400 font-semibold">{row.total_duration_seconds}s</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-slate-500 italic font-medium bg-slate-950/20">
                      Belum ada data rekapan dari musim kompetisi lalu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
      {/* Render Jaring Pengaman Alert Kustom Sisi Dashboard */}
      <AnimatePresence>
        {alertOpen && <PixelAlert message={alertMessage} onClose={() => setAlertOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}