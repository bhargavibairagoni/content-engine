'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthContext';
import {
  LayoutDashboard,
  PenTool,
  FileText,
  FileEdit,
  Clock,
  Globe,
  Settings,
  Cpu,
  ExternalLink,
  Share2,
} from 'lucide-react';

interface SidebarProps {
  counts?: {
    total?: number;
    drafts?: number;
    pending?: number;
    published?: number;
  };
}

export default function Sidebar({ counts = {} }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const isAdmin = user?.role === 'Admin';

  const allNavItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard, role: 'all' },
    { label: 'Create Content', href: '/create', icon: PenTool, role: 'all' },
    { label: 'Blogs Repository', href: '/blogs', icon: FileText, count: counts.total, role: 'all' },
    { label: 'Drafts Queue', href: '/drafts', icon: FileEdit, count: counts.drafts, role: 'all' },
    {
      label: 'Pending Approval',
      href: '/pending',
      icon: Clock,
      count: counts.pending,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      role: 'admin',
    },
    {
      label: 'Published Hub',
      href: '/published',
      icon: Globe,
      count: counts.published,
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      role: 'admin',
    },
    { label: 'Domain Management', href: '/domains', icon: Share2, role: 'admin' },
    { label: 'Settings', href: '/settings', icon: Settings, role: 'admin' },
  ];

  const visibleNavItems = allNavItems.filter((item) => item.role === 'all' || (item.role === 'admin' && isAdmin));

  return (
    <aside className="w-72 shrink-0 border-r border-white/10 bg-slate-950 flex flex-col justify-between min-h-screen p-5">
      <div className="space-y-6">
        {/* Logo / Brand Banner */}
        <div className="space-y-2 px-2">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-indigo-500/40 bg-indigo-600/20 p-2.5 text-indigo-400 shadow-lg shadow-indigo-500/20">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Content Engine</h1>
              <p className="text-xs text-indigo-300/80 font-mono">Multi-Tenant CMS Engine</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-300 w-full justify-center">
            {user?.role === 'Admin' ? 'Admin / Editor Mode' : 'Writer Studio Mode'}
          </div>
        </div>

        <hr className="border-white/10" />

        {/* Navigation Links */}
        <nav className="space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`group flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                      item.badgeColor || (isActive ? 'bg-white/20 text-white border-white/30' : 'bg-slate-900 text-slate-300 border-white/10')
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Tenant Link */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Tenant Site</p>
          <a
            href="http://localhost:3002/blog"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition"
          >
            <span>Public Tenant Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </aside>
  );
}
