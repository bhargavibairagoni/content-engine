import { NextResponse } from 'next/server';
import { getBlogById, updateBlog, deleteBlogById } from '@/lib/blogs';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const blog = getBlogById(id);

  if (!blog) {
    return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
  }

  return NextResponse.json(blog);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updated = updateBlog(id, body);

    if (!updated) {
      return NextResponse.json({ error: 'Failed to update blog' }, { status: 400 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteBlogById(id);

  if (!deleted) {
    return NextResponse.json({ error: 'Blog not found or delete failed' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Blog deleted successfully', blog: deleted });
}
