import { NextResponse } from 'next/server';
import { normalizeDomain, publishBlogById, getBlogById, BlogPost } from '@/lib/blogs';
import fs from 'fs';
import path from 'path';

const TENANT_SINGLE_ENDPOINT = 'http://127.0.0.1:3002/api/receive-blog';
const TENANT_BLOGS_FILE = path.join(process.cwd(), '..', 'tenant-hutech', 'src', 'data', 'blogs.json');

function saveToTenantDisk(blog: BlogPost): boolean {
  try {
    if (!fs.existsSync(TENANT_BLOGS_FILE)) return false;
    const fileData = fs.readFileSync(TENANT_BLOGS_FILE, 'utf8');
    const blogs = JSON.parse(fileData) as BlogPost[];
    
    const canonicalDomain = normalizeDomain(blog.publishedDomain || blog.selectedDomain || blog.targetDomain);
    const publishedBlog: BlogPost = {
      ...blog,
      status: 'published',
      publishedDomain: canonicalDomain,
      selectedDomain: canonicalDomain,
      targetDomain: canonicalDomain,
      publishPath: blog.publishPath || '/blog',
      publishedUrl: blog.publishedUrl || `https://${canonicalDomain}${blog.publishPath || '/blog'}/${blog.slug}`,
    };

    const existingIndex = blogs.findIndex((b) => b.id === blog.id || (b.slug === blog.slug && normalizeDomain(b.publishedDomain) === canonicalDomain));
    if (existingIndex >= 0) {
      blogs[existingIndex] = publishedBlog;
    } else {
      blogs.unshift(publishedBlog);
    }

    fs.writeFileSync(TENANT_BLOGS_FILE, JSON.stringify(blogs, null, 2), 'utf8');
    return true;
  } catch (err) {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const { id, publishedDomain, targetDomain, selectedDomain, publishPath, slug } = await request.json();
    if (!id) {
      return NextResponse.json({ success: false, error: 'Blog ID is required' }, { status: 400 });
    }

    const rawDomain = publishedDomain || targetDomain || selectedDomain || 'hutechlabs.com';
    const canonicalDomain = normalizeDomain(rawDomain) || 'hutechlabs.com';

    const blog = publishBlogById(id, {
      publishedDomain: canonicalDomain,
      selectedDomain: canonicalDomain,
      targetDomain: canonicalDomain,
      publishPath: publishPath || '/blog',
      slug,
    });

    if (!blog) {
      return NextResponse.json({ success: false, error: 'Blog not found' }, { status: 404 });
    }

    // Attempt HTTP push
    try {
      await fetch(TENANT_SINGLE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(blog),
      });
    } catch (pushErr) {
      console.warn('[PUBLISH HTTP WARN] Could not push directly to tenant port 3002:', pushErr);
    }

    // Disk fallback
    saveToTenantDisk(blog);

    return NextResponse.json({
      success: true,
      message: `Blog "${blog.title}" published successfully to ${blog.publishedUrl}!`,
      blog,
      publishedDomain: blog.publishedDomain,
      publishedUrl: blog.publishedUrl,
    });
  } catch (error: any) {
    console.error('[PUBLISH ERROR]', error);
    return NextResponse.json({ success: false, error: 'Failed to publish article', detail: error?.message || String(error) }, { status: 500 });
  }
}
