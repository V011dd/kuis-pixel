import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

// Gaya Font Pixel Retro Konsisten Global
const pixelFontStyle = { fontFamily: '"Press Start 2P", monospace', imageRendering: 'pixelated' };

// ==========================================
// KUSTOM COMPONENT: PIXEL ALERT SISI ADMIN
// ==========================================
function PixelAdminAlert({ message, onClose, isError = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" style={pixelFontStyle}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={`bg-slate-900 border-4 p-6 max-w-sm w-full text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)] ${isError ? 'border-red-600' : 'border-emerald-500'}`}
      >
        <div className={`font-bold text-[10px] mb-4 ${isError ? 'text-red-500' : 'text-emerald-400'}`}>
          {isError ? '⚠️ OPERASI GAGAL' : '✨ OPERASI SUKSES'}
        </div>
        <p className="text-[8px] text-white leading-relaxed uppercase mb-6">{message}</p>
        <button 
          onClick={onClose}
          className={`px-4 py-2 text-white font-bold text-[8px] border-b-4 active:translate-y-1 active:border-b-0 transition-all cursor-pointer ${isError ? 'bg-red-600 border-red-800 hover:bg-red-500' : 'bg-emerald-600 border-emerald-800 hover:bg-emerald-500'}`}
        >
          OK (MENGERTI)
        </button>
      </motion.div>
    </div>
  );
}

// ==========================================
// KUSTOM COMPONENT: PIXEL CONFIRM SISI ADMIN
// ==========================================
function PixelAdminConfirm({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" style={pixelFontStyle}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-slate-900 border-4 border-amber-500 p-6 max-w-sm w-full text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)]"
      >
        <div className="text-amber-500 font-bold text-[10px] mb-4">❓ KONFIRMASI TINDAKAN</div>
        <p className="text-[8px] text-white leading-relaxed uppercase mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          <button 
            onClick={onConfirm}
            className="px-4 py-2 bg-amber-500 text-black font-bold text-[8px] border-b-4 border-amber-700 hover:bg-amber-400 active:translate-y-1 active:border-b-0 transition-all cursor-pointer"
          >
            YA (HAPUS)
          </button>
          <button 
            onClick={onCancel}
            className="px-4 py-2 bg-slate-800 text-white font-bold text-[8px] border-b-4 border-slate-950 hover:bg-slate-700 active:translate-y-1 active:border-b-0 transition-all cursor-pointer"
          >
            BATAL
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT: ADMIN DASHBOARD
// ==========================================
export default function AdminDashboard({ onLogout }) {
  const [data, setData] = useState(null);
  const [archives, setArchives] = useState([]); 
  const [loading, setLoading] = useState(true);

  // Core Form States
  const [editId, setEditId] = useState(null); 
  const [question, setQuestion] = useState('');
  const [type, setType] = useState('pilihan_ganda');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [rawOptions, setRawOptions] = useState(''); 
  const [imageFile, setImageFile] = useState(null); 

  // State Dynamic Groups untuk Drag & Drop
  const [dragGroups, setDragGroups] = useState([{ container: '', items: '' }]);

  // State Modul Kalender Custom Real-Time
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(''); 
  const [showCalendar, setShowCalendar] = useState(false);

  // State Ucapan Salam Dinamis
  const [greeting, setGreeting] = useState('Selamat Hari');

  // State Manajemen Kustom Popup Notifikasi Admin
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertIsError, setAlertIsError] = useState(false);

  // State Manajemen Kustom Dialog Konfirmasi Hapus Soal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const triggerAlert = (msg, isErr = false) => {
    setAlertMessage(msg);
    setAlertIsError(isErr);
    setAlertOpen(true);
  };

  const triggerConfirm = (msg, id) => {
    setConfirmMessage(msg);
    setPendingDeleteId(id);
    setConfirmOpen(true);
  };

  useEffect(() => {
    fetchAdminData();
    fetchArchiveData(); 
    determineGreeting();
  }, []);

  const determineGreeting = () => {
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
  };

  const fetchAdminData = () => {
    api.get('/admin/dashboard')
      .then(res => { setData(res.data); setLoading(false); })
      .catch(() => onLogout());
  };

  const fetchArchiveData = () => {
    api.get('/admin/archive')
      .then(res => { setArchives(res.data.archives || []); })
      .catch(err => console.error("Gagal mengambil data rekap arsip bulanan:", err));
  };

  const addDragGroup = () => setDragGroups([...dragGroups, { container: '', items: '' }]);
  const removeDragGroup = (index) => setDragGroups(dragGroups.filter((_, i) => i !== index));
  const updateDragGroup = (index, field, value) => {
    const newGroups = [...dragGroups];
    newGroups[index][field] = value;
    setDragGroups(newGroups);
  };

  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const daysArray = [];
    
    for (let i = 0; i < firstDayIndex; i++) {
      daysArray.push(<div key={`empty-${i}`} className="p-2 opacity-0"></div>);
    }
    for (let day = 1; day <= totalDays; day++) {
      const monthStr = String(month + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const fullDateStr = `${year}-${monthStr}-${dayStr}`;
      const isSelected = selectedDateStr === fullDateStr;

      daysArray.push(
        <button
          key={day}
          type="button"
          onClick={() => setSelectedDateStr(fullDateStr)}
          className={`p-2 text-[8px] font-bold rounded-none transition-all cursor-pointer text-center ${isSelected ? 'bg-linear-to-r from-indigo-500 to-purple-600 text-white border-2 border-indigo-400 scale-105' : 'bg-slate-950 text-slate-300 border border-slate-900 hover:bg-slate-800'}`}
        >
          {day}
        </button>
      );
    }
    return daysArray;
  };

  const changeMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const handleEditClick = (quiz) => {
    setEditId(quiz.id);
    setQuestion(quiz.question || '');
    setType(quiz.type);
    setSelectedDateStr(quiz.available_at || '');
    setImageFile(null); 

    if (quiz.type === 'pilihan_ganda' || quiz.type === 'tebak_gambar') {
      setRawOptions(quiz.options && Array.isArray(quiz.options) ? quiz.options.join(', ') : '');
      setCorrectAnswer(quiz.correct_answer || '');
    } else if (quiz.type === 'sorting') {
      setRawOptions(quiz.options && Array.isArray(quiz.options) ? quiz.options.join(', ') : '');
      setCorrectAnswer('');
    } else if (quiz.type === 'drag_drop') {
      if (quiz.correct_answer && quiz.correct_answer.includes(':')) {
        const parts = quiz.correct_answer.split('|');
        const reconstructedGroups = parts.map(part => {
          const [container, itemsStr] = part.split(':');
          return { container: container || '', items: itemsStr || '' };
        });
        setDragGroups(reconstructedGroups);
      } else {
        setDragGroups([{ container: '', items: '' }]);
      }
      setRawOptions('');
      setCorrectAnswer('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setQuestion('');
    setCorrectAnswer('');
    setRawOptions('');
    setDragGroups([{ container: '', items: '' }]);
    setImageFile(null);
    setSelectedDateStr('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDateStr) { 
      triggerAlert('Silakan tentukan tanggal rilis melalui kalender.', true); 
      return; 
    }
    
    const formData = new FormData();
    if (editId) formData.append('quiz_id', editId);
    formData.append('question', question);
    formData.append('type', type);
    formData.append('available_at', selectedDateStr);
    
    if (type === 'pilihan_ganda' || type === 'tebak_gambar') {
      formData.append('raw_options', rawOptions);
      formData.append('correct_answer', correctAnswer);
    } else if (type === 'sorting') {
      formData.append('raw_options', rawOptions);
    } else if (type === 'drag_drop') {
      formData.append('drag_groups', JSON.stringify(dragGroups));
    }

    if (imageFile) formData.append('image_file', imageFile);

    try {
      await api.post('/admin/quiz', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      triggerAlert(editId ? 'Siklus Soal Berhasil Diperbarui!' : 'Matrix Soal Terjadwal Berhasil Disimpan!', false);
      handleCancelEdit();
      fetchAdminData();
    } catch (err) {
      triggerAlert('Gagal mendistribusikan data ke server, periksa kelengkapan input.', true);
    }
  };

  const executeDelete = async () => {
    setConfirmOpen(false);
    try {
      await api.delete(`/admin/quiz/${pendingDeleteId}`);
      if (editId === pendingDeleteId) handleCancelEdit();
      fetchAdminData();
      triggerAlert('Soal berhasil dihapus secara permanen dari schedule.', false);
    } catch (err) {
      triggerAlert('Gagal menghapus kuis dari sistem.', true);
    }
  };

  const handleDelete = (id) => {
    triggerConfirm('Hapus permanen soal ini dari sistem schedule?', id);
  };

  if (loading) return <div className="text-center mt-20 text-[9px] font-bold tracking-widest text-slate-400 uppercase" style={pixelFontStyle}>Menyingkronkan Ruang Terminal Utama Master...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 selection:bg-indigo-500 selection:text-white" style={pixelFontStyle}>
      
      {/* Kontrol Navigasi Atas */}
      <header className="flex justify-between items-center mb-10 p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl shadow-xl">
        <div>
          <h1 className="text-xs font-bold text-white uppercase tracking-wider leading-normal">🛠️ {greeting}, Admin</h1>
          <p className="text-[8px] text-rose-400 font-bold uppercase tracking-widest mt-2">Status: Master Server Aktif</p>
        </div>
        <button onClick={onLogout} className="px-4 py-2.5 bg-red-500/10 border-4 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-none font-bold text-[8px] uppercase tracking-wider transition-all cursor-pointer">Akhiri Sesi</button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10 text-[9px]">
        
        {/* FORM FABRIKASI SOAL */}
        <div className="p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl h-fit shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[10px] font-bold uppercase text-white tracking-wider leading-normal">
              {editId ? '📝 EDIT SOAL' : 'BUAT SOAL BARU'}
            </h3>
            {editId && (
              <button type="button" onClick={handleCancelEdit} className="text-[8px] text-amber-400 font-bold uppercase tracking-wider hover:underline">Batal</button>
            )}
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* INPUT KALENDER CUSTOM */}
            <div className="relative">
              <label className="font-bold text-slate-400 block mb-2">TANGGAL RILIS KUIS</label>
              <div 
                onClick={() => setShowCalendar(!showCalendar)} 
                className="w-full p-3.5 rounded-none bg-slate-950 border-4 border-slate-800 text-white font-bold flex justify-between items-center cursor-pointer hover:border-slate-700"
              >
                <span className="text-[8px]">{selectedDateStr ? `📅 Rilis: ${selectedDateStr}` : '📅 Pilih Tanggal'}</span>
                <span className="text-indigo-400 font-bold text-[8px]">BUKA</span>
              </div>

              {showCalendar && (
                <div className="absolute left-0 mt-2 w-full p-4 rounded-none bg-slate-900 border-4 border-slate-800 z-50 shadow-2xl">
                  <div className="flex justify-between items-center mb-4">
                    <button type="button" onClick={() => changeMonth(-1)} className="text-indigo-400 font-bold hover:text-white">◀</button>
                    <span className="font-bold text-white uppercase text-[8px] tracking-wider">
                      {currentDate.toLocaleString('id-ID', { month: 'long' })} {currentDate.getFullYear()}
                    </span>
                    <button type="button" onClick={() => changeMonth(1)} className="text-indigo-400 font-bold hover:text-white">▶</button>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[7px] font-bold text-slate-500 uppercase mb-2">
                    <div>Min</div><div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {renderCalendarDays()}
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setShowCalendar(false)} 
                    className="w-full mt-4 py-2 bg-indigo-600 text-white font-bold text-[8px] border-b-4 border-indigo-800 rounded-none uppercase tracking-wider"
                  >
                    Terapkan
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="font-bold text-slate-400 block mb-2">TIPE SOAL</label>
              <select value={type} onChange={e => setType(e.target.value)} className="w-full p-3.5 rounded-none bg-slate-950 border-4 border-slate-800 text-white focus:outline-none focus:border-indigo-500 font-bold text-[9px] cursor-pointer">
                <option value="pilihan_ganda">Pilihan Ganda</option>
                <option value="drag_drop">Drag & Drop (Kategori)</option>
                <option value="tebak_gambar">Tebak Gambar</option>
                <option value="sorting">Sorting (Urutan Benar)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-400 block mb-2">PERTANYAAN / INSTRUKSI</label>
              <textarea value={question} onChange={e => setQuestion(e.target.value)} className="w-full p-3.5 rounded-none bg-slate-950 border-4 border-slate-800 text-white h-20 focus:outline-none focus:border-indigo-500 font-medium leading-relaxed" placeholder="Ketik kalimat soal..." required />
            </div>

            {type === 'tebak_gambar' && (
              <div>
                <label className="font-bold text-indigo-400 block mb-2 uppercase text-[8px] leading-normal">Berkas Gambar {editId && '(Kosongkan jika tetap)'}</label>
                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="w-full p-2 bg-slate-950 border-4 border-slate-800 text-slate-400 rounded-none text-[8px]" required={!editId} />
              </div>
            )}

            {type === 'pilihan_ganda' || type === 'tebak_gambar' ? (
              <>
                <div>
                  <label className="font-bold text-slate-400 block mb-2">DAFTAR OPSI (PISAH KOMA)</label>
                  <input type="text" value={rawOptions} onChange={e => setRawOptions(e.target.value)} className="w-full p-3.5 rounded-none bg-slate-950 border-4 border-slate-800 text-white focus:outline-none focus:border-indigo-500" placeholder="Contoh: A, B, C" required />
                </div>
                <div>
                  <label className="font-bold text-emerald-400 block mb-2">KUNCI JAWABAN BENAR</label>
                  <input type="text" value={correctAnswer} onChange={e => setCorrectAnswer(e.target.value)} className="w-full p-3.5 rounded-none bg-slate-950 border-4 border-slate-800 text-emerald-400 font-bold focus:outline-none focus:border-emerald-500" placeholder="Tulis 1 opsi benar..." required />
                </div>
              </>
            ) : type === 'sorting' ? (
              <div>
                <label className="font-bold text-emerald-400 block mb-2 uppercase leading-normal">Urutan Tepat (Pisah Koma)</label>
                <input type="text" value={rawOptions} onChange={e => setRawOptions(e.target.value)} className="w-full p-3.5 rounded-none bg-slate-950 border-4 border-slate-800 text-emerald-400 font-bold focus:outline-none focus:border-indigo-500" placeholder="Langkah 1, Langkah 2, Langkah 3" required />
              </div>
            ) : (
              <div className="space-y-4">
                <label className="font-bold text-emerald-400 block mb-1 uppercase tracking-tight text-[8px]">Grup Kategori Pencocokan</label>
                {dragGroups.map((group, index) => (
                  <div key={index} className="p-3 bg-slate-950 border-4 border-slate-800 space-y-3 relative">
                    <input 
                      type="text" 
                      value={group.container} 
                      onChange={e => updateDragGroup(index, 'container', e.target.value)}
                      className="w-full p-2 bg-slate-900 border-2 border-slate-800 rounded-none text-indigo-400 font-bold placeholder-slate-700" 
                      placeholder="Nama Wadah (Backend)" 
                      required 
                    />
                    <input 
                      type="text" 
                      value={group.items} 
                      onChange={e => updateDragGroup(index, 'items', e.target.value)}
                      className="w-full p-2 bg-slate-900 border-2 border-slate-800 rounded-none text-white placeholder-slate-700" 
                      placeholder="Elemen (Laravel, Node)" 
                      required 
                    />
                    {index > 0 && (
                      <button type="button" onClick={() => removeDragGroup(index)} className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-red-600 hover:bg-red-700 text-white rounded-none font-bold flex items-center justify-center cursor-pointer text-[8px]">✕</button>
                    )}
                  </div>
                ))}
                <button 
                  type="button" 
                  onClick={addDragGroup}
                  className="w-full py-2.5 bg-slate-950 border-4 border-dashed border-slate-800 text-indigo-400 font-bold hover:bg-slate-900 transition-all cursor-pointer text-[8px]"
                >
                  + Wadah Baru
                </button>
              </div>
            )}

            <button type="submit" className="w-full py-4 bg-linear-to-r from-indigo-500 to-purple-600 text-white font-bold border-b-4 border-purple-800 rounded-none tracking-widest shadow-lg hover:opacity-90 active:scale-95 transition-all uppercase text-[10px]">
              {editId ? 'PERBARUI MATRIX' : 'SIMPAN MATRIX'}
            </button>
          </form>
        </div>

        {/* REPOSITORI SOAL & ARSIP */}
        <div className="p-6 rounded-none bg-slate-900/60 border-4 border-slate-800 backdrop-blur-xl lg:col-span-2 shadow-xl space-y-10 text-[8px]">
          
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-center text-[9px]">
              <div className="p-4 bg-slate-950/40 border-4 border-slate-800"><p className="text-slate-400 uppercase font-bold text-[7px]">Bank Soal</p><p className="text-md font-bold mt-2">{data.total_quizzes} Item</p></div>
              <div className="p-4 bg-slate-950/40 border-4 border-slate-800"><p className="text-slate-400 uppercase font-bold text-[7px]">User Terdaftar</p><p className="text-md font-bold mt-2">{data.total_users} User</p></div>
              <div className="p-4 bg-slate-950/40 border-4 border-slate-800"><p className="text-indigo-400 uppercase font-bold text-[7px]">Sesi Hari Ini</p><p className="text-md font-bold mt-2 text-indigo-400">{data.total_sessions_today} Sesi</p></div>
            </div>

            <h3 className="text-[10px] font-bold uppercase text-white tracking-wider mb-4">Jadwal Soal Aktif</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 text-slate-400 font-bold uppercase tracking-widest">
                    <th className="p-3 border-b-4 border-slate-800">Rilis</th>
                    <th className="p-3 border-b-4 border-slate-800">Pernyataan Soal</th>
                    <th className="p-3 border-b-4 border-slate-800">Tipe</th>
                    <th className="p-3 border-b-4 border-slate-800 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.all_quizzes?.map((quiz) => (
                    <tr key={quiz.id} className={`border-b border-slate-900 text-slate-300 font-medium ${editId === quiz.id ? 'bg-indigo-500/10 text-white' : 'hover:bg-white/1'}`}>
                      <td className="p-3 text-indigo-400 font-bold whitespace-nowrap">{quiz.available_at}</td>
                      <td className="p-3 max-w-37.5 truncate text-white font-semibold">{quiz.question}</td>
                      <td className="p-3"><span className="px-1.5 py-0.5 bg-indigo-500/10 border-2 border-indigo-500/20 text-indigo-400 font-bold uppercase text-[7px] tracking-wider whitespace-nowrap">{quiz.type === 'pilihan_ganda' ? 'P. Ganda' : quiz.type === 'tebak_gambar' ? 'Gambar' : quiz.type}</span></td>
                      <td className="p-3 flex justify-center gap-2">
                        <button 
                          onClick={() => handleEditClick(quiz)} 
                          type="button"
                          className="px-2 py-1 bg-amber-500/10 border-2 border-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-black rounded-none font-bold uppercase text-[8px] cursor-pointer"
                        >
                          Ubah
                        </button>
                        <button 
                          onClick={() => handleDelete(quiz.id)} 
                          type="button"
                          className="px-2 py-1 bg-red-500/10 border-2 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-none font-bold uppercase text-[8px] cursor-pointer"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* TABEL REKAPAN ARSIP */}
          <div className="pt-4 border-t-4 border-slate-800/60">
            <h3 className="text-[10px] font-bold uppercase text-amber-400 tracking-wider mb-4">🏆 Rekapan Arsip Klasemen Bulanan</h3>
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
                  {archives.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-6 text-center text-slate-500 italic font-medium">Belum ada musim kompetisi lama yang diarsip otomatis.</td>
                    </tr>
                  ) : (
                    archives.map((row) => (
                      <tr key={row.id} className="border-b border-slate-900/60 text-slate-300 font-medium hover:bg-white/1">
                        <td className="p-3 text-amber-500/80 font-bold uppercase tracking-wider">{row.period}</td>
                        <td className="p-3 flex items-center space-x-2">
                          <span className="w-6 h-6 rounded-none bg-slate-950 flex items-center justify-center border-2 border-slate-800 text-xs">{row.user?.avatar || '👤'}</span>
                          <span className="text-white font-semibold truncate max-w-20">{row.user?.name || 'User'}</span>
                        </td>
                        <td className="p-3 text-center font-bold text-emerald-400">{row.total_score} PTS</td>
                        <td className="p-3 text-center text-slate-400 font-semibold">{row.total_duration_seconds}s</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* RENDER MODAL ALERTS KUSTOM ADMIN (ANIMATED) */}
      <AnimatePresence>
        {alertOpen && (
          <PixelAdminAlert 
            message={alertMessage} 
            isError={alertIsError} 
            onClose={() => setAlertOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* RENDER CONFIRMATION DIALOG KUSTOM ADMIN (ANIMATED) */}
      <AnimatePresence>
        {confirmOpen && (
          <PixelAdminConfirm 
            message={confirmMessage} 
            onConfirm={executeDelete} 
            onCancel={() => setConfirmOpen(false)} 
          />
        )}
      </AnimatePresence>

    </div>
  );
}