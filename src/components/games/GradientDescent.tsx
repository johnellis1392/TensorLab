import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Zap, Target, Sliders, Waves } from 'lucide-react';

export default function GradientDescent({ onWin }: { onWin: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [params, setParams] = useState({ lr: 0.1, momentum: 0.9 });
  const [isSimulating, setIsSimulating] = useState(false);
  const [position, setPosition] = useState({ x: 200, y: 50 });
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const [path, setPath] = useState<{ x: number, y: number }[]>([]);
  const [score, setScore] = useState(0);

  // Simple loss function: a valley
  const getLoss = (x: number, y: number) => {
    return Math.pow(x - 250, 2) / 2000 + Math.pow(y - 350, 2) / 2000;
  };

  const getGradient = (x: number, y: number) => {
    return {
      dx: (x - 250) / 1000,
      dy: (y - 350) / 1000
    };
  };

  const drawLandscape = useCallback((ctx: CanvasRenderingContext2D) => {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Draw contours
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.ellipse(250, 350, i * 40, i * 30, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(20, 20, 20, ${0.05 + (10 - i) * 0.02})`;
      ctx.stroke();
    }

    // Draw target
    ctx.beginPath();
    ctx.arc(250, 350, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#22c55e';
    ctx.fill();

    // Draw path
    if (path.length > 1) {
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      path.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#3b82f6';
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw current optimizer ball
    ctx.beginPath();
    ctx.arc(position.x, position.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(239, 68, 68, 0.5)';
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [position, path]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawLandscape(ctx);
  }, [drawLandscape]);

  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      const grad = getGradient(position.x, position.y);
      
      // Update velocity with momentum
      const newVx = params.momentum * velocity.x - params.lr * grad.dx * 100;
      const newVy = params.momentum * velocity.y - params.lr * grad.dy * 100;
      
      const newX = position.x + newVx;
      const newY = position.y + newVy;

      setPath(prev => [...prev, { x: newX, y: newY }]);
      setPosition({ x: newX, y: newY });
      setVelocity({ x: newVx, y: newVy });

      // Check success
      const dist = Math.sqrt(Math.pow(newX - 250, 2) + Math.pow(newY - 350, 2));
      if (dist < 15) {
        setIsSimulating(false);
        const finalScore = Math.max(0, 1000 - path.length * 10);
        setScore(finalScore);
        onWin(finalScore);
      }

      // Check out of bounds / divergent
      if (newX < 0 || newX > 500 || newY < 0 || newY > 500 || path.length > 500) {
        setIsSimulating(false);
        alert('Model Diverged! Loss exploded.');
        reset();
      }
    }, 30);

    return () => clearInterval(interval);
  }, [isSimulating, position, velocity, params]);

  const reset = () => {
    setPosition({ x: Math.random() * 400 + 50, y: Math.random() * 100 + 50 });
    setVelocity({ x: 0, y: 0 });
    setPath([]);
    setIsSimulating(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-[#141414]/10">
      <div className="p-6 bg-[#141414] text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold italic uppercase tracking-tight">Gradient Descent Ski Slope</h2>
          <p className="text-[10px] uppercase font-mono opacity-50 tracking-widest">Stochastic Optimization Engine</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase opacity-50 font-bold">Steps</p>
          <p className="font-mono text-xl">{path.length}</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 bg-[#f5f5f4]">
        <div className="lg:col-span-2 bg-white rounded-3xl p-4 flex items-center justify-center border border-[#141414]/10 shadow-inner overflow-hidden">
          <canvas 
            ref={canvasRef} 
            width={500} 
            height={500} 
            className="w-full h-full max-w-[500px] max-h-[500px] rounded-2xl"
          />
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#141414]/10 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#141414]/40 mb-6 flex items-center gap-2">
              <Sliders className="w-3 h-3" /> Hyperparameters
            </h4>
            
            <div className="space-y-8">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold opacity-60">Learning Rate (η)</label>
                  <span className="font-mono font-bold text-blue-600">{params.lr.toFixed(3)}</span>
                </div>
                <input 
                  type="range" min="0.01" max="1" step="0.01" value={params.lr}
                  onChange={(e) => setParams({ ...params, lr: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold opacity-60">Momentum (β)</label>
                  <span className="font-mono font-bold text-purple-600">{params.momentum.toFixed(2)}</span>
                </div>
                <input 
                  type="range" min="0" max="0.99" step="0.01" value={params.momentum}
                  onChange={(e) => setParams({ ...params, momentum: parseFloat(e.target.value) })}
                  className="w-full accent-purple-600"
                />
              </div>
            </div>

            <div className="mt-10 flex gap-3">
              <button 
                onClick={() => setIsSimulating(!isSimulating)}
                disabled={isSimulating}
                className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#141414] text-white rounded-2xl font-bold hover:scale-105 transition-all disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" /> Initialize Run
              </button>
              <button 
                onClick={reset}
                className="p-4 bg-[#141414]/5 rounded-2xl hover:bg-[#141414]/10 transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="bg-[#141414] text-white rounded-2xl p-6">
            <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-3">Kernel Insights</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-blue-500/20 rounded-lg">
                   <Zap className="w-3 h-3 text-blue-400" />
                </div>
                <div>
                   <p className="text-xs font-bold mb-1 italic">High LR Risk</p>
                   <p className="text-[10px] opacity-60">High learning rates can cause the ball to bounce uncontrollably and fly out of the canvas.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1.5 bg-purple-500/20 rounded-lg">
                   <Waves className="w-3 h-3 text-purple-400" />
                </div>
                <div>
                   <p className="text-xs font-bold mb-1 italic">Momentum Benefit</p>
                   <p className="text-[10px] opacity-60">High momentum helps bypass small local minima but can lead to "overshooting" the valley center.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
