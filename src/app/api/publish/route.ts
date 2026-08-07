import { NextResponse } from 'next/server';
import { getAllBlogs, publishBlogById } from '@/lib/blogs';

const TENANT_SINGLE_ENDPOINT = 'http://127.0.0.1:3002/api/receive-blog';
const TENANT_BULK_ENDPOINT = 'http://127.0.0.1:3002/api/receive-blog/bulk';

async function reconcileTenantPublishedBlogs() {
  const published = getAllBlogs().filter((b) => b.status === 'published');
  await fetch(TENANT_BULK_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(published),
  });
}

export async function POST(request: Request) {
  try {
    const { id, publishedDomain, targetDomain, publishPath, slug } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Blog ID is required' }, { status: 400 });
    }

    const domainToUse = publishedDomain || targetDomain || 'hutechsolutions.ai';
    const blog = publishBlogById(id, {
      publishedDomain: domainToUse,
      targetDomain: domainToUse,
      publishPath: publishPath || '/blog',
      slug,
    });

    if (!blog) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    // Push published post directly to Tenant Website webhook
    try {
      await fetch(TENANT_SINGLE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(blog),
      });
    } catch (pushErr) {
      console.warn('Could not push directly to tenant port 3002', pushErr);
    }

    try {
      await reconcileTenantPublishedBlogs();
    } catch (reconcileErr) {
      console.warn('Tenant bulk sync failed after publish:', reconcileErr);
    }

    return NextResponse.json({
      message: `Blog "${blog.title}" published successfully to ${blog.publishedUrl}!`,
      blog,
      publishedDomain: blog.publishedDomain,
      publishedUrl: blog.publishedUrl,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to publish' }, { status: 500 });
  }
}
