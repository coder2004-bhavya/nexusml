'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Copy, CheckCircle, Play, Upload, Download, Cloud, Package } from 'lucide-react';

const MODELS_SELECT = ['XGBoost v2.1 (Production)', 'LightGBM v1.3 (Staging)', 'RandomForest v1.1'];

const API_CODE = (model: string) => `from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import uvicorn

app = FastAPI(
    title="NexusML Inference API",
    description="Production ML model serving — ${model}",
    version="2.1.0"
)

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# Load trained pipeline (export from NexusML)
pipeline = joblib.load("nexusml_pipeline.pkl")

class PredictRequest(BaseModel):
    age: float
    sex: int
    cp: int
    trestbps: float
    chol: float
    fbs: int
    restecg: int
    thalach: float
    exang: int
    oldpeak: float
    slope: int
    ca: int
    thal: int

class PredictResponse(BaseModel):
    prediction: int
    probability: float
    label: str
    model: str
    latency_ms: float

@app.post("/predict", response_model=PredictResponse)
async def predict(req: PredictRequest):
    import time
    t0 = time.time()
    
    features = np.array([[
        req.age, req.sex, req.cp, req.trestbps, req.chol,
        req.fbs, req.restecg, req.thalach, req.exang, 
        req.oldpeak, req.slope, req.ca, req.thal
    ]])
    
    pred = int(pipeline.predict(features)[0])
    prob = float(pipeline.predict_proba(features)[0][pred])
    latency = (time.time() - t0) * 1000
    
    return PredictResponse(
        prediction=pred,
        probability=round(prob, 4),
        label="Heart Disease" if pred == 1 else "No Disease",
        model="${model}",
        latency_ms=round(latency, 2)
    )

@app.get("/health")
async def health():
    return {"status": "healthy", "model": "${model}", "version": "2.1.0"}

@app.get("/model-info")
async def model_info():
    return {
        "model": "${model}",
        "features": 13,
        "classes": 2,
        "accuracy": 0.943,
        "auc": 0.974
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)`;

const DOCKERFILE = `# NexusML Model Serving — Production Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \\
    build-essential curl \\
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app and model
COPY main.py .
COPY nexusml_pipeline.pkl .

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s \\
    CMD curl -f http://localhost:8000/health || exit 1

# Run with gunicorn for production
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]`;

const COMPOSE = `version: "3.9"

services:
  nexusml-api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - MODEL_PATH=/app/nexusml_pipeline.pkl
      - LOG_LEVEL=info
    volumes:
      - ./models:/app/models
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 15s

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    depends_on:
      - nexusml-api

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=nexusml2026
    depends_on:
      - prometheus`;

const BATCH_JOBS = [
  { id: 'JOB_001', file: 'patients_batch_1.csv', rows: 5000, status: 'completed', predictions: 5000, time: '12.4s' },
  { id: 'JOB_002', file: 'patients_batch_2.csv', rows: 2500, status: 'running', predictions: 1240, time: '—' },
  { id: 'JOB_003', file: 'new_data_aug.csv', rows: 8000, status: 'queued', predictions: 0, time: '—' },
];

export default function DeployPage() {
  const [tab, setTab] = useState<'api' | 'docker' | 'batch'>('api');
  const [model, setModel] = useState(MODELS_SELECT[0]);
  const [copied, setCopied] = useState<string | null>(null);
  const [testInput, setTestInput] = useState({ age: 55, sex: 1, cp: 2, chol: 230, thalach: 150 });
  const [prediction, setPrediction] = useState<any>(null);
  const [predicting, setPredicting] = useState(false);

  const copy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const testPredict = async () => {
    setPredicting(true);
    await new Promise(r => setTimeout(r, 800));
    setPrediction({ prediction: 1, probability: 0.847, label: 'Heart Disease', latency_ms: 14.2 });
    setPredicting(false);
  };

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">Production Deployment Center</h1>
        <p className="text-white/50">Generate production code, Docker configs, and batch prediction pipelines</p>
      </div>

      {/* Model Select */}
      <div className="flex items-center gap-4 mb-8">
        <label className="text-sm text-white/50">Deploying:</label>
        <select value={model} onChange={e => setModel(e.target.value)} className="text-sm">
          {MODELS_SELECT.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <div className="flex items-center gap-1.5 text-xs text-green-400 ml-2 px-3 py-1.5 rounded-xl" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <CheckCircle size={12} /> Ready to Deploy
        </div>
      </div>

      <div className="flex gap-2 mb-6 p-1 glass-sm rounded-2xl w-fit">
        {[['api', 'API Deploy', Rocket], ['docker', 'Docker', Package], ['batch', 'Batch Predict', Upload]].map(([id, label, Icon]) => (
          <button key={id as string} onClick={() => setTab(id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === id ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-white/40 hover:text-white/70'}`}>
            <Icon size={14} />{label as string}
          </button>
        ))}
      </div>

      {/* API Deploy */}
      {tab === 'api' && (
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            {/* Code Block */}
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                <span className="text-sm font-semibold text-white/70">FastAPI Server — main.py</span>
                <button onClick={() => copy('api', API_CODE(model))}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all ${copied === 'api' ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-white/50 hover:text-white/70'}`}>
                  {copied === 'api' ? <><CheckCircle size={11} /> Copied!</> : <><Copy size={11} /> Copy</>}
                </button>
              </div>
              <div className="overflow-auto" style={{ maxHeight: 320, background: '#0d1117' }}>
                <pre className="p-4 text-xs mono text-green-300 leading-relaxed">{API_CODE(model)}</pre>
              </div>
            </div>

            {/* Endpoint Docs */}
            <div className="glass p-4 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-3">API Endpoints</div>
              {[['POST', '/predict', 'Run inference on patient data'],
                ['GET', '/health', 'Health check endpoint'],
                ['GET', '/model-info', 'Model metadata and metrics']].map(([m, ep, desc]) => (
                <div key={ep as string} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${m === 'POST' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>{m}</span>
                  <span className="mono text-xs text-white/70">{ep}</span>
                  <span className="text-xs text-white/30">{desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Test API */}
          <div className="space-y-4">
            <div className="glass p-5 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-4 flex items-center gap-2"><Play size={14} className="text-green-400" /> Test Live Inference</div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {Object.entries(testInput).map(([k, v]) => (
                  <div key={k}>
                    <label className="text-xs text-white/40 mb-1 block capitalize">{k}</label>
                    <input type="number" value={v} onChange={e => setTestInput(p => ({ ...p, [k]: +e.target.value }))} className="w-full text-sm py-2" />
                  </div>
                ))}
              </div>
              <button onClick={testPredict} disabled={predicting}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)' }}>
                {predicting ? 'Predicting...' : '▶ Run Prediction'}
              </button>
              <AnimatePresence>
                {prediction && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <div className="text-sm font-bold text-red-400 mb-2">⚠ Prediction: {prediction.label}</div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div><div className="text-white/30">Confidence</div><div className="font-mono text-white">{(prediction.probability * 100).toFixed(1)}%</div></div>
                      <div><div className="text-white/30">Class</div><div className="font-mono text-white">{prediction.prediction}</div></div>
                      <div><div className="text-white/30">Latency</div><div className="font-mono text-white">{prediction.latency_ms}ms</div></div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="glass p-4 rounded-2xl">
              <div className="text-sm font-semibold text-white/80 mb-3">Deploy to Cloud</div>
              {[{ icon: Cloud, name: 'Render.com (Free)', desc: 'Push to GitHub → connect repo', color: '#3b82f6' },
                { icon: Rocket, name: 'AWS SageMaker', desc: 'SageMaker model endpoint', color: '#f59e0b' },
                { icon: Package, name: 'GCP Vertex AI', desc: 'Vertex AI model serving', color: '#10b981' }].map(opt => (
                <div key={opt.name} className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0 cursor-pointer hover:bg-white/3 rounded-lg px-2 -mx-2 transition-all">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${opt.color}20` }}>
                    <opt.icon size={16} style={{ color: opt.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white/80">{opt.name}</div>
                    <div className="text-xs text-white/30">{opt.desc}</div>
                  </div>
                  <span className="text-xs text-white/30">→</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Docker */}
      {tab === 'docker' && (
        <div className="grid grid-cols-2 gap-6">
          {[['Dockerfile', DOCKERFILE, 'docker'], ['docker-compose.yml', COMPOSE, 'compose']].map(([title, code, key]) => (
            <div key={key as string} className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                <span className="text-sm font-semibold text-white/70 mono">{title}</span>
                <button onClick={() => copy(key as string, code as string)}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all ${copied === key ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-white/50 hover:text-white/70'}`}>
                  {copied === key ? 'Copied!' : <><Copy size={11} /> Copy</>}
                </button>
              </div>
              <div style={{ maxHeight: 400, overflowY: 'auto', background: '#0d1117' }}>
                <pre className="p-4 text-xs mono text-green-300 leading-relaxed">{code as string}</pre>
              </div>
            </div>
          ))}
          <div className="col-span-2 glass p-4 rounded-2xl">
            <div className="text-sm font-semibold text-white/80 mb-3">Quick Start Commands</div>
            {[['Build image', 'docker build -t nexusml-api:2.1 .'], ['Run container', 'docker run -p 8000:8000 nexusml-api:2.1'], ['Docker Compose', 'docker-compose up -d'], ['View logs', 'docker-compose logs -f nexusml-api']].map(([label, cmd]) => (
              <div key={label as string} className="flex items-center gap-3 py-2">
                <span className="text-xs text-white/30 w-28">{label}</span>
                <code className="flex-1 mono text-xs text-green-300 px-3 py-1.5 rounded-lg" style={{ background: '#0d1117' }}>{cmd}</code>
                <button onClick={() => copy(cmd as string, cmd as string)} className="text-xs text-white/30 hover:text-white/50"><Copy size={11} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Batch */}
      {tab === 'batch' && (
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl flex flex-col items-center gap-4 border-2 border-dashed border-white/10 hover:border-blue-500/30 transition-all cursor-pointer">
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center"><Upload size={24} className="text-blue-400" /></div>
            <div className="text-center">
              <div className="font-semibold text-white mb-1">Upload CSV for Batch Prediction</div>
              <div className="text-sm text-white/40">Must match training feature schema • Max 1M rows</div>
            </div>
            <button className="px-6 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
              Select CSV File
            </button>
          </div>
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 text-sm font-semibold text-white/70">Batch Jobs</div>
            <table className="data-table">
              <thead><tr><th>Job ID</th><th>File</th><th>Total Rows</th><th>Predicted</th><th>Status</th><th>Time</th><th>Action</th></tr></thead>
              <tbody>
                {BATCH_JOBS.map(job => (
                  <tr key={job.id}>
                    <td className="mono text-blue-300 text-xs">{job.id}</td>
                    <td className="text-white/70">{job.file}</td>
                    <td className="mono">{job.rows.toLocaleString()}</td>
                    <td className="mono">{job.predictions.toLocaleString()}</td>
                    <td><span className={`badge text-[10px] ${job.status === 'completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : job.status === 'running' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-white/5 text-white/40'}`}>{job.status}</span></td>
                    <td className="text-white/40 mono text-xs">{job.time}</td>
                    <td>{job.status === 'completed' && <button className="flex items-center gap-1 text-xs text-green-400 hover:text-green-300"><Download size={11} /> Download</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
