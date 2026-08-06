'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, CheckCircle2, RefreshCw, Globe, ArrowUpRight, Sparkles, FileText, Rocket, ShieldCheck, Search } from 'lucide-react';
import type { BlogPost } from '@/lib/blogs';
import Layout from '@/components/Layout';
import DashboardShell from '@/components/admin/DashboardShell';

export default function EngineDashboard() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Developer Tools');
  const [excerpt, setExcerpt] = useState('');
  const [contentBody, setContentBody] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      const data = await res.json();
      setBlogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handlePublish = async (id: string, title: string) => {
    setPublishingId(id);
    setNotification(null);

    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (res.ok) {
        setNotification(`Pushed "${title}" to the tenant website.`);
        await fetchBlogs();
      }
    } catch (err) {
      alert('Failed to connect to Content Engine backend');
    } finally {
      setPublishingId(null);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch('/api/blogs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setNotification(`Deleted "${title}" from Content Engine`);
        await fetchBlogs();
      } else {
        const err = await res.json();
        alert('Delete failed: ' + (err?.error || res.statusText));
      }
    } catch (err) {
      alert('Failed to delete article');
    }
  };

  const handleSync = async () => {
    setNotification(null);
    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      if (res.ok) {
        setNotification('Tenant content synced with the latest published articles.');
        await fetchBlogs();
      } else {
        const err = await res.json();
        alert('Sync failed: ' + (err?.error || res.statusText));
      }
    } catch (err) {
      alert('Failed to sync tenant content');
    }
  };

  const publishedCount = blogs.filter((b) => b.status === 'published').length;
  const draftCount = blogs.filter((b) => b.status === 'draft').length;
  const visibleBlogs = blogs.filter((blog) => {
    const matchesSearch = `${blog.title} ${blog.category}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' ? true : blog.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <Layout>
      <DashboardShell title="Content Operations Center" description="Design, review, and publish polished AI-generated articles into the tenant website with enterprise-grade controls.">
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20 backdrop-blur">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-indigo-300">
                <Cpu className="h-4 w-4" />
                Site 1 • Internal CMS
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Centralized AI publishing workflow</h2>
              <p className="mt-4 text-base leading-8 text-slate-300">
                This console supports the demonstration of an AI content engine that generates draft assets, reviews them, and pushes the selected publishing state into the tenant experience.
              </p>
            </div>
            <a href="http://localhost:3002/blog" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-2xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-3 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/20">
              <Globe className="h-4 w-4" />
              Preview tenant site
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {notification ? (
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-emerald-200 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-medium">{notification}</span>
              </div>
              <a href="http://localhost:3002/blog" target="_blank" rel="noreferrer" className="text-sm font-semibold text-emerald-300 underline-offset-4 hover:underline">Open published content →</a>
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Total assets', value: blogs.length, icon: FileText },
            { label: 'Published', value: publishedCount, icon: Rocket },
            { label: 'Draft queue', value: draftCount, icon: ShieldCheck },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-[24px] border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between">
                <span className="text-sm uppercase tracking-[0.28em] text-slate-400">{label}</span>
                <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-2 text-indigo-300"><Icon className="h-4 w-4" /></div>
              </div>
              <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-white">Create and refine content</h3>
                <p className="mt-1 text-sm text-slate-400">Save drafts and prepare polished stories for the tenant’s public experience.</p>
              </div>
              <button onClick={handleSync} className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20">
                Sync tenant
              </button>
            </div>

            <div className="mt-6 grid gap-3">
              <div className="grid gap-3 md:grid-cols-2">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Article title" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" />
                <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" />
                <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short excerpt" className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" />
              </div>
              <textarea value={contentBody} onChange={(e) => setContentBody(e.target.value)} placeholder="Article HTML content" rows={6} className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" />
              <button
                disabled={creating || !title}
                onClick={async () => {
                  setCreating(true);
                  try {
                    const res = await fetch('/api/blogs', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ title, slug, category, excerpt, content: contentBody, status: 'draft' }),
                    });
                    if (res.ok) {
                      setNotification('Article saved to Content Engine as a draft.');
                      setTitle('');
                      setSlug('');
                      setCategory('Developer Tools');
                      setExcerpt('');
                      setContentBody('');
                      await fetchBlogs();
                    } else {
                      const err = await res.json();
                      alert('Create failed: ' + (err?.error || res.statusText));
                    }
                  } catch (err) {
                    alert('Failed to create article');
                  } finally {
                    setCreating(false);
                  }
                }}
                className="rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? 'Saving…' : 'Save draft'}
              </button>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20">
            <div className="flex items-center gap-2 text-indigo-300">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold uppercase tracking-[0.3em]">AI generation assistant</span>
            </div>
            <h3 className="mt-4 text-2xl font-semibold text-white">Workflows that feel like a modern SaaS platform</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">The experience combines editorial review, content staging, and tenant publishing into one streamlined admin experience.</p>
            <div className="mt-6 space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">• Drafts stay isolated until the publish action is triggered.</div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">• Publishing pushes the article across the tenant routing boundary.</div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">• Sync keeps the tenant’s published listing aligned in real time.</div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-white">Content queue</h3>
              <p className="mt-1 text-sm text-slate-400">Search, filter, and publish content into the public tenant experience.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-slate-400">
                <Search className="h-4 w-4" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
              </label>
              <select value={filter} onChange={(e) => setFilter(e.target.value as 'all' | 'draft' | 'published')} className="rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none">
                <option value="all">All content</option>
                <option value="draft">Drafts</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            <table className="min-w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs uppercase tracking-[0.28em] text-slate-400">
                <tr>
                  <th className="px-5 py-4">Article</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 bg-slate-900/70">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-400">Loading content queue…</td>
                  </tr>
                ) : visibleBlogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-400">No content matches the current view. Try a broader search.</td>
                  </tr>
                ) : (
                  visibleBlogs.map((blog) => (
                    <tr key={blog.id} className="transition hover:bg-white/5">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{blog.title}</div>
                        <div className="mt-1 text-xs text-slate-400">{blog.excerpt}</div>
                      </td>
                      <td className="px-5 py-4"><span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">{blog.category}</span></td>
                      <td className="px-5 py-4">
                        {blog.status === 'published' ? (
                          <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">Published</span>
                        ) : (
                          <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">Draft</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {blog.status === 'published' ? (
                            <a href={`http://localhost:3002/blog/${blog.slug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-indigo-300 hover:text-indigo-200">Preview →</a>
                          ) : (
                            <button disabled={publishingId === blog.id} onClick={() => handlePublish(blog.id, blog.title)} className="rounded-2xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-700">
                              {publishingId === blog.id ? 'Publishing…' : 'Publish'}
                            </button>
                          )}
                          <button onClick={() => handleDelete(blog.id, blog.title)} className="rounded-2xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DashboardShell>
    </Layout>
  );
}
