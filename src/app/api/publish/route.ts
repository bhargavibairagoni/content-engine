import { NextResponse } from 'next/server';
import { normalizeDomain, publishBlogById, getBlogById, BlogPost } from '@/lib/blogs';
import fs from 'fs';
import path from 'path';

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
    console.error('[PUBLISH DISK FAIL]', err);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, publishedDomain, targetDomain, selectedDomain, publishPath, slug } = body || {};
    if (!id) {
      return NextResponse.json({ success: false, error: 'Blog ID is required' }, { status: 400 });
    }

    const rawDomain = publishedDomain || targetDomain || selectedDomain || 'hutechlabs.com';
    const canonicalDomain = normalizeDomain(rawDomain) || 'hutechlabs.com';

    const blog = publishBlogById(id, {
      publishedDomain: canonicalDomain,
      selectedDomain: canonicalDomain,
      targetDomain: canonicalDomain,
      publishPath: publishPath || '/blog',
      slug,
    });

    if (!blog) {
      return NextResponse.json({ success: false, error: 'Blog not found' }, { status: 404 });
    }

    // Attempt HTTP push to Tenant Website /api/sync over dynamic candidate endpoints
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
          body: JSON.stringify({ blog }),
        });

        if (res.ok) {
          httpSuccess = true;
          console.log(`[PUBLISH HTTP SUCCESS] Blog synced successfully via ${endpoint} for domain ${canonicalDomain}`);
          break;
        }
      } catch (pushErr) {
        // continue to next endpoint candidate
      }
    }

    // Disk fallback
    const diskSuccess = saveToTenantDisk(blog);

    if (!httpSuccess && !diskSuccess) {
      return NextResponse.json(
        { success: false, error: 'Failed to synchronize blog to tenant website' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Blog "${blog.title}" published successfully to ${blog.publishedUrl}!`,
      blog,
      publishedDomain: blog.publishedDomain,
      publishedUrl: blog.publishedUrl,
    });
  } catch (error: any) {
    console.error('[PUBLISH ERROR]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to publish article', detail: error?.message || String(error) },
      { status: 500 }
    );
  }
}
