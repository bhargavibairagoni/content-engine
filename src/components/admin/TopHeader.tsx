'use client';

import React from 'react';
import { useUserRole } from './UserRoleContext';
import { Search, UserCheck, ShieldCheck, PenTool } from 'lucide-react';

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
  const { currentUser, setRoleType } = useUserRole();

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

        {/* Dummy User Role Switcher for Demo */}
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/90 p-1.5 shadow-inner">
          <button
            onClick={() => setRoleType('writer')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              currentUser.roleType === 'writer'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            Writer Mode
          </button>
          <button
            onClick={() => setRoleType('admin')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              currentUser.roleType === 'admin'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Mode
          </button>
        </div>

        {/* User Persona Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-white/10">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="h-9 w-9 rounded-full object-cover border border-white/20"
          />
          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-white leading-tight">{currentUser.name}</p>
            <p className="text-[11px] text-slate-400 leading-tight">{currentUser.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
