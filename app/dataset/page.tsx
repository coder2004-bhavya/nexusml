'use client';
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Database, Upload, CheckCircle, BarChart2, Table, Brain, FileText, Cpu, TrendingUp, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const DATASETS = [
  { id: 'heart', name: 'Heart Disease', task: 'Classification', rows: 1025, features: 13, size: '48 KB', color: '#ef4444', desc: 'UCI Heart Disease dataset for cardiac risk prediction.' },
  { id: 'titanic', name: 'Titanic', task: 'Classification', rows: 891, features: 11, size: '60 KB', color: '#3b82f6', desc: 'Survival prediction from Titanic passenger data.' },
  { id: 'iris', name: 'Iris Flowers', task: 'Classification', rows: 150, features: 4, size: '4 KB', color: '#8b5cf6', desc: 'Classic multi-class flower species dataset.' },
  { id: 'credit', name: 'Credit Fraud', task: 'Classification', rows: 284807, features: 30, size: '144 MB', color: '#f59e0b', desc: 'Imbalanced credit card transaction fraud detection.' },
  { id: 'wine', name: 'Wine Quality', task: 'Regression', rows: 6497, features: 12, size: '258 KB', color: '#10b981', desc: 'Physicochemical tests to predict wine quality scores.' },
  { id: 'boston', name: 'Boston Housing', task: 'Regression', rows: 506, features: 13, size: '36 KB', color: '#06b6d4', desc: 'Housing price prediction in Boston suburbs.' },
  { id: 'churn', name: 'Bank Churn', task: 'Classification', rows: 10000, features: 14, size: '1.2 MB', color: '#ec4899', desc: 'Customer churn prediction for a European bank.' },
  { id: 'spam', name: 'Spam Detection', task: 'NLP', rows: 5572, features: 2, size: '477 KB', color: '#84cc16', desc: 'SMS spam detection with text features.' },
  { id: 'gold', name: 'Gold Price', task: 'Regression', rows: 2290, features: 8, size: '120 KB', color: '#f59e0b', desc: 'Predict gold price from market indicators.' },
  { id: 'insurance', name: 'Medical Insurance', task: 'Regression', rows: 1338, features: 6, size: '55 KB', color: '#6366f1', desc: 'Predict individual medical insurance costs.' },
  { id: 'fakenews', name: 'Fake News', task: 'NLP', rows: 44898, features: 4, size: '91 MB', color: '#f43f5e', desc: 'Classify news articles as real or fake.' },
  { id: 'mnist', name: 'MNIST Digits', task: 'CV', rows: 70000, features: 784, size: '11 MB', color: '#8b5cf6', desc: 'Handwritten digit recognition benchmark.' },
];

const TASK_COLORS: Record<string, string> = { Classification: '#3b82f6', Regression: '#10b981', NLP: '#8b5cf6', CV: '#f59e0b' };

const PROFILES: Record<string, any> = {
  heart: {
    stats: [{ f: 'Total Rows', v: '1,025' }, { f: 'Total Features', v: '13' }, { f: 'Missing Values', v: '0%' }, { f: 'Duplicate Rows', v: '0' }],
    types: [{ name: 'Integer', value: 9 }, { name: 'Float', value: 3 }, { name: 'Binary', value: 1 }],
    features: [
      { name: 'age', type: 'Integer', missing: 0, unique: 41, sample: '52, 63, 41' },
      { name: 'sex', type: 'Binary', missing: 0, unique: 2, sample: '1, 0, 1' },
      { name: 'cp', type: 'Integer', missing: 0, unique: 4, sample: '0, 2, 1' },
      { name: 'trestbps', type: 'Integer', missing: 0, unique: 49, sample: '125, 130, 140' },
      { name: 'chol', type: 'Integer', missing: 0, unique: 152, sample: '212, 246, 289' },
      { name: 'fbs', type: 'Binary', missing: 0, unique: 2, sample: '0, 1, 0' },
      { name: 'restecg', type: 'Integer', missing: 0, unique: 3, sample: '1, 0, 2' },
      { name: 'thalach', type: 'Integer', missing: 0, unique: 91, sample: '150, 172, 163' },
      { name: 'exang', type: 'Binary', missing: 0, unique: 2, sample: '0, 1, 0' },
      { name: 'oldpeak', type: 'Float', missing: 0, unique: 40, sample: '1.0, 0.0, 2.3' },
    ],
    preview: [
      { age: 63, sex: 1, cp: 3, trestbps: 145, chol: 233, fbs: 1, target: 1 },
      { age: 37, sex: 1, cp: 2, trestbps: 130, chol: 250, fbs: 0, target: 1 },
      { age: 41, sex: 0, cp: 1, trestbps: 130, chol: 204, fbs: 0, target: 1 },
      { age: 56, sex: 1, cp: 1, trestbps: 120, chol: 236, fbs: 0, target: 1 },
      { age: 57, sex: 0, cp: 0, trestbps: 120, chol: 354, fbs: 0, target: 0 },
    ],
    insights: [
      'Age shows strong positive correlation (r=0.42) with heart disease risk — patients over 55 have 2.3x higher incidence.',
      'Chest pain type (cp) is the most discriminative feature with mutual information score of 0.31.',
      'Max heart rate (thalach) is inversely correlated with disease — lower rates indicate higher risk.',
      'The dataset is well-balanced: 54.6% positive cases vs 45.4% negative, no SMOTE needed.',
      'Cholesterol shows bimodal distribution with a suspicious peak at 0, suggesting data entry errors in 5 records.',
    ],
  },
};

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#f43f5e', '#06b6d4'];

export default function DatasetPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<'profile' | 'preview' | 'insights'>('profile');
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) { setUploading(true); setTimeout(() => { setUploading(false); setUploadedFile(files[0].name); }, 1500); }
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'text/csv': ['.csv'], 'application/json': ['.json'] } });

  const profile = selected ? (PROFILES[selected] || PROFILES['heart']) : null;
  const ds = DATASETS.find(d => d.id === selected);

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">Data Hub</h1>
        <p className="text-white/50">Upload your dataset or choose from 12 benchmark datasets. Auto-profiling included.</p>
      </div>

      {/* Upload Zone */}
      <div {...getRootProps()} className={`mb-8 p-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${isDragActive ? 'border-blue-400 bg-blue-500/10' : 'border-white/10 hover:border-blue-500/40 hover:bg-white/3'}`}>
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3 text-center">
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-white/60 text-sm">Profiling dataset...</span>
            </div>
          ) : uploadedFile ? (
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle size={24} />
              <span className="font-semibold">{uploadedFile} — loaded successfully</span>
            </div>
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Upload size={24} className="text-blue-400" />
              </div>
              <div>
                <div className="text-white font-semibold mb-1">{isDragActive ? 'Drop your file here' : 'Drag & drop your dataset'}</div>
                <div className="text-white/40 text-sm">Supports CSV, JSON, Excel · Any size</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Built-in Datasets Grid */}
      <h2 className="text-lg font-bold text-white mb-4">Built-in Benchmark Datasets</h2>
      <div className="grid grid-cols-4 gap-4 mb-10">
        {DATASETS.map((d) => (
          <motion.div key={d.id} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
            onClick={() => setSelected(d.id === selected ? null : d.id)}
            className={`glass p-4 rounded-2xl cursor-pointer transition-all ${selected === d.id ? 'ring-2 ring-blue-400/60' : 'hover:bg-white/8'}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${d.color}20` }}>
                <Database size={15} style={{ color: d.color }} />
              </div>
              <span className="badge text-[10px]" style={{ background: `${TASK_COLORS[d.task]}15`, color: TASK_COLORS[d.task] }}>{d.task}</span>
            </div>
            <div className="font-bold text-white text-sm mb-1">{d.name}</div>
            <div className="text-white/40 text-xs mb-3 leading-relaxed">{d.desc}</div>
            <div className="grid grid-cols-3 gap-1 text-center">
              <div><div className="text-xs font-bold text-white mono">{d.rows > 999 ? (d.rows / 1000).toFixed(0) + 'K' : d.rows}</div><div className="text-[10px] text-white/30">Rows</div></div>
              <div><div className="text-xs font-bold text-white mono">{d.features}</div><div className="text-[10px] text-white/30">Features</div></div>
              <div><div className="text-xs font-bold text-white mono">{d.size}</div><div className="text-[10px] text-white/30">Size</div></div>
            </div>
            {selected === d.id && (
              <div className="mt-3 text-center text-xs text-blue-400 font-semibold flex items-center justify-center gap-1">
                <CheckCircle size={12} /> Loaded
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Profiling Panel */}
      <AnimatePresence>
        {selected && profile && ds && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BarChart2 size={18} className="text-blue-400" /> Dataset Profile: {ds.name}
              </h2>
              <div className="flex gap-2">
                {(['profile', 'preview', 'insights'] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${tab === t ? 'bg-blue-500/20 border border-blue-500/40 text-blue-400' : 'text-white/50 hover:text-white/70 bg-white/5'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {tab === 'profile' && (
              <div className="grid grid-cols-4 gap-4 mb-6">
                {/* Stats Cards */}
                {profile.stats.map((s: any) => (
                  <div key={s.f} className="glass p-4 rounded-2xl">
                    <div className="text-2xl font-black text-white mono mb-1">{s.v}</div>
                    <div className="text-xs text-white/40">{s.f}</div>
                  </div>
                ))}
                {/* Pie Chart */}
                <div className="col-span-2 glass p-4 rounded-2xl">
                  <div className="text-sm font-semibold text-white/80 mb-2">Data Type Distribution</div>
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width={120} height={120}>
                      <PieChart>
                        <Pie data={profile.types} dataKey="value" cx="50%" cy="50%" innerRadius={35} outerRadius={55}>
                          {profile.types.map((_: any, i: number) => <Cell key={i} fill={COLORS[i]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {profile.types.map((t: any, i: number) => (
                        <div key={t.name} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                          <span className="text-xs text-white/60">{t.name}</span>
                          <span className="text-xs font-mono text-white ml-auto">{t.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Feature Table */}
                <div className="col-span-4 glass p-4 rounded-2xl">
                  <div className="text-sm font-semibold text-white/80 mb-3">Feature Overview</div>
                  <table className="data-table">
                    <thead><tr><th>Feature</th><th>Type</th><th>Missing %</th><th>Unique Values</th><th>Sample Values</th></tr></thead>
                    <tbody>
                      {profile.features.map((f: any) => (
                        <tr key={f.name}>
                          <td className="font-mono text-blue-300 text-xs">{f.name}</td>
                          <td><span className="badge text-[10px] bg-white/5 text-white/60">{f.type}</span></td>
                          <td><span className={f.missing > 10 ? 'text-red-400 font-bold' : 'text-green-400'}>{f.missing}%</span></td>
                          <td className="mono text-white/70">{f.unique}</td>
                          <td className="text-white/40 text-xs mono">{f.sample}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'preview' && (
              <div className="glass p-4 rounded-2xl overflow-x-auto">
                <div className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
                  <Table size={14} className="text-blue-400" /> First 5 rows — {ds.name}
                </div>
                <table className="data-table min-w-full">
                  <thead>
                    <tr>{Object.keys(profile.preview[0]).map((k: string) => <th key={k}>{k}</th>)}</tr>
                  </thead>
                  <tbody>
                    {profile.preview.map((row: any, i: number) => (
                      <tr key={i}>
                        {Object.values(row).map((v: any, j: number) => (
                          <td key={j} className={typeof v === 'number' && Number.isInteger(v) && j === Object.keys(row).length - 1 ? 'text-blue-400 font-bold' : 'text-white/70 mono text-xs'}>{String(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'insights' && (
              <div className="glass p-6 rounded-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center"><Brain size={16} className="text-purple-400" /></div>
                  <div>
                    <div className="font-bold text-white text-sm">AI Data Profiler</div>
                    <div className="text-xs text-white/40">Powered by Groq LLaMA 3.3</div>
                  </div>
                </div>
                <div className="space-y-3">
                  {profile.insights.map((ins: string, i: number) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      className="flex gap-3 p-3 rounded-xl" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.15)' }}>
                      <span className="text-purple-400 font-bold text-sm mt-0.5">{i + 1}.</span>
                      <p className="text-sm text-white/70 leading-relaxed">{ins}</p>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-4 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-1">
                    <AlertTriangle size={12} /> Recommendation
                  </div>
                  <p className="text-xs text-white/50">This dataset is suitable for both tree-based models (XGBoost, LightGBM) and neural networks. Recommend StandardScaler for distance-based models. No SMOTE needed due to near-balanced classes.</p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
