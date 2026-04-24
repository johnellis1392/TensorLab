import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Box, ArrowRightLeft, MoveDiagonal, Trophy, BookOpen } from 'lucide-react';

interface Tensor {
  id: number;
  shape: [number, number];
  color: string;
}

const COLORS = [
  'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-indigo-500', 'bg-pink-500'
];

const TARGETS = [
  [1, 4], [4, 1], [2, 2]
];

export default function TensorTetris({ onWin }: { onWin: (score: number) => void }) {
  const [score, setScore] = useState(0);
  const [gameStatus, setGameStatus] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [activeTensor, setActiveTensor] = useState<Tensor | null>(null);
  const [targetId, setTargetId] = useState(0);
  const [level, setLevel] = useState(1);
  const gameLoopRef = useRef<number | null>(null);

  const spawnTensor = useCallback(() => {
    const shape: [number, number] = [Math.floor(Math.random() * 4) + 1, Math.floor(Math.random() * 4) + 1];
    setActiveTensor({
      id: Date.now(),
      shape,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    });
    setTargetId(Math.floor(Math.random() * TARGETS.length));
  }, []);

  const startNewGame = () => {
    setScore(0);
    setGameStatus('playing');
    setLevel(1);
    spawnTensor();
  };

  const handlePermute = () => {
    if (!activeTensor) return;
    setActiveTensor(prev => prev ? {
      ...prev,
      shape: [prev.shape[1], prev.shape[0]]
    } : null);
  };

  const handleReshape = () => {
    if (!activeTensor) return;
    const [a, b] = activeTensor.shape;
    const total = a * b;
    // Simple reshaping logic: find factors
    if (total === 4) {
      const nextShapes: [number, number][] = [[1, 4], [2, 2], [4, 1]];
      const currentIdx = nextShapes.findIndex(s => s[0] === a && s[1] === b);
      const next = nextShapes[(currentIdx + 1) % nextShapes.length];
      setActiveTensor({ ...activeTensor, shape: next });
    } else {
        // Just permute if not 4
        handlePermute();
    }
  };

  const checkMatch = () => {
    if (!activeTensor) return;
    const target = TARGETS[targetId];
    if (activeTensor.shape[0] === target[0] && activeTensor.shape[1] === target[1]) {
      setScore(s => s + 100 * level);
      spawnTensor();
      if (score > 0 && score % 500 === 0) setLevel(l => l + 1);
    } else {
      setGameStatus('gameover');
      onWin(score);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-[#141414]/10">
      <div className="p-6 bg-[#141414] text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold italic uppercase tracking-tight">Tensor Tetris</h2>
          <p className="text-[10px] uppercase font-mono opacity-50 tracking-widest">Dimension Matching Engine</p>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="text-[10px] uppercase opacity-50 font-bold">Level</p>
            <p className="font-mono text-xl">{level}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase opacity-50 font-bold">Score</p>
            <p className="font-mono text-xl">{score}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 bg-[#f5f5f4]">
        {/* Playfield */}
        <div className="lg:col-span-2 bg-[#141414]/5 rounded-2xl p-8 flex flex-col items-center justify-center border-2 border-dashed border-[#141414]/10 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {gameStatus === 'idle' && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-center"
              >
                <div className="w-24 h-24 bg-[#141414] text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                  <Play className="w-10 h-10 fill-current" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Neural Reshape Challenge</h3>
                <button 
                  onClick={startNewGame}
                  className="px-8 py-3 bg-[#141414] text-white rounded-xl font-bold hover:scale-105 transition-transform"
                >
                  INITIALIZE TENSORS
                </button>
              </motion.div>
            )}

            {gameStatus === 'playing' && activeTensor && (
              <div className="w-full h-full flex flex-col items-center justify-between">
                 <div className="text-center mb-8">
                    <p className="text-xs font-bold uppercase opacity-40 mb-2">Target Buffer Path</p>
                    <div className="flex items-center gap-2 px-6 py-4 bg-white rounded-2xl border border-[#141414]/10 shadow-sm">
                       <span className="font-mono text-2xl font-bold text-blue-600">({TARGETS[targetId][0]}, {TARGETS[targetId][1]})</span>
                    </div>
                 </div>

                 <motion.div
                   key={activeTensor.id}
                   layoutId="tensor"
                   className={`rounded-xl shadow-2xl flex items-center justify-center transition-all duration-300 ${activeTensor.color}`}
                   style={{
                     width: activeTensor.shape[1] * 60,
                     height: activeTensor.shape[0] * 60,
                   }}
                 >
                    <span className="text-white font-mono font-bold text-lg">
                      {activeTensor.shape[0]}x{activeTensor.shape[1]}
                    </span>
                 </motion.div>

                 <div className="mt-12 flex gap-4 w-full justify-center">
                    <button 
                      onClick={handlePermute}
                      className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-[#141414]/10 hover:border-blue-500 transition-all flex-1 max-w-[120px]"
                    >
                       <ArrowRightLeft className="w-6 h-6 text-blue-500" />
                       <span className="text-[10px] font-bold uppercase tracking-tighter">Permute(0,1)</span>
                    </button>
                    <button 
                      onClick={handleReshape}
                      className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-[#141414]/10 hover:border-purple-500 transition-all flex-1 max-w-[120px]"
                    >
                       <MoveDiagonal className="w-6 h-6 text-purple-500" />
                       <span className="text-[10px] font-bold uppercase tracking-tighter">View Reshape</span>
                    </button>
                    <button 
                      onClick={checkMatch}
                      className="flex flex-col items-center gap-2 p-4 bg-[#141414] text-white rounded-2xl hover:scale-105 transition-all flex-1 max-w-[120px]"
                    >
                       <Play className="w-6 h-6 text-green-400" />
                       <span className="text-[10px] font-bold uppercase tracking-tighter">Commit(x)</span>
                    </button>
                 </div>
              </div>
            )}

            {gameStatus === 'gameover' && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                className="text-center"
              >
                <div className="w-24 h-24 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <X className="w-12 h-12" />
                </div>
                <h3 className="text-3xl font-black mb-2 uppercase italic">Dimension Mismatch</h3>
                <p className="text-[#141414]/50 mb-8 font-medium">Final Score: {score}</p>
                <button 
                  onClick={startNewGame}
                  className="px-8 py-3 bg-[#141414] text-white rounded-xl font-bold hover:scale-105 transition-transform flex items-center gap-2 mx-auto"
                >
                  <RotateCcw className="w-4 h-4" /> REBOOT ENGINE
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Info Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#141414]/10">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#141414]/40 mb-4 flex items-center gap-2">
              <BookOpen className="w-3 h-3" /> Manual / Lore
            </h4>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 italic text-sm text-blue-800">
                "Broadcasting requires dimensions to be either equal or 1."
              </div>
              <ul className="text-xs space-y-3 font-medium text-[#141414]/70">
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded bg-green-500 shrink-0 mt-0.5" />
                  <span>Transpose tensors to swap width & height.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded bg-purple-500 shrink-0 mt-0.5" />
                  <span>Reshape tensors while keeping total elements constant.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded bg-red-500 shrink-0 mt-0.5" />
                  <span>Incorrect dimensions on COMMIT will crash the kernel.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#141414]/10">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#141414]/40 mb-4">Hotkeys</h4>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 border border-[#141414]/10 rounded-lg text-center font-mono text-[10px]">SPACE: Commit</div>
              <div className="p-2 border border-[#141414]/10 rounded-lg text-center font-mono text-[10px]">T: Transpose</div>
              <div className="p-2 border border-[#141414]/10 rounded-lg text-center font-mono text-[10px]">R: Reshape</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function X(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
}
