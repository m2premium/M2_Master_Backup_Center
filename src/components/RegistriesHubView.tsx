import React, { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Database,
  Download,
  Filter,
  Plus,
  Search,
  ShieldAlert,
  Sliders,
  Sparkles,
  Tag,
  Upload,
} from 'lucide-react';
import { RegistryCategory, RegistryEntry } from '../types';

interface RegistriesHubViewProps {
  registryEntries: RegistryEntry[];
  onRegisterNew: (entry: Partial<RegistryEntry>) => void;
}

export const RegistriesHubView: React.FC<RegistriesHubViewProps> = ({
  registryEntries,
  onRegisterNew,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEntry, setSelectedEntry] = useState<RegistryEntry | null>(
    registryEntries[0] || null
  );
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Form states for new registration
  const [newCategory, setNewCategory] = useState<RegistryCategory>('plugins');
  const [newCode, setNewCode] = useState<string>('');
  const [newName, setNewName] = useState<string>('');
  const [newVersion, setNewVersion] = useState<string>('1.0.0');
  const [newOwner, setNewOwner] = useState<string>('Super Admin');

  const categoriesList: Array<{ id: string; label: string }> = [
    { id: 'all', label: 'All Registries (19)' },
    { id: 'applications', label: 'Applications' },
    { id: 'modules', label: 'Modules' },
    { id: 'subModules', label: 'Sub-Modules' },
    { id: 'features', label: 'Features' },
    { id: 'functions', label: 'Functions' },
    { id: 'navigation', label: 'Navigation' },
    { id: 'themes', label: 'Themes' },
    { id: 'users', label: 'Users' },
    { id: 'roles', label: 'Roles' },
    { id: 'permissions', label: 'Permissions' },
    { id: 'databaseProviders', label: 'Database Providers' },
    { id: 'apis', label: 'APIs' },
    { id: 'plugins', label: 'Plugins' },
    { id: 'aiProviders', label: 'AI Providers' },
    { id: 'versions', label: 'Versions' },
    { id: 'updates', label: 'Updates' },
    { id: 'upgrades', label: 'Upgrades' },
    { id: 'backups', label: 'Backups' },
    { id: 'buildTargets', label: 'Build Targets' },
  ];

  const filteredEntries = registryEntries.filter((r) => {
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      q === '' ||
      r.name.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.owner.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const handleCreateRegistry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newName) return;

    onRegisterNew({
      category: newCategory,
      code: newCode,
      name: newName,
      version: newVersion,
      owner: newOwner,
      status: 'Installed',
      autoRegistered: false,
      metadata: { createdAt: new Date().toISOString() },
    });

    setShowAddModal(false);
    setNewCode('');
    setNewName('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold uppercase tracking-wider">
              REGISTRY ENGINE
            </span>
            <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] text-blue-400 border border-blue-500/20">
              19 CATEGORIES
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-100 mt-1">Global Component Registries Engine</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Every component registers itself automatically before becoming available to the ecosystem.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>Register Component</span>
        </button>
      </div>

      {/* Categories Horizontal Filter Chips */}
      <div className="overflow-x-auto pb-2 border-b border-slate-800">
        <div className="flex items-center gap-1.5 min-w-max text-xs">
          {categoriesList.map((cat) => {
            const count =
              cat.id === 'all'
                ? registryEntries.length
                : registryEntries.filter((r) => r.category === cat.id).length;
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 ring-1 ring-blue-400/30'
                    : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-mono ${
                    isActive ? 'bg-blue-500/30 text-white' : 'bg-slate-950 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Layout: Search & Grid + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Search Bar & Registry Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search by code, component name, category or owner..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
            <span className="text-xs text-slate-500 font-mono">
              {filteredEntries.length} items found
            </span>
          </div>

          <div className="space-y-2">
            {filteredEntries.map((entry) => {
              const isSelected = selectedEntry?.id === entry.id;
              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                    isSelected
                      ? 'border-blue-500/60 bg-blue-500/10 shadow-lg'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-blue-400 font-mono text-xs font-bold border border-slate-700">
                        {entry.category.substring(0, 3).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-100 text-xs">{entry.name}</span>
                          <span className="font-mono text-[10px] text-blue-400 font-bold">{entry.code}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                          <span className="capitalize">{entry.category}</span>
                          <span>•</span>
                          <span>Owner: {entry.owner}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400">V{entry.version}</span>
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                        {entry.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Registry Item Inspector */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Registry Inspector</span>
              {selectedEntry && (
                <span className="font-mono text-xs text-blue-400">{selectedEntry.id}</span>
              )}
            </div>

            {selectedEntry ? (
              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] font-mono">NAME & CODE</span>
                  <div className="font-bold text-slate-100 text-sm mt-0.5">{selectedEntry.name}</div>
                  <div className="font-mono text-blue-400 text-xs mt-0.5">{selectedEntry.code}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-slate-500 block text-[9px] font-mono">CATEGORY</span>
                    <span className="font-semibold text-slate-200 capitalize">{selectedEntry.category}</span>
                  </div>
                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-slate-500 block text-[9px] font-mono">VERSION</span>
                    <span className="font-mono text-slate-200">V{selectedEntry.version}</span>
                  </div>
                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-slate-500 block text-[9px] font-mono">REGISTRATION MODE</span>
                    <span className="font-semibold text-emerald-400">
                      {selectedEntry.autoRegistered ? 'Auto-Registered' : 'Manual Entry'}
                    </span>
                  </div>
                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-slate-500 block text-[9px] font-mono">OWNER</span>
                    <span className="font-semibold text-slate-200">{selectedEntry.owner}</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] font-mono">METADATA JSON PAYLOAD</span>
                  <pre className="mt-1 rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[10px] text-emerald-400 overflow-x-auto">
                    {JSON.stringify(selectedEntry.metadata, null, 2)}
                  </pre>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-500 font-mono">
                  Registered at: {selectedEntry.registeredAt}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">Select an item to view registry detail</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Component Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateRegistry}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-sm">Register Component in Global Registry</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">REGISTRY CATEGORY</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as RegistryCategory)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {categoriesList
                    .filter((c) => c.id !== 'all')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">UNIQUE CODE / PERMANENT ID</label>
                <input
                  type="text"
                  placeholder="e.g. PLUG-CUSTOM-ANALYTICS"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">COMPONENT NAME</label>
                <input
                  type="text"
                  placeholder="e.g. Realtime Telemetry Extension"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">VERSION</label>
                  <input
                    type="text"
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">OWNER</label>
                  <input
                    type="text"
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg border border-slate-800 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30"
              >
                Register Entry
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
