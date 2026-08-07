'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { Cpu, ShieldCheck, PenTool, Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = login(email, password);
    if (!success) {
      setError('Invalid email or password. Use demo credentials below.');
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    login(demoEmail, demoPass);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6 antialiased font-sans">
      <div className="w-full max-w-md space-y-8">
        {/* Brand Banner */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center rounded-2xl border border-indigo-500/40 bg-indigo-600/20 p-4 text-indigo-400 shadow-xl shadow-indigo-500/20">
            <Cpu className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">AI Content Engine</h1>
          <p className="text-xs text-indigo-300 font-mono uppercase tracking-widest">
            Multi-Tenant Enterprise CMS Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/90 p-8 shadow-2xl backdrop-blur space-y-6">
          <div className="space-y-1 text-center">
            <h2 className="text-xl font-bold text-white">Sign In to Engine Portal</h2>
            <p className="text-xs text-slate-400">Select demo account or enter credentials</p>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-center text-xs font-semibold text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="writer@contentengine.com"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
            >
              Sign In to CMS
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Login Switchers */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center">
              Quick Demo Accounts
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('writer@contentengine.com', 'writer123')}
                className="flex flex-col items-start gap-1 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 p-3.5 text-left transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-xs text-indigo-300">
                  <PenTool className="h-3.5 w-3.5" />
                  Writer Account
                </div>
                <span className="text-[11px] text-slate-400 font-mono">writer@contentengine.com</span>
                <span className="text-[10px] text-slate-500">pass: writer123</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@contentengine.com', 'admin123')}
                className="flex flex-col items-start gap-1 rounded-2xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 p-3.5 text-left transition"
              >
                <div className="flex items-center gap-1.5 font-bold text-xs text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Account
                </div>
                <span className="text-[11px] text-slate-400 font-mono">admin@contentengine.com</span>
                <span className="text-[10px] text-slate-500">pass: admin123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
