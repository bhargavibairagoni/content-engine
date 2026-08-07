import { NextResponse } from 'next/server';
import { updateBlogStatus } from '@/lib/blogs';

export async function POST(request: Request) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Blog ID is required' }, { status: 400 });
    }

    const approved = updateBlogStatus(id, 'approved', '');
    if (!approved) {
      return NextResponse.json({ error: 'Blog not found or approval failed' }, { status: 404 });
    }

    return NextResponse.json({
      message: `Blog "${approved.title}" approved successfully!`,
      blog: approved,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to approve blog' }, { status: 500 });
  }
}
