'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import StatusBadge from '@/components/admin/StatusBadge';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import RejectModal from '@/components/admin/RejectModal';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/components/auth/AuthContext';
import type { BlogPost } from '@/lib/blogs';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Rocket,
  ShieldCheck,
  Globe,
  Link2,
  UserRound,
  CalendarDays,
  ExternalLink,
} from 'lucide-react';

export default function PendingApprovalPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);
  const [rejectBlog, setRejectBlog] = useState<BlogPost | null>(null);
  const [reviewBlog, setReviewBlog] = useState<BlogPost | null>(null);

  const { showToast } = useToast();
  const { user } = useAuth();
  const currentUser = user || { name: 'Alex Rivera', role: 'Admin', email: 'admin@contentengine.com' };

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data: BlogPost[] = await res.json();
        setBlogs(data.filter((b) => b.status === 'pending_approval'));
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

  const handleApprove = async (blog: BlogPost) => {
    try {
      const targetDomain = blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com';
      const publishPath = blog.publishPath || '/blog';
      const slug = blog.slug;

      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: blog.id,
          publishedDomain: targetDomain,
          targetDomain,
          publishPath,
          slug,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(
          `Approved & Published "${blog.title}" strictly to ${targetDomain}!`,
          'success'
        );
        setReviewBlog(null);
        await fetchBlogs();
      } else {
        showToast('Failed to approve and publish blog', 'error');
      }
    } catch (err) {
      showToast('Error executing approval publishing', 'error');
    }
  };

  const handleConfirmReject = async (id: string, comment: string) => {
    try {
      const res = await fetch('/api/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, adminComment: comment }),
      });
      if (res.ok) {
        showToast('Returned blog to writer with feedback comments.', 'info');
        setReviewBlog(null);
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to reject blog', 'error');
    }
  };

  const filteredPending = blogs.filter((b) =>
    `${b.title} ${b.category} ${b.slug} ${b.selectedDomain || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout
      title="Admin Editorial Approval Queue"
      description="Review submitted content, inspect writer metadata, preview live tenant rendering, approve or reject with comments."
      searchValue={search}
      onSearchChange={setSearch}
    >
      {/* Banner */}
      <div className="rounded-[28px] border border-amber-500/20 bg-amber-500/5 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Admin Editorial Review Panel</h2>
            <p className="text-xs text-slate-300">
              Operating as <strong className="text-amber-300">{currentUser.name}</strong> ({currentUser.role}).
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-2xl">
          {blogs.length} Articles Pending Admin Approval
        </div>
      </div>

      {/* Grid of Pending Submissions */}
      <div className="grid gap-6 md:grid-cols-2">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">Loading review queue...</div>
        ) : filteredPending.length === 0 ? (
          <div className="col-span-full rounded-[28px] border border-white/10 bg-slate-900/60 p-12 text-center text-slate-400 space-y-3">
            <p className="text-base font-semibold text-white">All pending approvals reviewed!</p>
            <p className="text-xs">No pending articles in the review queue.</p>
          </div>
        ) : (
          filteredPending.map((blog) => {
            const domain = blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com';
            const path = blog.publishPath || '/blog';
            const fullUrl = blog.generatedUrl || blog.publishedUrl || `https://${domain}${path}/${blog.slug}`;
            const writerName = blog.submittedBy || blog.author.name;
            const submitDate = blog.submittedDate ? new Date(blog.submittedDate).toLocaleDateString() : 'Today';

            return (
              <div
                key={blog.id}
                className="flex flex-col justify-between rounded-[28px] border border-amber-500/20 bg-slate-900/90 p-6 shadow-2xl backdrop-blur space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                      {blog.category}
                    </span>
                    <StatusBadge status={blog.status} />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white leading-snug">{blog.title}</h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{blog.excerpt}</p>
                  </div>

                  {/* Writer Metadata Block */}
                  <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 space-y-3">
                    <div className="grid gap-2 text-xs">
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 text-indigo-400" />
                          Selected Domain Target:
                        </span>
                        <span className="font-mono font-bold text-emerald-400">{domain}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Link2 className="h-3.5 w-3.5 text-indigo-400" />
                          Publish Path & Slug:
                        </span>
                        <span className="font-mono text-slate-200">{path}/{blog.slug}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-white/5">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <UserRound className="h-3.5 w-3.5 text-indigo-400" />
                          Submitted By Writer:
                        </span>
                        <span className="font-semibold text-white">{writerName}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-indigo-400" />
                          Submission Date:
                        </span>
                        <span className="text-slate-400">{submitDate}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Generated URL Preview
                      </span>
                      <div className="flex items-center justify-between bg-slate-900 rounded-xl px-3 py-2 border border-white/5 text-xs font-mono text-emerald-400 truncate">
                        <span className="truncate">{fullUrl}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setPreviewBlog(blog)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-indigo-300 transition"
                  >
                    <Eye className="h-4 w-4" />
                    Live Tenant Preview
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setRejectBlog(blog)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-300 transition"
                    >
                      <AlertCircle className="h-4 w-4" />
                      Reject & Comment
                    </button>
                    <button
                      onClick={() => handleApprove(blog)}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md transition"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & Publish to {domain}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modals */}
      <BlogPreviewModal
        blog={previewBlog}
        isOpen={!!previewBlog}
        onClose={() => setPreviewBlog(null)}
      />
      <RejectModal
        blog={rejectBlog}
        isOpen={!!rejectBlog}
        onClose={() => setRejectBlog(null)}
        onConfirmReject={handleConfirmReject}
      />
    </Layout>
  );
}
