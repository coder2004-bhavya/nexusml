'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, Trophy, Cpu, BarChart3, Clock, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Cell } from 'recharts';

const MODELS = [
  { id: 'xgb', name: 'XGBoost', color: '#f59e0b', finalAcc: 94.3, finalF1: 0.941, finalAuc: 0.974, finalPrec: 0.944, finalRec: 0.939, time: 8.2 },
  { id: 'lgbm', name: 'LightGBM', color: '#10b981', finalAcc: 93.8, finalF1: 0.936, finalAuc: 0.971, finalPrec: 0.940, finalRec: 0.932, time: 6.1 },
  { id: 'rf', name: 'Random Forest', color: '#3b82f6', finalAcc: 92.4, finalF1: 0.921, finalAuc: 0.963, finalPrec: 0.928, finalRec: 0.915, time: 12.4 },
  { id: 'nn', name: 'Neural Network', color: '#8b5cf6', finalAcc: 91.7, finalF1: 0.913, finalAuc: 0.958, finalPrec: 0.919, finalRec: 0.908, time: 18.7 },
  { id: 'svm', name: 'SVM (RBF)', color: '#06b6d4', finalAcc: 90.2, finalF1: 0.899, finalAuc: 0.951, finalPrec: 0.906, finalRec: 0.892, time: 15.3 },
  { id: 'lr', name: 'Logistic Reg.', color: '#ec4899', finalAcc: 87.6, finalF1: 0.873, finalAuc: 0.934, finalPrec: 0.880, finalRec: 0.866, time: 1.2 },
  { id: 'knn', name: 'KNN', color: '#84cc16', finalAcc: 86.3, finalF1: 0.861, finalAuc: 0.921, finalPrec: 0.868, finalRec: 0.854, time: 0.8 },
  { id: 'ada', name: 'AdaBoost', color: '#fb923c', finalAcc: 88.9, finalF1: 0.887, finalAuc: 0.941, finalPrec: 0.893, finalRec: 0.881, time: 5.6 },
];

type ModelState = { id: string; progress: number; status: 'idle' | 'running' | 'done' | 'error'; currentAcc?: number };

export default function TrainPage() {
  const [selectedModels, setSelectedModels] = useState(['xgb', 'lgbm', 'rf', 'nn']);
  const [task, setTask] = useState('Classification');
  const [cvFolds, setCvFolds] = useState(5);
  const [testSize, setTestSize] = useState(0.2);
  const [training, setTraining] = useState(false);
  const [done, setDone] = useState(false);
  const [modelStates, setModelStates] = useState<ModelState[]>([]);
  const intervalRef = useRef<any>(null);

  const toggleModel = (id: string) => {
    setSelectedModels(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  };

  const startTraining = () => {
    setDone(false);
    setTraining(true);
    const initial: ModelState[] = selectedModels.map(id => ({ id, progress: 0, status: 'running' }));
    setModelStates(initial);

    const speeds = Object.fromEntries(selectedModels.map(id => {
      const m = MODELS.find(m => m.id === id)!;
      return [id, Math.random() * 1.5 + 0.5 + (id === 'nn' || id === 'svm' ? -0.3 : 0)];
    }));

    intervalRef.current = setInterval(() => {
      setModelStates(prev => {
        const next = prev.map(s => {
          if (s.status === 'done') return s;
          const inc = speeds[s.id] * (1 + Math.random() * 0.5);
          const newProg = Math.min(s.progress + inc, 100);
          const m = MODELS.find(m => m.id === s.id)!;
          return { ...s, progress: newProg, currentAcc: Math.round(m.finalAcc * (newProg / 100) * (0.95 + Math.random() * 0.07) * 10) / 10, status: (newProg >= 100 ? 'done' : 'running') as 'done' | 'running' };
        });
        if (next.every(s => s.status === 'done')) { clearInterval(intervalRef.current); setTraining(false); setDone(true); }
        return next;
      });
    }, 150);
  };

  const stopTraining = () => { clearInterval(intervalRef.current); setTraining(false); setModelStates([]); setDone(false); };
  useEffect(() => () => clearInterval(intervalRef.current), []);

  const doneModels = MODELS.filter(m => selectedModels.includes(m.id) && (done || modelStates.find(s => s.id === m.id)?.status === 'done'));
  const leaderboard = [...doneModels].sort((a, b) => b.finalAcc - a.finalAcc);

  const radarData = leaderboard.slice(0, 3).length > 0 ? [
    { metric: 'Accuracy', ...Object.fromEntries(leaderboard.slice(0, 3).map(m => [m.name, m.finalAcc])) },
    { metric: 'F1', ...Object.fromEntries(leaderboard.slice(0, 3).map(m => [m.name, m.finalF1 * 100])) },
    { metric: 'AUC', ...Object.fromEntries(leaderboard.slice(0, 3).map(m => [m.name, m.finalAuc * 100])) },
    { metric: 'Precision', ...Object.fromEntries(leaderboard.slice(0, 3).map(m => [m.name, m.finalPrec * 100])) },
    { metric: 'Recall', ...Object.fromEntries(leaderboard.slice(0, 3).map(m => [m.name, m.finalRec * 100])) },
  ] : [];

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">AutoML Training Engine</h1>
        <p className="text-white/50">Train and compare 8 models simultaneously with automated cross-validation</p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Config */}
        <div className="col-span-1 space-y-4">
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-3">Task Type</div>
            {['Classification', 'Regression', 'Clustering'].map(t => (
              <button key={t} onClick={() => setTask(t)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm mb-1.5 transition-all ${task === t ? 'bg-blue-500/20 border border-blue-500/40 text-blue-400' : 'bg-white/3 text-white/40 hover:text-white/70 hover:bg-white/6'}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-3">Training Config</div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2"><span className="text-white/50">CV Folds</span><span className="font-mono text-blue-400">{cvFolds}</span></div>
                <input type="range" min={3} max={10} value={cvFolds} onChange={e => setCvFolds(+e.target.value)} className="w-full" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2"><span className="text-white/50">Test Size</span><span className="font-mono text-blue-400">{(testSize * 100).toFixed(0)}%</span></div>
                <input type="range" min={0.1} max={0.4} step={0.05} value={testSize} onChange={e => setTestSize(+e.target.value)} className="w-full" />
              </div>
            </div>
          </div>
          <button onClick={training ? stopTraining : startTraining}
            className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${training ? 'bg-red-500/20 border border-red-500/30 text-red-400' : 'text-white border border-blue-500/40 hover:border-blue-400'}`}
            style={!training ? { background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' } : {}}>
            {training ? <><Square size={15} /> Stop Training</> : <><Play size={15} /> Start AutoML Training</>}
          </button>
        </div>

        {/* Model Selection + Progress */}
        <div className="col-span-2 glass p-5 rounded-2xl">
          <div className="text-sm font-semibold text-white/80 mb-4">Select Models</div>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {MODELS.map(m => {
              const state = modelStates.find(s => s.id === m.id);
              const sel = selectedModels.includes(m.id);
              return (
                <motion.button key={m.id} onClick={() => !training && toggleModel(m.id)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className={`p-3 rounded-xl text-left transition-all ${sel ? 'ring-2' : 'opacity-50 hover:opacity-80'}`}
                  style={{ background: sel ? `${m.color}10` : 'rgba(255,255,255,0.03)', boxShadow: sel ? `0 0 0 2px ${m.color}` : 'none', border: `1px solid ${sel ? m.color + '40' : 'rgba(255,255,255,0.06)'}` }}>
                  <div className="text-xs font-bold text-white mb-2">{m.name}</div>
                  {state ? (
                    <>
                      <div className="progress-bar mb-1">
                        <div className="progress-fill" style={{ width: `${state.progress}%`, background: m.color }} />
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span style={{ color: m.color }}>{state.progress.toFixed(0)}%</span>
                        {state.currentAcc && <span className="text-white/40 mono">{state.currentAcc}%</span>}
                      </div>
                    </>
                  ) : (
                    <div className="text-[10px] text-white/30">~{m.time}s</div>
                  )}
                  {state?.status === 'done' && <CheckCircle size={12} className="mt-1" style={{ color: m.color }} />}
                </motion.button>
              );
            })}
          </div>

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <>
              <div className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
                <Trophy size={14} className="text-amber-400" /> Model Leaderboard
              </div>
              <table className="data-table">
                <thead>
                  <tr><th>Rank</th><th>Model</th><th>Accuracy</th><th>F1</th><th>AUC</th><th>Precision</th><th>Recall</th><th>Time</th></tr>
                </thead>
                <tbody>
                  {leaderboard.map((m, i) => (
                    <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                      <td>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                          <span className="font-semibold text-white">{m.name}</span>
                        </div>
                      </td>
                      <td><span className="font-mono text-white font-bold">{m.finalAcc}%</span></td>
                      <td><span className="font-mono text-white/70">{m.finalF1.toFixed(3)}</span></td>
                      <td><span className="font-mono text-white/70">{m.finalAuc.toFixed(3)}</span></td>
                      <td><span className="font-mono text-white/50">{m.finalPrec.toFixed(3)}</span></td>
                      <td><span className="font-mono text-white/50">{m.finalRec.toFixed(3)}</span></td>
                      <td><span className="font-mono text-white/40 text-xs flex items-center gap-1"><Clock size={10} />{m.time}s</span></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>

      {/* Charts */}
      {done && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-6">
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Accuracy Comparison</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={leaderboard.map(m => ({ name: m.name.split(' ')[0], acc: m.finalAcc }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" domain={[80, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={80} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} formatter={(v: any) => [`${v}%`, 'Accuracy']} />
                <Bar dataKey="acc" radius={[0, 4, 4, 0]}>
                  {leaderboard.map((m, i) => <Cell key={i} fill={m.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Multi-Metric Radar (Top 3)</div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[85, 100]} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                {leaderboard.slice(0, 3).map(m => (
                  <Radar key={m.id} name={m.name} dataKey={m.name} stroke={m.color} fill={m.color} fillOpacity={0.1} />
                ))}
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
}
