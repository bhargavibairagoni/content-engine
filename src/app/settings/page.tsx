'use client';

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/components/auth/AuthContext';
import { Settings, Globe, Shield, User, Save, Link2, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const { showToast } = useToast();
  const { user } = useAuth();

  const [tenantEndpoint, setTenantEndpoint] = useState('http://127.0.0.1:3002/api/receive-blog');
  const [defaultPath, setDefaultPath] = useState('/blog');
  const [domains, setDomains] = useState<string[]>([
    'https://hutechlabs.com/',
    'https://jhumjhumfoods.com/',
    'https://sahajhr.in/',
    'https://koraputcoffees.in/',
    'https://company1.ai/',
    'https://company.com/',
    'https://company2.com/',
  ]);
  const [newDomain, setNewDomain] = useState('');

  useEffect(() => {
    async function loadDomains() {
      try {
        const res = await fetch('/api/domains');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setDomains(data.map((d: { domain: string }) => d.domain));
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadDomains();
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform publishing settings saved successfully!', 'success');
  };

  const handleAddDomain = () => {
    if (!newDomain.trim()) return;
    let clean = newDomain.trim();
    if (!clean.startsWith('http')) clean = `https://${clean}`;
    if (!clean.endsWith('/')) clean = `${clean}/`;
    if (!domains.includes(clean)) {
      setDomains([...domains, clean]);
      showToast(`Added ${clean} to domain targets`, 'success');
      setNewDomain('');
    }
  };

  const currentUser = user || { name: 'Admin', role: 'Admin', email: 'admin@contentengine.com', title: 'Chief Editor', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' };

  return (
    <Layout
      title="Platform Settings & Multitenancy Configuration"
      description="Manage target domain endpoints, default routing rules, and user personas."
    >
      <form onSubmit={handleSaveSettings} className="space-y-6 max-w-4xl">
        {/* User Persona */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Active Account Profile</h2>
              <p className="text-xs text-slate-400">Logged-in authenticated identity</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
                alt={currentUser.name}
                className="h-10 w-10 rounded-full object-cover border border-white/20"
              />
              <div>
                <p className="text-sm font-bold text-white">{currentUser.name}</p>
                <p className="text-xs text-slate-400">{currentUser.title} • {currentUser.email}</p>
              </div>
            </div>
            <span className="rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              {currentUser.role}
            </span>
          </div>
        </div>

        {/* Tenant Sync Endpoint */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-emerald-400">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Public Tenant Webhook Route</h2>
              <p className="text-xs text-slate-400">Destination endpoint for published article payloads</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Endpoint URL</label>
            <input
              type="text"
              value={tenantEndpoint}
              onChange={(e) => setTenantEndpoint(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm font-mono text-emerald-400 outline-none focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Domain Routing */}
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-2.5 text-indigo-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Configured Target Domains</h2>
              <p className="text-xs text-slate-400">Active domains registered in Domain Management</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="Add new domain (e.g. company4.com)"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddDomain}
                className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition shrink-0"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {domains.map((dom) => (
                <span
                  key={dom}
                  className="rounded-2xl border border-white/10 bg-slate-950 px-3.5 py-2 text-xs font-mono text-indigo-300 flex items-center gap-2"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {dom}
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </form>
    </Layout>
  );
}
