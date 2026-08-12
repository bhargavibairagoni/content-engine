'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import BlogPreviewModal from '@/components/admin/BlogPreviewModal';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/components/auth/AuthContext';
import { slugify } from '@/lib/slugify';
import type { BlogPost } from '@/lib/blogs';
import { Save, Send, Eye, Globe, Link2, Sparkles, Image, ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';

const PATH_OPTIONS = ['/blog', '/news', '/resources', '/custom'];

export default function CreateContentPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuth();
  const currentUser = user || { name: 'Sarah Jenkins', role: 'Writer', email: 'writer@contentengine.com', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', title: 'Senior Tech Writer' };

  const [domains, setDomains] = useState<string[]>([
    'hutechlabs.com',
    'jhumjhumfoods.com',
    'sahajhr.in',
    'koraputcoffees.in',
    'company1.ai',
    'company.com',
    'company2.com',
  ]);
  const [selectedDomain, setSelectedDomain] = useState('hutechlabs.com');
  const [pathSelection, setPathSelection] = useState('/blog');
  const [customPath, setCustomPath] = useState('/insights');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Enterprise Tech');
  const [readTime, setReadTime] = useState('5 min read');
  const [excerpt, setExcerpt] = useState('');
  const [contentBody, setContentBody] = useState('');
  const [thumbnail, setThumbnail] = useState(
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    async function loadDomains() {
      try {
        const res = await fetch('/api/domains');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setDomains(data.map((d: { domain: string }) => d.domain));
            setSelectedDomain(data[0].domain);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadDomains();
  }, []);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slug || slug === slugify(title)) {
      setSlug(slugify(val));
    }
  };

  const activePath = pathSelection === '/custom' ? customPath : pathSelection;
  const cleanPath = activePath.startsWith('/') ? activePath : `/${activePath}`;
  const generatedUrl = `https://${selectedDomain}${cleanPath}/${slug || slugify(title)}`;

  const getBlogPayload = (status: BlogPost['status']): Partial<BlogPost> => ({
    title,
    slug: slug || slugify(title),
    category,
    readTime,
    excerpt,
    content: contentBody,
    thumbnail,
    status,
    selectedDomain,
    targetDomain: selectedDomain,
    publishedDomain: selectedDomain,
    publishPath: activePath,
    generatedUrl,
    publishedUrl: generatedUrl,
    submittedBy: currentUser.name,
    submittedDate: new Date().toISOString(),
    author: {
      name: currentUser.name,
      role: currentUser.role,
      avatar: currentUser.avatar,
    },
  });

  const handleSaveDraft = async () => {
    if (!title.trim()) {
      showToast('Article title is required to save draft', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getBlogPayload('draft')),
      });
      if (res.ok) {
        showToast('Article saved as draft!', 'success');
        router.push('/drafts');
      } else {
        showToast('Failed to save draft', 'error');
      }
    } catch (err) {
      showToast('Error saving draft', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!title.trim() || !contentBody.trim()) {
      showToast('Title and content body are required for approval submission', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getBlogPayload('pending_approval')),
      });
      if (res.ok) {
        showToast(`Submitted "${title}" for Admin approval! Target: ${selectedDomain}`, 'success');
        router.push('/pending');
      } else {
        showToast('Failed to submit for approval', 'error');
      }
    } catch (err) {
      showToast('Error submitting for approval', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const dummyBlogForPreview: BlogPost = {
    id: 'preview-temp',
    title: title || 'Untitled Article',
    slug: slug || 'untitled-article',
    category,
    readTime,
    excerpt: excerpt || 'Short article summary preview...',
    content: contentBody || '<p>Article HTML content will appear here.</p>',
    thumbnail,
    status: 'draft',
    selectedDomain,
    targetDomain: selectedDomain,
    publishedDomain: selectedDomain,
    publishPath: activePath,
    generatedUrl,
    author: {
      name: currentUser.name,
      role: currentUser.role,
      avatar: currentUser.avatar,
    },
    publishedAt: new Date().toISOString().split('T')[0],
  };

  return (
    <Layout
      title="Writer Content Creation Studio"
      description="Draft, configure destination target domain, preview, and submit stories for Admin approval."
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all articles
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition"
          >
            <Eye className="h-4 w-4 text-indigo-400" />
            Live Preview
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-200 transition disabled:opacity-50"
          >
            <Save className="h-4 w-4 text-amber-400" />
            Save Draft
          </button>
          <button
            onClick={handleSubmitForApproval}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Submit for Approval
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Main Editor Form */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl space-y-6 backdrop-blur">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Article Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. How Artificial Intelligence is Revolutionizing Modern Healthcare"
                className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-4 text-base font-semibold text-white outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="ai-in-healthcare"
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
                placeholder="Brief summary of the article..."
                className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-3.5 text-sm text-white outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Article Content (HTML/Markdown)</label>
              <textarea
                rows={12}
                value={contentBody}
                onChange={(e) => setContentBody(e.target.value)}
                placeholder="<h2>Introduction</h2><p>Write your article content here using HTML tags...</p>"
                className="w-full mt-2 rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm font-mono text-slate-200 outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Destination Target Configuration Panel */}
        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl space-y-5 backdrop-blur">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm border-b border-white/10 pb-3">
              <Globe className="h-4 w-4" />
              Target Customer Destination Setup
            </div>

            {/* 1. Domain Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Target Domain (Loaded from Domains Page)
              </label>
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3.5 text-sm font-mono text-white outline-none focus:border-indigo-500 transition"
              >
                {domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Publish Path */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Publish Path Dropdown
              </label>
              <select
                value={pathSelection}
                onChange={(e) => setPathSelection(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3.5 text-sm font-mono text-white outline-none focus:border-indigo-500 transition"
              >
                {PATH_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p === '/custom' ? 'Custom Path...' : p}
                  </option>
                ))}
              </select>
            </div>

            {pathSelection === '/custom' && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Custom Path Prefix</label>
                <input
                  type="text"
                  value={customPath}
                  onChange={(e) => setCustomPath(e.target.value)}
                  placeholder="/insights or /tech"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>
            )}

            {/* Live Final URL Preview */}
            <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Automatic URL Preview</span>
              <div className="flex items-center justify-between gap-2 bg-slate-900/90 rounded-xl px-3.5 py-2.5 border border-white/5">
                <span className="text-xs font-mono text-emerald-400 truncate">{generatedUrl}</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl space-y-5 backdrop-blur">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <Image className="h-4 w-4 text-indigo-400" />
              Cover Image & Reading Time
            </h3>

            <div className="space-y-3">
              <input
                type="text"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                placeholder="Image URL..."
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3 text-xs text-white outline-none focus:border-indigo-500"
              />
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950 h-36">
                <img src={thumbnail} alt="Cover Preview" className="h-full w-full object-cover" />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Estimated Reading Time</label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                placeholder="5 min read"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-3 text-xs text-white outline-none focus:border-indigo-500"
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
