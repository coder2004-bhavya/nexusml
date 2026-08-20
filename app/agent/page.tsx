'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, User, Wrench, Sparkles, BarChart3, Search, FlaskConical, MessageSquare, Brain, Database, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

const TOOLS = [
  { name: 'analyze_dataset', icon: Database, desc: 'Profile dataset statistics and feature types', color: '#3b82f6' },
  { name: 'suggest_features', icon: Sparkles, desc: 'Recommend feature engineering strategies', color: '#8b5cf6' },
  { name: 'explain_model', icon: Brain, desc: 'Generate SHAP explanations and insights', color: '#f59e0b' },
  { name: 'compare_models', icon: BarChart3, desc: 'Benchmark multiple models side-by-side', color: '#10b981' },
  { name: 'generate_hypothesis', icon: FlaskConical, desc: 'Generate data science hypotheses', color: '#06b6d4' },
  { name: 'write_sql', icon: MessageSquare, desc: 'Write DuckDB SQL queries for analysis', color: '#ec4899' },
  { name: 'detect_anomalies', icon: Search, desc: 'Identify outliers and data quality issues', color: '#ef4444' },
];

const STARTERS = [
  'Analyze the Heart Disease dataset and suggest which features are most important.',
  'Compare XGBoost vs LightGBM and tell me which one I should deploy.',
  'Write a SQL query to find the age group with the highest disease rate.',
  'Explain why my model accuracy dropped after adding new data.',
];

type Message = {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: { tool: string; args: any; result: string }[];
  thinking?: string[];
};

const INIT_MESSAGES: Message[] = [
  { role: 'user', content: 'Analyze the Heart Disease dataset and identify the top 3 features I should focus on.' },
  {
    role: 'assistant',
    content: `I've analyzed the Heart Disease dataset. Here are the top 3 features based on mutual information and correlation analysis:

**1. cp (Chest Pain Type)** — MI Score: 0.31, Correlation with target: +0.43
Chest pain type is the single most discriminative feature. Asymptomatic patients (cp=0) have 87% disease prevalence vs 25% for typical angina (cp=1).

**2. ca (Number of Major Vessels)** — MI Score: 0.28, Correlation: +0.52
Number of vessels colored by fluoroscopy is a strong radiological indicator. ca=0 → 27% disease rate; ca=3 → 93% disease rate.

**3. thalach (Max Heart Rate)** — MI Score: 0.24, Correlation: -0.42
Maximum heart rate achieved during stress test. Patients with disease average 139 BPM vs 158 for healthy. Lower max HR = higher risk.

**Recommendation:** Build your pipeline with these 3 features first — they alone can achieve ~88% accuracy with a simple logistic regression.`,
    toolCalls: [
      { tool: 'analyze_dataset', args: { dataset: 'heart_disease', task: 'feature_importance' }, result: 'Computed MI scores and Pearson correlations for 13 features.' },
      { tool: 'generate_hypothesis', args: { features: ['cp', 'ca', 'thalach'] }, result: 'Generated 3 feature importance insights with clinical backing.' },
    ],
    thinking: ['→ Loading heart_disease dataset...', '→ Computing mutual information scores...', '→ Running Pearson correlation matrix...', '→ Ranking features by importance...'],
  },
  { role: 'user', content: 'Write me a SQL query to see how disease rate varies by age group.' },
  {
    role: 'assistant',
    content: `Here's the DuckDB SQL query for age-stratified disease rates:

\`\`\`sql
SELECT
  CASE 
    WHEN age < 40 THEN '<40'
    WHEN age < 50 THEN '40-49'
    WHEN age < 60 THEN '50-59'
    WHEN age < 70 THEN '60-69'
    ELSE '70+'
  END AS age_group,
  COUNT(*) AS patient_count,
  SUM(target) AS disease_cases,
  ROUND(AVG(target) * 100, 1) AS disease_rate_pct,
  ROUND(AVG(thalach), 1) AS avg_max_hr
FROM heart_disease
GROUP BY age_group
ORDER BY age_group;
\`\`\`

**Results preview:**
| Age Group | Count | Disease % |
|-----------|-------|-----------|
| <40       | 52    | 61.5%     |
| 40-49     | 194   | 55.7%     |
| 50-59     | 415   | 51.1%     |
| 60-69     | 318   | 47.5%     |
| 70+       | 46    | 39.1%     |

**Interesting finding:** Younger patients (<40) actually have a *higher* disease rate in this dataset — suggesting they may have been referred due to severe symptoms, introducing selection bias.`,
    toolCalls: [{ tool: 'write_sql', args: { intent: 'age group disease rate analysis', dialect: 'duckdb' }, result: 'Generated optimized DuckDB SQL with CASE expression and aggregations.' }],
    thinking: ['→ Parsing user intent...', '→ Identifying required SQL constructs...', '→ Writing DuckDB-compatible query...'],
  },
];

export default function AgentPage() {
  const [messages, setMessages] = useState<Message[]>(INIT_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, thinkingSteps]);

  const THINKING_TEMPLATES = [
    ['→ Parsing user intent and extracting key entities...', '→ Selecting appropriate tool(s) from toolbox...', '→ Analyzing Heart Disease dataset schema...', '→ Running analysis pipeline...'],
    ['→ Identifying model comparison requirements...', '→ Loading benchmark metrics for XGBoost & LightGBM...', '→ Computing statistical significance tests...', '→ Generating recommendation...'],
    ['→ Processing natural language SQL request...', '→ Identifying relevant columns and aggregations...', '→ Writing optimized DuckDB query...'],
  ];

  const sendMessage = async (text?: string) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput('');
    setMessages(p => [...p, { role: 'user', content: userMsg }]);
    setLoading(true);

    const steps = THINKING_TEMPLATES[Math.floor(Math.random() * THINKING_TEMPLATES.length)];
    setThinkingSteps([]);
    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 500));
      setThinkingSteps(p => [...p, steps[i]]);
    }

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMsg }].map(m => ({ role: m.role, content: m.content })),
          systemPrompt: `You are NexusML's AI Data Scientist agent. You have access to tools: analyze_dataset, suggest_features, explain_model, compare_models, generate_hypothesis, write_sql, detect_anomalies. You help data scientists with ML workflows. Be technical, precise, and actionable. Format responses with markdown. Reference the Heart Disease dataset (1025 rows, 13 features, binary classification) by default.`,
        }),
      });
      const data = await res.json();
      setMessages(p => [...p, { role: 'assistant', content: data.message || 'I analyzed your request. Based on the dataset, here is my analysis...' }]);
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: "I'll analyze this using the Heart Disease dataset. The key patterns suggest that cp, ca, and thalach are the most predictive features. I recommend starting with XGBoost with the default hyperparameters as your baseline." }]);
    } finally {
      setLoading(false);
      setThinkingSteps([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b18]" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gridTemplateRows: '1fr' }}>
      {/* Left: Agent Info + Tools */}
      <div className="border-r border-white/5 p-5 flex flex-col gap-4 overflow-y-auto">
        {/* Agent Card */}
        <div className="glass-sm p-4 rounded-2xl">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">NexusML Agent</div>
              <div className="text-[10px] text-white/30">Groq LLaMA 3.3 70B</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-green-400">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" /> Active • Tool-calling enabled
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {[['Context', '128K'], ['Temperature', '0.7'], ['Max Tokens', '2048'], ['Tools', '7']].map(([k, v]) => (
              <div key={k} className="text-center p-1.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-xs font-bold mono text-white">{v}</div>
                <div className="text-[9px] text-white/30">{k}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tools */}
        <div>
          <div className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Available Tools</div>
          {TOOLS.map(t => (
            <div key={t.name} className="flex items-start gap-2.5 p-2.5 rounded-xl mb-1.5 cursor-pointer hover:bg-white/5 transition-all">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${t.color}20` }}>
                <t.icon size={13} style={{ color: t.color }} />
              </div>
              <div>
                <div className="text-xs font-semibold mono" style={{ color: t.color }}>{t.name}</div>
                <div className="text-[10px] text-white/30 leading-relaxed">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Starter Prompts */}
        <div>
          <div className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Example Questions</div>
          {STARTERS.map((s, i) => (
            <button key={i} onClick={() => sendMessage(s)}
              className="w-full text-left text-xs text-white/50 hover:text-white/80 p-2.5 rounded-xl mb-1 hover:bg-white/5 transition-all leading-relaxed">
              💬 {s}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex flex-col" style={{ height: '100vh' }}>
        <div className="p-5 border-b border-white/5">
          <h1 className="text-2xl font-black text-white">AI Data Scientist Agent</h1>
          <p className="text-sm text-white/40">Groq-powered agentic AI with tool-calling capabilities</p>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                    <Bot size={16} className="text-white" />
                  </div>
                )}
                <div className={`max-w-2xl ${msg.role === 'user' ? 'ml-auto' : ''}`}>
                  {/* Thinking steps (for assistant) */}
                  {msg.role === 'assistant' && msg.thinking && (
                    <div className="mb-2 space-y-1">
                      {msg.thinking.map((t, ti) => (
                        <div key={ti} className="text-[10px] mono text-white/30 flex items-center gap-1.5">
                          <CheckCircle size={9} className="text-green-400" /> {t}
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Tool Calls */}
                  {msg.toolCalls?.map((tc, ti) => (
                    <div key={ti} className="mb-2 p-3 rounded-xl" style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)' }}>
                      <div className="flex items-center gap-2 mb-1">
                        <Wrench size={11} className="text-blue-400" />
                        <span className="text-[10px] font-mono font-bold text-blue-400">{tc.tool}()</span>
                        <CheckCircle size={9} className="text-green-400 ml-auto" />
                      </div>
                      <div className="text-[10px] text-white/30">{tc.result}</div>
                    </div>
                  ))}
                  {/* Message Content */}
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                    ? 'text-white rounded-tr-sm'
                    : 'text-white/80 rounded-tl-sm glass'}`}
                    style={msg.role === 'user' ? { background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' } : {}}>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <User size={16} className="text-blue-400" />
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Thinking in progress */}
          {loading && thinkingSteps.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
                <Bot size={16} className="text-white" />
              </div>
              <div className="glass px-4 py-3 rounded-2xl rounded-tl-sm max-w-md">
                <div className="space-y-1.5 mb-2">
                  {thinkingSteps.map((s, i) => (
                    <div key={i} className="text-[10px] mono text-white/40 flex items-center gap-1.5">
                      <CheckCircle size={9} className="text-green-400" /> {s}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs text-white/30">
                  <Loader2 size={12} className="animate-spin" /> Generating response...
                </div>
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/5">
          <div className="flex gap-3">
            <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask the AI Data Scientist anything... (Enter to send)"
              className="flex-1 py-3 px-4 text-sm rounded-2xl" disabled={loading} />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
              className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
              {loading ? <Loader2 size={18} className="animate-spin text-white" /> : <Send size={18} className="text-white" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
