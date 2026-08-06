import Link from 'next/link';

export default function Header() {
  return (
    <header className="w-full border-b border-slate-800 bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-xl font-semibold tracking-tight text-white">
          AI Content Engine
        </Link>
        <nav className="flex items-center gap-4 text-sm text-slate-300">
          <Link href="/" className="hover:text-white">
            Dashboard
          </Link>
          <a href="http://hutech.local/blog" target="_blank" rel="noreferrer" className="rounded-full bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
            Tenant Blog
          </a>
        </nav>
      </div>
    </header>
  );
}
