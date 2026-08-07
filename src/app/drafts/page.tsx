'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import StatusBadge from '@/components/admin/StatusBadge';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import { useToast } from '@/components/ui/Toast';
import type { BlogPost } from '@/lib/blogs';
import { Plus, Eye, Edit, Send, Trash2, AlertCircle, FileEdit } from 'lucide-react';

export default function DraftsPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);

  const { showToast } = useToast();

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data: BlogPost[] = await res.json();
        setBlogs(data.filter((b) => b.status === 'draft' || b.status === 'rejected'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleSubmitForApproval = async (id: string, title: string) => {
    try {
      const res = await fetch(`/api/blogs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'pending_approval' }),
      });
      if (res.ok) {
        showToast(`Submitted "${title}" for Admin approval!`, 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to submit for approval', 'error');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete draft "${title}"?`)) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(`Deleted "${title}"`, 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to delete draft', 'error');
    }
  };

  const filteredDrafts = blogs.filter((b) =>
    `${b.title} ${b.category} ${b.slug}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout
      title="Writer Drafts & Rejection Queue"
      description="Refine saved drafts, view admin feedback, and submit completed stories for editorial review."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-2.5 text-slate-400">
            <FileEdit className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Active Draft Queue</h2>
            <p className="text-xs text-slate-400">Drafts remain private until submitted for review.</p>
          </div>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition"
        >
          <Plus className="h-4 w-4" />
          New Draft
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">Loading drafts...</div>
        ) : filteredDrafts.length === 0 ? (
          <div className="col-span-full rounded-[28px] border border-white/10 bg-slate-900/60 p-12 text-center text-slate-400 space-y-3">
            <p className="text-base font-semibold text-white">No active drafts found</p>
            <p className="text-xs">Create a new blog article to begin writing.</p>
          </div>
        ) : (
          filteredDrafts.map((blog) => (
            <div
              key={blog.id}
              className={`flex flex-col justify-between rounded-[28px] border bg-slate-900/80 p-6 shadow-xl backdrop-blur transition hover:border-indigo-500/40 ${
                blog.status === 'rejected' ? 'border-rose-500/30 bg-rose-950/10' : 'border-white/10'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-0.5 text-[11px] text-slate-300">
                    {blog.category}
                  </span>
                  <StatusBadge status={blog.status} size="sm" />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white line-clamp-2 leading-snug">{blog.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2">{blog.excerpt}</p>
                </div>

                {blog.status === 'rejected' && blog.adminComment && (
                  <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-rose-400 text-[10px]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Admin Feedback
                    </div>
                    <p className="leading-relaxed line-clamp-3">{blog.adminComment}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-6 mt-6 border-t border-white/10">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPreviewBlog(blog)}
                    title="Preview"
                    className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-indigo-600/20 hover:text-indigo-300 transition"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <Link
                    href={`/blogs/${blog.id}/edit`}
                    title="Edit Draft"
                    className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition"
                  >
                    <Edit className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(blog.id, blog.title)}
                    title="Delete Draft"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <button
                  onClick={() => handleSubmitForApproval(blog.id, blog.title)}
                  className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-md transition flex items-center gap-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit for Approval
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <BlogPreviewModal
        blog={previewBlog}
        isOpen={!!previewBlog}
        onClose={() => setPreviewBlog(null)}
      />
    </Layout>
  );
}
