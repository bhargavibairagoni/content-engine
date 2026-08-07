'use client';

import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { useToast } from '@/components/ui/Toast';
import { useUserRole } from '@/components/admin/UserRoleContext';
import { Settings, Globe, Shield, User, Save, Link2, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const { showToast } = useToast();
  const { currentUser, setRoleType } = useUserRole();

  const [tenantEndpoint, setTenantEndpoint] = useState('http://127.0.0.1:3002/api/receive-blog');
  const [defaultPath, setDefaultPath] = useState('/blog');
  const [domains, setDomains] = useState([
    'hutechsolutions.ai',
    'company1.ai',
    'company2.com',
    'company3.org',
  ]);
  const [newDomain, setNewDomain] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform publishing settings saved successfully!', 'success');
  };

  const handleAddDomain = () => {
    if (!newDomain.trim()) return;
    if (domains.includes(newDomain.trim())) {
      showToast('Domain already exists in routing registry', 'error');
      return;
    }
    setDomains([...domains, newDomain.trim()]);
    setNewDomain('');
    showToast('Added new domain target', 'success');
  };

  return (
    <Layout
      title="Platform & Multi-Tenant Settings"
      description="Configure target domain registries, webhook endpoints, and simulated user personas."
    >
      <form onSubmit={handleSaveSettings} className="space-y-6 max-w-4xl">
        {/* Domain Management */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl space-y-6 backdrop-blur">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Target Domain Registry</h3>
              <p className="text-xs text-slate-400">Registered tenant domains available in the Publish Screen selector.</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {domains.map((d) => (
                <div
                  key={d}
                  className="flex items-center gap-2 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs font-mono text-indigo-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {d}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="e.g. enterprise-tenant.io"
                className="w-72 rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-xs text-white outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddDomain}
                className="rounded-2xl border border-white/10 bg-slate-800 hover:bg-slate-700 px-4 py-3 text-xs font-semibold text-white transition"
              >
                Add Domain
              </button>
            </div>
          </div>
        </div>

        {/* Webhook & Routing Settings */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl space-y-6 backdrop-blur">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Webhook & API Configuration</h3>
              <p className="text-xs text-slate-400">Cross-application HTTP publishing endpoint settings.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Tenant Webhook Endpoint</label>
              <input
                type="text"
                value={tenantEndpoint}
                onChange={(e) => setTenantEndpoint(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-xs font-mono text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Default Publish Path</label>
              <input
                type="text"
                value={defaultPath}
                onChange={(e) => setDefaultPath(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-xs font-mono text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Demo User Personas */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl space-y-6 backdrop-blur">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Simulated User Persona</h3>
              <p className="text-xs text-slate-400">Switch role persona for testing Content Writer vs Admin approval workflows.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div
              onClick={() => setRoleType('writer')}
              className={`cursor-pointer rounded-2xl border p-5 transition space-y-3 ${
                currentUser.roleType === 'writer'
                  ? 'border-indigo-500 bg-indigo-600/10 shadow-lg shadow-indigo-500/10'
                  : 'border-white/10 bg-slate-950 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Content Writer</span>
                {currentUser.roleType === 'writer' && (
                  <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white">Active</span>
                )}
              </div>
              <p className="font-bold text-white text-sm">Sarah Jenkins</p>
              <p className="text-xs text-slate-400">Senior Tech Writer • Drafts, edits, submits for approval</p>
            </div>

            <div
              onClick={() => setRoleType('admin')}
              className={`cursor-pointer rounded-2xl border p-5 transition space-y-3 ${
                currentUser.roleType === 'admin'
                  ? 'border-amber-500 bg-amber-600/10 shadow-lg shadow-amber-500/10'
                  : 'border-white/10 bg-slate-950 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Admin / Editor</span>
                {currentUser.roleType === 'admin' && (
                  <span className="rounded-full bg-amber-600 px-2.5 py-0.5 text-[10px] font-bold text-white">Active</span>
                )}
              </div>
              <p className="font-bold text-white text-sm">Alex Rivera</p>
              <p className="text-xs text-slate-400">Chief Editor & Admin • Approves, rejects with comments, publishes</p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition"
        >
          <Save className="h-4 w-4" />
          Save Platform Settings
        </button>
      </form>
    </Layout>
  );
}
