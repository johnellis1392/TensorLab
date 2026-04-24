import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, CheckCircle2, XCircle, Timer, Zap, Play, RotateCcw } from 'lucide-react';

interface BugLevel {
  code: string;
  options: string[];
  correct: number;
  explanation: string;
}

const BUGS: BugLevel[] = [
  {
    code: `optimizer.step()\nloss.backward()\noptimizer.zero_grad()`,
    options: ['Correct Order', 'Step called before backward', 'Zero_grad missing', 'Missing learning rate'],
    correct: 1,
    explanation: "Gradient descent steps must occur AFTER the gradients are computed via backward()."
  },
  {
    code: `x = torch.randn(8, 64)\nmodel = nn.Linear(32, 10)\ny = model(x)`,
    options: ['Shape mismatch (input)', 'Linear bias missing', 'Output size wrong', 'Input batch size wrong'],
    correct: 0,
    explanation: "Linear layer expects 32 features, but received 64. Matrix multiplication (8, 64) @ (32, 10) fails."
  },
  {
    code: `for epoch in range(10):\n  y_hat = model(x)\n  loss = criterion(y_hat, y)\n  loss.backward()\n  optimizer.step()`,
    options: ['Correct', 'Missing zero_grad()', 'Epoch count too low', 'Criterion invalid'],
    correct: 1,
    explanation: "Gradients accumulate in PyTorch. You MUST call optimizer.zero_grad() or model.zero_grad() per batch."
  }
];

export default function BugBountyBlitz({ onWin }: { onWin: (score: number) => void }) {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [gameStatus, setGameStatus] = useState<'idle' | 'playing' | 'feedback' | 'complete'>('idle');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let timer: any;
    if (gameStatus === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && gameStatus === 'playing') {
      setGameStatus('complete');
      onWin(score);
    }
    return () => clearInterval(timer);
  }, [gameStatus, timeLeft]);

  const handleStart = () => {
    setGameStatus('playing');
    setTimeLeft(30);
    setScore(0);
    setCurrentLevel(0);
  };

  const handleSelect = (idx: number) => {
    setSelectedOption(idx);
    setGameStatus('feedback');
    if (idx === BUGS[currentLevel].correct) {
      setScore(s => s + 200 + timeLeft * 10);
    }
  };

  const nextLevel = () => {
    if (currentLevel < BUGS.length - 1) {
      setCurrentLevel(l => l + 1);
      setSelectedOption(null);
      setGameStatus('playing');
    } else {
      setGameStatus('complete');
      onWin(score);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-[#141414]/10">
      <div className="p-6 bg-[#141414] text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold italic uppercase tracking-tight">Bug Bounty Blitz</h2>
          <p className="text-[10px] uppercase font-mono opacity-50 tracking-widest">Static Analysis Tactical Unit</p>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-right">
             <p className="text-[10px] uppercase opacity-50 font-bold">Latency</p>
             <div className="flex items-center gap-2">
                <Timer className="w-3 h-3 text-red-400" />
                <p className="font-mono text-xl">{timeLeft}s</p>
             </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase opacity-50 font-bold">Bounties Collected</p>
            <p className="font-mono text-xl">{score}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 bg-[#f5f5f4] overflow-y-auto">
        <AnimatePresence mode="wait">
          {gameStatus === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 max-w-lg mx-auto">
               <div className="w-20 h-20 bg-[#141414] text-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
                  <Terminal className="w-10 h-10" />
               </div>
               <h3 className="text-3xl font-black uppercase italic mb-4">Code Inspection Routine</h3>
               <p className="text-[#141414]/50 mb-10 font-medium">Find the training loop anomalies. High speed yields high rewards.</p>
               <button 
                  onClick={handleStart}
                  className="px-10 py-4 bg-[#141414] text-white rounded-2xl font-bold hover:scale-105 transition-all text-lg"
                >
                  START DEBUG SESSION
               </button>
            </motion.div>
          )}

          {(gameStatus === 'playing' || gameStatus === 'feedback') && (
            <div className="max-w-4xl mx-auto space-y-8">
               <div className="bg-[#141414] rounded-2xl overflow-hidden shadow-2xl">
                  <div className="px-4 py-2 bg-white/10 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-[10px] font-mono text-white/50 ml-4 font-bold uppercase">Training_Module_X.ts</span>
                  </div>
                  <pre className="p-8 font-mono text-lg text-white/90 leading-relaxed overflow-x-auto whitespace-pre">
                    {BUGS[currentLevel].code.split('\n').map((line, i) => (
                      <div key={i} className="flex gap-6">
                        <span className="opacity-30 inline-block w-4">{i + 1}</span>
                        {line}
                      </div>
                    ))}
                  </pre>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {BUGS[currentLevel].options.map((opt, idx) => {
                    let className = "p-5 rounded-2xl border text-left font-bold transition-all relative overflow-hidden ";
                    if (gameStatus === 'feedback') {
                      if (idx === BUGS[currentLevel].correct) className += "bg-green-50 border-green-500 text-green-700 shadow-lg ";
                      else if (idx === selectedOption) className += "bg-red-50 border-red-500 text-red-700 ";
                      else className += "opacity-30 border-[#141414]/10 bg-white ";
                    } else {
                      className += "bg-white border-[#141414]/10 hover:border-blue-500 hover:shadow-xl ";
                    }
                    
                    return (
                      <button 
                        key={idx} 
                        disabled={gameStatus === 'feedback'}
                        onClick={() => handleSelect(idx)}
                        className={className}
                      >
                         <div className="flex items-center justify-between">
                            <span>{opt}</span>
                            {gameStatus === 'feedback' && idx === BUGS[currentLevel].correct && <CheckCircle2 className="w-5 h-5" />}
                            {gameStatus === 'feedback' && idx === selectedOption && idx !== BUGS[currentLevel].correct && <XCircle className="w-5 h-5" />}
                         </div>
                      </button>
                    );
                  })}
               </div>

               {gameStatus === 'feedback' && (
                 <motion.div 
                   initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                   className="p-6 bg-blue-50 border border-blue-100 rounded-3xl"
                 >
                   <h4 className="text-xs font-bold uppercase tracking-widest text-blue-800 mb-2 flex items-center gap-2">
                      <Zap className="w-3 h-3" /> Tech Lead Assessment
                   </h4>
                   <p className="text-blue-900 font-medium leading-relaxed mb-6 italic">
                     "{BUGS[currentLevel].explanation}"
                   </p>
                   <button 
                     onClick={nextLevel}
                     className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                   >
                     CONTINUE TO NEXT BUFFER
                   </button>
                 </motion.div>
               )}
            </div>
          )}

          {gameStatus === 'complete' && (
            <motion.div key="complete" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-20">
               <div className="w-20 h-20 bg-green-500 text-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
                  <CheckCircle2 className="w-10 h-10" />
               </div>
               <h3 className="text-4xl font-extrabold italic uppercase mb-2">Cycle Complete</h3>
               <p className="text-xl text-[#141414]/60 mb-10 font-medium">Bounties Claimed: {score} pts</p>
               <button 
                  onClick={handleStart}
                  className="px-8 py-3 bg-[#141414] text-white rounded-xl font-bold hover:scale-105 transition-transform flex items-center gap-2 mx-auto"
                >
                  <RotateCcw className="w-4 h-4" /> RESTART LOOP
               </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
