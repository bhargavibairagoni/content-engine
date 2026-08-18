'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import StatusBadge from '@/components/admin/StatusBadge';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import PublishModal from '@/components/admin/PublishModal';
import RejectModal from '@/components/admin/RejectModal';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/components/auth/AuthContext';
import type { BlogPost } from '@/lib/blogs';
import {
  FileText,
  FileEdit,
  Clock,
  Globe,
  Plus,
  RefreshCw,
  Sparkles,
  ArrowUpRight,
  Eye,
  Rocket,
  CheckCircle2,
  AlertCircle,
  Copy,
  Trash2,
  Edit,
  PenTool,
} from 'lucide-react';

import DeleteConfirmModal from '@/components/admin/DeleteConfirmModal';

export default function DashboardPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);
  const [publishBlog, setPublishBlog] = useState<BlogPost | null>(null);
  const [rejectBlog, setRejectBlog] = useState<BlogPost | null>(null);
  const [deleteBlog, setDeleteBlog] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [search, setSearch] = useState('');

  const { showToast } = useToast();
  const { user } = useAuth();
  const currentUser = user || { name: 'User', role: 'Writer', email: 'writer@contentengine.com' };

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = await res.json();
        setBlogs(data);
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

  const handleSync = async () => {
    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      if (res.ok) {
        showToast('Tenant website content reconciled successfully!', 'success');
        await fetchBlogs();
      } else {
        showToast('Failed to sync tenant content', 'error');
      }
    } catch (err) {
      showToast('Error syncing tenant content', 'error');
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
        showToast(data.message || 'Article published to tenant website!', 'success');
        await fetchBlogs();
      } else {
        showToast('Publishing failed', 'error');
      }
    } catch (err) {
      showToast('Error publishing article', 'error');
    }
  };

  const handleApprove = async (id: string, title: string) => {
    try {
      const res = await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast(`Approved "${title}"! Ready for publishing.`, 'success');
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
        showToast('Returned blog draft to writer with comments.', 'info');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to reject blog', 'error');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      const res = await fetch('/api/blogs/duplicate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast('Blog duplicated as a new draft!', 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to duplicate blog', 'error');
    }
  };

  const handleDelete = async (blog: BlogPost) => {
    if (blog.status === 'published') {
      setDeleteBlog(blog);
      return;
    }

    if (!confirm(`Are you sure you want to delete "${blog.title}"?`)) return;
    try {
      const res = await fetch(`/api/blogs/${blog.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        showToast(data.message || `Deleted "${blog.title}"`, 'success');
        await fetchBlogs();
      } else {
        showToast(data.error || 'Failed to delete article', 'error');
      }
    } catch (err) {
      showToast('Failed to delete article', 'error');
    }
  };

  const handleConfirmDeletePublished = async (blogToDelete: BlogPost) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/blogs/${blogToDelete.id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok && data.success !== false) {
        showToast(
          data.message || `Blog deleted and unpublished successfully from ${blogToDelete.publishedDomain || 'tenant'}.`,
          'success'
        );
        setDeleteBlog(null);
        await fetchBlogs();
      } else {
        showToast(
          data.error || 'Blog deletion could not be synchronized with the tenant.',
          'error'
        );
      }
    } catch (err) {
      showToast('Blog deletion could not be synchronized with the tenant.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const publishedCount = blogs.filter((b) => b.status === 'published').length;
  const draftCount = blogs.filter((b) => b.status === 'draft' || b.status === 'rejected').length;
  const pendingCount = blogs.filter((b) => b.status === 'pending_approval').length;
  const approvedCount = blogs.filter((b) => b.status === 'approved').length;

  const filteredBlogs = blogs.filter((b) =>
    `${b.title} ${b.category} ${b.slug}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout
      title="Content Operations Dashboard"
      description="Manage AI content workflows, editorial approvals, and multi-domain publishing."
      searchValue={search}
      onSearchChange={setSearch}
    >
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-8 shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              AI Publishing Engine • Port 3001
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
              Welcome back, {currentUser.name}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Operating as <strong className="text-white">{currentUser.role}</strong>. You have{' '}
              <span className="font-semibold text-amber-300">{pendingCount} articles pending approval</span> and{' '}
              <span className="font-semibold text-emerald-300">{publishedCount} active published stories</span>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition"
            >
              <Plus className="h-4 w-4" />
              Create Article
            </Link>
            <button
              onClick={handleSync}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-300 transition"
            >
              <RefreshCw className="h-4 w-4" />
              Sync Tenant
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Content', value: blogs.length, icon: FileText, color: 'text-indigo-400', border: 'border-indigo-500/20' },
          { label: 'Drafts & Rejected', value: draftCount, icon: FileEdit, color: 'text-slate-400', border: 'border-white/10' },
          { label: 'Pending Approval', value: pendingCount, icon: Clock, color: 'text-amber-400', border: 'border-amber-500/30' },
          { label: 'Published Live', value: publishedCount, icon: Globe, color: 'text-emerald-400', border: 'border-emerald-500/30' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-[24px] border ${card.border} bg-slate-900/80 p-6 shadow-xl backdrop-blur space-y-3`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.label}</span>
                <div className={`rounded-xl border border-white/10 bg-slate-950 p-2.5 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Main Content Table */}
      <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Recent Content Queue</h3>
            <p className="text-xs text-slate-400 mt-0.5">Filter, preview, approve, and publish blog articles.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/blogs" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition">
              View All Content →
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold">Article Title & Author</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Domain Target</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-slate-900/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    Loading content queue...
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No articles found matching search criteria.
                  </td>
                </tr>
              ) : (
                filteredBlogs.slice(0, 6).map((blog) => (
                  <tr key={blog.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{blog.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                        <span>By {blog.author.name}</span>
                        <span>•</span>
                        <span>{blog.readTime}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                        {blog.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={blog.status} />
                      {blog.status === 'rejected' && blog.adminComment && (
                        <p className="text-[11px] text-rose-300 italic mt-1 line-clamp-1">
                          Comment: {blog.adminComment}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-400">
                      {blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Preview */}
                        <button
                          onClick={() => setPreviewBlog(blog)}
                          title="Preview Tenant View"
                          className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-indigo-600/20 hover:text-indigo-300 transition"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Edit */}
                        <Link
                          href={`/blogs/${blog.id}/edit`}
                          title="Edit Article"
                          className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>

                        {/* Admin Approval Actions */}
                        {blog.status === 'pending_approval' && currentUser.role === 'Admin' && (
                          <>
                            <button
                              onClick={() => handleApprove(blog.id, blog.title)}
                              className="rounded-xl bg-indigo-600/20 border border-indigo-500/30 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30 transition"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => setRejectBlog(blog)}
                              className="rounded-xl bg-rose-600/20 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-600/30 transition"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {/* Publish Launcher */}
                        {(blog.status === 'approved' || blog.status === 'draft') && (
                          <button
                            onClick={() => setPublishBlog(blog)}
                            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition flex items-center gap-1.5"
                          >
                            <Rocket className="h-3.5 w-3.5" />
                            Publish
                          </button>
                        )}

                        {/* Duplicate */}
                        <button
                          onClick={() => handleDuplicate(blog.id)}
                          title="Duplicate Article"
                          className="rounded-xl border border-white/10 p-2 text-slate-400 hover:bg-white/10 hover:text-slate-200 transition"
                        >
                          <Copy className="h-4 w-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(blog)}
                          title="Delete Article"
                          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <BlogPreviewModal
        blog={previewBlog}
        isOpen={!!previewBlog}
        onClose={() => setPreviewBlog(null)}
      />
      <PublishModal
        blog={publishBlog}
        isOpen={!!publishBlog}
        onClose={() => setPublishBlog(null)}
        onConfirmPublish={handlePublishSubmit}
      />
      <RejectModal
        blog={rejectBlog}
        isOpen={!!rejectBlog}
        onClose={() => setRejectBlog(null)}
        onConfirmReject={handleConfirmReject}
      />
      <DeleteConfirmModal
        blog={deleteBlog}
        isOpen={!!deleteBlog}
        onClose={() => setDeleteBlog(null)}
        onConfirmDelete={handleConfirmDeletePublished}
        isDeleting={isDeleting}
      />
    </Layout>
  );
}
