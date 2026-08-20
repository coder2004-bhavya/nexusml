# 🧠 NexusML — Enterprise AutoML & MLOps Platform

<div align="center">

![NexusML](https://img.shields.io/badge/NexusML-v2.0_Pro-3b82f6?style=for-the-badge&logo=brain&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_14-black?style=for-the-badge&logo=next.js)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css)
![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3_70B-f59e0b?style=for-the-badge)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-black?style=for-the-badge&logo=vercel)

**A fully interactive, browser-based Enterprise AutoML & MLOps platform built with Next.js 14, TypeScript, Framer Motion, Recharts, and Groq AI.**

[Live Demo](#) • [Deploy to Vercel](#deployment) • [Report Bug](#)

</div>

---

## ✨ Features

### 11 Complete Production Pages

| Page | Route | Description |
|------|-------|-------------|
| 🏠 **Dashboard** | `/` | Live stats, pipeline overview, activity feed |
| 📦 **Data Hub** | `/dataset` | 12 built-in datasets, drag-drop upload, AI profiling |
| 📊 **AutoEDA Studio** | `/eda` | Distributions, correlations heatmap, outlier detection, Groq insights |
| 🔧 **Pipeline Builder** | `/pipeline` | Drag-drop stage builder, live Python scikit-learn code gen |
| 🤖 **AutoML Engine** | `/train` | 8 model types, animated training, model leaderboard |
| 🧪 **Experiment Tracker** | `/experiments` | MLflow-style tracker, side-by-side comparison, filtering |
| 🎯 **Evaluation Suite** | `/evaluate` | Confusion matrix, ROC curves, SHAP plots, regression metrics |
| 🗃️ **SQL Analytics** | `/sql` | DuckDB-powered SQL editor, Groq SQL assistant, chart toggle |
| ⚙️ **MLOps Dashboard** | `/mlops` | Model registry, drift detection, CI/CD Kanban, monitoring |
| 🚀 **Deploy Center** | `/deploy` | FastAPI code gen, Docker configs, batch prediction |
| 💬 **AI Data Scientist** | `/agent` | Groq-powered agentic AI with tool-calling & chain-of-thought |

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + custom glassmorphism design system
- **Animations**: Framer Motion
- **Charts**: Recharts (Area, Bar, Line, Scatter, Radar, Pie)
- **AI Agent**: Groq SDK (LLaMA 3.3 70B)
- **Drag & Drop**: @dnd-kit
- **File Upload**: react-dropzone + papaparse

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd nexusml
npm install
```

### 2. Set up Groq API Key

Get a **free** API key from [console.groq.com](https://console.groq.com) — no credit card needed.

```bash
# .env.local
GROQ_API_KEY=gsk_your_groq_key_here
```

### 3. Run Locally

```bash
npm run dev
# Open http://localhost:3000
```

---

## ☁️ Deploy to Vercel (Free)

1. Push to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. Add Environment Variable: `GROQ_API_KEY = gsk_your_key`
4. Click **Deploy** → Done! 🎉

> The app runs 100% client-side except for the Groq AI agent API route. No database needed.

---

## 🎯 Skills Demonstrated

- [x] Machine Learning pipelines (AutoML)
- [x] MLOps (model registry, drift detection, CI/CD, monitoring)
- [x] Data Engineering (EDA, SQL analytics, DuckDB)
- [x] Model Evaluation (confusion matrix, ROC, SHAP, regression)
- [x] Production Deployment (FastAPI, Docker, Kubernetes patterns)
- [x] Agentic AI (tool-calling, chain-of-thought, Groq LLaMA)
- [x] Modern React (Next.js 14 App Router, TypeScript, Hooks)
- [x] Data Visualization (10+ chart types with Recharts)
- [x] Enterprise UI/UX (glassmorphism, Framer Motion animations)

---

## 📁 Project Structure

```
nexusml/
├── app/
│   ├── page.tsx          # Dashboard
│   ├── dataset/          # Data Hub
│   ├── eda/              # AutoEDA Studio
│   ├── pipeline/         # Visual Pipeline Builder
│   ├── train/            # AutoML Training Engine
│   ├── experiments/      # Experiment Tracker
│   ├── evaluate/         # Model Evaluation Suite
│   ├── sql/              # SQL Analytics Explorer
│   ├── mlops/            # MLOps Dashboard
│   ├── deploy/           # Production Deployment
│   ├── agent/            # AI Data Scientist Agent
│   └── api/groq/         # Groq API Route
├── .env.local            # API keys (not committed)
└── vercel.json           # Vercel deployment config
```

---

## 🔑 Getting a Groq API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Sign up for free
3. Go to **API Keys** → Create new key
4. Copy and paste into `.env.local`

The free tier offers **14,400 requests/day** with LLaMA 3.3 70B — more than enough for personal projects.

---

## 📸 Screenshots

> Add screenshots after deploying!

---

*Built with ❤️ using Next.js, Groq AI, and Recharts*
