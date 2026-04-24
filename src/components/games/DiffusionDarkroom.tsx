import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Camera, RefreshCw, Zap, Sliders, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

export default function DiffusionDarkroom({ onWin }: { onWin: (score: number) => void }) {
  const [t, setT] = useState(100); // 100% noise
  const [guidance, setGuidance] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [targetFound, setTargetFound] = useState(false);
  
  const targetImage = "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=500";

  const handleProcess = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      // Logic: If T is low and guidance is high, we "find" the image
      if (t < 5 && guidance > 7) {
        setTargetFound(true);
        onWin(500);
      }
    }, 1000);
  };

  const handleReset = () => {
    setT(100);
    setGuidance(1);
    setTargetFound(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-[#141414]/10">
      <div className="p-6 bg-[#141414] text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold italic uppercase tracking-tight">Diffusion Darkroom</h2>
          <p className="text-[10px] uppercase font-mono opacity-50 tracking-widest">Generative Inference Laboratory</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase opacity-50 font-bold">Timestep Index</p>
          <p className="font-mono text-xl">t = {t}</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 bg-[#f5f5f4]">
        {/* Viewport */}
        <div className="lg:col-span-8 bg-black rounded-3xl overflow-hidden shadow-2xl relative group">
          <div className="absolute inset-0 z-0">
             <img 
               src={targetImage} 
               className="w-full h-full object-cover grayscale transition-all duration-700"
               style={{ 
                 filter: `blur(${t/2}px) contrast(${1 + guidance/10})`,
                 opacity: targetFound ? 1 : (100 - t) / 100
               }}
               alt="Diffusion target"
             />
          </div>
          
          {/* Noise Overlay */}
          {!targetFound && (
            <div 
              className="absolute inset-0 z-10 pointer-events-none mix-blend-overlay"
              style={{
                opacity: t / 100,
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
              }}
            />
          )}

          <div className="absolute bottom-6 left-6 z-20 flex items-center gap-3">
             <div className="px-4 py-2 bg-black/50 backdrop-blur-md rounded-full border border-white/10 text-white text-xs font-bold font-mono">
               ISO {100 + guidance * 10} | LATENT SPACE: VALID
             </div>
          </div>
        </div>

        {/* Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#141414]/10">
            <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-8 flex items-center gap-2">
              <Sliders className="w-3 h-3" /> Euler Scheduler
            </h4>

            <div className="space-y-10">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-bold opacity-60">Reverse Diffusion Step (t)</label>
                  <span className="font-mono font-bold text-blue-600">{t}</span>
                </div>
                <input 
                  type="range" min="0" max="100" step="1" value={100 - t}
                  onChange={(e) => setT(100 - parseInt(e.target.value))}
                  className="w-full accent-blue-600"
                />
                <div className="flex justify-between text-[10px] uppercase font-bold opacity-30 mt-2">
                   <span>Pure Noise</span>
                   <span>Denoised Data</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-bold opacity-60">Classifier-Free Guidance (λ)</label>
                  <span className="font-mono font-bold text-orange-600">{guidance.toFixed(1)}</span>
                </div>
                <input 
                  type="range" min="1" max="15" step="0.1" value={guidance}
                  onChange={(e) => setGuidance(parseFloat(e.target.value))}
                  className="w-full accent-orange-600"
                />
              </div>
            </div>

            <div className="mt-12 flex gap-3">
              <button 
                onClick={handleProcess}
                disabled={isProcessing || targetFound}
                className="flex-1 py-4 bg-[#141414] text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-105 transition-all disabled:opacity-50"
              >
                {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                Denoise Iteration
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#141414]/10">
             <div className="flex items-center gap-2 text-zinc-400 mb-4">
                <Zap className="w-4 h-4" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Inference Log</p>
             </div>
             <div className="font-mono text-[10px] space-y-2 opacity-60">
                <p>&gt; sampling latent_z with seed 42</p>
                <p>&gt; predicting ε_θ(x_t, t, c)</p>
                <p>&gt; adjusting for CFG scale {guidance}</p>
                {targetFound && <p className="text-green-600 font-bold">&gt; SIGNAL COMPLETED: MANIFOLD UNLOCKED</p>}
             </div>
          </div>

          {targetFound && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-4"
            >
               <CheckCircle2 className="w-8 h-8 text-green-600" />
               <div>
                  <p className="text-sm font-bold text-green-800 tracking-tight">Manifold Reconstructed</p>
                  <p className="text-[10px] text-green-600 font-bold uppercase">Reward: +500 Stable Tokens</p>
               </div>
               <button onClick={handleReset} className="ml-auto p-2 hover:bg-green-100 rounded-lg transition-colors">
                  <RefreshCw className="w-4 h-4 text-green-600" />
               </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
