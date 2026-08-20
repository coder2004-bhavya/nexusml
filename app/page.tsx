'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart2, Database, GitBranch, Cpu, FlaskConical, Target,
  Code2, Activity, Rocket, Bot, ArrowRight, CheckCircle, Clock,
  TrendingUp, Zap, Brain, AlertTriangle, XCircle, ChevronRight,
  Trophy, Shield, Globe, Server
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import Link from 'next/link';

function useCountUp(target: number, duration: number = 1500) {
  const [count, setCount] = useState(0);
  const startTime = useRef<number | null>(null);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [target, duration]);

  return count;
}

const accuracyData = [
  { day: 'Mon', accuracy: 88.2, experiments: 3 },
  { day: 'Tue', accuracy: 90.1, experiments: 5 },
  { day: 'Wed', accuracy: 89.7, experiments: 4 },
  { day: 'Thu', accuracy: 92.3, experiments: 7 },
  { day: 'Fri', accuracy: 91.8, experiments: 6 },
  { day: 'Sat', accuracy: 93.4, experiments: 8 },
  { day: 'Sun', accuracy: 94.3, experiments: 12 },
];

const experiments = [
  { id: 'run-001', model: 'XGBoost', accuracy: 94.3, f1: 0.941, auc: 0.972, status: 'completed', time: '2m 14s' },
  { id: 'run-002', model: 'LightGBM', accuracy: 93.7, f1: 0.934, auc: 0.968, status: 'completed', time: '1m 52s' },
  { id: 'run-003', model: 'RandomForest', accuracy: 91.2, f1: 0.908, auc: 0.951, status: 'completed', time: '3m 07s' },
  { id: 'run-004', model: 'Neural Network', accuracy: 0, f1: 0, auc: 0, status: 'running', time: '—' },
  { id: 'run-005', model: 'SVM', accuracy: 88.4, f1: 0.879, auc: 0.923, status: 'failed', time: '0m 43s' },
];

const activity = [
  { icon: Trophy, color: '#22c55e', msg: 'XGBoost trained: 94.3% accuracy on Heart Disease dataset', time: '2m ago' },
  { icon: CheckCircle, color: '#3b82f6', msg: 'SHAP analysis completed for run-001 — top feature: age (0.34)', time: '5m ago' },
  { icon: AlertTriangle, color: '#f59e0b', msg: 'Data drift detected: 12% PSI on credit_score feature', time: '18m ago' },
  { icon: Zap, color: '#8b5cf6', msg: 'AutoEDA generated 14 insights on Titanic dataset', time: '24m ago' },
  { icon: Rocket, color: '#3b82f6', msg: 'Model v2.1 promoted to production — FastAPI endpoint live', time: '1h ago' },
  { icon: CheckCircle, color: '#22c55e', msg: 'LightGBM trained: 93.7% accuracy — registered in model registry', time: '2h ago' },
  { icon: Database, color: '#06b6d4', msg: 'Heart Disease dataset loaded: 303 rows, 14 features', time: '2h ago' },
  { icon: Activity, color: '#f59e0b', msg: 'Model accuracy degradation alert: production model dropped to 89.1%', time: '3h ago' },
];

const capabilities = [
  {
    icon: BarChart2, color: '#3b82f6', title: 'AutoEDA Studio',
    desc: 'Automated exploratory data analysis with statistical profiling, distribution analysis, and correlation heatmaps.',
    features: ['Distribution plots', 'Correlation matrix', 'Outlier detection', 'AI insights'],
    href: '/eda',
  },
  {
    icon: Cpu, color: '#22c55e', title: 'AutoML Engine',
    desc: 'Train 8+ models simultaneously with automated hyperparameter tuning and cross-validation.',
    features: ['8 algorithms', 'Cross-validation', 'Model leaderboard', 'Parallel training'],
    href: '/train',
  },
  {
    icon: Target, color: '#8b5cf6', title: 'SHAP Explainability',
    desc: 'Model-agnostic explainability with SHAP values, feature importance, and partial dependence plots.',
    features: ['SHAP waterfall', 'Summary plot', 'PDPs', 'Instance explain'],
    href: '/evaluate',
  },
  {
    icon: Code2, color: '#f59e0b', title: 'SQL Analytics',
    desc: 'Run DuckDB SQL queries against your datasets in-browser. Generate SQL from natural language.',
    features: ['DuckDB WASM', 'NL to SQL', 'Chart toggle', 'Query history'],
    href: '/sql',
  },
  {
    icon: Activity, color: '#ef4444', title: 'MLOps Suite',
    desc: 'Complete MLOps lifecycle: model registry, drift detection, CI/CD pipelines, and monitoring.',
    features: ['Model registry', 'Drift detection', 'CI/CD board', 'Live monitoring'],
    href: '/mlops',
  },
  {
    icon: Bot, color: '#06b6d4', title: 'AI Data Scientist',
    desc: 'Agentic AI powered by Groq LLaMA 3.3 70B for autonomous data science and ML workflows.',
    features: ['Tool use', 'Code gen', 'Hypothesis testing', 'Model explain'],
    href: '/agent',
  },
];

const pipelineSteps = [
  { label: 'Data', icon: Database, color: '#3b82f6' },
  { label: 'EDA', icon: BarChart2, color: '#8b5cf6' },
  { label: 'Pipeline', icon: GitBranch, color: '#22c55e' },
  { label: 'Train', icon: Cpu, color: '#f59e0b' },
  { label: 'Evaluate', icon: Target, color: '#ef4444' },
  { label: 'Deploy', icon: Rocket, color: '#06b6d4' },
];

const systemStatus = [
  { label: 'Backend API', status: 'online', latency: '12ms' },
  { label: 'Groq API', status: 'online', latency: '340ms' },
  { label: 'DuckDB', status: 'online', latency: '2ms' },
  { label: 'Model Registry', status: 'warning', latency: '—' },
];

function StatCard({ label, value, suffix = '', color = '#3b82f6', icon: Icon }: {
  label: string; value: number; suffix?: string; color?: string; icon: React.ElementType;
}) {
  const count = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6 flex items-center gap-4"
      style={{ borderLeft: `2px solid ${color}` }}
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${color}22` }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div className="text-2xl font-bold mono" style={{ color }}>
          {count}{suffix}
        </div>
        <div className="text-sm text-white/50 mt-0.5">{label}</div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [selectedActivity] = useState<number | null>(null);

  return (
    <div className="p-8 space-y-8 min-h-screen" style={{ background: '#060b18' }}>
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12 relative"
      >
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(59,130,246,0.12) 0%, transparent 70%)',
          }}
        />
        <div className="flex items-center justify-center gap-3 mb-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}
          >
            <Brain size={24} color="white" />
          </div>
        </div>
        <h1
          className="text-6xl font-black tracking-tight mb-3"
          style={{
            background: 'linear-gradient(135deg,#3b82f6,#8b5cf6,#06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          NexusML
        </h1>
        <p className="text-xl text-white/60 font-light mb-2">Enterprise AutoML &amp; MLOps Platform</p>
        <div className="flex items-center justify-center gap-4 mt-4">
          <span className="badge" style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
            ✦ Production Ready
          </span>
          <span className="badge" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6', border: '1px solid rgba(59,130,246,0.3)' }}>
            Powered by Groq LLaMA 3.3
          </span>
          <span className="badge" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.3)' }}>
            v2.0 Pro
          </span>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Models Trained Today" value={8} icon={Cpu} color="#3b82f6" />
        <StatCard label="Best Accuracy %" value={94} suffix=".3%" icon={Trophy} color="#22c55e" />
        <StatCard label="Active Experiments" value={12} icon={FlaskConical} color="#8b5cf6" />
        <StatCard label="Live Deployments" value={3} icon={Rocket} color="#f59e0b" />
      </div>

      {/* Capabilities Grid */}
      <div>
        <h2 className="text-xl font-bold text-white/90 mb-4">Platform Capabilities</h2>
        <div className="grid grid-cols-3 gap-4">
          {capabilities.map((cap, i) => (
            <motion.div
              key={cap.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl p-6 hover-neon-blue cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${cap.color}22` }}>
                  <cap.icon size={20} color={cap.color} />
                </div>
                <h3 className="font-bold text-white/90">{cap.title}</h3>
              </div>
              <p className="text-sm text-white/50 mb-4 leading-relaxed">{cap.desc}</p>
              <div className="space-y-1.5 mb-4">
                {cap.features.map((f) => (
                  <div key={f} className="flex items-center gap-2">
                    <CheckCircle size={12} color={cap.color} />
                    <span className="text-xs text-white/60">{f}</span>
                  </div>
                ))}
              </div>
              <Link href={cap.href}>
                <button
                  className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all hover:opacity-90"
                  style={{ background: `${cap.color}22`, color: cap.color, border: `1px solid ${cap.color}44` }}
                >
                  Launch <ArrowRight size={14} />
                </button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Pipeline Visualizer + Accuracy Chart */}
      <div className="grid grid-cols-2 gap-6">
        {/* Pipeline flow */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white/90 mb-6">Quick Start Pipeline</h3>
          <div className="flex items-center justify-between relative">
            {pipelineSteps.map((step, i) => (
              <div key={step.label} className="flex items-center gap-2">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.15, type: 'spring' }}
                  className="flex flex-col items-center gap-2"
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ background: `${step.color}22`, border: `1.5px solid ${step.color}55` }}
                  >
                    <step.icon size={20} color={step.color} />
                  </div>
                  <span className="text-xs text-white/50 font-medium">{step.label}</span>
                </motion.div>
                {i < pipelineSteps.length - 1 && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: i * 0.15 + 0.1 }}
                    className="mb-4"
                  >
                    <ChevronRight size={18} color="rgba(255,255,255,0.2)" />
                  </motion.div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-xl" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <p className="text-sm text-white/60">
              <span className="text-blue-400 font-semibold">Quick Start:</span> Upload data in Data Hub → Run AutoEDA → Configure Pipeline → Train → Evaluate → Deploy
            </p>
          </div>
        </div>

        {/* Accuracy trend */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white/90 mb-2">Weekly Accuracy Trend</h3>
          <p className="text-sm text-white/40 mb-4">Best model accuracy across experiments</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={accuracyData}>
              <defs>
                <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[85, 96]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} labelStyle={{ color: '#94a3b8' }} itemStyle={{ color: '#3b82f6' }} />
              <Area type="monotone" dataKey="accuracy" stroke="#3b82f6" fill="url(#accGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Experiments + Status + Activity */}
      <div className="grid grid-cols-3 gap-6">
        {/* Recent Experiments */}
        <div className="col-span-2 glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white/90">Recent Experiments</h3>
            <Link href="/experiments">
              <button className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                View All <ArrowRight size={12} />
              </button>
            </Link>
          </div>
          <table className="data-table w-full">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Model</th>
                <th>Accuracy</th>
                <th>F1</th>
                <th>AUC</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {experiments.map((exp, i) => (
                <motion.tr
                  key={exp.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <td><span className="mono text-blue-400 text-xs">{exp.id}</span></td>
                  <td className="font-medium text-white/80">{exp.model}</td>
                  <td>
                    {exp.accuracy > 0 ? (
                      <span className="mono font-bold text-green-400">{exp.accuracy}%</span>
                    ) : '—'}
                  </td>
                  <td className="mono text-white/60">{exp.f1 > 0 ? exp.f1.toFixed(3) : '—'}</td>
                  <td className="mono text-white/60">{exp.auc > 0 ? exp.auc.toFixed(3) : '—'}</td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: exp.status === 'completed' ? 'rgba(34,197,94,0.15)' : exp.status === 'running' ? 'rgba(59,130,246,0.15)' : 'rgba(239,68,68,0.15)',
                        color: exp.status === 'completed' ? '#22c55e' : exp.status === 'running' ? '#3b82f6' : '#ef4444',
                        border: `1px solid ${exp.status === 'completed' ? 'rgba(34,197,94,0.3)' : exp.status === 'running' ? 'rgba(59,130,246,0.3)' : 'rgba(239,68,68,0.3)'}`,
                      }}
                    >
                      {exp.status === 'running' && <span className="animate-spin inline-block mr-1">↻</span>}
                      {exp.status}
                    </span>
                  </td>
                  <td className="mono text-white/40 text-xs">{exp.time}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* System Status + Activity */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="font-bold text-white/90 mb-4 flex items-center gap-2">
              <Server size={16} color="#3b82f6" /> System Status
            </h3>
            <div className="space-y-3">
              {systemStatus.map((s) => (
                <div key={s.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        background: s.status === 'online' ? '#22c55e' : '#f59e0b',
                        boxShadow: `0 0 6px ${s.status === 'online' ? '#22c55e' : '#f59e0b'}`,
                        animation: 'pulse 2s infinite',
                      }}
                    />
                    <span className="text-sm text-white/70">{s.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="mono text-xs text-white/40">{s.latency}</span>
                    <span
                      className="badge text-[10px]"
                      style={{
                        background: s.status === 'online' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)',
                        color: s.status === 'online' ? '#22c55e' : '#f59e0b',
                      }}
                    >
                      {s.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-5 flex-1">
            <h3 className="font-bold text-white/90 mb-4">Live Activity</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {activity.map((a, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex gap-3"
                >
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${a.color}22` }}>
                    <a.icon size={12} color={a.color} />
                  </div>
                  <div>
                    <p className="text-xs text-white/70 leading-relaxed">{a.msg}</p>
                    <p className="text-[10px] text-white/30 mt-0.5">{a.time}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
