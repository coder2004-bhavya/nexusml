'use client';

import './globals.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Home, Database, BarChart2, GitBranch, Cpu, FlaskConical,
  Target, Code2, Activity, Rocket, Bot, Brain, Zap
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: Home, href: '/' },
  { label: 'Data Hub', icon: Database, href: '/dataset' },
  { label: 'AutoEDA', icon: BarChart2, href: '/eda' },
  { label: 'Pipeline', icon: GitBranch, href: '/pipeline' },
  { label: 'AutoML Train', icon: Cpu, href: '/train' },
  { label: 'Experiments', icon: FlaskConical, href: '/experiments' },
  { label: 'Evaluation', icon: Target, href: '/evaluate' },
  { label: 'SQL Analytics', icon: Code2, href: '/sql' },
  { label: 'MLOps', icon: Activity, href: '/mlops' },
  { label: 'Deploy', icon: Rocket, href: '/deploy' },
  { label: 'AI Agent', icon: Bot, href: '/agent' },
];

function Sidebar() {
  const pathname = usePathname();
  return (
    <div
      className="fixed left-0 top-0 h-screen w-64 z-50 flex flex-col"
      style={{
        background: 'rgba(6,11,24,0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)' }}
        >
          <Brain size={18} color="white" />
        </div>
        <div>
          <span
            className="font-bold text-xl tracking-tight"
            style={{
              background: 'linear-gradient(135deg,#3b82f6,#06b6d4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            NexusML
          </span>
          <div className="flex items-center gap-1 mt-0.5">
            <Zap size={9} color="#f59e0b" />
            <span className="text-[10px] text-amber-400 font-semibold tracking-wider">ENTERPRISE</span>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                  isActive ? 'nav-active' : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <item.icon size={17} className={isActive ? 'text-blue-400' : ''} />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeDot"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom badge */}
      <div className="px-6 py-4 border-t border-white/5">
        <div
          className="flex items-center justify-between px-3 py-2 rounded-xl"
          style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}
        >
          <div>
            <div className="text-xs font-bold text-blue-400">v2.0 Pro</div>
            <div className="text-[10px] text-white/30 mt-0.5">Build 2026.08</div>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] text-green-400 font-semibold">LIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>NexusML — Enterprise AutoML Platform</title>
        <meta name="description" content="Enterprise AutoML & MLOps Platform" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-grid min-h-screen" style={{ background: '#060b18', color: '#f1f5f9', fontFamily: "'Inter', sans-serif" }}>
        <Sidebar />
        <main className="ml-64 min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
