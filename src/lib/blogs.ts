import fs from 'fs';
import path from 'path';

export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
}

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
  status: 'published' | 'draft';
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

export function publishBlogById(id: string): BlogPost | null {
  const blogs = getAllBlogs();
  const index = blogs.findIndex((b) => b.id === id);
  if (index === -1) return null;

  blogs[index].status = 'published';
  blogs[index].publishedAt = new Date().toISOString().split('T')[0];

  try {
    fs.writeFileSync(blogsFilePath, JSON.stringify(blogs, null, 2), 'utf8');
    return blogs[index];
  } catch (error) {
    return null;
  }
}

function slugify(text: string) {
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
    const nextId = `blog-${blogs.length + 1}`;
    const title = data.title || 'Untitled Article';
    const slug = data.slug || slugify(title);

    const newBlog: BlogPost = {
      id: nextId,
      slug,
      title,
      excerpt: data.excerpt || '',
      content: data.content || '',
      author: data.author || { name: 'Unknown', role: '', avatar: '' },
      category: data.category || 'Uncategorized',
      readTime: data.readTime || '3 min read',
      publishedAt: data.publishedAt || '',
      thumbnail: data.thumbnail || '',
      status: (data.status as 'published' | 'draft') || 'draft',
    };

    if (newBlog.status === 'published' && !newBlog.publishedAt) {
      newBlog.publishedAt = new Date().toISOString().split('T')[0];
    }

    blogs.unshift(newBlog);
    fs.writeFileSync(blogsFilePath, JSON.stringify(blogs, null, 2), 'utf8');
    return newBlog;
  } catch (err) {
    console.error('createBlog error', err);
    return null;
  }
}

export function deleteBlogById(id: string): BlogPost | null {
  try {
    const blogs = getAllBlogs();
    const index = blogs.findIndex((b) => b.id === id);
    if (index === -1) return null;
    const [deleted] = blogs.splice(index, 1);
    fs.writeFileSync(blogsFilePath, JSON.stringify(blogs, null, 2), 'utf8');
    return deleted;
  } catch (err) {
    console.error('deleteBlogById error', err);
    return null;
  }
}
