'use client';

import React from 'react';
import { BlogStatus } from '@/lib/blogs';
import { Clock, CheckCircle2, AlertCircle, FileEdit, Globe } from 'lucide-react';

interface StatusBadgeProps {
  status: BlogStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = {
    draft: {
      label: 'Draft',
      bg: 'bg-slate-500/10 border-slate-400/30 text-slate-300',
      icon: FileEdit,
    },
    pending_approval: {
      label: 'Pending Approval',
      bg: 'bg-amber-500/10 border-amber-400/30 text-amber-300 animate-pulse',
      icon: Clock,
    },
    approved: {
      label: 'Approved',
      bg: 'bg-indigo-500/10 border-indigo-400/30 text-indigo-300',
      icon: CheckCircle2,
    },
    rejected: {
      label: 'Rejected',
      bg: 'bg-rose-500/10 border-rose-400/30 text-rose-300',
      icon: AlertCircle,
    },
    published: {
      label: 'Published',
      bg: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300',
      icon: Globe,
    },
  };

  const item = config[status] || config.draft;
  const Icon = item.icon;
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${item.bg} ${padding}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {item.label}
    </span>
  );
}
