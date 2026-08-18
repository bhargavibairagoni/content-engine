'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import StatusBadge from '@/components/admin/StatusBadge';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import PublishModal from '@/components/admin/PublishModal';
import DeleteConfirmModal from '@/components/admin/DeleteConfirmModal';
import { useToast } from '@/components/ui/Toast';
import type { BlogPost } from '@/lib/blogs';
import { Globe, ExternalLink, Eye, Rocket, RefreshCw, Trash2 } from 'lucide-react';

export default function PublishedPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [previewBlog, setPreviewBlog] = useState<BlogPost | null>(null);
  const [publishBlog, setPublishBlog] = useState<BlogPost | null>(null);
  const [deleteBlog, setDeleteBlog] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { showToast } = useToast();

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data: BlogPost[] = await res.json();
        setBlogs(data.filter((b) => b.status === 'published'));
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
        showToast('Tenant website reconciled successfully!', 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Sync failed', 'error');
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
        showToast(data.message || 'Updated publishing routing!', 'success');
        await fetchBlogs();
      }
    } catch (err) {
      showToast('Error updating publish route', 'error');
    }
  };

  const handleConfirmDelete = async (blogToDelete: BlogPost) => {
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

  const filteredPublished = blogs.filter((b) =>
    `${b.title} ${b.category} ${b.slug}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout
      title="Live Published Content Hub"
      description="View active published stories, manage multi-tenant domain distribution, and inspect live routing."
      searchValue={search}
      onSearchChange={setSearch}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-400">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Active Published Articles</h2>
            <p className="text-xs text-slate-400">Pushed to public tenant instances.</p>
          </div>
        </div>
        <button
          onClick={handleSync}
          className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 hover:bg-emerald-500/25 px-5 py-2.5 text-xs font-semibold text-emerald-300 transition"
        >
          <RefreshCw className="h-4 w-4" />
          Reconcile Tenant State
        </button>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-6">
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold">Article Title</th>
                <th className="px-6 py-4 font-semibold">Publish Date</th>
                <th className="px-6 py-4 font-semibold">Target Domain & Path</th>
                <th className="px-6 py-4 font-semibold">Live URL Preview</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-slate-900/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    Loading published content...
                  </td>
                </tr>
              ) : filteredPublished.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No published articles found.
                  </td>
                </tr>
              ) : (
                filteredPublished.map((blog) => {
                  const targetDomain = blog.publishedDomain || blog.selectedDomain || blog.targetDomain || 'hutechlabs.com';
                  const publishPath = blog.publishPath || '/blog';
                  const liveUrl = `https://${targetDomain}${publishPath}/${blog.slug}`;
                  const localTenantUrl = `http://localhost:3002/blog/${blog.slug}`;

                  return (
                    <tr key={blog.id} className="transition hover:bg-white/[0.03]">
                      <td className="px-6 py-4">
                        <div className="font-bold text-white text-base">{blog.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{blog.category}</div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300 font-mono">
                        {blog.publishedAt || '2026-08-04'}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-indigo-300">
                        {targetDomain}{publishPath}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-emerald-400 truncate max-w-xs">
                        {liveUrl}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setPreviewBlog(blog)}
                            title="Preview Tenant View"
                            className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-indigo-600/20 hover:text-indigo-300 transition"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => setPublishBlog(blog)}
                            title="Configure Routing & Re-publish"
                            className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 transition flex items-center gap-1"
                          >
                            <Rocket className="h-3.5 w-3.5" />
                            Route Config
                          </button>

                          <a
                            href={localTenantUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition flex items-center gap-1"
                          >
                            Open Site
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          <button
                            onClick={() => setDeleteBlog(blog)}
                            title="Delete & Unpublish Article"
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
      <DeleteConfirmModal
        blog={deleteBlog}
        isOpen={!!deleteBlog}
        onClose={() => setDeleteBlog(null)}
        onConfirmDelete={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </Layout>
  );
}
