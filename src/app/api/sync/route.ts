import { NextResponse } from 'next/server';
import { getAllBlogs, publishBlogById, normalizeDomain, getBlogById, BlogPost } from '@/lib/blogs';
import fs from 'fs';
import path from 'path';

const VALID_TENANTS = [
  'hutechlabs.com',
  'jhumjhumfoods.com',
  'sahajhr.in',
  'koraputcoffees.in',
  'company1.ai',
  'company.com',
  'company2.com',
];

function getTenantSyncEndpoints(canonicalDomain?: string): string[] {
  const endpoints: string[] = [];
  if (process.env.TENANT_SYNC_ENDPOINT) {
    endpoints.push(process.env.TENANT_SYNC_ENDPOINT);
  }
  if (process.env.TENANT_API_BASE_URL) {
    endpoints.push(`${process.env.TENANT_API_BASE_URL.replace(/\/$/, '')}/api/sync`);
  }
  if (canonicalDomain) {
    endpoints.push(`https://${canonicalDomain}/api/sync`);
  }
  endpoints.push(`http://127.0.0.1:3002/api/sync`);
  endpoints.push(`http://tenant-hutech:3002/api/sync`);
  return Array.from(new Set(endpoints));
}

function getTenantBulkEndpoints(): string[] {
  const endpoints: string[] = [];
  if (process.env.TENANT_BULK_ENDPOINT) {
    endpoints.push(process.env.TENANT_BULK_ENDPOINT);
  }
  if (process.env.TENANT_API_BASE_URL) {
    endpoints.push(`${process.env.TENANT_API_BASE_URL.replace(/\/$/, '')}/api/receive-blog/bulk`);
  }
  endpoints.push(`http://127.0.0.1:3002/api/receive-blog/bulk`);
  endpoints.push(`http://tenant-hutech:3002/api/receive-blog/bulk`);
  return Array.from(new Set(endpoints));
}
function getTenantBlogsFilePath(): string | null {
  const candidates = [
    path.join(process.cwd(), '..', 'tenant-hutech', 'src', 'data', 'blogs.json'),
    path.join(process.cwd(), 'tenant-hutech', 'src', 'data', 'blogs.json'),
    path.resolve(process.cwd(), '..', 'tenant-hutech', 'src', 'data', 'blogs.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ c)) return c;
  }
  return null;
}

function saveToTenantDisk(blog: BlogPost): boolean {
  try {
    const tenantFilePath = getTenantBlogsFilePath();
    if (!tenantFilePath) return false;
    const fileData = fs.readFileSync(/*turbopackIgnore: true*/ tenantFilePath, 'utf8');
    const blogs = JSON.parse(fileData) as BlogPost[];

    const canonicalDomain = normalizeDomain(blog.publishedDomain || blog.selectedDomain || blog.targetDomain || 'hutechlabs.com');
    const pathPrefix = blog.publishPath || '/blog';
    const cleanPath = pathPrefix.startsWith('/') ? pathPrefix : `/${pathPrefix}`;
    const fullUrl = `https://${canonicalDomain}${cleanPath}/${blog.slug}`;

    const publishedBlog: BlogPost = {
      ...blog,
      status: 'published',
      publishedDomain: canonicalDomain,
      selectedDomain: canonicalDomain,
      targetDomain: canonicalDomain,
      publishPath: cleanPath,
      generatedUrl: fullUrl,
      publishedUrl: fullUrl,
    };

    const existingIndex = blogs.findIndex(
      (b) => b.id === blog.id || (b.slug === blog.slug && normalizeDomain(b.publishedDomain) === canonicalDomain)
    );
    if (existingIndex >= 0) {
      blogs[existingIndex] = publishedBlog;
    } else {
      blogs.unshift(publishedBlog);
    }

    fs.writeFileSync(/*turbopackIgnore: true*/ tenantFilePath, JSON.stringify(blogs, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('[SYNC DISK FAIL]', err);
    return false;
  }
}

function bulkSaveToTenantDisk(publishedBlogs: BlogPost[]): boolean {
  try {
    const tenantFilePath = getTenantBlogsFilePath();
    if (!tenantFilePath) return false;
    const normalized = publishedBlogs.map((b) => {
      const canonical = normalizeDomain(b.publishedDomain || b.selectedDomain || b.targetDomain || 'hutechlabs.com');
      const pathPrefix = b.publishPath || '/blog';
      const cleanPath = pathPrefix.startsWith('/') ? pathPrefix : `/${pathPrefix}`;
      return {
        ...b,
        status: 'published' as const,
        publishedDomain: canonical,
        selectedDomain: canonical,
        targetDomain: canonical,
        publishPath: cleanPath,
        publishedUrl: b.publishedUrl || `https://${canonical}${cleanPath}/${b.slug}`,
      };
    });

    fs.writeFileSync(/*turbopackIgnore: true*/ tenantFilePath, JSON.stringify(normalized, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('[SYNC BULK DISK FAIL]', err);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    let body: any = null;
    try {
      body = await request.json();
    } catch {
      body = null;
    }

    // 1. Single Blog Sync Payload Pattern: { blog: { ... } } or { id, targetDomain, ... }
    if (body && (body.blog || body.id)) {
      const blogInput = body.blog || {};
      const blogId = blogInput.id || body.id;
      const rawDomain =
        body.tenant?.domain ||
        body.publishedDomain ||
        body.targetDomain ||
        blogInput.publishedDomain ||
        blogInput.selectedDomain;
      const canonicalDomain = normalizeDomain(rawDomain);
      const publishPath = body.publishPath || blogInput.publishPath || body.path || '/blog';

      console.log(`[SYNC REQUEST] Incoming sync request for blogId="${blogId}", domain="${canonicalDomain}"`);

      if (!canonicalDomain || !VALID_TENANTS.includes(canonicalDomain)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Tenant domain not found or invalid',
            domain: canonicalDomain || rawDomain || 'unknown',
          },
          { status: 400 }
        );
      }

      let blog = getBlogById(blogId);
      if (!blog && blogInput.id && blogInput.title) {
        blog = blogInput as BlogPost;
      }

      if (!blog) {
        return NextResponse.json(
          {
            success: false,
            error: 'Blog not found',
            domain: canonicalDomain,
          },
          { status: 404 }
        );
      }

      const publishedBlog = publishBlogById(blog.id, {
        publishedDomain: canonicalDomain,
        selectedDomain: canonicalDomain,
        targetDomain: canonicalDomain,
        publishPath,
        slug: blogInput.slug || blog.slug,
      });

      if (!publishedBlog) {
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to update blog status to published',
            domain: canonicalDomain,
          },
          { status: 500 }
        );
      }

      // Synchronize to Tenant Application over HTTP via candidate endpoints
      let httpSuccess = false;
      const syncEndpoints = getTenantSyncEndpoints(canonicalDomain);
      for (const endpoint of syncEndpoints) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Host: canonicalDomain,
            },
            body: JSON.stringify({ blog: publishedBlog }),
          });

          if (res.ok) {
            httpSuccess = true;
            console.log(`[SYNC HTTP SUCCESS] Blog synced via ${endpoint} for ${canonicalDomain}`);
            break;
          }
        } catch (httpErr) {
          // try next candidate
        }
      }

      const diskSuccess = saveToTenantDisk(publishedBlog);

      if (!httpSuccess && !diskSuccess) {
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to synchronize blog to tenant website',
            domain: canonicalDomain,
          },
          { status: 502 }
        );
      }

      const cleanPath = publishPath.startsWith('/') ? publishPath : `/${publishPath}`;
      const publishedUrl = publishedBlog.publishedUrl || `https://${canonicalDomain}${cleanPath}/${publishedBlog.slug}`;

      return NextResponse.json({
        success: true,
        domain: canonicalDomain,
        url: publishedUrl,
        blog: publishedBlog,
      });
    }

    // 2. Bulk Sync / Reconcile All Published Blogs
    const publishedBlogs = getAllBlogs().filter((b) => b.status === 'published');

    let httpBulkSuccess = false;
    const bulkEndpoints = getTenantBulkEndpoints();
    for (const endpoint of bulkEndpoints) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(publishedBlogs),
        });
        if (res.ok) {
          httpBulkSuccess = true;
          break;
        }
      } catch (err) {
        // try next candidate
      }
    }

    const diskBulkSuccess = bulkSaveToTenantDisk(publishedBlogs);

    if (!httpBulkSuccess && !diskBulkSuccess) {
      return NextResponse.json(
        {
          success: false,
          error: 'Bulk reconciliation failed',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Sync complete. ${publishedBlogs.length} published blogs reconciled across tenant sites.`,
      count: publishedBlogs.length,
    });
  } catch (err: any) {
    console.error('[SYNC API FATAL EXCEPTION]', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error during synchronization',
        detail: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
