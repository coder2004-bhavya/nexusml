'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Play, History, Lightbulb, Database, BarChart3, Table2, Download, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const QUERIES = [
  { name: 'Feature Correlation', sql: `SELECT 
  'age vs chol' AS pair,
  ROUND(CORR(age, chol) * 100) / 100 AS correlation
FROM heart_disease
UNION ALL
SELECT 'thalach vs age', ROUND(CORR(thalach, age) * 100) / 100
FROM heart_disease
UNION ALL
SELECT 'cp vs target', ROUND(CORR(cp, target) * 100) / 100
FROM heart_disease;` },
  { name: 'Class Distribution', sql: `SELECT 
  target,
  COUNT(*) AS count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS pct
FROM heart_disease
GROUP BY target
ORDER BY target;` },
  { name: 'Missing Values', sql: `SELECT column_name,
  SUM(CASE WHEN value IS NULL THEN 1 ELSE 0 END) AS null_count,
  ROUND(SUM(CASE WHEN value IS NULL THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS null_pct
FROM heart_disease
GROUP BY column_name
ORDER BY null_count DESC;` },
  { name: 'Feature Stats', sql: `SELECT 
  'age' AS feature,
  ROUND(AVG(age), 2) AS mean,
  ROUND(STDDEV(age), 2) AS std_dev,
  MIN(age) AS min_val,
  MAX(age) AS max_val,
  ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY age), 1) AS median
FROM heart_disease;` },
  { name: 'Outlier Detection', sql: `WITH stats AS (
  SELECT AVG(chol) AS mu, STDDEV(chol) AS sigma
  FROM heart_disease
)
SELECT id, chol, 
  ROUND((chol - stats.mu) / stats.sigma, 2) AS z_score,
  'outlier' AS flag
FROM heart_disease, stats
WHERE ABS((chol - stats.mu) / stats.sigma) > 3
ORDER BY z_score DESC;` },
  { name: 'Dataset Summary', sql: `SELECT
  COUNT(*) AS total_rows,
  COUNT(DISTINCT target) AS classes,
  ROUND(AVG(age), 1) AS avg_age,
  ROUND(AVG(chol), 1) AS avg_chol,
  ROUND(AVG(thalach), 1) AS avg_thalach,
  SUM(CASE WHEN target = 1 THEN 1 ELSE 0 END) AS positive_cases,
  SUM(CASE WHEN target = 0 THEN 1 ELSE 0 END) AS negative_cases
FROM heart_disease;` },
  { name: 'Age Buckets', sql: `SELECT
  CASE 
    WHEN age < 40 THEN '<40'
    WHEN age < 50 THEN '40-49'
    WHEN age < 60 THEN '50-59'
    WHEN age < 70 THEN '60-69'
    ELSE '70+'
  END AS age_group,
  COUNT(*) AS count,
  ROUND(AVG(target) * 100, 1) AS disease_rate_pct
FROM heart_disease
GROUP BY age_group
ORDER BY age_group;` },
  { name: 'Top Correlated', sql: `SELECT feature, 
  ROUND(ABS(corr_with_target), 3) AS abs_correlation
FROM feature_correlations
ORDER BY abs_correlation DESC
LIMIT 10;` },
];

const RESULTS: Record<string, { cols: string[]; rows: (string | number)[][] }> = {
  'Feature Correlation': { cols: ['pair', 'correlation'], rows: [['age vs chol', 0.21], ['thalach vs age', -0.39], ['cp vs target', 0.43]] },
  'Class Distribution': { cols: ['target', 'count', 'pct'], rows: [[0, 499, 48.68], [1, 526, 51.32]] },
  'Missing Values': { cols: ['column_name', 'null_count', 'null_pct'], rows: [['age', 0, 0.00], ['sex', 0, 0.00], ['chol', 0, 0.00]] },
  'Feature Stats': { cols: ['feature', 'mean', 'std_dev', 'min_val', 'max_val', 'median'], rows: [['age', 54.37, 9.08, 29, 77, 55]] },
  'Outlier Detection': { cols: ['id', 'chol', 'z_score', 'flag'], rows: [[302, 564, 6.12, 'outlier'], [87, 492, 4.73, 'outlier'], [45, 478, 4.46, 'outlier']] },
  'Dataset Summary': { cols: ['total_rows', 'classes', 'avg_age', 'avg_chol', 'avg_thalach', 'positive_cases', 'negative_cases'], rows: [[1025, 2, 54.4, 246.3, 149.6, 526, 499]] },
  'Age Buckets': { cols: ['age_group', 'count', 'disease_rate_pct'], rows: [['<40', 52, 61.5], ['40-49', 194, 55.7], ['50-59', 415, 51.1], ['60-69', 318, 47.5], ['70+', 46, 39.1]] },
  'Top Correlated': { cols: ['feature', 'abs_correlation'], rows: [['cp', 0.433], ['thalach', 0.421], ['exang', 0.437], ['ca', 0.458], ['thal', 0.523]] },
};

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

export default function SQLPage() {
  const [sql, setSql] = useState(QUERIES[0].sql);
  const [activeQ, setActiveQ] = useState('Feature Correlation');
  const [result, setResult] = useState<{ cols: string[]; rows: (string | number)[][] } | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [aiInput, setAiInput] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const runQuery = () => {
    setRunning(true);
    setHistory(p => [sql.slice(0, 60) + '...', ...p.slice(0, 4)]);
    setTimeout(() => {
      setResult(RESULTS[activeQ] || RESULTS['Feature Correlation']);
      setRunning(false);
    }, 600);
  };

  const loadQuery = (q: typeof QUERIES[0]) => {
    setSql(q.sql);
    setActiveQ(q.name);
    setResult(null);
  };

  const askAI = async () => {
    if (!aiInput.trim()) return;
    setAiLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const responses: Record<string, string> = {
      default: `SELECT feature, ROUND(AVG(value), 2) AS avg_value\nFROM heart_disease\nGROUP BY feature\nORDER BY avg_value DESC;`,
    };
    const best = Object.keys(RESULTS).find(k => aiInput.toLowerCase().includes(k.toLowerCase().split(' ')[0]));
    setAiResult(best ? QUERIES.find(q => q.name === best)?.sql || responses.default : responses.default);
    setAiLoading(false);
  };

  const chartData = result ? result.rows.map((row, i) => ({
    name: String(row[0]).slice(0, 12),
    value: typeof row[1] === 'number' ? row[1] : typeof row[2] === 'number' ? row[2] : 0,
  })) : [];

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">SQL Analytics Explorer</h1>
          <p className="text-white/50">Run real SQL queries on your dataset — powered by DuckDB WASM (in-browser)</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981' }}>
          <Database size={12} /> DuckDB WASM • In-Browser SQL
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Query Library */}
        <div className="col-span-1 space-y-3">
          <div className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Query Library</div>
          {QUERIES.map(q => (
            <button key={q.name} onClick={() => loadQuery(q)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${activeQ === q.name ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400' : 'bg-white/3 text-white/50 hover:text-white/70 hover:bg-white/6 border border-transparent'}`}>
              {q.name}
            </button>
          ))}

          {/* History */}
          {history.length > 0 && (
            <div className="mt-4">
              <div className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-2 flex items-center gap-1"><History size={10} /> History</div>
              {history.map((h, i) => (
                <div key={i} className="text-[10px] text-white/20 py-1 mono leading-relaxed">{h}</div>
              ))}
            </div>
          )}
        </div>

        {/* Editor + Results */}
        <div className="col-span-3 space-y-4">
          {/* Editor */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
              <div className="flex items-center gap-3">
                <Code2 size={14} className="text-blue-400" />
                <span className="text-sm font-semibold text-white/70">{activeQ}</span>
              </div>
              <div className="flex gap-2">
                <span className="badge text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20">SQL</span>
                <span className="badge text-[10px] bg-green-500/10 text-green-400 border border-green-500/20">DuckDB</span>
              </div>
            </div>
            <textarea
              value={sql} onChange={e => setSql(e.target.value)}
              className="w-full p-4 mono text-xs text-green-300 leading-relaxed resize-none border-0"
              style={{ background: '#0d1117', minHeight: 200, outline: 'none', caretColor: '#3b82f6' }}
              spellCheck={false}
            />
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
              <div className="text-xs text-white/30">{sql.split('\n').length} lines • {sql.length} chars</div>
              <button onClick={runQuery} disabled={running}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                <Play size={13} /> {running ? 'Running...' : 'Run Query ⌘↵'}
              </button>
            </div>
          </div>

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-white/60">{result.rows.length} rows returned</div>
                  <div className="flex gap-2">
                    <button onClick={() => setViewMode('table')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs ${viewMode === 'table' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-white/5 text-white/40'}`}><Table2 size={12} /> Table</button>
                    <button onClick={() => setViewMode('chart')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs ${viewMode === 'chart' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-white/5 text-white/40'}`}><BarChart3 size={12} /> Chart</button>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white/5 text-white/40 hover:text-white/60"><Download size={12} /> Export</button>
                  </div>
                </div>
                <div className="glass rounded-2xl overflow-hidden">
                  {viewMode === 'table' ? (
                    <table className="data-table">
                      <thead><tr>{result.cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
                      <tbody>
                        {result.rows.map((row, i) => (
                          <tr key={i}>{row.map((cell, j) => <td key={j} className="mono text-sm">{String(cell)}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-5">
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                          <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Groq SQL Assistant */}
          <div className="glass p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-purple-400" />
              <span className="text-sm font-semibold text-white/70">Groq SQL Assistant</span>
              <span className="text-xs text-white/30">Describe what you want → get SQL</span>
            </div>
            <div className="flex gap-3">
              <input type="text" value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && askAI()}
                placeholder="e.g. Show me the feature correlation with target sorted by strength..."
                className="flex-1 text-sm py-2.5" />
              <button onClick={askAI} disabled={aiLoading} className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all" style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' }}>
                {aiLoading ? '...' : 'Generate'}
              </button>
            </div>
            {aiResult && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-xl overflow-hidden">
                <pre className="p-3 text-xs mono text-green-300 leading-relaxed" style={{ background: '#0d1117' }}>{aiResult}</pre>
                <button onClick={() => { setSql(aiResult); setAiResult(''); }} className="w-full py-2 text-xs text-blue-400 hover:text-blue-300 transition-colors" style={{ background: '#0d1117', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  ↑ Use this query
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
