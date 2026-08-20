'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, ChevronRight, Code2, Settings2, GitBranch, Download, RefreshCw } from 'lucide-react';

type Stage = { id: string; label: string; icon: string; color: string; options: Record<string, string[]>; selected: Record<string, string> };

const INITIAL_STAGES: Stage[] = [
  { id: 'ingest', label: 'Data Ingestion', icon: '📥', color: '#3b82f6', options: { source: ['CSV Upload', 'Built-in Dataset', 'SQL Query'], format: ['Pandas DataFrame', 'Polars', 'Spark'] }, selected: { source: 'Built-in Dataset', format: 'Pandas DataFrame' } },
  { id: 'clean', label: 'Preprocessing', icon: '🧹', color: '#10b981', options: { imputation: ['Mean', 'Median', 'Mode', 'KNN Imputer', 'Drop rows'], outliers: ['IQR Cap', 'Z-Score Cap', 'Isolation Forest', 'None'], duplicates: ['Remove', 'Keep'] }, selected: { imputation: 'Median', outliers: 'IQR Cap', duplicates: 'Remove' } },
  { id: 'feat', label: 'Feature Engineering', icon: '⚙️', color: '#8b5cf6', options: { encoding: ['OneHotEncoder', 'LabelEncoder', 'TargetEncoder', 'OrdinalEncoder'], selection: ['Mutual Info', 'RFE', 'LASSO', 'Variance Threshold', 'None'], creation: ['Polynomial', 'Interaction Terms', 'None'] }, selected: { encoding: 'OneHotEncoder', selection: 'Mutual Info', creation: 'None' } },
  { id: 'scale', label: 'Scaling', icon: '📏', color: '#f59e0b', options: { scaler: ['StandardScaler', 'MinMaxScaler', 'RobustScaler', 'MaxAbsScaler', 'None'] }, selected: { scaler: 'StandardScaler' } },
  { id: 'model', label: 'Model', icon: '🧠', color: '#ef4444', options: { algorithm: ['XGBoost', 'LightGBM', 'Random Forest', 'Logistic Regression', 'Neural Network', 'SVM'], task: ['Classification', 'Regression', 'Clustering'] }, selected: { algorithm: 'XGBoost', task: 'Classification' } },
  { id: 'eval', label: 'Evaluation', icon: '📊', color: '#06b6d4', options: { cv: ['5-Fold CV', '10-Fold CV', 'StratifiedKFold', 'TimeSeriesSplit'], metrics: ['Accuracy + F1 + AUC', 'RMSE + R²', 'Precision + Recall'] }, selected: { cv: '5-Fold CV', metrics: 'Accuracy + F1 + AUC' } },
];

function generateCode(stages: Stage[]) {
  const ingest = stages[0].selected;
  const clean = stages[1].selected;
  const feat = stages[2].selected;
  const scale = stages[3].selected;
  const model = stages[4].selected;
  const evalS = stages[5].selected;

  const modelMap: Record<string, string> = {
    'XGBoost': 'XGBClassifier(n_estimators=300, max_depth=6, learning_rate=0.05, subsample=0.8)',
    'LightGBM': 'LGBMClassifier(n_estimators=300, num_leaves=31, learning_rate=0.05)',
    'Random Forest': 'RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42)',
    'Logistic Regression': 'LogisticRegression(C=1.0, max_iter=1000, random_state=42)',
    'Neural Network': 'MLPClassifier(hidden_layer_sizes=(128,64,32), max_iter=500, random_state=42)',
    'SVM': 'SVC(C=1.0, kernel="rbf", probability=True, random_state=42)',
  };
  const scalerMap: Record<string, string> = { 'StandardScaler': 'StandardScaler()', 'MinMaxScaler': 'MinMaxScaler()', 'RobustScaler': 'RobustScaler()', 'MaxAbsScaler': 'MaxAbsScaler()', 'None': 'None' };
  const encMap: Record<string, string> = { 'OneHotEncoder': 'OneHotEncoder(handle_unknown="ignore", sparse_output=False)', 'LabelEncoder': 'LabelEncoder()', 'TargetEncoder': 'TargetEncoder()', 'OrdinalEncoder': 'OrdinalEncoder()' };

  return `import pandas as pd
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import ${scale.scaler !== 'None' ? scale.scaler + ', ' : ''}${feat.encoding}
from sklearn.impute import SimpleImputer${clean.imputation === 'KNN Imputer' ? ', KNNImputer' : ''}
from sklearn.feature_selection import SelectKBest, mutual_info_classif
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.metrics import make_scorer, f1_score, roc_auc_score
${model.algorithm.includes('XGB') ? 'from xgboost import XGBClassifier' : ''}
${model.algorithm.includes('LightGBM') ? 'from lightgbm import LGBMClassifier' : ''}
${model.algorithm.includes('Random') ? 'from sklearn.ensemble import RandomForestClassifier' : ''}
${model.algorithm.includes('Logistic') ? 'from sklearn.linear_model import LogisticRegression' : ''}
${model.algorithm.includes('Neural') ? 'from sklearn.neural_network import MLPClassifier' : ''}
${model.algorithm.includes('SVM') ? 'from sklearn.svm import SVC' : ''}

# ── 1. Load Data ──────────────────────────────────────────
df = pd.read_csv("heart_disease.csv")
X = df.drop("target", axis=1)
y = df["target"]

num_cols = X.select_dtypes(include=[np.number]).columns.tolist()
cat_cols = X.select_dtypes(include=["object"]).columns.tolist()

# ── 2. Preprocessing ──────────────────────────────────────
num_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="${clean.imputation.toLowerCase().split(' ')[0]}")),${scale.scaler !== 'None' ? `
    ("scaler", ${scalerMap[scale.scaler]}),` : ''}
])

cat_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", ${encMap[feat.encoding]}),
])

preprocessor = ColumnTransformer([
    ("num", num_pipeline, num_cols),
    ("cat", cat_pipeline, cat_cols),
])

# ── 3. Feature Selection ──────────────────────────────────
${feat.selection !== 'None' ? `selector = SelectKBest(score_func=mutual_info_classif, k=10)` : '# No feature selection'}

# ── 4. Model ──────────────────────────────────────────────
model = ${modelMap[model.algorithm] || modelMap['XGBoost']}

# ── 5. Full Pipeline ──────────────────────────────────────
steps = [("preprocessor", preprocessor),${feat.selection !== 'None' ? '\n    ("selector", selector),' : ''}
    ("model", model)]

pipeline = Pipeline(steps)

# ── 6. Cross-Validation Evaluation ───────────────────────
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scoring = {
    "accuracy": "accuracy",
    "f1": make_scorer(f1_score, average="weighted"),
    "roc_auc": "roc_auc",
}

results = cross_validate(pipeline, X, y, cv=cv, scoring=scoring, return_train_score=True)

print(f"✓ Accuracy:  {results['test_accuracy'].mean():.4f} ± {results['test_accuracy'].std():.4f}")
print(f"✓ F1 Score:  {results['test_f1'].mean():.4f} ± {results['test_f1'].std():.4f}")
print(f"✓ ROC AUC:   {results['test_roc_auc'].mean():.4f} ± {results['test_roc_auc'].std():.4f}")

# ── 7. Fit Final Model ────────────────────────────────────
pipeline.fit(X, y)
print("✓ Pipeline trained and ready for deployment!")`;
}

export default function PipelinePage() {
  const [stages, setStages] = useState<Stage[]>(INITIAL_STAGES);
  const [activeStage, setActiveStage] = useState('clean');
  const [copied, setCopied] = useState(false);

  const code = generateCode(stages);
  const active = stages.find(s => s.id === activeStage)!;

  function updateOption(stageId: string, key: string, val: string) {
    setStages(prev => prev.map(s => s.id === stageId ? { ...s, selected: { ...s.selected, [key]: val } } : s));
  }

  function copyCode() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#060b18] p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Visual Pipeline Builder</h1>
          <p className="text-white/50">Drag, configure and auto-generate production scikit-learn pipeline code</p>
        </div>
        <div className="flex gap-3">
          <button onClick={copyCode} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${copied ? 'bg-green-500/20 border border-green-500/30 text-green-400' : 'bg-blue-500/20 border border-blue-500/30 text-blue-400 hover:bg-blue-500/30'}`}>
            <Download size={14} /> {copied ? 'Copied!' : 'Export Code'}
          </button>
        </div>
      </div>

      {/* Pipeline Flow */}
      <div className="glass p-6 rounded-2xl mb-6">
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {stages.map((stage, i) => (
            <div key={stage.id} className="flex items-center flex-shrink-0">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                onClick={() => setActiveStage(stage.id)}
                className={`flex flex-col items-center gap-2 px-4 py-3 rounded-xl cursor-pointer transition-all border-2 min-w-[110px] ${activeStage === stage.id ? 'border-current' : 'border-transparent hover:bg-white/5'}`}
                style={activeStage === stage.id ? { borderColor: stage.color, background: `${stage.color}15` } : {}}>
                <div className="text-2xl">{stage.icon}</div>
                <div className="text-xs font-semibold text-white/80 text-center leading-tight">{stage.label}</div>
                <div className="text-[9px] font-mono text-white/30">{Object.values(stage.selected)[0]}</div>
              </motion.div>
              {i < stages.length - 1 && <ChevronRight size={16} className="text-white/20 mx-1 flex-shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Stage Config */}
        <div className="glass p-5 rounded-2xl">
          <div className="flex items-center gap-3 mb-5">
            <div className="text-2xl">{active.icon}</div>
            <div>
              <div className="font-bold text-white">{active.label}</div>
              <div className="text-xs text-white/40">Configure this pipeline stage</div>
            </div>
          </div>
          <div className="space-y-4">
            {Object.entries(active.options).map(([key, vals]) => (
              <div key={key}>
                <label className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2 block capitalize">{key}</label>
                <div className="flex flex-wrap gap-2">
                  {vals.map(v => (
                    <button key={v} onClick={() => updateOption(activeStage, key, v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${active.selected[key] === v ? 'text-white font-semibold' : 'bg-white/5 text-white/40 hover:text-white/70 hover:bg-white/8'}`}
                      style={active.selected[key] === v ? { background: `${active.color}25`, border: `1px solid ${active.color}50`, color: active.color } : {}}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Stage Summary */}
          <div className="mt-5 p-3 rounded-xl" style={{ background: `${active.color}08`, border: `1px solid ${active.color}15` }}>
            <div className="text-xs font-semibold mb-2" style={{ color: active.color }}>Current Config</div>
            {Object.entries(active.selected).map(([k, v]) => (
              <div key={k} className="flex justify-between text-xs py-0.5">
                <span className="text-white/40 capitalize">{k}</span>
                <span className="font-mono text-white/70">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Code Preview */}
        <div className="glass p-5 rounded-2xl flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Code2 size={15} className="text-blue-400" />
              <span className="text-sm font-semibold text-white/80">Generated Pipeline Code</span>
            </div>
            <div className="flex gap-2">
              <span className="badge text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20">Python 3.10+</span>
              <span className="badge text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20">scikit-learn</span>
            </div>
          </div>
          <div className="flex-1 rounded-xl overflow-auto" style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.06)' }}>
            <pre className="p-4 text-xs mono text-green-300 leading-relaxed whitespace-pre overflow-x-auto">
              {code.split('\n').map((line, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-white/20 select-none w-6 text-right flex-shrink-0">{i + 1}</span>
                  <span className={line.startsWith('#') ? 'text-white/30' : line.startsWith('from') || line.startsWith('import') ? 'text-blue-300' : line.includes('=') && !line.includes('==') ? 'text-yellow-200' : 'text-green-300'}>
                    {line}
                  </span>
                </div>
              ))}
            </pre>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-white/30">
            <RefreshCw size={10} className="animate-spin" style={{ animationDuration: '3s' }} />
            Auto-updates as you configure stages
          </div>
        </div>
      </div>
    </div>
  );
}
