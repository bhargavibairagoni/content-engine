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
  Plus,
  Eye,
  Edit,
  Copy,
  Trash2,
  Rocket,
  Search,
  CheckCircle2,
  AlertCircle,
  Send,
} from 'lucide-react';

import DeleteConfirmModal from '@/components/admin/DeleteConfirmModal';

export default function BlogsMasterPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);
  const [publishBlog, setPublishBlog] = useState<BlogPost | null>(null);
  const [rejectBlog, setRejectBlog] = useState<BlogPost | null>(null);
  const [deleteBlog, setDeleteBlog] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { showToast } = useToast();
  const { user } = useAuth();
  const currentUser = user || { name: 'Sarah Jenkins', role: 'Writer', email: 'writer@contentengine.com' };
  const isAdmin = currentUser.role === 'Admin';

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

  const handlePublishSubmit = async ({
    id,
    publishedDomain,
    targetDomain,
    publishPath,
    slug,
  }: {
    id: string;
    publishedDomain: string;
    targetDomain: string;
    publishPath: string;
    slug: string;
  }) => {
    try {
      const domainToUse = publishedDomain || targetDomain;
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, publishedDomain: domainToUse, targetDomain: domainToUse, publishPath, slug }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(data.message || `Published to ${domainToUse}!`, 'success');
        await fetchBlogs();
      } else {
        showToast('Publishing failed', 'error');
      }
    } catch (err) {
      showToast('Error publishing article', 'error');
    }
  };

  const handleApprove = async (blog: BlogPost) => {
    try {
      const domainToUse = blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com';
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: blog.id,
          publishedDomain: domainToUse,
          targetDomain: domainToUse,
          publishPath: blog.publishPath || '/blog',
          slug: blog.slug,
        }),
      });

      if (res.ok) {
        showToast(`Approved & Published "${blog.title}" strictly to ${domainToUse}!`, 'success');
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
        showToast('Blog returned to writer with feedback comments.', 'info');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to reject blog', 'error');
    }
  };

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

    if (!confirm(`Delete "${blog.title}" permanently?`)) return;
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

  const filteredBlogs = blogs.filter((b) => {
    const matchesSearch = `${b.title} ${b.category} ${b.slug} ${b.selectedDomain || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesTab =
      activeTab === 'all'
        ? true
        : activeTab === 'drafts'
        ? b.status === 'draft' || b.status === 'rejected'
        : b.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const tabCounts = {
    all: blogs.length,
    drafts: blogs.filter((b) => b.status === 'draft' || b.status === 'rejected').length,
    pending_approval: blogs.filter((b) => b.status === 'pending_approval').length,
    approved: blogs.filter((b) => b.status === 'approved').length,
    published: blogs.filter((b) => b.status === 'published').length,
  };

  return (
    <Layout
      title="All Blog Content Repository"
      description="Manage all articles, review approval status, and trigger domain deployment."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 p-1.5">
          {[
            { id: 'all', label: 'All Articles' },
            { id: 'drafts', label: 'Drafts' },
            { id: 'pending_approval', label: 'Pending Approval' },
            { id: 'approved', label: 'Approved' },
            { id: 'published', label: 'Published' },
          ].map((tab) => {
            const count = tabCounts[tab.id as keyof typeof tabCounts];
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Create Blog
        </Link>
      </div>

      {/* Main Table */}
      <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-6">
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold">Article & Excerpt</th>
                <th className="px-6 py-4 font-semibold">Author & Time</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Target Domain</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-slate-900/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    Loading content repository...
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No articles found in this view.
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((blog) => {
                  const targetDomain = blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com';

                  return (
                    <tr key={blog.id} className="transition hover:bg-white/[0.03]">
                      <td className="px-6 py-4 max-w-md">
                        <div className="font-bold text-white text-base leading-snug">{blog.title}</div>
                        <div className="text-xs text-slate-400 mt-1 line-clamp-1">{blog.excerpt}</div>
                        <div className="text-[11px] font-mono text-indigo-300/80 mt-1">
                          /{blog.slug}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-semibold text-white">{blog.author.name}</div>
                        <div className="text-[11px] text-slate-400">{blog.readTime}</div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={blog.status} />
                        {blog.status === 'rejected' && blog.adminComment && (
                          <div className="mt-1.5 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-300">
                            <strong>Admin Feedback:</strong> {blog.adminComment}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-emerald-400">
                        {targetDomain}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Live Preview */}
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

                          {/* Writer Action: Submit for Approval if draft/rejected (NO Direct Publish) */}
                          {(blog.status === 'draft' || blog.status === 'rejected') && (
                            <button
                              onClick={() => handleSubmitForApproval(blog.id, blog.title)}
                              title="Submit for Approval"
                              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition flex items-center gap-1"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Submit for Approval
                            </button>
                          )}

                          {/* Admin Approval & Publish Actions */}
                          {currentUser.role === 'Admin' && (
                            <>
                              {blog.status === 'pending_approval' && (
                                <>
                                  <button
                                    onClick={() => handleApprove(blog)}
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

                              {(blog.status === 'approved' || blog.status === 'published') && (
                                <button
                                  onClick={() => setPublishBlog(blog)}
                                  className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition flex items-center gap-1.5"
                                >
                                  <Rocket className="h-3.5 w-3.5" />
                                  Publish Wizard
                                </button>
                              )}
                            </>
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
                  );
                })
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
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);
  const [publishBlog, setPublishBlog] = useState<BlogPost | null>(null);
  const [rejectBlog, setRejectBlog] = useState<BlogPost | null>(null);

  const { showToast } = useToast();
  const { user } = useAuth();
  const currentUser = user || { name: 'Sarah Jenkins', role: 'Writer', email: 'writer@contentengine.com' };
  const isAdmin = currentUser.role === 'Admin';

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

  const handlePublishSubmit = async ({
    id,
    publishedDomain,
    targetDomain,
    publishPath,
    slug,
  }: {
    id: string;
    publishedDomain: string;
    targetDomain: string;
    publishPath: string;
    slug: string;
  }) => {
    try {
      const domainToUse = publishedDomain || targetDomain;
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, publishedDomain: domainToUse, targetDomain: domainToUse, publishPath, slug }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(data.message || `Published to ${domainToUse}!`, 'success');
        await fetchBlogs();
      } else {
        showToast('Publishing failed', 'error');
      }
    } catch (err) {
      showToast('Error publishing article', 'error');
    }
  };

  const handleApprove = async (blog: BlogPost) => {
    try {
      const domainToUse = blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com';
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: blog.id,
          publishedDomain: domainToUse,
          targetDomain: domainToUse,
          publishPath: blog.publishPath || '/blog',
          slug: blog.slug,
        }),
      });

      if (res.ok) {
        showToast(`Approved & Published "${blog.title}" strictly to ${domainToUse}!`, 'success');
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
        showToast('Blog returned to writer with feedback comments.', 'info');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to reject blog', 'error');
    }
  };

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

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(`Deleted "${title}"`, 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Failed to delete article', 'error');
    }
  };

  const filteredBlogs = blogs.filter((b) => {
    const matchesSearch = `${b.title} ${b.category} ${b.slug} ${b.selectedDomain || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesTab =
      activeTab === 'all'
        ? true
        : activeTab === 'drafts'
        ? b.status === 'draft' || b.status === 'rejected'
        : b.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const tabCounts = {
    all: blogs.length,
    drafts: blogs.filter((b) => b.status === 'draft' || b.status === 'rejected').length,
    pending_approval: blogs.filter((b) => b.status === 'pending_approval').length,
    approved: blogs.filter((b) => b.status === 'approved').length,
    published: blogs.filter((b) => b.status === 'published').length,
  };

  return (
    <Layout
      title="All Blog Content Repository"
      description="Manage all articles, review approval status, and trigger domain deployment."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 p-1.5">
          {[
            { id: 'all', label: 'All Articles' },
            { id: 'drafts', label: 'Drafts' },
            { id: 'pending_approval', label: 'Pending Approval' },
            { id: 'approved', label: 'Approved' },
            { id: 'published', label: 'Published' },
          ].map((tab) => {
            const count = tabCounts[tab.id as keyof typeof tabCounts];
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Create Blog
        </Link>
      </div>

      {/* Main Table */}
      <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-6">
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold">Article & Excerpt</th>
                <th className="px-6 py-4 font-semibold">Author & Time</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Target Domain</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-slate-900/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    Loading content repository...
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No articles found in this view.
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((blog) => {
                  const targetDomain = blog.selectedDomain || blog.publishedDomain || blog.targetDomain || 'hutechlabs.com';

                  return (
                    <tr key={blog.id} className="transition hover:bg-white/[0.03]">
                      <td className="px-6 py-4 max-w-md">
                        <div className="font-bold text-white text-base leading-snug">{blog.title}</div>
                        <div className="text-xs text-slate-400 mt-1 line-clamp-1">{blog.excerpt}</div>
                        <div className="text-[11px] font-mono text-indigo-300/80 mt-1">
                          /{blog.slug}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-semibold text-white">{blog.author.name}</div>
                        <div className="text-[11px] text-slate-400">{blog.readTime}</div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={blog.status} />
                        {blog.status === 'rejected' && blog.adminComment && (
                          <div className="mt-1.5 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-300">
                            <strong>Admin Feedback:</strong> {blog.adminComment}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-emerald-400">
                        {targetDomain}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Live Preview */}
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

                          {/* Writer Action: Submit for Approval if draft/rejected (NO Direct Publish) */}
                          {(blog.status === 'draft' || blog.status === 'rejected') && (
                            <button
                              onClick={() => handleSubmitForApproval(blog.id, blog.title)}
                              title="Submit for Approval"
                              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition flex items-center gap-1"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Submit for Approval
                            </button>
                          )}

                          {/* Admin Approval & Publish Actions */}
                          {currentUser.role === 'Admin' && (
                            <>
                              {blog.status === 'pending_approval' && (
                                <>
                                  <button
                                    onClick={() => handleApprove(blog)}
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

                              {(blog.status === 'approved' || blog.status === 'published') && (
                                <button
                                  onClick={() => setPublishBlog(blog)}
                                  className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition flex items-center gap-1.5"
                                >
                                  <Rocket className="h-3.5 w-3.5" />
                                  Publish Wizard
                                </button>
                              )}
                            </>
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
                            onClick={() => handleDelete(blog.id, blog.title)}
                            title="Delete Article"
                            className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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
    </Layout>
  );
}
