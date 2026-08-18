import { NextResponse } from 'next/server';
import { getBlogById, updateBlog, deleteBlogById, normalizeDomain, deleteFromTenantDisk } from '@/lib/blogs';

function getTenantSyncEndpoints(canonicalDomain: string): string[] {
  const endpoints: string[] = [];
  if (process.env.TENANT_SYNC_ENDPOINT) {
    endpoints.push(process.env.TENANT_SYNC_ENDPOINT);
  }
  if (process.env.TENANT_API_BASE_URL) {
    endpoints.push(`${process.env.TENANT_API_BASE_URL.replace(/\/$/, '')}/api/sync`);
  }
  endpoints.push(`https://${canonicalDomain}/api/sync`);
  endpoints.push(`http://127.0.0.1:3002/api/sync`);
  endpoints.push(`http://tenant-hutech:3002/api/sync`);
  return Array.from(new Set(endpoints));
}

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
  const blog = getBlogById(id);

  if (!blog) {
    return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
  }

  const isPublished = blog.status === 'published';
  const rawDomain = blog.publishedDomain || blog.selectedDomain || blog.targetDomain || 'hutechlabs.com';
  const canonicalDomain = normalizeDomain(rawDomain) || 'hutechlabs.com';

  if (isPublished) {
    let httpSuccess = false;
    const syncEndpoints = getTenantSyncEndpoints(canonicalDomain);
    const syncPayload = {
      action: 'unpublish',
      blogId: blog.id,
      id: blog.id,
      slug: blog.slug,
      publishedDomain: canonicalDomain,
      publishPath: blog.publishPath || '/blog',
    };

    let lastError: string | null = null;
    let lastStatus: number | null = null;
    let lastUrl: string | null = null;

    for (const endpoint of syncEndpoints) {
      try {
        lastUrl = endpoint;
        let res = await fetch(endpoint, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Host: canonicalDomain,
          },
          body: JSON.stringify(syncPayload),
        });

        if (!res.ok) {
          // Fallback to POST with action=unpublish
          res = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Host: canonicalDomain,
            },
            body: JSON.stringify(syncPayload),
          });
        }

        lastStatus = res.status;
        if (res.ok) {
          httpSuccess = true;
          console.log(`[UNPUBLISH HTTP SUCCESS] Blog synced deletion via ${endpoint} for domain ${canonicalDomain}`);
          break;
        } else {
          const errText = await res.text();
          lastError = `Status ${res.status}: ${errText}`;
        }
      } catch (pushErr: any) {
        lastError = pushErr?.message || String(pushErr);
      }
    }

    // Disk fallback
    const diskSuccess = deleteFromTenantDisk(blog.id, blog.slug, canonicalDomain);

    if (!httpSuccess && !diskSuccess) {
      console.error('[UNPUBLISH SYNC FAILURE]', {
        blogId: blog.id,
        slug: blog.slug,
        publishedDomain: canonicalDomain,
        action: 'unpublish',
        requestUrl: lastUrl,
        responseStatus: lastStatus,
        errorMessage: lastError || 'Failed disk and HTTP sync',
      });

      return NextResponse.json(
        {
          success: false,
          error: 'Blog deletion could not be synchronized with the tenant.',
          detail: lastError,
        },
        { status: 502 }
      );
    }
  }

  const deleted = deleteBlogById(id);

  if (!deleted) {
    return NextResponse.json({ error: 'Blog delete failed' }, { status: 404 });
  }

  const successMessage = isPublished
    ? `Blog deleted and unpublished successfully from ${canonicalDomain}.`
    : `Blog "${deleted.title}" deleted successfully.`;

  return NextResponse.json({
    success: true,
    message: successMessage,
    blog: deleted,
  });
}
