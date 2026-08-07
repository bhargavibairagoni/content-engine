'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import StatusBadge from '@/components/admin/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import type { BlogPost } from '@/lib/blogs';
import { slugify } from '@/lib/slugify';
import { Save, Send, Eye, Image, ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [blog, setBlog] = useState<BlogPost | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Enterprise Tech');
  const [readTime, setReadTime] = useState('5 min read');
  const [excerpt, setExcerpt] = useState('');
  const [contentBody, setContentBody] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [adminComment, setAdminComment] = useState('');
  const [status, setStatus] = useState<BlogPost['status']>('draft');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    async function loadBlog() {
      try {
        const res = await fetch(`/api/blogs/${resolvedParams.id}`);
        if (res.ok) {
          const data: BlogPost = await res.json();
          setBlog(data);
          setTitle(data.title);
          setSlug(data.slug);
          setCategory(data.category);
          setReadTime(data.readTime);
          setExcerpt(data.excerpt);
          setContentBody(data.content);
          setThumbnail(data.thumbnail);
          setAdminComment(data.adminComment || '');
          setStatus(data.status);
        } else {
          showToast('Blog not found', 'error');
        }
      } catch (err) {
        showToast('Error loading blog details', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadBlog();
  }, [resolvedParams.id]);

  const handleUpdate = async (newStatus?: BlogPost['status']) => {
    if (!title.trim()) {
      showToast('Article title is required', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload: Partial<BlogPost> = {
        title,
        slug: slug || slugify(title),
        category,
        readTime,
        excerpt,
        content: contentBody,
        thumbnail,
        status: newStatus || status,
      };

      const res = await fetch(`/api/blogs/${resolvedParams.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showToast(
          newStatus === 'pending_approval'
            ? 'Article updated and submitted for approval!'
            : 'Article updated successfully!',
          'success'
        );
        router.push('/blogs');
      } else {
        showToast('Failed to update article', 'error');
      }
    } catch (err) {
      showToast('Error saving article changes', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Edit Article">
        <div className="p-12 text-center text-slate-400">Loading article editor...</div>
      </Layout>
    );
  }

  const dummyBlogForPreview: BlogPost = {
    id: resolvedParams.id,
    title: title || 'Untitled Article',
    slug: slug || 'untitled-article',
    category,
    readTime,
    excerpt: excerpt || '',
    content: contentBody || '',
    thumbnail,
    status,
    author: blog?.author || { name: 'Sarah Jenkins', role: 'Senior Tech Writer', avatar: '' },
    publishedAt: blog?.publishedAt || '',
  };

  return (
    <Layout title={`Edit: ${title || 'Article'}`} description="Modify article details, refine content, and update publishing state.">
      <div className="flex items-center justify-between">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all articles
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition"
          >
            <Eye className="h-4 w-4 text-indigo-400" />
            Live Preview
          </button>
          <button
            onClick={() => handleUpdate(status)}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-200 transition disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-amber-400" />
            Save Changes
          </button>
          <button
            onClick={() => handleUpdate('pending_approval')}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Submit for Approval
          </button>
        </div>
      </div>

      {/* Admin Rejection Banner */}
      {status === 'rejected' && adminComment && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-rose-300 flex items-start gap-4 shadow-lg shadow-rose-950/40">
          <AlertCircle className="h-6 w-6 shrink-0 text-rose-400 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-white text-sm uppercase tracking-wider">Admin Rejection Feedback</h4>
            <p className="text-sm leading-relaxed text-rose-200">{adminComment}</p>
            <p className="text-xs text-rose-300/80 pt-1">Please address the requested edits above and click &quot;Submit for Approval&quot; when ready.</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Editor Form */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl space-y-6 backdrop-blur">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Article Title</label>
              <StatusBadge status={status} size="sm" />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950 p-4 text-base font-semibold text-white outline-none focus:border-indigo-500 transition"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-3.5 text-sm font-mono text-emerald-400 outline-none focus:border-indigo-500 transition"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-3.5 text-sm text-white outline-none focus:border-indigo-500 transition"
                >
                  <option value="Enterprise Tech">Enterprise Tech</option>
                  <option value="Healthcare & MedTech">Healthcare & MedTech</option>
                  <option value="Architecture & SEO">Architecture & SEO</option>
                  <option value="AI Research">AI Research</option>
                  <option value="DevOps & Cloud">DevOps & Cloud</option>
                  <option value="Developer Tools">Developer Tools</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Short Excerpt</label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-3.5 text-sm text-white outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Article Content (HTML)</label>
              <textarea
                rows={12}
                value={contentBody}
                onChange={(e) => setContentBody(e.target.value)}
                className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm font-mono text-slate-200 outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Configuration Sidebar */}
        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl space-y-5 backdrop-blur">
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Image className="h-5 w-5 text-indigo-400" />
              Featured Cover Image
            </h3>

            <div className="space-y-3">
              <input
                type="text"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3 text-xs text-white outline-none focus:border-indigo-500"
              />
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950 h-44">
                <img src={thumbnail} alt="Cover Preview" className="h-full w-full object-cover" />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Estimated Reading Time</label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>

      <BlogPreviewModal
        blog={dummyBlogForPreview}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </Layout>
  );
}
