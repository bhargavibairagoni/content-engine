import { NextResponse } from 'next/server';
import { getAllBlogs, publishBlogById } from '@/lib/blogs';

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
    const { id } = await request.json();
    const blog = publishBlogById(id);

    if (!blog) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    // Cross-Site Publishing Push / Webhook to Tenant Website (tenant-hutech on Port 3002)
    try {
      const tenantResponse = await fetch('http://127.0.0.1:3002/api/receive-blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(blog),
      });

      if (!tenantResponse.ok) {
        console.warn('Tenant site receiving endpoint returned non-200');
      }
    } catch (pushErr) {
      console.warn('Could not push directly to tenant port 3002 (tenant server might be starting up)', pushErr);
    }

    try {
      await reconcileTenantPublishedBlogs();
    } catch (reconcileErr) {
      console.warn('Tenant bulk sync failed after publish:', reconcileErr);
    }

    return NextResponse.json({
      message: 'Blog published and pushed to tenant-hutech website!',
      blog,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to publish' }, { status: 500 });
  }
}
