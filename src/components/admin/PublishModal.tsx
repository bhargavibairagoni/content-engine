'use client';

import React, { useState } from 'react';
import { BlogPost } from '@/lib/blogs';
import { X, Globe, Link2, ExternalLink, Rocket, Sparkles } from 'lucide-react';

interface PublishModalProps {
  blog: BlogPost | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmPublish: (params: { id: string; targetDomain: string; publishPath: string; slug: string }) => Promise<void>;
}

const DOMAIN_OPTIONS = [
  'hutechsolutions.ai',
  'company1.ai',
  'company2.com',
  'company3.org',
];

const PATH_OPTIONS = ['/blog', '/news', '/resources', '/custom'];

export default function PublishModal({
  blog,
  isOpen,
  onClose,
  onConfirmPublish,
}: PublishModalProps) {
  if (!isOpen || !blog) return null;

  const [domain, setDomain] = useState(blog.targetDomain || DOMAIN_OPTIONS[0]);
  const [pathSelection, setPathSelection] = useState(blog.publishPath || PATH_OPTIONS[0]);
  const [customPath, setCustomPath] = useState(blog.publishPath?.startsWith('/custom') ? blog.publishPath : '/insights');
  const [slug, setSlug] = useState(blog.slug);
  const [isPublishing, setIsPublishing] = useState(false);

  const activePath = pathSelection === '/custom' ? customPath : pathSelection;
  const fullUrl = `https://${domain}${activePath.startsWith('/') ? '' : '/'}${activePath}/${slug}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    try {
      await onConfirmPublish({
        id: blog.id,
        targetDomain: domain,
        publishPath: activePath,
        slug,
      });
      onClose();
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/10 bg-slate-900 shadow-2xl shadow-black/80">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/60 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Publish Screen & Routing Configuration</h2>
              <p className="text-xs text-slate-400">Configure public URL routes and target tenant domain for deployment.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-indigo-300 flex items-start gap-3">
            <Sparkles className="h-5 w-5 shrink-0 mt-0.5 text-indigo-400" />
            <div className="text-sm">
              <p className="font-semibold text-white">Publishing Target: {blog.title}</p>
              <p className="text-slate-400 text-xs mt-0.5">This article will be instantly pushed to the target website API and made accessible to site visitors.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Domain Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-indigo-400" />
                Target Domain
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition"
              >
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Path Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 text-indigo-400" />
                Publish Path
              </label>
              <select
                value={pathSelection}
                onChange={(e) => setPathSelection(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500 transition"
              >
                {PATH_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p === '/custom' ? 'Custom Path...' : p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pathSelection === '/custom' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Custom Path Prefix</label>
              <input
                type="text"
                value={customPath}
                onChange={(e) => setCustomPath(e.target.value)}
                placeholder="/insights or /tech"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {/* Slug */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">URL Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
              placeholder="e.g. ai-in-healthcare"
            />
          </div>

          {/* Live URL Preview */}
          <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Live URL Preview</span>
            <div className="flex items-center justify-between gap-2 bg-slate-900/90 rounded-xl px-4 py-3 border border-white/5">
              <span className="text-sm font-mono text-emerald-400 truncate">{fullUrl}</span>
              <a
                href={fullUrl}
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-indigo-300 transition"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPublishing || !slug}
              className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isPublishing ? 'Publishing...' : 'Publish Blog'}
              <Rocket className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
