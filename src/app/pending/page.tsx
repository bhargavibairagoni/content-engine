'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import StatusBadge from '@/components/admin/StatusBadge';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import RejectModal from '@/components/admin/RejectModal';
import PublishModal from '@/components/admin/PublishModal';
import { useToast } from '@/components/ui/Toast';
import { useUserRole } from '@/components/admin/UserRoleContext';
import type { BlogPost } from '@/lib/blogs';
import { Clock, CheckCircle2, AlertCircle, Eye, Rocket, ShieldCheck } from 'lucide-react';

export default function PendingApprovalPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);
  const [rejectBlog, setRejectBlog] = useState<BlogPost | null>(null);
  const [publishBlog, setPublishBlog] = useState<BlogPost | null>(null);

  const { showToast } = useToast();
  const { currentUser } = useUserRole();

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

  const handleApprove = async (id: string, title: string) => {
    try {
      const res = await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast(`Approved "${title}"! Ready for domain publishing.`, 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to approve blog', 'error');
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
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to reject blog', 'error');
    }
  };

  const handlePublishSubmit = async ({
    id,
    targetDomain,
    publishPath,
    slug,
  }: {
    id: string;
    targetDomain: string;
    publishPath: string;
    slug: string;
  }) => {
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, targetDomain, publishPath, slug }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(data.message || 'Published to tenant website!', 'success');
        await fetchBlogs();
      } else {
        showToast('Publishing failed', 'error');
      }
    } catch (err) {
      showToast('Error publishing article', 'error');
    }
  };

  const filteredPending = blogs.filter((b) =>
    `${b.title} ${b.category} ${b.slug}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout
      title="Admin Editorial Approval Queue"
      description="Review pending submitted content, perform live tenant preview, approve, or reject with feedback notes."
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
            <h2 className="text-lg font-bold text-white">Editorial Review Mode</h2>
            <p className="text-xs text-slate-300">
              You are logged in as <strong className="text-amber-300">{currentUser.name}</strong> ({currentUser.role}).
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-2xl">
          {blogs.length} Articles Awaiting Action
        </div>
      </div>

      {/* Grid of Pending Articles */}
      <div className="grid gap-6 md:grid-cols-2">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-400">Loading review queue...</div>
        ) : filteredPending.length === 0 ? (
          <div className="col-span-full rounded-[28px] border border-white/10 bg-slate-900/60 p-12 text-center text-slate-400 space-y-3">
            <p className="text-base font-semibold text-white">All pending approvals reviewed!</p>
            <p className="text-xs">No pending articles in the review queue.</p>
          </div>
        ) : (
          filteredPending.map((blog) => (
            <div
              key={blog.id}
              className="flex flex-col justify-between rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-xl backdrop-blur space-y-6"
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
                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{blog.excerpt}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 flex items-center gap-3">
                  <img
                    src={blog.author.avatar}
                    alt={blog.author.name}
                    className="h-10 w-10 rounded-full object-cover border border-white/10"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">{blog.author.name}</p>
                    <p className="text-[11px] text-slate-400">{blog.author.role} • {blog.readTime}</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10">
                <button
                  onClick={() => setPreviewBlog(blog)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-indigo-300 transition"
                >
                  <Eye className="h-4 w-4" />
                  Live Preview
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRejectBlog(blog)}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-300 transition"
                  >
                    <AlertCircle className="h-4 w-4" />
                    Reject
                  </button>
                  <button
                    onClick={() => handleApprove(blog.id, blog.title)}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md transition"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve
                  </button>
                </div>
              </div>
            </div>
          ))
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
      <PublishModal
        blog={publishBlog}
        isOpen={!!publishBlog}
        onClose={() => setPublishBlog(null)}
        onConfirmPublish={handlePublishSubmit}
      />
    </Layout>
  );
}
