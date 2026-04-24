import React, { useState } from 'react';
import { motion, Reorder } from 'motion/react';
import { Layers, Plus, Trash2, Cpu, CheckCircle2, AlertTriangle, Play } from 'lucide-react';

interface Layer {
  id: string;
  type: 'Linear' | 'ReLU' | 'Flatten' | 'Dropout';
  params: any;
  flops: number;
}

const LAYER_TYPES = [
  { type: 'Linear', flops: 1000, desc: 'Affine Transformation' },
  { type: 'ReLU', flops: 100, desc: 'Non-linear Activation' },
  { type: 'Flatten', flops: 0, desc: 'Shape Normalizer' },
  { type: 'Dropout', flops: 50, desc: 'Regularization' },
];

export default function LayerStacker({ onWin }: { onWin: (score: number) => void }) {
  const [stack, setStack] = useState<Layer[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [result, setResult] = useState<any>(null);

  const budget = 50000;
  const currentFlops = stack.reduce((acc, curr) => acc + curr.flops, 0);

  const addLayer = (type: string) => {
    const layer = LAYER_TYPES.find(l => l.type === type);
    if (!layer) return;
    
    setStack([...stack, {
      id: Math.random().toString(36).substr(2, 9),
      type: layer.type as any,
      params: {},
      flops: layer.flops
    }]);
  };

  const removeLayer = (id: string) => {
    setStack(stack.filter(l => l.id !== id));
  };

  const validateStack = () => {
    setIsSimulating(true);
    setResult(null);

    setTimeout(() => {
      setIsSimulating(false);
      // Logic: Needs Flatten first, then Linear, then ReLU, then Linear(out=10)
      const types = stack.map(l => l.type);
      const hasFlatten = types.includes('Flatten');
      const hasLinear = types.includes('Linear');
      const overBudget = currentFlops > budget;

      if (hasFlatten && hasLinear && types[types.length-1] === 'Linear' && !overBudget) {
        setResult({ success: true, message: '98.2% Accuracy Reached!', score: 1000 - (currentFlops / 100) });
        onWin(1000);
      } else {
        setResult({ success: false, message: overBudget ? 'Out of FLOPS Budget!' : 'Network Architecture Invalid (Shape Mismatch)' });
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden border border-[#141414]/10">
      <div className="p-6 bg-[#141414] text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold italic uppercase tracking-tight">Layer Stacker</h2>
          <p className="text-[10px] uppercase font-mono opacity-50 tracking-widest">Neural Architecture Search</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] uppercase opacity-50 font-bold">FLOPS Budget</p>
            <div className="flex items-center gap-2">
               <div className="w-24 h-1.5 bg-white/20 rounded-full overflow-hidden">
                 <div 
                   className={`h-full transition-all duration-500 ${currentFlops > budget ? 'bg-red-500' : 'bg-green-500'}`}
                   style={{ width: `${Math.min(100, (currentFlops / budget) * 100)}%` }}
                 />
               </div>
               <p className="font-mono text-sm">{currentFlops} / {budget}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 bg-[#f5f5f4]">
        {/* Components Palette */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-[#141414]/10 shadow-sm">
            <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4">Primitive Library</h4>
            <div className="space-y-2">
              {LAYER_TYPES.map(l => (
                <button
                  key={l.type}
                  onClick={() => addLayer(l.type)}
                  className="w-full flex items-center justify-between p-3 bg-[#f5f5f4] hover:bg-[#141414] hover:text-white rounded-xl transition-all group text-left"
                >
                  <div>
                    <p className="text-sm font-bold">{l.type}</p>
                    <p className="text-[10px] opacity-50">{l.desc}</p>
                  </div>
                  <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#141414] text-white p-6 rounded-2xl">
             <div className="flex items-center gap-2 text-blue-400 mb-2">
                <Cpu className="w-4 h-4" />
                <p className="text-xs font-bold uppercase">Target Task</p>
             </div>
             <p className="text-xs opacity-70 leading-relaxed font-mono">
               INPUT: (1, 28, 28)<br/>
               OUTPUT: (10,)<br/>
               GOAL: Maximize Val Accuracy
             </p>
          </div>
        </div>

        {/* Stack Canvas */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#141414]/10 shadow-inner flex flex-col p-6 min-h-[500px]">
          <div className="flex-1 overflow-y-auto space-y-2 mb-6">
            <div className="flex items-center gap-2 px-6 py-3 bg-blue-50 border border-blue-100 text-blue-700 rounded-xl font-mono text-sm mb-4">
               nn.Sequential(
            </div>
            
            <Reorder.Group axis="y" values={stack} onReorder={setStack} className="space-y-2 px-4">
              {stack.map(layer => (
                <Reorder.Item 
                  key={layer.id} 
                  value={layer}
                  className="flex items-center justify-between p-4 bg-white border border-[#141414]/10 rounded-2xl shadow-sm cursor-grab active:cursor-grabbing hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <Layers className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-bold uppercase italic">{layer.type}</p>
                      <p className="text-[10px] font-mono text-gray-400">params: static | flops: {layer.flops}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeLayer(layer.id)}
                    className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Reorder.Item>
              ))}
            </Reorder.Group>

            {stack.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
                <Layers className="w-12 h-12 mb-4" />
                <p className="font-bold text-center">DRAG LAYERS HERE TO BUILD MODEL</p>
              </div>
            )}

            <div className="flex items-center gap-2 px-6 py-3 bg-blue-50 border border-blue-100 text-blue-700 rounded-xl font-mono text-sm mt-4">
               )
            </div>
          </div>

          <button 
            onClick={validateStack}
            disabled={isSimulating || stack.length === 0}
            className="w-full py-4 bg-[#141414] text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.01] transition-all disabled:opacity-50"
          >
            {isSimulating ? (
              <div className="flex items-center gap-2">
                 <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                 Simulation Running...
              </div>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> EXECUTE TRAINING
              </>
            )}
          </button>
        </div>

        {/* Results / Feedback */}
        <div className="lg:col-span-3">
           {result && (
             <motion.div
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               className={`p-6 rounded-2xl border ${result.success ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800 shadow-xl'}`}
             >
               <div className="flex items-center gap-2 mb-4">
                  {result.success ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                  <h4 className="font-bold text-lg">{result.success ? 'Weights Converged' : 'Kernel Panic'}</h4>
               </div>
               <p className="text-sm font-medium leading-relaxed mb-6">
                 {result.message}
               </p>
               {result.success && (
                 <div className="p-4 bg-white/50 rounded-xl">
                   <p className="text-[10px] uppercase font-bold opacity-60 mb-1">XP Earned</p>
                   <p className="text-2xl font-mono font-bold">+{Math.floor(result.score)} pts</p>
                 </div>
               )}
             </motion.div>
           )}
        </div>
      </div>
    </div>
  );
}
