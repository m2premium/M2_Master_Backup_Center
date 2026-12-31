// src/components/m2module/M2ModuleChildTrackerView.tsx
// M2 Master Ecosystem — Unified Child Tracker & Ecosystem Monitoring Authority View.
// Preserves the existing Live Tracking API dashboard while adding the 15-app roadmap fleet,
// Complaints & Tickets queue, Stage A/B Domain Manager, and Global App Standards.

import React, { useState } from 'react';
import { Activity, Globe, Layers, ShieldCheck, Ticket } from 'lucide-react';
import { M2ChildTrackingApiDashboard } from './M2ChildTrackingApiDashboard';
import { M2FatherTrackerAccessGate } from './M2FatherTrackerAccessGate';
import {
  EcosystemPanelMode,
  M2EcosystemRegistryPanel,
} from '../ecosystem/M2EcosystemRegistryPanel';

interface M2ModuleChildTrackerViewProps {
  onNavigateToTab?: (tab: string) => void;
}

type TrackerTab = 'FLEET' | 'LIVE_API' | 'TICKETS' | 'DOMAINS' | 'STANDARDS';

const TABS: Array<{ id: TrackerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'FLEET', label: 'Ecosystem Fleet (15)', icon: Layers },
  { id: 'LIVE_API', label: 'Live Tracking API', icon: Activity },
  { id: 'TICKETS', label: 'Complaints & Tickets', icon: Ticket },
  { id: 'DOMAINS', label: 'Domains (Stage A/B)', icon: Globe },
  { id: 'STANDARDS', label: 'App Standards', icon: ShieldCheck },
];

export const M2ModuleChildTrackerView: React.FC<M2ModuleChildTrackerViewProps> = () => {
  const [activeTab, setActiveTab] = useState<TrackerTab>('LIVE_API');

  return (
    <M2FatherTrackerAccessGate>
      <div className="w-full min-w-0 pb-4 font-sans space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'LIVE_API' ? (
          <M2ChildTrackingApiDashboard />
        ) : (
          <M2EcosystemRegistryPanel mode={activeTab as EcosystemPanelMode} />
        )}
      </div>
    </M2FatherTrackerAccessGate>
  );
};
