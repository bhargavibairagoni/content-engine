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

  let domainToUse =
    options?.publishedDomain ||
    options?.selectedDomain ||
    options?.targetDomain ||
    blogs[index].selectedDomain ||
    blogs[index].targetDomain ||
    'https://hutechlabs.com/';

  if (!domainToUse.startsWith('http://') && !domainToUse.startsWith('https://')) {
    domainToUse = `https://${domainToUse}`;
  }

  const pathToUse = options?.publishPath || blogs[index].publishPath || '/blog';
  const slugToUse = options?.slug || blogs[index].slug;
  const cleanDomain = domainToUse.endsWith('/') ? domainToUse.slice(0, -1) : domainToUse;
  const fullUrl = options?.publishedUrl || `${cleanDomain}${pathToUse.startsWith('/') ? '' : '/'}${pathToUse}/${slugToUse}`;

  blogs[index].status = 'published';
  blogs[index].publishedAt = new Date().toISOString().split('T')[0];
  blogs[index].updatedAt = new Date().toISOString();
  blogs[index].targetDomain = domainToUse;
  blogs[index].selectedDomain = domainToUse;
  blogs[index].publishedDomain = domainToUse;
  blogs[index].publishPath = pathToUse;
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
    let domain = data.selectedDomain || data.publishedDomain || data.targetDomain || 'https://hutechlabs.com/';
    if (!domain.startsWith('http://') && !domain.startsWith('https://')) {
      domain = `https://${domain}`;
    }
    const pathPrefix = data.publishPath || '/blog';
    const cleanDomain = domain.endsWith('/') ? domain.slice(0, -1) : domain;
    const genUrl = data.generatedUrl || `${cleanDomain}${pathPrefix}/${slug}`;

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
      selectedDomain: domain,
      targetDomain: domain,
      publishedDomain: domain,
      publishPath: pathPrefix,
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
  let domainToUse =
    data.selectedDomain ||
    data.publishedDomain ||
    data.targetDomain ||
    current.selectedDomain ||
    current.publishedDomain ||
    'https://hutechlabs.com/';

  if (!domainToUse.startsWith('http://') && !domainToUse.startsWith('https://')) {
    domainToUse = `https://${domainToUse}`;
  }

  const pathToUse = data.publishPath || current.publishPath || '/blog';
  const slugToUse = data.slug ? slugify(data.slug) : current.slug;
  const cleanDomain = domainToUse.endsWith('/') ? domainToUse.slice(0, -1) : domainToUse;
  const genUrl = `${cleanDomain}${pathToUse.startsWith('/') ? '' : '/'}${pathToUse}/${slugToUse}`;

  const updated: BlogPost = {
    ...current,
    ...data,
    slug: slugToUse,
    selectedDomain: domainToUse,
    targetDomain: domainToUse,
    publishedDomain: domainToUse,
    publishPath: pathToUse,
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
