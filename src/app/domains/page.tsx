'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useToast } from '@/components/ui/Toast';
import type { TargetDomain } from '@/lib/domains';
import { Globe, Plus, Trash2, CheckCircle2, ShieldCheck, Link2, Sparkles } from 'lucide-react';

export default function DomainManagementPage() {
  const [domains, setDomains] = useState<TargetDomain[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDomain, setNewDomain] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { showToast } = useToast();

  const fetchDomains = async () => {
    try {
      const res = await fetch('/api/domains');
      if (res.ok) {
        const data = await res.json();
        setDomains(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: newDomain.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast(data.message || 'Added new target domain', 'success');
        setNewDomain('');
        await fetchDomains();
      } else {
        const err = await res.json();
        showToast(err.error || 'Failed to add domain', 'error');
      }
    } catch (err) {
      showToast('Error adding domain', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDomain = async (id: string, domainName: string) => {
    if (!confirm(`Are you sure you want to remove domain "${domainName}"?`)) return;

    try {
      const res = await fetch('/api/domains', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (res.ok) {
        showToast(`Removed domain "${domainName}"`, 'success');
        await fetchDomains();
      } else {
        showToast('Failed to delete domain', 'error');
      }
    } catch (err) {
      showToast('Error deleting domain', 'error');
    }
  };

  return (
    <Layout
      title="Multi-Domain Management"
      description="Configure and manage target tenant domains for white-label article distribution."
    >
      {/* Banner */}
      <div className="rounded-[28px] border border-white/10 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-8 shadow-2xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-300">
          <Globe className="h-3.5 w-3.5 text-indigo-400" />
          Multi-Tenant Domain Registry
        </div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          Publish Across Enterprise Client Domains
        </h2>
        <p className="text-sm leading-relaxed text-slate-300 max-w-2xl">
          Content Engine supports multi-domain publishing. Configure target domains like{' '}
          <strong className="text-white">hutechsolutions.ai</strong>,{' '}
          <strong className="text-emerald-300">sahajhr.in</strong>, or{' '}
          <strong className="text-indigo-300">company3.com</strong> to deploy stories seamlessly.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Domain List Table */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white tracking-tight">Active Target Domains</h3>
            <span className="text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              {domains.length} Registered Domains
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 font-semibold">Domain Name</th>
                  <th className="px-6 py-4 font-semibold">Routing Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 bg-slate-900/60">
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                      Loading registered domains...
                    </td>
                  </tr>
                ) : domains.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                      No target domains configured yet.
                    </td>
                  </tr>
                ) : (
                  domains.map((item) => (
                    <tr key={item.id} className="transition hover:bg-white/[0.03]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-2 text-indigo-400">
                            <Globe className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-mono font-bold text-white text-base">{item.domain}</span>
                            {item.isDefault && (
                              <span className="ml-2.5 rounded-full bg-indigo-600/30 border border-indigo-500/40 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                                Primary Default
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Active Target
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {!item.isDefault && (
                          <button
                            onClick={() => handleDeleteDomain(item.id, item.domain)}
                            className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition"
                            title="Remove Domain"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add New Domain Form */}
        <div className="space-y-6">
          <form
            onSubmit={handleAddDomain}
            className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl space-y-5 backdrop-blur"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
                <Plus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Add Target Domain</h3>
                <p className="text-xs text-slate-400">Register new domain for Publish Screen selector.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Domain Name / Host</label>
              <input
                type="text"
                required
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="e.g. sahajhr.in or company3.com"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm font-mono text-white outline-none focus:border-indigo-500 transition placeholder:text-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !newDomain.trim()}
              className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Register Domain
            </button>
          </form>

          <div className="rounded-[28px] border border-indigo-500/20 bg-indigo-500/5 p-6 space-y-3">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
              <Sparkles className="h-4 w-4" />
              Multi-Domain Publishing Rules
            </div>
            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex items-center gap-2">✓ Domains configured here appear automatically in the Publish Dialog</li>
              <li className="flex items-center gap-2">✓ Dynamic live URL preview updates instantly based on selected domain</li>
              <li className="flex items-center gap-2">✓ Supports custom paths (/blog, /news, /resources, or custom)</li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
}
