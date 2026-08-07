'use client';

import React, { useState } from 'react';
import { BlogPost } from '@/lib/blogs';
import { X, AlertCircle, MessageSquare } from 'lucide-react';

interface RejectModalProps {
  blog: BlogPost | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmReject: (id: string, comment: string) => Promise<void>;
}

export default function RejectModal({
  blog,
  isOpen,
  onClose,
  onConfirmReject,
}: RejectModalProps) {
  if (!isOpen || !blog) return null;

  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      await onConfirmReject(blog.id, comment.trim());
      setComment('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-rose-500/20 bg-slate-900 shadow-2xl shadow-rose-950/40">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-400">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Reject Blog Draft</h2>
              <p className="text-xs text-slate-400">Provide actionable review feedback to the Content Writer.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Article Title</p>
            <p className="text-sm font-semibold text-white truncate">{blog.title}</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <MessageSquare className="h-3.5 w-3.5 text-rose-400" />
              Rejection Feedback / Required Edits
            </label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g. Please add technical code examples for section 2 and double-check reading time..."
              className="w-full rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm text-white outline-none focus:border-rose-500 transition placeholder:text-slate-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !comment.trim()}
              className="rounded-2xl bg-rose-600 hover:bg-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Return to Writer with Comments'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
