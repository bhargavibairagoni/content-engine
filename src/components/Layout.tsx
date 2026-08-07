'use client';

import React, { ReactNode, useState, useEffect } from 'react';
import Sidebar from './admin/Sidebar';
import TopHeader from './admin/TopHeader';
import type { BlogPost } from '@/lib/blogs';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
}

export default function Layout({
  children,
  title = 'Content Engine Console',
  description = 'Manage AI content creation, editorial approvals, and tenant site publishing.',
  onSearchChange,
  searchValue,
}: LayoutProps) {
  const [counts, setCounts] = useState<{ total: number; drafts: number; pending: number; published: number }>({
    total: 0,
    drafts: 0,
    pending: 0,
    published: 0,
  });

  const fetchCounts = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const blogs: BlogPost[] = await res.json();
        setCounts({
          total: blogs.length,
          drafts: blogs.filter((b) => b.status === 'draft' || b.status === 'rejected').length,
          pending: blogs.filter((b) => b.status === 'pending_approval').length,
          published: blogs.filter((b) => b.status === 'published').length,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 antialiased font-sans">
      {/* Sidebar */}
      <Sidebar counts={counts} />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader
          title={title}
          description={description}
          onSearchChange={onSearchChange}
          searchValue={searchValue}
        />
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto space-y-6">{children}</main>
      </div>
    </div>
  );
}
