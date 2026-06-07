import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../utils/api';
import { getRandomIcons } from '../utils/icons'; 

// Gaya Font Pixel Retro Konsisten Global
const pixelFontStyle = { fontFamily: '"Press Start 2P", monospace', imageRendering: 'pixelated' };

// ==========================================
// EMBEDDED COMPONENT: SORTING QUESTION
// ==========================================
function EmbeddedSortingQuestion({ options, onOrderChange }) {
  const [items, setItems] = useState([]);
  const [rowIcons, setRowIcons] = useState([]);

  useEffect(() => {
    const shuffled = [...options].sort(() => Math.random() - 0.5);
    setItems(shuffled);
    setRowIcons(getRandomIcons(shuffled.length));
    onOrderChange(shuffled.join(','));
  }, [options]);

  const handleOnDragEnd = (result) => {
    if (!result.destination) return;
    const reordered = Array.from(items);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);

    const reorderedIcons = Array.from(rowIcons);
    const [removedIcon] = reorderedIcons.splice(result.source.index, 1);
    reorderedIcons.splice(result.destination.index, 0, removedIcon);

    setItems(reordered);
    setRowIcons(reorderedIcons);
    onOrderChange(reordered.join(','));
  };

  return (
    <DragDropContext onDragEnd={handleOnDragEnd}>
      <Droppable droppableId="sorting-list">
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3 my-4">
            {items.map((item, index) => (
              <Draggable key={item} draggableId={item} index={index}>
                {(provided) => (
                  <div 
                    ref={provided.innerRef} 
                    {...provided.draggableProps} 
                    {...provided.dragHandleProps} 
                    className="p-3.5 bg-slate-950/60 rounded-none border-4 border-slate-800 text-slate-200 font-bold text-[10px] flex items-center space-x-3 cursor-grab active:cursor-grabbing hover:border-slate-700 transition-colors"
                  >
                    <span className="text-slate-600 font-black">⦀</span>
                    <span className="text-base bg-white/5 w-8 h-8 border-2 border-slate-700 rounded-none flex items-center justify-center shadow-inner">{rowIcons[index] || '🔮'}</span>
                    <span>{item}</span>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}

// ==========================================
// EMBEDDED COMPONENT: DRAG DROP QUESTION
// ==========================================
function EmbeddedDragDropQuestion({ options, onMatchChange }) {
  const [sourceItems, setSourceItems] = useState([]);
  const [targetSlots, setTargetSlots] = useState({});
  const [itemIcons, setItemIcons] = useState({});

  useEffect(() => {
    if (options) {
      const itemsList = [...options.items].sort(() => Math.random() - 0.5);
      setSourceItems(itemsList);
      
      const randomIcons = getRandomIcons(itemsList.length);
      const iconMapping = {};
      itemsList.forEach((item, index) => iconMapping[item] = randomIcons[index]);
      setItemIcons(iconMapping);

      const initialSlots = {};
      options.containers.forEach(c => initialSlots[c] = []);
      setTargetSlots(initialSlots);
    }
  }, [options]);

  const handleOnDragEnd = (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const newSource = Array.from(sourceItems);
    const newSlots = { ...targetSlots };

    if (source.droppableId === 'source-list' && destination.droppableId !== 'source-list') {
      newSource.splice(source.index, 1);
      newSlots[destination.droppableId].splice(destination.index, 0, draggableId);
    }
    else if (source.droppableId !== 'source-list' && destination.droppableId !== 'source-list') {
      newSlots[source.droppableId].splice(source.index, 1);
      newSlots[destination.droppableId].splice(destination.index, 0, draggableId);
    }
    else if (source.droppableId !== 'source-list' && destination.droppableId === 'source-list') {
      newSlots[source.droppableId].splice(source.index, 1);
      newSource.splice(destination.index, 0, draggableId);
    }

    setSourceItems(newSource);
    setTargetSlots(newSlots);

    const matchString = Object.entries(newSlots)
      .map(([container, items]) => `${container}:${items.join(',')}`)
      .join('|');
    onMatchChange(matchString);
  };

  return (
    <DragDropContext onDragEnd={handleOnDragEnd}>
      <div className="flex flex-col space-y-5 my-4">
        <Droppable droppableId="source-list" direction="horizontal">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="p-3 bg-slate-950/80 rounded-none border-4 border-dashed border-slate-800 flex flex-wrap gap-2 min-h-20">
              {sourceItems.map((item, index) => (
                <Draggable key={item} draggableId={item} index={index}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="p-2 bg-slate-900 border-2 border-slate-700 rounded-none text-[9px] font-bold text-white flex items-center space-x-2 shadow-lg">
                      <span>{itemIcons[item]}</span>
                      <span>{item}</span>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.keys(targetSlots).map((cName) => (
            <div key={cName} className="p-4 bg-slate-900/50 border-4 border-slate-800 rounded-none">
              <h4 className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest mb-3">{cName}</h4>
              <Droppable droppableId={cName}>
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="min-h-25 bg-slate-950/50 border-2 border-slate-800 rounded-none p-2 flex flex-wrap gap-2 content-start">
                    {targetSlots[cName].map((item, index) => (
                      <Draggable key={item} draggableId={item} index={index}>
                        {(provided) => (
                          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="p-2 bg-indigo-500/10 border-2 border-indigo-500/30 text-indigo-300 rounded-none text-[8px] font-bold flex items-center space-x-1">
                            <span>{itemIcons[item]}</span>
                            <span>{item}</span>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </div>
    </DragDropContext>
  );
}

// ==========================================
// MAIN COMPONENT: QUIZ INTERFACE
// ==========================================
export default function QuizInterface({ sessionId, questions, onQuizOver }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timer, setTimer] = useState(25); 
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [optionIcons, setOptionIcons] = useState([]); 

  const currentQuestion = questions[currentIdx];

  // Jaring pengaman lokal anti-leak pesan asinkronus channel browser extension
  useEffect(() => {
    const ignoreExtensionErrors = (e) => {
      if (e.reason && e.reason.message && e.reason.message.includes('message channel closed')) {
        e.preventDefault();
      }
    };
    window.addEventListener('unhandledrejection', ignoreExtensionErrors);
    return () => window.removeEventListener('unhandledrejection', ignoreExtensionErrors);
  }, []);

  useEffect(() => {
    if (currentQuestion && (currentQuestion.type === 'pilihan_ganda' || currentQuestion.type === 'tebak_gambar')) {
      setOptionIcons(getRandomIcons(currentQuestion.options.length));
    }
  }, [currentIdx, currentQuestion]);

  useEffect(() => {
    if (timer === 0) { handleSub(true); return; }
    const cd = setInterval(() => setTimer(p => p - 1), 1000);
    return () => clearInterval(cd);
  }, [timer]);

  const handleSub = async (isTimeout = false) => {
    if (loading) return;
    setLoading(true);
    const finalAns = isTimeout ? 'TIMEOUT_ANSWER' : selectedAnswer;

    try {
      const res = await api.post('/quiz/submit-answer', {
        session_id: sessionId,
        quiz_id: currentQuestion.id,
        answer: finalAns,
        duration: 25 - timer || 1
      });

      if (res.data.status === 'game_over' || res.data.status === 'failed') {
        onQuizOver('Arena Terkunci! Anda gugur di sistem Sudden Death.');
        return;
      }

      if (res.data.current_wrong_attempts !== undefined) {
        setWrongAttempts(res.data.current_wrong_attempts);
      }

      if (currentIdx + 1 < questions.length) {
        setCurrentIdx(p => p + 1);
        setSelectedAnswer('');
        setTimer(25);
      } else {
        await api.post(`/quiz/finish/${sessionId}`);
        onQuizOver('Match Matrix Berhasil Ditaklukkan!');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-[9px]" style={pixelFontStyle}>
      <div className="max-w-2xl w-full p-8 rounded-none bg-slate-900/60 border-4 border-slate-700 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        
        {/* Indikator Bagian Atas */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <div className="font-bold uppercase tracking-widest text-slate-400">
            NODE MATRIKS: {currentIdx + 1} / {questions.length}
          </div>
          <div className={`px-4 py-2 rounded-none font-bold border-4 tracking-wider ${timer <= 5 ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse' : 'bg-slate-950 text-indigo-400 border-slate-800'}`}>
            ⏳ WAKTU: {timer}S
          </div>
        </div>

        {/* Indikator Kesehatan Nyawa */}
        <div className="flex items-center space-x-2 mb-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`h-3.5 w-8 rounded-none border-2 border-slate-950 transition-all duration-500 ${i < wrongAttempts ? 'bg-red-600 shadow-lg' : 'bg-emerald-500 shadow-md'}`} />
          ))}
          <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500 ml-2">INTEGRITAS NYAWA</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={currentQuestion.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}>
            
            {/* Visual Penunjuk Soal Gambar */}
            {currentQuestion.image_path && (
              <div className="w-full h-48 rounded-none overflow-hidden border-4 border-slate-800 mb-6 bg-slate-950 flex items-center justify-center">
                <img src={`http://127.0.0.1:8000/storage/${currentQuestion.image_path}`} alt="Tebak Elemen" className="object-contain h-full w-full" />
              </div>
            )}

            <h2 className="text-xs font-bold tracking-wide text-white leading-relaxed mb-6 uppercase">{currentQuestion.question}</h2>

            {/* Opsi Pilihan Ganda & Tebak Gambar */}
            {(currentQuestion.type === 'pilihan_ganda' || currentQuestion.type === 'tebak_gambar') && (
              <div className="grid grid-cols-1 gap-4 my-6">
                {currentQuestion.options.map((opt, idx) => (
                  <button 
                    key={opt} 
                    type="button"
                    onClick={() => setSelectedAnswer(opt)} 
                    className={`p-4 text-left rounded-none border-4 font-bold transition-all cursor-pointer flex items-center space-x-3 ${selectedAnswer === opt ? 'bg-linear-to-r from-indigo-500 to-purple-600 text-white border-indigo-400 scale-[1.01]' : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-800/50'}`}
                  >
                    <span className="text-base bg-white/5 w-8 h-8 rounded-none flex items-center justify-center border-2 border-slate-700">{optionIcons[idx] || '🔹'}</span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Memanggil Komponen Sorting Lokal */}
            {currentQuestion.type === 'sorting' && (
              <EmbeddedSortingQuestion options={currentQuestion.options} onOrderChange={(str) => setSelectedAnswer(str)} />
            )}

            {/* Memanggil Komponen Drag & Drop Lokal */}
            {currentQuestion.type === 'drag_drop' && (
              <EmbeddedDragDropQuestion options={currentQuestion.options} onMatchChange={(str) => setSelectedAnswer(str)} />
            )}

            <button onClick={() => handleSub(false)} disabled={!selectedAnswer || loading} className="w-full mt-8 py-4 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold text-[10px] tracking-widest rounded-none border-b-4 border-pink-700 disabled:opacity-30 cursor-pointer uppercase transition-all shadow-lg">
              {loading ? 'TRANSMISI...' : 'KIRIM JAWABAN'}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}