'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

const TABS = ['Classification', 'Regression', 'Explainability'];

// Confusion Matrix data (5x5 multi-class: No Disease, Stage 1, Stage 2, Stage 3, Stage 4)
const CM = [
  [189, 8, 3, 0, 0],
  [6, 47, 4, 1, 0],
  [2, 5, 31, 2, 0],
  [0, 1, 3, 18, 1],
  [0, 0, 0, 2, 8],
];
const CM_LABELS = ['No Dis.', 'Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'];

const ROC_DATA = Array.from({ length: 21 }, (_, i) => {
  const fpr = i / 20;
  return {
    fpr: Math.round(fpr * 100) / 100,
    xgb: Math.round(Math.min(1, fpr + (1 - fpr) * (1 - Math.exp(-4 * fpr)) * 1.3) * 100) / 100,
    lgbm: Math.round(Math.min(1, fpr + (1 - fpr) * (1 - Math.exp(-3.8 * fpr)) * 1.25) * 100) / 100,
    rf: Math.round(Math.min(1, fpr + (1 - fpr) * (1 - Math.exp(-3.5 * fpr)) * 1.2) * 100) / 100,
    random: fpr,
  };
});

const SHAP_DATA = [
  { feature: 'thalach', shap: 0.421, color: '#ef4444' },
  { feature: 'cp', shap: 0.387, color: '#f59e0b' },
  { feature: 'ca', shap: 0.312, color: '#8b5cf6' },
  { feature: 'oldpeak', shap: 0.289, color: '#3b82f6' },
  { feature: 'exang', shap: 0.264, color: '#10b981' },
  { feature: 'thal', shap: 0.198, color: '#06b6d4' },
  { feature: 'age', shap: 0.143, color: '#84cc16' },
  { feature: 'sex', shap: 0.098, color: '#ec4899' },
  { feature: 'restecg', shap: 0.074, color: '#fb923c' },
  { feature: 'chol', shap: 0.052, color: '#a78bfa' },
];

const WATERFALL = [
  { feat: 'Base', val: 0.42, cum: 0.42, type: 'base' },
  { feat: 'thalach=150', val: -0.18, cum: 0.24, type: 'neg' },
  { feat: 'cp=2', val: 0.21, cum: 0.45, type: 'pos' },
  { feat: 'ca=0', val: 0.15, cum: 0.60, type: 'pos' },
  { feat: 'exang=0', val: -0.08, cum: 0.52, type: 'neg' },
  { feat: 'age=55', val: 0.06, cum: 0.58, type: 'pos' },
  { feat: 'Prediction', val: 0.58, cum: 0.58, type: 'final' },
];

const RESID = Array.from({ length: 100 }, () => {
  const pred = Math.random() * 40 + 130;
  return { pred: Math.round(pred), resid: Math.round((Math.random() - 0.5) * 30) };
});

const METRICS_CLASS = [
  { name: 'Accuracy', value: '94.3%', color: '#10b981', sub: '±0.8% CV' },
  { name: 'Precision', value: '94.4%', color: '#3b82f6', sub: 'Weighted' },
  { name: 'Recall', value: '93.9%', color: '#8b5cf6', sub: 'Weighted' },
  { name: 'F1 Score', value: '0.941', color: '#f59e0b', sub: 'Macro avg' },
  { name: 'ROC AUC', value: '0.974', color: '#06b6d4', sub: 'OvR' },
  { name: 'MCC', value: '0.887', color: '#ec4899', sub: "Matthews" },
  { name: 'Log Loss', value: '0.183', color: '#ef4444', sub: 'Binary CE' },
];

function getCMColor(val: number, max: number) {
  const intensity = val / max;
  return `rgba(59,130,246,${0.1 + intensity * 0.7})`;
}

export default function EvaluatePage() {
  const [tab, setTab] = useState('Classification');
  const maxCM = Math.max(...CM.flat());

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">Model Evaluation Suite</h1>
        <p className="text-white/50">15+ evaluation metrics — XGBoost v2.1 on Heart Disease dataset</p>
      </div>

      <div className="flex gap-2 mb-8 p-1 glass-sm rounded-2xl w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === t ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-white/40 hover:text-white/70'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Classification Tab */}
      {tab === 'Classification' && (
        <div className="space-y-6">
          {/* Metrics Row */}
          <div className="grid grid-cols-7 gap-3">
            {METRICS_CLASS.map(m => (
              <div key={m.name} className="glass p-4 rounded-2xl text-center">
                <div className="text-2xl font-black mono mb-1" style={{ color: m.color }}>{m.value}</div>
                <div className="text-xs font-semibold text-white/70 mb-0.5">{m.name}</div>
                <div className="text-[10px] text-white/30">{m.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Confusion Matrix */}
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">Confusion Matrix (5-class)</div>
              <div className="flex gap-1 mb-1 ml-20">
                {CM_LABELS.map(l => <div key={l} className="text-[10px] text-white/30 w-12 text-center">{l}</div>)}
              </div>
              {CM.map((row, ri) => (
                <div key={ri} className="flex items-center gap-1 mb-1">
                  <div className="text-[10px] text-white/30 w-20 text-right pr-2">{CM_LABELS[ri]}</div>
                  {row.map((val, ci) => (
                    <div key={ci} title={`True: ${CM_LABELS[ri]}, Pred: ${CM_LABELS[ci]}, Count: ${val}`}
                      className={`w-12 h-12 flex items-center justify-center text-xs font-bold rounded-lg cursor-pointer transition-all hover:ring-1 hover:ring-white/20 ${ri === ci ? 'text-white' : 'text-white/70'}`}
                      style={{ background: getCMColor(val, maxCM), border: ri === ci ? '2px solid rgba(59,130,246,0.5)' : '1px solid rgba(255,255,255,0.05)' }}>
                      {val}
                    </div>
                  ))}
                </div>
              ))}
              <div className="mt-3 flex items-center justify-end gap-2 text-xs text-white/30">
                <div className="w-20 h-2 rounded" style={{ background: 'linear-gradient(90deg, rgba(59,130,246,0.1), rgba(59,130,246,0.8))' }} />
                Low → High
              </div>
            </div>

            {/* ROC Curve */}
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-1">ROC Curves (Multi-model)</div>
              <div className="flex gap-4 mb-3 text-xs">
                {[['XGBoost', '#f59e0b', 0.974], ['LightGBM', '#10b981', 0.971], ['Random Forest', '#3b82f6', 0.963]].map(([n, c, a]) => (
                  <div key={n as string} className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5" style={{ background: c as string }} />
                    <span style={{ color: c as string }}>{n as string} (AUC={a})</span>
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={ROC_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="fpr" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} label={{ value: 'FPR', position: 'insideBottom', fill: 'rgba(255,255,255,0.4)', fontSize: 11, offset: -3 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} label={{ value: 'TPR', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 11 }} />
                  <Line type="monotone" dataKey="xgb" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="lgbm" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="rf" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="random" stroke="rgba(255,255,255,0.15)" strokeWidth={1} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Per-class Classification Report */}
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Classification Report</div>
            <table className="data-table">
              <thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1 Score</th><th>Support</th></tr></thead>
              <tbody>
                {[['No Disease', 0.963, 0.940, 0.951, 200], ['Stage 1', 0.821, 0.814, 0.818, 58], ['Stage 2', 0.775, 0.775, 0.775, 40], ['Stage 3', 0.783, 0.783, 0.783, 23], ['Stage 4', 0.889, 0.800, 0.842, 10],
                  ['Macro avg', 0.846, 0.822, 0.834, 331], ['Weighted avg', 0.944, 0.943, 0.943, 331]].map(([cls, p, r, f, s]) => (
                  <tr key={cls as string}>
                    <td className="font-medium text-white/80">{cls as string}</td>
                    <td><span className="mono">{(p as number).toFixed(3)}</span></td>
                    <td><span className="mono">{(r as number).toFixed(3)}</span></td>
                    <td><span className="mono font-bold text-blue-400">{(f as number).toFixed(3)}</span></td>
                    <td><span className="mono text-white/50">{s}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Regression Tab */}
      {tab === 'Regression' && (
        <div className="space-y-6">
          <div className="grid grid-cols-5 gap-4">
            {[['MAE', '12.4', '#10b981'], ['MSE', '248.6', '#3b82f6'], ['RMSE', '15.8', '#8b5cf6'], ['R²', '0.891', '#f59e0b'], ['MAPE', '9.2%', '#06b6d4']].map(([l, v, c]) => (
              <div key={l as string} className="glass p-4 rounded-2xl text-center">
                <div className="text-3xl font-black mono mb-1" style={{ color: c as string }}>{v}</div>
                <div className="text-sm text-white/50">{l}</div>
              </div>
            ))}
          </div>
          <div className="glass p-5 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-4">Residual Plot (Predicted vs Residuals)</div>
            <ResponsiveContainer width="100%" height={250}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="pred" name="Predicted" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} label={{ value: 'Predicted', position: 'insideBottom', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                <YAxis dataKey="resid" name="Residual" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} label={{ value: 'Residual', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                <Scatter data={RESID} fill="#3b82f6" fillOpacity={0.7} r={3} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Explainability Tab */}
      {tab === 'Explainability' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4">SHAP Feature Importance (mean |SHAP|)</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={SHAP_DATA} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <YAxis type="category" dataKey="feature" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={65} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} formatter={(v: any) => [v.toFixed(3), 'SHAP']} />
                  <Bar dataKey="shap" radius={[0, 4, 4, 0]}>
                    {SHAP_DATA.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-1">SHAP Waterfall — Single Prediction</div>
              <div className="text-xs text-white/30 mb-4">Patient ID #42 — Predicted: Heart Disease (58% confidence)</div>
              <div className="space-y-2">
                {WATERFALL.map((w, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="text-xs text-white/50 w-28 text-right">{w.feat}</div>
                    <div className="flex-1 flex items-center gap-2">
                      <div className="relative h-6 flex-1 rounded-sm" style={{ background: 'rgba(255,255,255,0.05)' }}>
                        <div className="absolute top-0 h-full rounded-sm transition-all"
                          style={{ left: w.type === 'neg' ? `${(w.cum / 1) * 100}%` : 0, width: `${Math.abs(w.val) * 80}%`, background: w.type === 'pos' || w.type === 'final' ? '#ef4444' : w.type === 'neg' ? '#3b82f6' : '#6b7280' }} />
                      </div>
                      <span className={`text-xs font-mono w-14 text-right ${w.val > 0 ? 'text-red-400' : 'text-blue-400'}`}>
                        {w.val > 0 ? '+' : ''}{w.val.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
