'use client';

import React, { useState, useEffect } from 'react';
import { BlogPost } from '@/lib/blogs';
import BlogPreviewModal from './BlogPreviewModal';
import { X, Globe, Link2, ExternalLink, Rocket, Sparkles, Eye, CheckCircle2 } from 'lucide-react';

interface PublishModalProps {
  blog: BlogPost | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmPublish: (params: { id: string; publishedDomain: string; targetDomain: string; publishPath: string; slug: string; publishedUrl: string }) => Promise<void>;
}

const DEFAULT_PATH_OPTIONS = ['/blog', '/news', '/resources', '/custom'];

const FALLBACK_DOMAINS = [
  'https://hutechlabs.com/',
  'https://jhumjhumfoods.com/',
  'https://sahajhr.in/',
  'https://koraputcoffees.in/',
  'https://company1.ai/',
  'https://company.com/',
  'https://company2.com/',
];

export default function PublishModal({
  blog,
  isOpen,
  onClose,
  onConfirmPublish,
}: PublishModalProps) {
  const [domainOptions, setDomainOptions] = useState<string[]>(FALLBACK_DOMAINS);
  const [domain, setDomain] = useState('https://hutechlabs.com/');
  const [pathSelection, setPathSelection] = useState('/blog');
  const [customPath, setCustomPath] = useState('/insights');
  const [slug, setSlug] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    async function loadDomains() {
      try {
        const res = await fetch('/api/domains');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setDomainOptions(data.map((d: { domain: string }) => d.domain));
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    if (isOpen) {
      loadDomains();
    }
  }, [isOpen]);

  useEffect(() => {
    if (blog) {
      setDomain(blog.publishedDomain || blog.selectedDomain || blog.targetDomain || domainOptions[0] || FALLBACK_DOMAINS[0]);
      setPathSelection(blog.publishPath || DEFAULT_PATH_OPTIONS[0]);
      setSlug(blog.slug);
    }
  }, [blog]);

  if (!isOpen || !blog) return null;

  const activePath = pathSelection === '/custom' ? customPath : pathSelection;
  const cleanDomain = domain.endsWith('/') ? domain.slice(0, -1) : domain;
  const cleanPath = activePath.startsWith('/') ? activePath : `/${activePath}`;
  const fullUrl = `${cleanDomain}${cleanPath}/${slug}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    try {
      await onConfirmPublish({
        id: blog.id,
        publishedDomain: domain,
        targetDomain: domain,
        publishPath: activePath,
        slug,
        publishedUrl: fullUrl,
      });
      onClose();
    } finally {
      setIsPublishing(false);
    }
  };

  const previewBlogObject: BlogPost = {
    ...blog,
    slug,
    publishedDomain: domain,
    targetDomain: domain,
    publishPath: activePath,
    publishedUrl: fullUrl,
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md animate-in fade-in duration-200">
        <div className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/10 bg-slate-900 shadow-2xl shadow-black/80">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/60 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
                <Rocket className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">Publish Wizard & Target Routing</h2>
                <p className="text-xs text-slate-400">Select target domain, configure URL path, and preview before publishing.</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl border border-white/10 p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-indigo-300 flex items-start gap-3">
              <Sparkles className="h-5 w-5 shrink-0 mt-0.5 text-indigo-400" />
              <div className="text-sm">
                <p className="font-semibold text-white">Publishing Target: {blog.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">Select target customer domain to deploy this story.</p>
              </div>
            </div>

            {/* 1. Domain Selector Radio Cards */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-indigo-400" />
                1. Domain Selector (Loaded Dynamically from Domains Page)
              </label>
              <div className="grid gap-2 sm:grid-cols-2 max-h-44 overflow-y-auto pr-1">
                {domainOptions.map((d) => {
                  const isSelected = domain === d;
                  return (
                    <div
                      key={d}
                      onClick={() => setDomain(d)}
                      className={`cursor-pointer rounded-2xl border p-3 text-xs font-mono transition flex items-center justify-between ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-600/20 text-white font-bold shadow-md shadow-indigo-600/20'
                          : 'border-white/10 bg-slate-950 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${isSelected ? 'bg-indigo-400' : 'bg-slate-700'}`} />
                        <span className="truncate">{d}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* 2. Path Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Link2 className="h-3.5 w-3.5 text-indigo-400" />
                  2. Publish Path Selector
                </label>
                <select
                  value={pathSelection}
                  onChange={(e) => setPathSelection(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white font-mono outline-none focus:border-indigo-500 transition"
                >
                  {DEFAULT_PATH_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p === '/custom' ? 'Custom Path...' : p}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Slug Editor */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  3. URL Slug Editor
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm font-mono text-emerald-400 outline-none focus:border-indigo-500"
                  placeholder="e.g. payroll-automation"
                />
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

            {/* 4. Real-time Live URL Preview */}
            <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                4. Live Dynamic URL Preview
              </span>
              <div className="flex items-center justify-between gap-2 bg-slate-900/90 rounded-xl px-4 py-3 border border-white/5">
                <span className="text-sm font-mono text-emerald-400 truncate">{fullUrl}</span>
                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-indigo-300 transition shrink-0"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* 5. Preview Step & Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 px-5 py-3 text-sm font-semibold text-indigo-300 transition"
              >
                <Eye className="h-4 w-4" />
                Preview Step Before Publishing
              </button>

              <div className="flex items-center gap-3">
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
                  className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {isPublishing ? 'Publishing...' : 'Publish Blog Now'}
                  <Rocket className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <BlogPreviewModal
        blog={previewBlogObject}
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
      />
    </>
  );
}
