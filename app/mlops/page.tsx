'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Shield, GitBranch, AlertTriangle, CheckCircle, Clock, TrendingDown, ArrowUpRight, BarChart2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const MODELS_REGISTRY = [
  { name: 'XGBoost', version: 'v2.1', acc: 94.3, status: 'production', deployed: '2026-08-15', color: '#10b981' },
  { name: 'XGBoost', version: 'v2.0', acc: 93.1, status: 'staging', deployed: '2026-08-10', color: '#3b82f6' },
  { name: 'LightGBM', version: 'v1.3', acc: 93.8, status: 'staging', deployed: '2026-08-18', color: '#3b82f6' },
  { name: 'RandomForest', version: 'v1.1', acc: 92.4, status: 'archived', deployed: '2026-07-20', color: '#6b7280' },
  { name: 'NeuralNet', version: 'v1.0', acc: 91.7, status: 'archived', deployed: '2026-07-01', color: '#6b7280' },
];

const STATUS_S: Record<string, any> = {
  production: { bg: 'rgba(16,185,129,0.1)', text: '#10b981', border: 'rgba(16,185,129,0.2)', label: '● Production' },
  staging: { bg: 'rgba(59,130,246,0.1)', text: '#3b82f6', border: 'rgba(59,130,246,0.2)', label: '◐ Staging' },
  archived: { bg: 'rgba(107,114,128,0.1)', text: '#6b7280', border: 'rgba(107,114,128,0.2)', label: '○ Archived' },
};

const PSI_DATA = [
  { feature: 'age', psi: 0.04, drift: 'none' },
  { feature: 'chol', psi: 0.12, drift: 'low' },
  { feature: 'thalach', psi: 0.28, drift: 'medium' },
  { feature: 'cp', psi: 0.47, drift: 'high' },
  { feature: 'trestbps', psi: 0.09, drift: 'none' },
  { feature: 'oldpeak', psi: 0.19, drift: 'low' },
  { feature: 'exang', psi: 0.06, drift: 'none' },
];

const ACC_OVER_TIME = Array.from({ length: 30 }, (_, i) => ({ day: `D${i + 1}`, acc: 94.3 - Math.max(0, (i - 15) * 0.2) + (Math.random() - 0.5) * 0.4 }));
const LATENCY = Array.from({ length: 30 }, (_, i) => ({ day: `D${i + 1}`, p50: 23 + Math.random() * 4, p95: 48 + Math.random() * 10, p99: 82 + Math.random() * 20 }));

const KANBAN = [
  { stage: 'Data Prep', color: '#3b82f6', items: [{ name: 'Churn Dataset v3', status: 'running', progress: 72 }] },
  { stage: 'Train', color: '#8b5cf6', items: [{ name: 'XGBoost v2.2', status: 'running', progress: 45 }] },
  { stage: 'Validate', color: '#f59e0b', items: [{ name: 'LightGBM v1.4', status: 'pending', progress: 0 }] },
  { stage: 'Stage', color: '#10b981', items: [{ name: 'XGBoost v2.1 (prev)', status: 'done', progress: 100 }] },
  { stage: 'Deploy', color: '#06b6d4', items: [] },
];

const ALERTS = [
  { type: 'error', msg: 'Feature drift detected: cp PSI=0.47 (high)', icon: AlertTriangle, color: '#ef4444', time: '5m ago' },
  { type: 'warning', msg: 'Model accuracy dropped 0.8% in last 24h (threshold: 1%)', icon: TrendingDown, color: '#f59e0b', time: '1h ago' },
  { type: 'info', msg: 'Retraining pipeline scheduled for 2026-08-21 02:00 UTC', icon: Clock, color: '#3b82f6', time: '3h ago' },
];

export default function MLOpsPage() {
  const [activeSection, setActiveSection] = useState<'registry' | 'drift' | 'cicd' | 'monitor'>('registry');
  const [promoted, setPromoted] = useState<string[]>([]);

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">MLOps Dashboard</h1>
          <p className="text-white/50">Model registry, drift detection, CI/CD pipeline, and production monitoring</p>
        </div>
        <div className="flex gap-2">
          {ALERTS.slice(0, 1).map(a => (
            <div key={a.msg} className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold" style={{ background: `${a.color}15`, border: `1px solid ${a.color}30`, color: a.color }}>
              <a.icon size={12} /> Alert: {a.msg.slice(0, 40)}...
            </div>
          ))}
        </div>
      </div>

      {/* Nav */}
      <div className="flex gap-2 mb-8 p-1 glass-sm rounded-2xl w-fit">
        {[['registry', 'Model Registry', Shield], ['drift', 'Drift Detection', Activity], ['cicd', 'CI/CD Pipeline', GitBranch], ['monitor', 'Monitoring', BarChart2]].map(([id, label, Icon]) => (
          <button key={id as string} onClick={() => setActiveSection(id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeSection === id ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-white/40 hover:text-white/70'}`}>
            <Icon size={14} />{label as string}
          </button>
        ))}
      </div>

      {/* Model Registry */}
      {activeSection === 'registry' && (
        <div className="space-y-4">
          <div className="glass rounded-2xl overflow-hidden">
            <table className="data-table">
              <thead><tr><th>Model</th><th>Version</th><th>Accuracy</th><th>Status</th><th>Deployed</th><th>Actions</th></tr></thead>
              <tbody>
                {MODELS_REGISTRY.map((m, i) => {
                  const s = STATUS_S[m.status];
                  const isPromoted = promoted.includes(`${m.name}-${m.version}`);
                  return (
                    <tr key={i}>
                      <td className="font-bold text-white">{m.name}</td>
                      <td><span className="mono badge bg-white/5 text-white/60">{m.version}</span></td>
                      <td><span className="mono font-bold text-white">{m.acc}%</span></td>
                      <td><span className="badge text-[10px]" style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>{s.label}</span></td>
                      <td className="text-white/40 text-xs">{m.deployed}</td>
                      <td>
                        <div className="flex gap-2">
                          {m.status === 'staging' && (
                            <button onClick={() => setPromoted(p => [...p, `${m.name}-${m.version}`])}
                              className={`text-xs px-3 py-1 rounded-lg transition-all ${isPromoted ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'}`}>
                              {isPromoted ? '✓ Promoted' : 'Promote →'}
                            </button>
                          )}
                          {m.status !== 'archived' && (
                            <button className="text-xs px-3 py-1 rounded-lg bg-white/5 text-white/40 hover:text-white/60">Archive</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Drift Detection */}
      {activeSection === 'drift' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4 mb-4">
            {[['Overall Drift', '0.18', 'Low-Medium', '#f59e0b'], ['Features Drifted', '1 / 7', 'High', '#ef4444'], ['PSI Threshold', '0.25', 'Alert Limit', '#3b82f6']].map(([l, v, s, c]) => (
              <div key={l as string} className="glass p-4 rounded-2xl">
                <div className="text-2xl font-black mono mb-1" style={{ color: c as string }}>{v}</div>
                <div className="text-sm text-white/60">{l}</div>
                <div className="text-xs text-white/30 mt-0.5">{s}</div>
              </div>
            ))}
          </div>
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Population Stability Index (PSI) per Feature</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={PSI_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="feature" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                <Bar dataKey="psi" radius={[4, 4, 0, 0]}>
                  {PSI_DATA.map((d, i) => <Cell key={i} fill={d.drift === 'high' ? '#ef4444' : d.drift === 'medium' ? '#f59e0b' : d.drift === 'low' ? '#3b82f6' : '#10b981'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2 text-xs">
              {[['#10b981', 'No drift (PSI<0.10)'], ['#3b82f6', 'Low drift (0.10–0.20)'], ['#f59e0b', 'Medium drift (0.20–0.25)'], ['#ef4444', 'High drift (>0.25)']].map(([c, l]) => (
                <div key={l as string} className="flex items-center gap-1.5"><div className="w-3 h-3 rounded" style={{ background: c as string }} /><span className="text-white/40">{l}</span></div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CI/CD */}
      {activeSection === 'cicd' && (
        <div className="space-y-6">
          <div className="grid grid-cols-5 gap-4">
            {KANBAN.map((stage, i) => (
              <div key={stage.stage} className="glass p-4 rounded-2xl">
                <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: stage.color }}>{stage.stage}</div>
                {stage.items.map(item => (
                  <div key={item.name} className="p-3 rounded-xl mb-2" style={{ background: `${stage.color}10`, border: `1px solid ${stage.color}20` }}>
                    <div className="text-xs font-semibold text-white/80 mb-1">{item.name}</div>
                    {item.progress > 0 && (
                      <div className="progress-bar mb-1"><div className="progress-fill" style={{ width: `${item.progress}%`, background: stage.color }} /></div>
                    )}
                    <div className="text-[10px] mono" style={{ color: stage.color }}>{item.status} {item.progress > 0 && item.progress < 100 ? `${item.progress}%` : ''}</div>
                  </div>
                ))}
                {stage.items.length === 0 && <div className="text-xs text-white/20 text-center py-4">Empty</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monitoring */}
      {activeSection === 'monitor' && (
        <div className="space-y-6">
          <div className="flex gap-3 mb-4">
            {ALERTS.map((a, i) => (
              <div key={i} className="flex items-start gap-2 p-3 rounded-xl flex-1" style={{ background: `${a.color}10`, border: `1px solid ${a.color}20` }}>
                <a.icon size={14} style={{ color: a.color }} className="flex-shrink-0 mt-0.5" />
                <div><div className="text-xs font-medium" style={{ color: a.color }}>{a.msg}</div><div className="text-[10px] text-white/30 mt-0.5">{a.time}</div></div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">Model Accuracy Over Time</div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={ACC_OVER_TIME}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                  <YAxis domain={[92, 96]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                  <Line type="monotone" dataKey="acc" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">Inference Latency (ms)</div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={LATENCY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                  <Line type="monotone" dataKey="p50" stroke="#3b82f6" strokeWidth={2} dot={false} name="p50" />
                  <Line type="monotone" dataKey="p95" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="p95" strokeDasharray="4 2" />
                  <Line type="monotone" dataKey="p99" stroke="#ef4444" strokeWidth={1} dot={false} name="p99" strokeDasharray="2 2" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
