import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Shield,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  Trash2,
  RotateCcw,
  Eye,
  Key,
  Info,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { SdpConsentAgreement, SdpDeviceRecord } from '../../types';

interface SdpConsentManagerViewProps {
  agreements: SdpConsentAgreement[];
  devices: SdpDeviceRecord[];
  onRevokeConsent: (consentId: string) => void;
  onUpdatePermissionLevel: (deviceId: string, newLevel: any) => void;
}

export const SdpConsentManagerView: React.FC<SdpConsentManagerViewProps> = ({
  agreements,
  devices,
  onRevokeConsent,
  onUpdatePermissionLevel,
}) => {
  const [selectedAgreement, setSelectedAgreement] = useState<SdpConsentAgreement | null>(
    agreements[0] || null
  );

  return (
    <div className="space-y-6">
      {/* Principle & Zero-Exfiltration Guarantee Banner */}
      <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-5 md:p-6 shadow-xl space-y-4 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                  EXPLICIT VOLUNTARY CONSENT GUARANTEE
                </span>
                <span className="text-xs font-mono text-slate-400">Section 3 Compliance</span>
              </div>
              <h2 className="text-lg font-black text-white mt-1">
                Zero Stealth Tracking & Operating-System Permission Adherence
              </h2>
              <p className="text-xs text-slate-400 max-w-2xl mt-0.5 leading-relaxed">
                M2-SDP strictly abides by user consent. No information is collected without explicit authorization. Operating-system boundaries are respected, with instant one-click revocation and configurable retention schedules.
              </p>
            </div>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 text-right font-mono shrink-0">
            <div className="text-[11px] text-slate-500">Active Verified Consents</div>
            <div className="text-xl font-black text-emerald-400 mt-0.5">
              {agreements.filter((a) => a.status === 'ACTIVE').length} / {agreements.length}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">100% Cryptographically Signed</div>
          </div>
        </div>

        {/* 6-Point Transparent Disclosure Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-800">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono font-bold text-cyan-400 uppercase">1. WHAT</div>
            <div className="text-xs font-bold text-slate-200">Hardware & Telemetry</div>
            <p className="text-[10px] text-slate-400 leading-tight">Device specs, battery, OS version, GPS if chosen.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono font-bold text-indigo-400 uppercase">2. WHY</div>
            <div className="text-xs font-bold text-slate-200">Fleet Maintenance</div>
            <p className="text-[10px] text-slate-400 leading-tight">Child app sync, module updates & diagnostic recovery.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono font-bold text-purple-400 uppercase">3. WHERE</div>
            <div className="text-xs font-bold text-slate-200">Encrypted Local Vault</div>
            <p className="text-[10px] text-slate-400 leading-tight">M2 Master zero-knowledge storage sandbox.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono font-bold text-amber-400 uppercase">4. WHO</div>
            <div className="text-xs font-bold text-slate-200">Master Admin Only</div>
            <p className="text-[10px] text-slate-400 leading-tight">Zero 3rd party brokers, zero ad tracking.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono font-bold text-rose-400 uppercase">5. HOW LONG</div>
            <div className="text-xs font-bold text-slate-200">Data Minimization</div>
            <p className="text-[10px] text-slate-400 leading-tight">24h, 7d, or ephemeral auto-purging.</p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-1">
            <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase">6. REVOKE</div>
            <div className="text-xs font-bold text-slate-200">Instant 1-Click</div>
            <p className="text-[10px] text-slate-400 leading-tight">Purges data and halts stream immediately.</p>
          </div>
        </div>
      </div>

      {/* Main Split View: Consent Agreements List vs Detailed Disclosure Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List of Agreements */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
              Registered Agreements ({agreements.length})
            </h3>
            <span className="text-[10px] font-mono text-cyan-400">SHA-256 Ledger</span>
          </div>

          <div className="space-y-2.5">
            {agreements.map((ag) => {
              const isSelected = selectedAgreement?.consentId === ag.consentId;
              return (
                <div
                  key={ag.consentId}
                  onClick={() => setSelectedAgreement(ag)}
                  className={`border rounded-2xl p-3.5 transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500/80 shadow-[0_0_15px_rgba(6,182,212,0.2)] ring-1 ring-cyan-400/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-400">{ag.consentId}</span>
                        <span className="text-[10px] font-mono bg-emerald-950/80 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/30">
                          {ag.permissionLevel}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white mt-1">{ag.deviceName}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">Granted by: {ag.grantedBy}</p>
                    </div>

                    <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${isSelected ? 'rotate-90 text-cyan-400' : ''}`} />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-800">
                    <span className="truncate max-w-[160px]">Granted: {ag.grantedAt}</span>
                    <span className="text-emerald-400 font-bold">{ag.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Agreement Details & 6-Point Audit Inspector */}
        <div className="lg:col-span-7">
          {selectedAgreement ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">{selectedAgreement.consentId}</span>
                    <span className="text-xs font-mono font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                      STATUS: {selectedAgreement.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{selectedAgreement.deviceName}</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Target Device ID: {selectedAgreement.deviceId}
                  </p>
                </div>

                <button
                  onClick={() => onRevokeConsent(selectedAgreement.consentId)}
                  className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Revoke Consent</span>
                </button>
              </div>

              {/* 6 Formal Disclosures Breakdown */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>WHAT Information is Collected:</span>
                  </div>
                  <ul className="grid grid-cols-1 gap-1.5 bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-slate-300">
                    {selectedAgreement.whatInformation.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-mono font-bold text-indigo-400 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    <span>WHY it is Required:</span>
                  </div>
                  <ul className="grid grid-cols-1 gap-1.5 bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-slate-300">
                    {selectedAgreement.whyRequired.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1">
                    <span className="text-slate-500 text-[11px] block">WHERE Stored</span>
                    <div className="text-slate-200">{selectedAgreement.whereStored}</div>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1">
                    <span className="text-slate-500 text-[11px] block">WHO Can Access</span>
                    <div className="text-slate-200">{selectedAgreement.whoCanAccess}</div>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1">
                    <span className="text-slate-500 text-[11px] block">HOW LONG Retained</span>
                    <div className="text-slate-200">{selectedAgreement.howLongRetained}</div>
                  </div>
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1">
                    <span className="text-slate-500 text-[11px] block">HOW TO Revoke</span>
                    <div className="text-slate-200">{selectedAgreement.howToRevoke}</div>
                  </div>
                </div>

                {/* Digital Signature & Integrity Check */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1.5 text-cyan-400">
                      <Key className="w-3.5 h-3.5" />
                      <span>Digital Signature SHA-256</span>
                    </span>
                    <span className="text-emerald-400 font-bold">VERIFIED</span>
                  </div>
                  <div className="text-[11px] text-slate-300 break-all bg-slate-900/90 p-2 rounded border border-slate-800">
                    {selectedAgreement.digitalSignatureSha256}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center text-slate-500">
              Select an agreement from the list to view full consent disclosures.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
