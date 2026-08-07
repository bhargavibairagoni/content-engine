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
  targetDomain?: string;
  publishPath?: string;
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
  options?: { targetDomain?: string; publishPath?: string; slug?: string }
): BlogPost | null {
  const blogs = getAllBlogs();
  const index = blogs.findIndex((b) => b.id === id);
  if (index === -1) return null;

  blogs[index].status = 'published';
  blogs[index].publishedAt = new Date().toISOString().split('T')[0];
  blogs[index].updatedAt = new Date().toISOString();
  
  if (options?.targetDomain) blogs[index].targetDomain = options.targetDomain;
  if (options?.publishPath) blogs[index].publishPath = options.publishPath;
  if (options?.slug) blogs[index].slug = options.slug;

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
      targetDomain: data.targetDomain || 'hutechsolutions.ai',
      publishPath: data.publishPath || '/blog',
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
  const updated: BlogPost = {
    ...current,
    ...data,
    slug: data.slug ? slugify(data.slug) : current.slug,
    updatedAt: new Date().toISOString(),
  };

  blogs[index] = updated;
  if (saveBlogs(blogs)) {
    return updated;
  }
  return null;
}

export function updateBlogStatus(id: string, status: BlogStatus, adminComment?: string): BlogPost | null {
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
