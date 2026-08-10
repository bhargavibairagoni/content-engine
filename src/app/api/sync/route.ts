import { NextResponse } from 'next/server';
import { getAllBlogs, publishBlogById, normalizeDomain, getBlogById, BlogPost } from '@/lib/blogs';
import fs from 'fs';
import path from 'path';

// Valid tenant domains in system
const VALID_TENANTS = [
  'hutechlabs.com',
  'jhumjhumfoods.com',
  'sahajhr.in',
  'koraputcoffees.in',
  'company1.ai',
  'company.com',
  'company2.com',
];

const TENANT_SINGLE_ENDPOINT = 'http://127.0.0.1:3002/api/receive-blog';
const TENANT_BULK_ENDPOINT = 'http://127.0.0.1:3002/api/receive-blog/bulk';
const TENANT_BLOGS_FILE = path.join(process.cwd(), '..', 'tenant-hutech', 'src', 'data', 'blogs.json');

// Direct disk sync fallback to guarantee reliability
function saveToTenantDisk(blog: BlogPost): boolean {
  try {
    if (!fs.existsSync(TENANT_BLOGS_FILE)) return false;
    const fileData = fs.readFileSync(TENANT_BLOGS_FILE, 'utf8');
    const blogs = JSON.parse(fileData) as BlogPost[];
    
    const canonicalDomain = normalizeDomain(blog.publishedDomain || blog.selectedDomain || blog.targetDomain);
    const publishedBlog: BlogPost = {
      ...blog,
      status: 'published',
      publishedDomain: canonicalDomain,
      selectedDomain: canonicalDomain,
      targetDomain: canonicalDomain,
      publishPath: blog.publishPath || '/blog',
      publishedUrl: blog.publishedUrl || `https://${canonicalDomain}${blog.publishPath || '/blog'}/${blog.slug}`,
    };

    const existingIndex = blogs.findIndex((b) => b.id === blog.id || (b.slug === blog.slug && normalizeDomain(b.publishedDomain) === canonicalDomain));
    if (existingIndex >= 0) {
      blogs[existingIndex] = publishedBlog;
    } else {
      blogs.unshift(publishedBlog);
    }

    fs.writeFileSync(TENANT_BLOGS_FILE, JSON.stringify(blogs, null, 2), 'utf8');
    console.log(`[SYNC DISK SUCCESS] Blog "${blog.title}" persisted to tenant store for ${canonicalDomain}`);
    return true;
  } catch (err) {
    console.error('[SYNC DISK FAIL]', err);
    return false;
  }
}

function bulkSaveToTenantDisk(publishedBlogs: BlogPost[]): boolean {
  try {
    if (!fs.existsSync(TENANT_BLOGS_FILE)) return false;
    const normalized = publishedBlogs.map((b) => {
      const canonical = normalizeDomain(b.publishedDomain || b.selectedDomain || b.targetDomain);
      const pathPrefix = b.publishPath || '/blog';
      return {
        ...b,
        status: 'published',
        publishedDomain: canonical,
        selectedDomain: canonical,
        targetDomain: canonical,
        publishPath: pathPrefix,
        publishedUrl: b.publishedUrl || `https://${canonical}${pathPrefix}/${b.slug}`,
      };
    });

    fs.writeFileSync(TENANT_BLOGS_FILE, JSON.stringify(normalized, null, 2), 'utf8');
    console.log(`[SYNC BULK DISK SUCCESS] Reconciled ${normalized.length} published blogs to tenant store`);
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

    // 1. Single Blog Sync Payload Pattern: { blog, tenant: { domain }, publishPath }
    // OR { id, targetDomain / publishedDomain, publishPath, slug }
    if (body && (body.blog || body.id)) {
      const blogInput = body.blog || {};
      const blogId = blogInput.id || body.id;
      const rawDomain = body.tenant?.domain || body.publishedDomain || body.targetDomain || blogInput.publishedDomain || blogInput.selectedDomain;
      const canonicalDomain = normalizeDomain(rawDomain);
      const publishPath = body.publishPath || blogInput.publishPath || body.path || '/blog';

      console.log(`[SYNC REQUEST] Incoming sync request for blogId="${blogId}", domain="${canonicalDomain}"`);

      // 2. Validate selected tenant domain
      if (!canonicalDomain || !VALID_TENANTS.includes(canonicalDomain)) {
        console.warn(`[SYNC REJECTED] Invalid domain target: "${rawDomain}" (Normalized: "${canonicalDomain}")`);
        return NextResponse.json(
          {
            success: false,
            error: 'Tenant domain not found or invalid',
            domain: canonicalDomain || rawDomain || 'unknown',
          },
          { status: 400 }
        );
      }

      // Find blog or publish if ID provided
      let blog = getBlogById(blogId);
      if (!blog && blogInput.id) {
        blog = blogInput as BlogPost;
      }

      if (!blog) {
        console.warn(`[SYNC REJECTED] Blog not found for id: "${blogId}"`);
        return NextResponse.json(
          {
            success: false,
            error: 'Blog not found',
            domain: canonicalDomain,
          },
          { status: 404 }
        );
      }

      // 3. Validate / Update Blog Status
      const publishedBlog = publishBlogById(blog.id, {
        publishedDomain: canonicalDomain,
        selectedDomain: canonicalDomain,
        targetDomain: canonicalDomain,
        publishPath,
        slug: blogInput.slug || blog.slug,
      });

      if (!publishedBlog) {
        console.error(`[SYNC ERROR] Failed to update published blog status in Content Engine`);
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to update blog status to published',
            domain: canonicalDomain,
          },
          { status: 500 }
        );
      }

      // 4. Synchronize to Tenant Application
      let httpSuccess = false;
      try {
        const res = await fetch(TENANT_SINGLE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(publishedBlog),
        });
        if (res.ok) {
          httpSuccess = true;
          console.log(`[SYNC HTTP SUCCESS] Pushed blog to tenant port 3002 webhook`);
        } else {
          const detail = await res.text();
          console.warn(`[SYNC HTTP WARN] Tenant port 3002 responded with status ${res.status}: ${detail}`);
        }
      } catch (httpErr) {
        console.warn(`[SYNC HTTP EXCEPTION] Port 3002 push failed, engaging disk fallback:`, httpErr);
      }

      // Fallback disk save
      const diskSuccess = saveToTenantDisk(publishedBlog);

      if (!httpSuccess && !diskSuccess) {
        console.error(`[SYNC FAILURE] Both HTTP push and disk fallback failed for domain ${canonicalDomain}`);
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to synchronize blog to tenant website',
            domain: canonicalDomain,
          },
          { status: 502 }
        );
      }

      const publishedUrl = publishedBlog.publishedUrl || `https://${canonicalDomain}${publishPath}/${publishedBlog.slug}`;

      console.log(`[SYNC SUCCESS] Synchronized blog "${publishedBlog.title}" -> ${publishedUrl}`);

      return NextResponse.json({
        success: true,
        domain: canonicalDomain,
        url: publishedUrl,
        blog: publishedBlog,
      });
    }

    // 5. Bulk Sync / Reconcile All Published Blogs (No payload or empty object)
    const publishedBlogs = getAllBlogs().filter((b) => b.status === 'published');
    
    let httpBulkSuccess = false;
    try {
      const res = await fetch(TENANT_BULK_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(publishedBlogs),
      });
      if (res.ok) {
        httpBulkSuccess = true;
        console.log(`[SYNC BULK HTTP SUCCESS] Reconciled ${publishedBlogs.length} blogs over HTTP`);
      }
    } catch (err) {
      console.warn(`[SYNC BULK HTTP WARN] HTTP bulk push failed, fallback to disk:`, err);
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
    console.error('[SYNC API FATAL UNHANDLED EXCEPTION]', err);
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
