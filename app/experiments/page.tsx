'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, Filter, Download, ChevronDown, ChevronUp, TrendingUp, GitCompare } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts';

const RUNS = [
  { id: 'run_001', model: 'XGBoost', acc: 94.3, f1: 0.941, auc: 0.974, loss: 0.183, lr: 0.05, depth: 6, estimators: 300, status: 'completed', ts: '2026-08-20 21:45', color: '#f59e0b' },
  { id: 'run_002', model: 'LightGBM', acc: 93.8, f1: 0.936, auc: 0.971, loss: 0.197, lr: 0.05, depth: 7, estimators: 300, status: 'completed', ts: '2026-08-20 21:38', color: '#10b981' },
  { id: 'run_003', model: 'RandomForest', acc: 92.4, f1: 0.921, auc: 0.963, loss: 0.221, lr: null, depth: 10, estimators: 200, status: 'completed', ts: '2026-08-20 21:30', color: '#3b82f6' },
  { id: 'run_004', model: 'NeuralNetwork', acc: 91.7, f1: 0.913, auc: 0.958, loss: 0.238, lr: 0.001, depth: null, estimators: null, status: 'completed', ts: '2026-08-20 21:22', color: '#8b5cf6' },
  { id: 'run_005', model: 'XGBoost', acc: 93.1, f1: 0.928, auc: 0.968, loss: 0.201, lr: 0.1, depth: 5, estimators: 200, status: 'completed', ts: '2026-08-20 21:15', color: '#f59e0b' },
  { id: 'run_006', model: 'SVM', acc: 90.2, f1: 0.899, auc: 0.951, loss: 0.261, lr: null, depth: null, estimators: null, status: 'completed', ts: '2026-08-20 21:08', color: '#06b6d4' },
  { id: 'run_007', model: 'LightGBM', acc: 92.9, f1: 0.926, auc: 0.965, loss: 0.208, lr: 0.08, depth: 8, estimators: 250, status: 'completed', ts: '2026-08-20 21:00', color: '#10b981' },
  { id: 'run_008', model: 'AdaBoost', acc: 88.9, f1: 0.887, auc: 0.941, loss: 0.287, lr: 0.5, depth: 3, estimators: 100, status: 'failed', ts: '2026-08-20 20:52', color: '#fb923c' },
  { id: 'run_009', model: 'XGBoost', acc: 0, f1: 0, auc: 0, loss: 0, lr: 0.03, depth: 8, estimators: 500, status: 'running', ts: '2026-08-20 22:10', color: '#f59e0b' },
  { id: 'run_010', model: 'RandomForest', acc: 91.3, f1: 0.910, auc: 0.959, loss: 0.244, lr: null, depth: 15, estimators: 300, status: 'completed', ts: '2026-08-20 20:45', color: '#3b82f6' },
];

const TREND = RUNS.filter(r => r.status === 'completed').reverse().map((r, i) => ({ run: `R${i + 1}`, acc: r.acc, auc: r.auc * 100, model: r.model }));

const STATUS_STYLE: Record<string, { bg: string; text: string; border: string }> = {
  completed: { bg: 'rgba(16,185,129,0.1)', text: '#10b981', border: 'rgba(16,185,129,0.2)' },
  running: { bg: 'rgba(59,130,246,0.1)', text: '#3b82f6', border: 'rgba(59,130,246,0.2)' },
  failed: { bg: 'rgba(239,68,68,0.1)', text: '#ef4444', border: 'rgba(239,68,68,0.2)' },
};

export default function ExperimentsPage() {
  const [filter, setFilter] = useState('');
  const [minAcc, setMinAcc] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<keyof typeof RUNS[0]>('acc');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = RUNS
    .filter(r => (!filter || r.model.toLowerCase().includes(filter.toLowerCase())) && r.acc >= minAcc)
    .sort((a, b) => {
      const av = a[sortKey] as number, bv = b[sortKey] as number;
      return sortDir === 'desc' ? bv - av : av - bv;
    });

  const toggleSelect = (id: string) => setSelected(p => p.includes(id) ? p.filter(x => x !== id) : p.length < 3 ? [...p, id] : p);
  const compareRuns = RUNS.filter(r => selected.includes(r.id));

  function SortBtn({ k }: { k: string }) {
    const isActive = sortKey === k;
    return (
      <button onClick={() => { if (isActive) setSortDir(d => d === 'desc' ? 'asc' : 'desc'); else { setSortKey(k as any); setSortDir('desc'); } }}
        className={`flex items-center gap-1 ${isActive ? 'text-blue-400' : 'text-white/40 hover:text-white/60'}`}>
        {k} {isActive && (sortDir === 'desc' ? <ChevronDown size={12} /> : <ChevronUp size={12} />)}
      </button>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Experiment Tracker</h1>
          <p className="text-white/50">MLflow-style experiment management — 10 runs tracked</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/5 border border-white/10 text-white/60 hover:text-white/80 transition-all">
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Trend Chart */}
      <div className="glass p-5 rounded-2xl mb-6">
        <div className="text-sm font-semibold text-white/80 mb-4 flex items-center gap-2"><TrendingUp size={14} className="text-blue-400" /> Accuracy Trend Across Runs</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={TREND}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="run" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
            <YAxis domain={[85, 96]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
            <Line type="monotone" dataKey="acc" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
            <Line type="monotone" dataKey="auc" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-5">
        <div className="flex items-center gap-2 text-white/40"><Filter size={14} /></div>
        <input type="text" placeholder="Filter by model..." value={filter} onChange={e => setFilter(e.target.value)} className="w-48 text-sm py-2" />
        <div className="flex items-center gap-2 text-sm text-white/50">Min Acc: <span className="font-mono text-blue-400">{minAcc}%</span></div>
        <input type="range" min={0} max={95} step={5} value={minAcc} onChange={e => setMinAcc(+e.target.value)} className="w-32" />
        {selected.length >= 2 && (
          <button className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-purple-500/20 border border-purple-500/30 text-purple-400 hover:bg-purple-500/30 transition-all">
            <GitCompare size={14} /> Compare {selected.length} Runs
          </button>
        )}
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden mb-6">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-10"></th>
              <th>Run ID</th>
              <th><SortBtn k="model" /></th>
              <th><SortBtn k="acc" /></th>
              <th><SortBtn k="f1" /></th>
              <th><SortBtn k="auc" /></th>
              <th><SortBtn k="loss" /></th>
              <th>LR</th><th>Depth</th><th>Estimators</th>
              <th>Status</th><th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <>
                <tr key={r.id} className={selected.includes(r.id) ? 'bg-blue-500/5' : ''}>
                  <td><input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleSelect(r.id)} className="accent-blue-500" /></td>
                  <td>
                    <button onClick={() => setExpanded(expanded === r.id ? null : r.id)} className="font-mono text-blue-300 text-xs hover:underline flex items-center gap-1">
                      {r.id} {expanded === r.id ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                    </button>
                  </td>
                  <td><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ background: r.color }} /><span className="text-white/80 text-xs font-medium">{r.model}</span></div></td>
                  <td><span className="font-mono font-bold" style={{ color: r.acc > 93 ? '#10b981' : r.acc > 90 ? '#f59e0b' : '#f1f5f9' }}>{r.status === 'running' ? '—' : `${r.acc}%`}</span></td>
                  <td><span className="mono text-white/70 text-xs">{r.f1 ? r.f1.toFixed(3) : '—'}</span></td>
                  <td><span className="mono text-white/70 text-xs">{r.auc ? r.auc.toFixed(3) : '—'}</span></td>
                  <td><span className="mono text-white/50 text-xs">{r.loss ? r.loss.toFixed(3) : '—'}</span></td>
                  <td><span className="mono text-white/40 text-xs">{r.lr ?? '—'}</span></td>
                  <td><span className="mono text-white/40 text-xs">{r.depth ?? '—'}</span></td>
                  <td><span className="mono text-white/40 text-xs">{r.estimators ?? '—'}</span></td>
                  <td><span className="badge text-[10px]" style={STATUS_STYLE[r.status]}>{r.status}</span></td>
                  <td><span className="text-white/30 text-xs">{r.ts}</span></td>
                </tr>
                <AnimatePresence>
                  {expanded === r.id && (
                    <tr key={`${r.id}-exp`}>
                      <td colSpan={13}>
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          className="p-4 m-2 rounded-xl" style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.15)' }}>
                          <div className="grid grid-cols-4 gap-4 text-xs">
                            {[['Dataset', 'Heart Disease UCI'], ['Train Size', '820 rows (80%)'], ['Test Size', '205 rows (20%)'], ['CV Strategy', 'StratifiedKFold(5)'],
                              ['Scaler', 'StandardScaler'], ['Encoding', 'OneHotEncoder'], ['Feature Selection', 'Mutual Info (k=10)'], ['Pipeline', 'sklearn.Pipeline']].map(([k, v]) => (
                              <div key={k}><div className="text-white/30 mb-0.5">{k}</div><div className="text-white/70 font-medium">{v}</div></div>
                            ))}
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </>
            ))}
          </tbody>
        </table>
      </div>

      {/* Compare Panel */}
      {compareRuns.length >= 2 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-6 rounded-2xl">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2"><GitCompare size={16} className="text-purple-400" /> Side-by-Side Comparison</h3>
          <div className="grid" style={{ gridTemplateColumns: `120px repeat(${compareRuns.length}, 1fr)`, gap: '1px' }}>
            {['Metric', ...compareRuns.map(r => r.id)].map((h, i) => (
              <div key={i} className={`p-3 text-xs font-semibold ${i === 0 ? 'text-white/40' : 'text-center font-mono'}`} style={i > 0 ? { color: compareRuns[i - 1].color } : {}}>{h}</div>
            ))}
            {[['Accuracy', 'acc', '%'], ['F1 Score', 'f1', ''], ['ROC AUC', 'auc', ''], ['Log Loss', 'loss', ''], ['Model', 'model', '']].map(([label, key, unit]) => (
              <>
                <div key={label} className="p-3 text-xs text-white/50 border-t border-white/5">{label}</div>
                {compareRuns.map(r => {
                  const val = (r as any)[key];
                  return <div key={r.id + key} className="p-3 text-xs font-mono text-white/80 text-center border-t border-white/5">{typeof val === 'number' ? val.toFixed(key === 'acc' ? 1 : 3) + unit : val}</div>;
                })}
              </>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
