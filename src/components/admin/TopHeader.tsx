'use client';

import React from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { Search, LogOut, ShieldCheck, PenTool } from 'lucide-react';

interface TopHeaderProps {
  title: string;
  description?: string;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
}

export default function TopHeader({
  title,
  description,
  onSearchChange,
  searchValue = '',
}: TopHeaderProps) {
  const { user, logout } = useAuth();

  if (!user) return null;

  const isAdmin = user.role === 'Admin';

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur-md px-8 py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">{title}</h1>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {onSearchChange && (
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search content..."
              className="w-48 sm:w-64 rounded-2xl border border-white/10 bg-slate-900/90 pl-10 pr-4 py-2.5 text-xs text-white outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
            />
          </div>
        )}

        {/* Authenticated User Persona Card */}
        <div className="flex items-center gap-3 bg-slate-900/90 border border-white/10 rounded-2xl px-3.5 py-2">
          <img
            src={user.avatar}
            alt={user.name}
            className="h-9 w-9 rounded-full object-cover border border-white/20"
          />
          <div className="text-left">
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold text-white leading-tight">{user.name}</p>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                  isAdmin
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}
              >
                {isAdmin ? <ShieldCheck className="h-3 w-3" /> : <PenTool className="h-3 w-3" />}
                {user.role}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{user.email}</p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title="Sign Out"
          className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2.5 text-xs font-semibold text-rose-300 transition"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
