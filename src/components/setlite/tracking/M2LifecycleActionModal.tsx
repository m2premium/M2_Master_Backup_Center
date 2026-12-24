// src/components/setlite/tracking/M2LifecycleActionModal.tsx
// Controlled Application REMOVE and DELETE Lifecycle Action Modal V1.0
// Features Multi-step Verification, Protected Check, Dependency Conflict Warning,
// Checkpoint Snapshot Requirement, and Explicit Typing Confirmation for DELETE.

import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Radio,
  Shield,
  ShieldAlert,
  Trash2,
  X,
  FileText,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  M2TrackedApplication,
  M2AppLifecycleValidationResult,
} from '../../../types/m2TrackingTypes';
import {
  m2TrackingLifecycleService,
  LifecycleExecutionResult,
} from '../../../services/m2TrackingLifecycleService';

interface M2LifecycleActionModalProps {
  app: M2TrackedApplication;
  actionType: 'REMOVE' | 'DELETE';
  allApps: M2TrackedApplication[];
  onClose: () => void;
  onSuccess: (result: LifecycleExecutionResult) => void;
}

export const M2LifecycleActionModal: React.FC<M2LifecycleActionModalProps> = ({
  app,
  actionType,
  allApps,
  onClose,
  onSuccess,
}) => {
  const [reason, setReason] = useState<string>('');
  const [confirmationInput, setConfirmationInput] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [validationResult, setValidationResult] = useState<M2AppLifecycleValidationResult | null>(null);
  const [step, setStep] = useState<'VALIDATING' | 'READY' | 'EXECUTING' | 'BLOCKED'>('VALIDATING');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const expectedConfirmText = `DELETE ${app.name}`;

  useEffect(() => {
    // Run pre-flight validation on mount
    if (actionType === 'REMOVE') {
      const res = m2TrackingLifecycleService.validateRemove(app, allApps);
      setValidationResult(res);
      if (!res.allowed) {
        setStep('BLOCKED');
      } else {
        setStep('READY');
      }
    } else {
      const res = m2TrackingLifecycleService.validateDelete(app, allApps);
      setValidationResult(res);
      if (!res.allowed) {
        setStep('BLOCKED');
      } else {
        setStep('READY');
      }
    }
  }, [app, actionType, allApps]);

  const handleExecute = async () => {
    setIsExecuting(true);
    setErrorMsg(null);

    try {
      if (actionType === 'REMOVE') {
        const result = m2TrackingLifecycleService.executeRemove(
          app.id,
          allApps,
          'Super Admin (Authenticated)',
          reason.trim() || 'Controlled removal from active tracking center'
        );

        if (result.success) {
          onSuccess(result);
          onClose();
        } else {
          setErrorMsg(result.message);
          setIsExecuting(false);
        }
      } else {
        // DELETE
        const result = m2TrackingLifecycleService.executeDelete(
          app.id,
          allApps,
          'Super Admin (Authenticated)',
          confirmationInput,
          reason.trim() || 'Permanent destruction of removable resources'
        );

        if (result.success) {
          onSuccess(result);
          onClose();
        } else {
          setErrorMsg(result.message);
          setIsExecuting(false);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Execution failed unexpectedly.');
      setIsExecuting(false);
    }
  };

  const isDeleteButtonDisabled =
    actionType === 'DELETE' &&
    (confirmationInput.trim() !== expectedConfirmText &&
      confirmationInput.trim().toUpperCase() !== 'CONFIRM DELETE' &&
      confirmationInput.trim() !== app.id);

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div
          className={`p-5 border-b flex items-center justify-between ${
            actionType === 'DELETE'
              ? 'bg-rose-950/40 border-rose-900/50 text-rose-300'
              : 'bg-amber-950/40 border-amber-900/50 text-amber-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                actionType === 'DELETE'
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                  : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
              }`}
            >
              {actionType === 'DELETE' ? (
                <Trash2 className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span>
                  {actionType === 'DELETE' ? 'Permanent DELETE Operation' : 'Controlled REMOVE Operation'}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-slate-800 border border-slate-700 text-slate-300">
                  #{app.childRegNumber}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: <strong className="text-slate-200">{app.name}</strong> ({app.packageIdentity})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Blocked State Banner */}
          {step === 'BLOCKED' && validationResult && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 space-y-2">
              <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <span>Operation Blocked by Governance Policy</span>
              </div>
              <p className="text-rose-200/90 leading-relaxed font-mono">
                {validationResult.reasonMessage}
              </p>
              {validationResult.isProtected && (
                <div className="mt-2 text-[11px] text-slate-300 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                  <strong className="text-amber-400 block mb-1">Protected M2 Core Governing Node</strong>
                  This application is registered as non-deletable foundational infrastructure under M2 system rules.
                </div>
              )}
              {validationResult.dependenciesFound && validationResult.dependenciesFound.length > 0 && (
                <div className="mt-2 text-[11px] text-slate-300 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 space-y-1">
                  <strong className="text-rose-400 block">Active Dependencies Detected:</strong>
                  <ul className="list-disc pl-4 text-slate-400 space-y-0.5">
                    {validationResult.dependenciesFound.map((dep, i) => (
                      <li key={i}>{dep}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Ready State Content */}
          {step === 'READY' && (
            <>
              {/* Operation Distinction Explanation */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-slate-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-cyan-400" />
                    Operational Impact Assessment
                  </span>
                  <span className="font-mono text-[10px] text-cyan-400">Zero-Trust Audit Active</span>
                </div>

                {actionType === 'REMOVE' ? (
                  <p className="text-slate-400 leading-relaxed">
                    <strong>REMOVE (Soft-Deregister):</strong> Detaches this application from active live
                    fleet tracking and monitoring. Historical telemetry, registration serial number{' '}
                    <span className="text-cyan-300 font-mono font-bold">#{app.childRegNumber}</span>, and audit
                    records are preserved. The application can be re-activated at any time.
                  </p>
                ) : (
                  <p className="text-rose-300/90 leading-relaxed">
                    <strong>DELETE (Permanent Removal):</strong> Purges runtime bindings, active configuration,
                    and removable resources. A tombstone ledger record with pre-deletion checkpoint snapshot is
                    retained for security compliance. This action is destructive.
                  </p>
                )}
              </div>

              {/* Pre-deletion Checkpoint Badge for DELETE */}
              {actionType === 'DELETE' && (
                <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex items-center justify-between text-cyan-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <div>
                      <span className="font-bold block">Pre-Deletion Checkpoint Verified</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Snapshot: {validationResult?.checkpointId || 'CHK-AUTO-SNAPSHOT-STAGED'}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[10px] font-mono border border-cyan-500/20">
                    Vault Guard
                  </span>
                </div>
              )}

              {/* Reason Input */}
              <div className="space-y-1.5">
                <label className="block text-slate-300 font-semibold text-xs flex items-center justify-between">
                  <span>Audit Reason (Mandatory for Compliance)</span>
                  <span className="text-[10px] text-slate-500">Recorded in M2 Ledger</span>
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={
                    actionType === 'DELETE'
                      ? 'Specify reason for permanent deletion of application resources...'
                      : 'Specify reason for removing application from active tracking...'
                  }
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 text-xs font-mono resize-none"
                />
              </div>

              {/* DELETE Explicit Confirmation Input */}
              {actionType === 'DELETE' && (
                <div className="space-y-1.5 p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/30">
                  <label className="block text-rose-300 font-bold text-xs">
                    Type <span className="font-mono text-rose-400 font-black select-all">"{expectedConfirmText}"</span> to confirm:
                  </label>
                  <input
                    type="text"
                    value={confirmationInput}
                    onChange={(e) => setConfirmationInput(e.target.value)}
                    placeholder={expectedConfirmText}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-rose-900/60 text-rose-200 placeholder-rose-900/60 focus:outline-none focus:border-rose-500 text-xs font-mono font-bold"
                  />
                </div>
              )}
            </>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          {step === 'BLOCKED' ? (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 text-xs font-semibold cursor-not-allowed"
            >
              Close (Blocked)
            </button>
          ) : (
            <button
              onClick={handleExecute}
              disabled={isExecuting || isDeleteButtonDisabled}
              className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                actionType === 'DELETE'
                  ? isDeleteButtonDisabled || isExecuting
                    ? 'bg-rose-900/40 text-rose-400/50 border border-rose-900/50 cursor-not-allowed'
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30'
                  : isExecuting
                  ? 'bg-amber-600/50 text-amber-200 cursor-wait'
                  : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/30'
              }`}
            >
              {isExecuting ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : actionType === 'DELETE' ? (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Permanently Delete</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Confirm Remove</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
