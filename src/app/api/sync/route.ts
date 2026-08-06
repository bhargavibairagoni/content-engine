import { NextResponse } from 'next/server';
import { getAllBlogs } from '@/lib/blogs';

export async function POST() {
  try {
    const blogs = getAllBlogs().filter((b) => b.status === 'published');
    const res = await fetch('http://127.0.0.1:3002/api/receive-blog/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blogs),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: 'Tenant sync failed', detail: text }, { status: 502 });
    }

    return NextResponse.json({ message: 'Sync complete' });
  } catch (err) {
    return NextResponse.json({ error: 'Sync error' }, { status: 500 });
  }
}
