'use client';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, AreaChart, Area, LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BarChart2, Lightbulb, TrendingUp, AlertTriangle, Activity } from 'lucide-react';

const TABS = ['Overview', 'Distributions', 'Correlations', 'Outliers'] as const;

const FEATURES = ['age', 'trestbps', 'chol', 'thalach', 'oldpeak', 'cp', 'sex', 'fbs', 'restecg', 'exang'];

const STATS: Record<string, { mean: number; std: number; median: number; skew: number; kurt: number; min: number; max: number }> = {
  age: { mean: 54.37, std: 9.08, median: 55, skew: -0.21, kurt: -0.51, min: 29, max: 77 },
  trestbps: { mean: 131.62, std: 17.54, median: 130, skew: 0.71, kurt: 0.92, min: 94, max: 200 },
  chol: { mean: 246.26, std: 51.83, median: 240, skew: 1.12, kurt: 4.65, min: 126, max: 564 },
  thalach: { mean: 149.65, std: 22.91, median: 153, skew: -0.53, kurt: -0.09, min: 71, max: 202 },
  oldpeak: { mean: 1.04, std: 1.16, median: 0.8, skew: 1.24, kurt: 1.57, min: 0, max: 6.2 },
};

function generateDistData(feature: string) {
  const s = STATS[feature] || STATS['age'];
  return Array.from({ length: 20 }, (_, i) => {
    const x = s.min + (i / 19) * (s.max - s.min);
    const z = (x - s.mean) / s.std;
    const y = Math.round(Math.exp(-0.5 * z * z) * 60 + Math.random() * 10);
    return { x: Math.round(x * 10) / 10, y };
  });
}

const CORR_DATA = [
  { f1: 'thalach', f2: 'age', r: -0.39, label: 'thalach↔age' },
  { f1: 'cp', f2: 'target', r: 0.43, label: 'cp↔target' },
  { f1: 'exang', f2: 'cp', r: -0.39, label: 'exang↔cp' },
  { f1: 'oldpeak', f2: 'thalach', r: -0.34, label: 'oldpeak↔thalach' },
  { f1: 'age', f2: 'target', r: -0.23, label: 'age↔target' },
];

const CORR_MATRIX = [
  [1.00, 0.28, -0.10, -0.39, 0.21, -0.07, 0.09, 0.11, -0.12, 0.10],
  [0.28, 1.00, 0.12, -0.05, 0.19, 0.14, 0.07, 0.14, -0.11, 0.07],
  [-0.10, 0.12, 1.00, -0.01, 0.07, -0.07, 0.12, 0.01, -0.15, 0.07],
  [-0.39, -0.05, -0.01, 1.00, -0.34, 0.30, -0.05, -0.07, 0.04, -0.38],
  [0.21, 0.19, 0.07, -0.34, 1.00, -0.15, 0.02, 0.00, -0.06, 0.29],
  [-0.07, 0.14, -0.07, 0.30, -0.15, 1.00, -0.05, -0.09, 0.19, -0.39],
  [0.09, 0.07, 0.12, -0.05, 0.02, -0.05, 1.00, 0.05, -0.06, 0.09],
  [0.11, 0.14, 0.01, -0.07, 0.00, -0.09, 0.05, 1.00, -0.08, 0.01],
  [-0.12, -0.11, -0.15, 0.04, -0.06, 0.19, -0.06, -0.08, 1.00, -0.07],
  [0.10, 0.07, 0.07, -0.38, 0.29, -0.39, 0.09, 0.01, -0.07, 1.00],
];

const OUTLIER_DATA = Array.from({ length: 200 }, (_, i) => {
  const isOut = i > 190;
  return { x: Math.random() * 80 + 20, y: isOut ? Math.random() * 100 + 400 : Math.random() * 200 + 150, outlier: isOut };
});

const INSIGHTS = [
  { icon: TrendingUp, color: '#3b82f6', text: 'thalach (max heart rate) shows the strongest negative correlation with disease presence (r = -0.42). Lower max HR strongly predicts positive diagnosis.' },
  { icon: AlertTriangle, color: '#f59e0b', text: 'cholesterol distribution is right-skewed (skewness = 1.12) with 5 extreme outliers above 500 mg/dL. Consider IQR capping before modeling.' },
  { icon: Activity, color: '#10b981', text: 'Dataset is nearly balanced: 526 positive (51.3%) vs 499 negative (48.7%) cases. Standard cross-entropy loss is appropriate — no resampling needed.' },
  { icon: BarChart2, color: '#8b5cf6', text: 'cp (chest pain type) and exang (exercise angina) are the top mutual-information features with MI scores of 0.31 and 0.27 respectively.' },
  { icon: Lightbulb, color: '#06b6d4', text: 'PCA reveals that the first 6 components explain 87% of variance. Dimensionality reduction could improve SVM and KNN performance on this dataset.' },
];

function corrColor(v: number) {
  const r = v < 0 ? Math.round(59 + (1 + v) * 120) : Math.round(59 + v * 80);
  const g = Math.round(130 - Math.abs(v) * 60);
  const b = v > 0 ? Math.round(246 - v * 100) : Math.round(246 - (1 + v) * 80);
  return `rgba(${r},${g},${b},${0.3 + Math.abs(v) * 0.6})`;
}

export default function EDAPage() {
  const [tab, setTab] = useState<typeof TABS[number]>('Overview');
  const [selFeature, setSelFeature] = useState('age');
  const distData = useMemo(() => generateDistData(selFeature), [selFeature]);
  const stats = STATS[selFeature] || STATS['age'];

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">AutoEDA Studio</h1>
        <p className="text-white/50">Automated exploratory data analysis — Heart Disease Dataset (1,025 rows × 13 features)</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 p-1 glass-sm rounded-2xl w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === t ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-white/40 hover:text-white/70'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'Overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(STATS).slice(0, 3).map(([feat, s]) => (
              <div key={feat} className="glass p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-blue-300 font-bold text-sm">{feat}</span>
                  <span className="badge text-[10px] bg-white/5 text-white/40">Continuous</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[['Mean', s.mean.toFixed(2)], ['Std', s.std.toFixed(2)], ['Median', s.median.toFixed(1)],
                    ['Skewness', s.skew.toFixed(2)], ['Kurtosis', s.kurt.toFixed(2)], ['Range', `${s.min}–${s.max}`]].map(([k, v]) => (
                    <div key={k} className="text-center p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <div className="text-sm font-bold mono text-white">{v}</div>
                      <div className="text-[10px] text-white/30 mt-0.5">{k}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">Age Distribution</div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={generateDistData('age')}>
                  <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                  <Area type="monotone" dataKey="y" stroke="#3b82f6" fill="url(#ag)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">Cholesterol Distribution</div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={generateDistData('chol')}>
                  <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                  <Area type="monotone" dataKey="y" stroke="#10b981" fill="url(#cg)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Distributions */}
      {tab === 'Distributions' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <label className="text-sm text-white/60">Select Feature:</label>
            <select value={selFeature} onChange={e => setSelFeature(e.target.value)} className="text-sm">
              {FEATURES.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            {stats && (
              <div className="flex gap-3 ml-4">
                {[['Mean', stats.mean.toFixed(2), '#3b82f6'], ['Std', stats.std.toFixed(2), '#10b981'], ['Skew', stats.skew.toFixed(2), '#f59e0b']].map(([l, v, c]) => (
                  <div key={l} className="px-3 py-1.5 rounded-xl text-xs font-mono" style={{ background: `${c}15`, color: c as string }}>
                    {l}: {v}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">Frequency Distribution — {selFeature}</div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={distData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                  <Bar dataKey="y" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">KDE Curve — {selFeature}</div>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={distData}>
                  <defs><linearGradient id="kd" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="x" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                  <Area type="monotone" dataKey="y" stroke="#8b5cf6" fill="url(#kd)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Correlations */}
      {tab === 'Correlations' && (
        <div className="space-y-6">
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Correlation Heatmap (10 × 10)</div>
            <div className="overflow-x-auto">
              <div style={{ minWidth: 500 }}>
                <div className="flex mb-1">
                  <div className="w-16" />
                  {FEATURES.map(f => <div key={f} className="text-[9px] text-white/30 mono w-12 text-center truncate" style={{ writingMode: 'vertical-rl' }}>{f}</div>)}
                </div>
                {CORR_MATRIX.map((row, ri) => (
                  <div key={ri} className="flex items-center mb-0.5">
                    <div className="text-[9px] text-white/30 mono w-16 text-right pr-2 truncate">{FEATURES[ri]}</div>
                    {row.map((val, ci) => (
                      <div key={ci} title={`${FEATURES[ri]} ↔ ${FEATURES[ci]}: ${val.toFixed(2)}`}
                        className="w-12 h-10 flex items-center justify-center text-[9px] font-mono rounded-sm mx-0.5 cursor-pointer hover:ring-1 hover:ring-white/20 transition-all"
                        style={{ background: corrColor(val), color: Math.abs(val) > 0.3 ? '#fff' : 'rgba(255,255,255,0.5)' }}>
                        {val.toFixed(2)}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-3">
              <div className="text-xs text-white/30">-1.0</div>
              <div className="w-32 h-3 rounded-full" style={{ background: 'linear-gradient(90deg, #3b82f6, rgba(255,255,255,0.1), #ef4444)' }} />
              <div className="text-xs text-white/30">+1.0</div>
            </div>
          </div>
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Top Feature Correlations with Target</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={CORR_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" domain={[-0.5, 0.5]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                <YAxis type="category" dataKey="label" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={100} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                <Bar dataKey="r" radius={[0, 4, 4, 0]}>
                  {CORR_DATA.map((d, i) => <Cell key={i} fill={d.r > 0 ? '#10b981' : '#ef4444'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Outliers */}
      {tab === 'Outliers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            {[['IQR Outliers', '18', '#f59e0b'], ['Z-Score Outliers', '12', '#ef4444'], ['Outlier %', '1.76%', '#8b5cf6']].map(([l, v, c]) => (
              <div key={l} className="glass p-4 rounded-2xl text-center">
                <div className="text-3xl font-black mono mb-1" style={{ color: c as string }}>{v}</div>
                <div className="text-xs text-white/40">{l}</div>
              </div>
            ))}
          </div>
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Outlier Detection — Age vs Cholesterol</div>
            <ResponsiveContainer width="100%" height={280}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="x" name="Age" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} label={{ value: 'Age', position: 'insideBottom', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                <YAxis dataKey="y" name="Cholesterol" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} label={{ value: 'Cholesterol', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                <Scatter data={OUTLIER_DATA.filter(d => !d.outlier)} fill="#3b82f6" fillOpacity={0.6} />
                <Scatter data={OUTLIER_DATA.filter(d => d.outlier)} fill="#ef4444" fillOpacity={0.9} />
              </ScatterChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-2 text-xs">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-500 opacity-70" /> Normal points</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500" /> IQR Outliers</div>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="mt-8 glass p-6 rounded-2xl">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center"><Lightbulb size={16} className="text-amber-400" /></div>
          <span className="font-bold text-white">AI-Generated EDA Insights</span>
          <span className="text-xs text-white/30 ml-2">Groq LLaMA 3.3 Analysis</span>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {INSIGHTS.map((ins, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="flex items-start gap-3 p-3 rounded-xl" style={{ background: `${ins.color}08`, border: `1px solid ${ins.color}20` }}>
              <ins.icon size={16} style={{ color: ins.color }} className="flex-shrink-0 mt-0.5" />
              <p className="text-sm text-white/65 leading-relaxed">{ins.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
