// src/components/identity/M2ApplicationIdentityCenterView.tsx
// Authoritative M2 Application Identity & Secure Communication Center View
// Module ID: MOD-M2-APP-IDENTITY
// Controls M2 Wallet, M2 Data & Reporting, and standalone applications as external isolated applications.

import React, { useState, useEffect } from 'react';
import { M2ApplicationTrackingCenter } from '../setlite/tracking/M2ApplicationTrackingCenter';
import { m2ApplicationIdentityService } from '../../services/m2ApplicationIdentityService';
import { M2TrackedApplication } from '../../types/m2TrackingTypes';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';

interface M2ApplicationIdentityCenterViewProps {
  onNavigateToCmd?: (cmdId: string) => void;
  setActiveTab?: (tab: string) => void;
}

export const M2ApplicationIdentityCenterView: React.FC<M2ApplicationIdentityCenterViewProps> = ({
  setActiveTab,
}) => {
  const [applications, setApplications] = useState<M2TrackedApplication[]>(() =>
    m2ApplicationIdentityService.getApplications()
  );

  useEffect(() => {
    const unsub = m2ApplicationIdentityService.subscribe((apps) => {
      setApplications(apps);
    });
    return () => unsub();
  }, []);

  const handleUpdateApplications = (apps: M2TrackedApplication[]) => {
    setApplications(apps);
    m2ApplicationIdentityService.syncAllApplications(apps);
  };

  const handleAddAuditLog = (action: string, actor: string, result: 'SUCCESS' | 'WARNING' | 'FAILED', details: string) => {
    m2ApplicationIdentityService.recordAuditEvent({
      appId: 'M2-MASTER-OPERATOR',
      targetApp: 'ALL',
      eventType: 'CENTRAL_AUDIT_LOG',
      action,
      actor,
      result,
      severity: result === 'FAILED' ? 'CRITICAL' : result === 'WARNING' ? 'WARNING' : 'NORMAL',
      details,
    });
  };

  return (
    <div className="space-y-4">
      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <M2ModuleHeroCard
        moduleName="M2 App Identity"
        summary="Application identity tokens, cryptographic verification, zero-trust pairing and communication channels."
        onBack={setActiveTab ? () => setActiveTab('dashboard') : undefined}
        backLabel="Dashboard"
        navigationButtons={
          <div className="flex items-center gap-2 flex-wrap">
            {setActiveTab && (
              <button
                onClick={() => setActiveTab('verification')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm active:scale-95"
              >
                <span>Verification</span>
              </button>
            )}
          </div>
        }
      />

      <M2ApplicationTrackingCenter
        applications={applications}
        onUpdateApplications={handleUpdateApplications}
        onAddAuditLog={handleAddAuditLog}
        onNavigateToMapWithApp={(_app) => {
          if (setActiveTab) {
            setActiveTab('setlite');
          }
        }}
      />
    </div>
  );
};
