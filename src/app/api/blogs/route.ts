import { NextResponse } from 'next/server';
import { deleteBlogById, getAllBlogs } from '@/lib/blogs';

const TENANT_BULK_ENDPOINT = 'http://127.0.0.1:3002/api/receive-blog/bulk';

async function reconcileTenantPublishedBlogs() {
  const published = getAllBlogs().filter((b) => b.status === 'published');
  await fetch(TENANT_BULK_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(published),
  });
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
    try {
      await fetch('http://127.0.0.1:3002/api/receive-blog', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deleted.id, slug: deleted.slug }),
      });
    } catch (err) {
      console.warn('Failed to notify tenant of delete:', err);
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
