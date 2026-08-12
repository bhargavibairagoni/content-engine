'use client';

import React from 'react';
import { BlogPost } from '@/lib/blogs';
import { X, CalendarDays, Clock3, UserRound, Globe, Share2, Sparkles } from 'lucide-react';

interface BlogPreviewModalProps {
  blog: BlogPost | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BlogPreviewModal({ blog, isOpen, onClose }: BlogPreviewModalProps) {
  if (!isOpen || !blog) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 sm:p-6 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex flex-col w-full max-w-5xl h-[90vh] overflow-hidden rounded-[32px] border border-white/10 bg-slate-950 shadow-2xl">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-6 py-4 shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Globe className="h-3.5 w-3.5" />
              Live Tenant Preview Mode
            </span>
            <span className="hidden sm:inline text-xs text-slate-400">
              Simulating: https://{blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com'}{blog.publishPath || '/blog'}/{blog.slug}
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            Close Preview
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scaled Tenant Website Simulator Canvas */}
        <div className="flex-1 overflow-y-auto bg-[linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] p-6 sm:p-10 text-slate-900">
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Tenant Simulated Header Badge */}
            <div className="rounded-2xl border border-indigo-200 bg-white/80 p-3 text-center text-xs font-medium text-indigo-700 shadow-sm flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              This view renders exact production typography and component hierarchy for Hutech Tenant Website.
            </div>

            {/* Article Meta */}
            <div className="space-y-4">
              <p className="text-sm font-bold uppercase tracking-[0.32em] text-indigo-600">
                {blog.category}
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl leading-tight">
                {blog.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span className="inline-flex items-center gap-2 font-medium">
                  <UserRound className="h-4 w-4 text-indigo-600" />
                  {blog.author.name}
                </span>
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-indigo-600" />
                  {blog.publishedAt || 'Not Published Yet (Draft Preview)'}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-indigo-600" />
                  {blog.readTime}
                </span>
              </div>
            </div>

            {/* Hero Image */}
            <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-md">
              <img
                src={blog.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200'}
                alt={blog.title}
                className="h-[320px] w-full object-cover sm:h-[440px]"
              />
            </div>

            {/* Article Content Box */}
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
              <div className="flex items-center justify-between border-b border-slate-200 pb-5 mb-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Share Article</p>
                  <p className="text-sm text-slate-600">Social sharing widgets preview</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="p-2.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600">
                    <Share2 className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div
                className="prose prose-indigo max-w-none text-slate-800 leading-relaxed text-base sm:text-lg space-y-6"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
            </div>

            {/* Author Bio Box */}
            <div className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white shadow-md">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-indigo-400">Written By</p>
              <div className="mt-4 flex items-center gap-4">
                <img
                  src={blog.author.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'}
                  alt={blog.author.name}
                  className="h-14 w-14 rounded-full object-cover border-2 border-indigo-500/40"
                />
                <div>
                  <p className="font-bold text-lg text-white">{blog.author.name}</p>
                  <p className="text-sm text-slate-400">{blog.author.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
