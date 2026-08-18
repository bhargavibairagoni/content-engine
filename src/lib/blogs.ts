import fs from 'fs';
import path from 'path';

export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
}

export type BlogStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'published';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: BlogAuthor;
  category: string;
  readTime: string;
  publishedAt: string;
  thumbnail: string;
  status: BlogStatus;
  adminComment?: string;
  selectedDomain?: string;
  publishedDomain?: string;
  targetDomain?: string;
  publishPath?: string;
  generatedUrl?: string;
  publishedUrl?: string;
  submittedBy?: string;
  submittedDate?: string;
  updatedAt?: string;
}

const blogsFilePath = path.join(process.cwd(), 'src', 'data', 'blogs.json');

export function getAllBlogs(): BlogPost[] {
  try {
    const fileData = fs.readFileSync(blogsFilePath, 'utf8');
    return JSON.parse(fileData) as BlogPost[];
  } catch (error) {
    return [];
  }
}

export function getBlogById(id: string): BlogPost | null {
  const blogs = getAllBlogs();
  return blogs.find((b) => b.id === id) || null;
}

function saveBlogs(blogs: BlogPost[]): boolean {
  try {
    fs.writeFileSync(blogsFilePath, JSON.stringify(blogs, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing blogs.json:', error);
    return false;
  }
}

export function normalizeDomain(rawStr?: string | null): string {
  if (!rawStr) return '';
  let cleaned = rawStr.trim().toLowerCase();
  cleaned = cleaned.replace(/^https?:\/\//, '');
  cleaned = cleaned.split('/')[0];
  cleaned = cleaned.split(':')[0];
  if (cleaned.startsWith('www.')) {
    cleaned = cleaned.slice(4);
  }
  return cleaned;
}

export function publishBlogById(
  id: string,
  options?: {
    publishedDomain?: string;
    selectedDomain?: string;
    targetDomain?: string;
    publishPath?: string;
    slug?: string;
    publishedUrl?: string;
  }
): BlogPost | null {
  const blogs = getAllBlogs();
  const index = blogs.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const rawDomain =
    options?.publishedDomain ||
    options?.selectedDomain ||
    options?.targetDomain ||
    blogs[index].selectedDomain ||
    blogs[index].targetDomain ||
    'hutechlabs.com';

  const canonicalDomain = normalizeDomain(rawDomain) || 'hutechlabs.com';
  const pathToUse = options?.publishPath || blogs[index].publishPath || '/blog';
  const cleanPath = pathToUse.startsWith('/') ? pathToUse : `/${pathToUse}`;
  const slugToUse = options?.slug || blogs[index].slug;
  const fullUrl = `https://${canonicalDomain}${cleanPath}/${slugToUse}`;

  blogs[index].status = 'published';
  blogs[index].publishedAt = blogs[index].publishedAt || new Date().toISOString().split('T')[0];
  blogs[index].updatedAt = new Date().toISOString();
  blogs[index].targetDomain = canonicalDomain;
  blogs[index].selectedDomain = canonicalDomain;
  blogs[index].publishedDomain = canonicalDomain;
  blogs[index].publishPath = cleanPath;
  blogs[index].slug = slugToUse;
  blogs[index].generatedUrl = fullUrl;
  blogs[index].publishedUrl = fullUrl;

  if (saveBlogs(blogs)) {
    return blogs[index];
  }
  return null;
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function createBlog(data: Partial<BlogPost>): BlogPost | null {
  try {
    const blogs = getAllBlogs();
    const nextId = `blog-${Date.now()}`;
    const title = data.title || 'Untitled Article';
    const slug = data.slug ? slugify(data.slug) : slugify(title);
    const rawDomain = data.selectedDomain || data.publishedDomain || data.targetDomain || 'hutechlabs.com';
    const canonicalDomain = normalizeDomain(rawDomain) || 'hutechlabs.com';
    const pathPrefix = data.publishPath || '/blog';
    const cleanPath = pathPrefix.startsWith('/') ? pathPrefix : `/${pathPrefix}`;
    const genUrl = `https://${canonicalDomain}${cleanPath}/${slug}`;

    const newBlog: BlogPost = {
      id: nextId,
      slug,
      title,
      excerpt: data.excerpt || '',
      content: data.content || '',
      author: data.author || { name: 'Sarah Jenkins', role: 'Senior Tech Writer', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
      category: data.category || 'Developer Tools',
      readTime: data.readTime || '4 min read',
      publishedAt: data.publishedAt || '',
      thumbnail: data.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200',
      status: (data.status as BlogStatus) || 'draft',
      adminComment: data.adminComment || '',
      selectedDomain: canonicalDomain,
      targetDomain: canonicalDomain,
      publishedDomain: canonicalDomain,
      publishPath: cleanPath,
      generatedUrl: genUrl,
      publishedUrl: genUrl,
      submittedBy: data.submittedBy || data.author?.name || 'Sarah Jenkins',
      submittedDate: data.submittedDate || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (newBlog.status === 'published' && !newBlog.publishedAt) {
      newBlog.publishedAt = new Date().toISOString().split('T')[0];
    }

    blogs.unshift(newBlog);
    if (saveBlogs(blogs)) {
      return newBlog;
    }
    return null;
  } catch (err) {
    console.error('createBlog error', err);
    return null;
  }
}

export function updateBlog(id: string, data: Partial<BlogPost>): BlogPost | null {
  const blogs = getAllBlogs();
  const index = blogs.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const current = blogs[index];
  const rawDomain =
    data.selectedDomain ||
    data.publishedDomain ||
    data.targetDomain ||
    current.selectedDomain ||
    current.publishedDomain ||
    'hutechlabs.com';

  const canonicalDomain = normalizeDomain(rawDomain) || 'hutechlabs.com';
  const pathToUse = data.publishPath || current.publishPath || '/blog';
  const cleanPath = pathToUse.startsWith('/') ? pathToUse : `/${pathToUse}`;
  const slugToUse = data.slug ? slugify(data.slug) : current.slug;
  const genUrl = `https://${canonicalDomain}${cleanPath}/${slugToUse}`;

  const updated: BlogPost = {
    ...current,
    ...data,
    slug: slugToUse,
    selectedDomain: canonicalDomain,
    targetDomain: canonicalDomain,
    publishedDomain: canonicalDomain,
    publishPath: cleanPath,
    generatedUrl: genUrl,
    publishedUrl: genUrl,
    submittedBy: data.submittedBy || current.submittedBy || current.author.name,
    submittedDate: data.status === 'pending_approval' ? new Date().toISOString() : (current.submittedDate || new Date().toISOString()),
    updatedAt: new Date().toISOString(),
  };

  blogs[index] = updated;
  if (saveBlogs(blogs)) {
    return updated;
  }
  return null;
}

export function updateBlogStatus(
  id: string,
  status: BlogStatus,
  adminComment?: string
): BlogPost | null {
  const blogs = getAllBlogs();
  const index = blogs.findIndex((b) => b.id === id);
  if (index === -1) return null;

  blogs[index].status = status;
  if (adminComment !== undefined) {
    blogs[index].adminComment = adminComment;
  }
  blogs[index].updatedAt = new Date().toISOString();

  if (saveBlogs(blogs)) {
    return blogs[index];
  }
  return null;
}

export function duplicateBlog(id: string): BlogPost | null {
  const blog = getBlogById(id);
  if (!blog) return null;

  const duplicatedData: Partial<BlogPost> = {
    title: `${blog.title} (Copy)`,
    slug: `${blog.slug}-copy`,
    excerpt: blog.excerpt,
    content: blog.content,
    author: blog.author,
    category: blog.category,
    readTime: blog.readTime,
    thumbnail: blog.thumbnail,
    status: 'draft',
    selectedDomain: blog.selectedDomain,
    targetDomain: blog.targetDomain,
    publishPath: blog.publishPath,
  };

  return createBlog(duplicatedData);
}

export function deleteBlogById(id: string): BlogPost | null {
  try {
    const blogs = getAllBlogs();
    const index = blogs.findIndex((b) => b.id === id);
    if (index === -1) return null;
    const [deleted] = blogs.splice(index, 1);
    saveBlogs(blogs);
    return deleted;
  } catch (err) {
    console.error('deleteBlogById error', err);
    return null;
  }
}

export function getTenantBlogsFilePath(): string | null {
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

export function deleteFromTenantDisk(id: string, slug?: string, publishedDomain?: string): boolean {
  try {
    const tenantFilePath = getTenantBlogsFilePath();
    if (!tenantFilePath) return false;
    const fileData = fs.readFileSync(/*turbopackIgnore: true*/ tenantFilePath, 'utf8');
    let blogs = JSON.parse(fileData) as BlogPost[];
    const targetNorm = publishedDomain ? normalizeDomain(publishedDomain) : null;

    const index = blogs.findIndex((b) => {
      const matchesIdOrSlug = (id && b.id === id) || (slug && b.slug === slug);
      if (!matchesIdOrSlug) return false;
      if (targetNorm) {
        const blogDomain = b.publishedDomain || b.selectedDomain || b.targetDomain || '';
        return normalizeDomain(blogDomain) === targetNorm;
      }
      return true;
    });

    if (index === -1) return false;
    blogs.splice(index, 1);
    fs.writeFileSync(tenantFilePath, JSON.stringify(blogs, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('[DELETE TENANT DISK FAIL]', err);
    return false;
  }
}
