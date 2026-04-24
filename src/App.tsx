/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dna, 
  Brain, 
  Zap, 
  Layers, 
  Cpu, 
  ChevronRight, 
  Trophy, 
  RotateCcw,
  BookOpen,
  Terminal,
  Settings,
  Menu,
  X
} from 'lucide-react';
import { GAMES } from './constants';
import { GameMetadata, GlobalState, GameProgress } from './types';
import TensorTetris from './components/games/TensorTetris';
import GradientDescent from './components/games/GradientDescent';
import LayerStacker from './components/games/LayerStacker';
import DiffusionDarkroom from './components/games/DiffusionDarkroom';
import BugBountyBlitz from './components/games/BugBountyBlitz';

export default function App() {
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [state, setState] = useState<GlobalState>(() => {
    const saved = localStorage.getItem('tensor-lab-progress');
    return saved ? JSON.parse(saved) : { progress: {} };
  });

  useEffect(() => {
    localStorage.setItem('tensor-lab-progress', JSON.stringify(state));
  }, [state]);

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all progress?')) {
      setState({ progress: {} });
    }
  };

  const getActiveGame = () => {
    return GAMES.find(g => g.id === activeGameId);
  };

  const renderActiveGame = () => {
    switch (activeGameId) {
      case 'tensor-tetris': return <TensorTetris onWin={(score) => updateProgress('tensor-tetris', score)} />;
      case 'gradient-descent': return <GradientDescent onWin={(score) => updateProgress('gradient-descent', score)} />;
      case 'layer-stacker': return <LayerStacker onWin={(score) => updateProgress('layer-stacker', score)} />;
      case 'diffusion-darkroom': return <DiffusionDarkroom onWin={(score) => updateProgress('diffusion-darkroom', score)} />;
      case 'bug-bounty': return <BugBountyBlitz onWin={(score) => updateProgress('bug-bounty', score)} />;
      default: return null;
    }
  };

  const updateProgress = (id: string, score: number) => {
    setState(prev => {
      const current = prev.progress[id] || { unlocked: true, highScore: 0, completed: false, score: 0 };
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [id]: {
            ...current,
            highScore: Math.max(current.highScore, score),
            completed: true,
            score: score
          }
        }
      };
    });
  };

  return (
    <div className="flex h-screen bg-[#f5f5f4] text-[#141414] font-sans overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-72 bg-white border-r border-[#141414]/10 flex flex-col z-20"
          >
            <div className="p-6 border-bottom border-[#141414]/10">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-[#141414] rounded-lg">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <h1 className="font-bold text-xl tracking-tight">The Tensor Lab</h1>
              </div>
              <p className="text-xs text-[#141414]/50 font-mono italic">v0.4.2-beta - Neural Arcade</p>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              <div className="text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold px-4 mb-2 mt-4">
                Curated Tracks
              </div>
              <SidebarItem 
                icon={<Layers className="w-4 h-4" />} 
                label="Foundation" 
                active={!activeGameId}
                onClick={() => setActiveGameId(null)}
              />
              
              <div className="text-[10px] uppercase tracking-widest text-[#141414]/40 font-bold px-4 mb-2 mt-8">
                Active Simulation
              </div>
              {GAMES.map(game => (
                <SidebarItem 
                  key={game.id}
                  icon={<Zap className="w-4 h-4" />} 
                  label={game.title}
                  active={activeGameId === game.id}
                  onClick={() => setActiveGameId(game.id)}
                  progress={state.progress[game.id]}
                />
              ))}
            </nav>

            <div className="p-4 border-t border-[#141414]/10 space-y-2">
              <SidebarItem icon={<Settings className="w-4 h-4" />} label="Settings" onClick={() => {}} />
              <button 
                onClick={handleReset}
                className="flex items-center gap-3 w-full px-4 py-2 rounded-lg hover:bg-red-50 text-red-600 transition-colors text-sm font-medium"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Lab Progress
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#f5f5f4] outline-none">
        <header className="h-16 border-b border-[#141414]/10 bg-white/50 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-[#141414]/5 rounded-lg transition-colors"
            >
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="text-[#141414]/40">Dashboard</span>
              {getActiveGame() && (
                <>
                  <ChevronRight className="w-4 h-4 text-[#141414]/20" />
                  <span>{getActiveGame()?.title}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-bold font-mono">
                {(Object.values(state.progress) as GameProgress[]).reduce((acc, curr) => acc + curr.highScore, 0)} pts
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#141414]/10 border border-[#141414]/20 flex items-center justify-center overflow-hidden">
               <Cpu className="w-5 h-5" />
            </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-8 relative">
          <AnimatePresence mode="wait">
            {!activeGameId ? (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-12">
                  <h2 className="text-4xl font-bold tracking-tight mb-4 font-sans italic">The Tensor Laboratory</h2>
                  <p className="text-lg text-[#141414]/60 max-w-2xl leading-relaxed">
                    Interactive simulations designed to make deep learning concepts visceral. 
                    From tensor transformations to gradient descent mechanics.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {GAMES.map(game => (
                    <div key={game.id}>
                      <GameCard 
                        game={game} 
                        onClick={() => setActiveGameId(game.id)}
                        progress={state.progress[game.id]}
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key={activeGameId}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="h-full"
              >
                {renderActiveGame()}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick, progress }: any) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center justify-between w-full px-4 py-2.5 rounded-xl transition-all duration-200
        ${active ? 'bg-[#141414] text-white shadow-lg' : 'hover:bg-[#141414]/5 text-[#141414]/70'}
      `}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      {progress?.completed && !active && (
        <div className="w-2 h-2 rounded-full bg-green-500" />
      )}
    </button>
  );
}

function GameCard({ game, onClick, progress }: { game: GameMetadata, onClick: () => void, progress?: any }) {
  const difficultyColors = {
    'Beginner': 'bg-green-100 text-green-700',
    'Intermediate': 'bg-blue-100 text-blue-700',
    'Advanced': 'bg-orange-100 text-orange-700',
    'Research Frontier': 'bg-purple-100 text-purple-700',
    'Meta-Layer': 'bg-zinc-800 text-zinc-100'
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white border border-[#141414]/10 rounded-3xl p-6 cursor-pointer hover:shadow-2xl hover:shadow-[#141414]/5 transition-all group"
    >
      <div className="flex items-start justify-between mb-6">
        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${difficultyColors[game.difficulty]}`}>
          {game.difficulty}
        </div>
        {progress?.completed && (
          <div className="flex items-center gap-1 text-green-600">
             <Trophy className="w-4 h-4 fill-current" />
             <span className="text-xs font-bold font-mono">{progress.highScore}</span>
          </div>
        )}
      </div>
      
      <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors uppercase italic">{game.title}</h3>
      <p className="text-sm text-[#141414]/50 leading-relaxed mb-6 font-medium">
        {game.description}
      </p>

      <div className="flex items-center justify-between text-xs font-bold text-[#141414]/40 uppercase tracking-widest pt-6 border-t border-[#141414]/5">
        <span>{game.category}</span>
        <div className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          Play <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </motion.div>
  );
}
