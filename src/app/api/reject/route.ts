import { NextResponse } from 'next/server';
import { updateBlogStatus } from '@/lib/blogs';

export async function POST(request: Request) {
  try {
    const { id, adminComment } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Blog ID is required' }, { status: 400 });
    }

    if (!adminComment || !adminComment.trim()) {
      return NextResponse.json({ error: 'Rejection feedback comments are required' }, { status: 400 });
    }

    const rejected = updateBlogStatus(id, 'rejected', adminComment.trim());
    if (!rejected) {
      return NextResponse.json({ error: 'Blog not found or rejection failed' }, { status: 404 });
    }

    return NextResponse.json({
      message: `Blog "${rejected.title}" rejected and returned to author with comments.`,
      blog: rejected,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to reject blog' }, { status: 500 });
  }
}
