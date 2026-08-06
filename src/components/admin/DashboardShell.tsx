import type { ReactNode } from 'react';
import { Menu, Sparkles, PanelLeftOpen, Bell, Search } from 'lucide-react';

type DashboardShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export default function DashboardShell({ title, description, children }: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.2),_transparent_30%),linear-gradient(135deg,_#050816_0%,_#0f172a_55%,_#111827_100%)] text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:px-8">
        <header className="rounded-[28px] border border-white/10 bg-slate-900/80 px-6 py-5 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-indigo-400/30 bg-indigo-500/15 p-2.5 text-indigo-300">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-slate-400">AI Content Engine</p>
                <h1 className="text-xl font-semibold text-white">{title}</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300">
                <Search className="h-4 w-4" />
                <span>Scenario view</span>
              </div>
              <button className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:bg-white/10">
                <Bell className="h-4 w-4" />
              </button>
              <button className="rounded-full border border-white/10 bg-white/5 p-2.5 text-slate-300 transition hover:bg-white/10">
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-200">{description}</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <PanelLeftOpen className="h-4 w-4" />
              <span>Operations aligned to the tenant publishing workflow</span>
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="rounded-[28px] border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-black/20 backdrop-blur">
            <div className="space-y-2">
              {[
                ['Overview', '/'],
                ['Create Blog', '/?view=create'],
                ['Blogs', '/?view=blogs'],
                ['Published', '/?view=published'],
                ['Settings', '/?view=settings'],
              ].map(([label, href]) => (
                <a key={label} href={href} className="flex items-center justify-between rounded-2xl border border-transparent px-3 py-3 text-sm text-slate-300 transition hover:border-indigo-400/30 hover:bg-white/5 hover:text-white">
                  <span>{label}</span>
                  <span className="text-slate-500">↗</span>
                </a>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-indigo-300">Publishing status</p>
              <p className="mt-2 text-sm text-slate-300">All simulated actions sync to the tenant site through the local publish flow.</p>
            </div>
          </aside>

          <main className="space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
