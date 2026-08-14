import { NextResponse } from 'next/server';
import { deleteBlogById, getAllBlogs } from '@/lib/blogs';

function getTenantReceiveEndpoints(): { bulk: string[]; single: string[] } {
  const bulk: string[] = [];
  const single: string[] = [];
  if (process.env.TENANT_API_BASE_URL) {
    const base = process.env.TENANT_API_BASE_URL.replace(/\/$/, '');
    bulk.push(`${base}/api/receive-blog/bulk`);
    single.push(`${base}/api/receive-blog`);
  }
  bulk.push('http://127.0.0.1:3002/api/receive-blog/bulk');
  bulk.push('http://tenant-hutech:3002/api/receive-blog/bulk');
  single.push('http://127.0.0.1:3002/api/receive-blog');
  single.push('http://tenant-hutech:3002/api/receive-blog');

  return {
    bulk: Array.from(new Set(bulk)),
    single: Array.from(new Set(single)),
  };
}

async function reconcileTenantPublishedBlogs() {
  const published = getAllBlogs().filter((b) => b.status === 'published');
  const { bulk } = getTenantReceiveEndpoints();
  for (const endpoint of bulk) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(published),
      });
      if (res.ok) break;
    } catch {
      // try next
    }
  }
}

export async function GET() {
  return NextResponse.json(getAllBlogs());
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { createBlog } = await import('@/lib/blogs');
    const newBlog = createBlog(body);
    if (!newBlog) return NextResponse.json({ error: 'Failed to create blog' }, { status: 500 });
    return NextResponse.json(newBlog, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const deleted = deleteBlogById(body.id);
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Notify tenant to remove the blog and reconcile the full published state.
    const { single } = getTenantReceiveEndpoints();
    for (const endpoint of single) {
      try {
        const res = await fetch(endpoint, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: deleted.id, slug: deleted.slug }),
        });
        if (res.ok) break;
      } catch (err) {
        // try next
      }
    }

    try {
      await reconcileTenantPublishedBlogs();
    } catch (syncErr) {
      console.warn('Tenant bulk sync failed after delete:', syncErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
