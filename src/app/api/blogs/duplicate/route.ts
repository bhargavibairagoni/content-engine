import { NextResponse } from 'next/server';
import { duplicateBlog } from '@/lib/blogs';

export async function POST(request: Request) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Blog ID is required' }, { status: 400 });
    }

    const duplicated = duplicateBlog(id);
    if (!duplicated) {
      return NextResponse.json({ error: 'Blog not found or duplication failed' }, { status: 404 });
    }

    return NextResponse.json({
      message: 'Blog duplicated successfully as a new draft',
      blog: duplicated,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to duplicate blog' }, { status: 500 });
  }
}
