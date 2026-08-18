'use client';

import React from 'react';
import { AlertTriangle, Trash2, X, ExternalLink } from 'lucide-react';
import type { BlogPost } from '@/lib/blogs';

interface DeleteConfirmModalProps {
  blog: BlogPost | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: (blog: BlogPost) => Promise<void>;
  isDeleting?: boolean;
}

export default function DeleteConfirmModal({
  blog,
  isOpen,
  onClose,
  onConfirmDelete,
  isDeleting = false,
}: DeleteConfirmModalProps) {
  if (!isOpen || !blog) return null;

  const targetDomain = blog.publishedDomain || blog.selectedDomain || blog.targetDomain || 'hutechlabs.com';
  const publishPath = blog.publishPath || '/blog';
  const cleanPath = publishPath.startsWith('/') ? publishPath : `/${publishPath}`;
  const liveUrl = `https://${targetDomain}${cleanPath}/${blog.slug}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-rose-500/30 bg-slate-900 p-7 shadow-2xl space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isDeleting}
          className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white transition disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header Icon */}
        <div className="flex items-center gap-4">
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Delete Published Blog?</h3>
            <p className="text-xs text-rose-300 font-semibold mt-0.5">Synchronization Warning</p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">
          <p className="leading-relaxed">
            This blog is currently published to:
          </p>

          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400 underline underline-offset-4 hover:text-emerald-300 break-all"
          >
            {liveUrl}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>

          <p className="text-xs text-slate-400 border-t border-white/10 pt-3">
            Deleting it will remove it from the tenant website.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-2xl border border-white/10 bg-slate-800 hover:bg-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(blog)}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 hover:bg-rose-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-600/30 transition disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Deleting & Unpublishing...' : 'Delete & Unpublish'}
          </button>
        </div>
      </div>
    </div>
  );
}
