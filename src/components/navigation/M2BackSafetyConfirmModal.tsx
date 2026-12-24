// src/components/navigation/M2BackSafetyConfirmModal.tsx
// Renders the unified safety confirmation dialog for Unsaved Forms & Financial Transactions,
// plus a non-intrusive double-back root prompt toast when pressing Back at App Root.

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ShieldAlert, ArrowLeft, X } from 'lucide-react';
import {
  m2ParentNavigationService,
  M2BackSafetyConfirmation,
} from '../../services/m2ParentNavigationService';

export const M2BackSafetyConfirmModal: React.FC = () => {
  const [confirmation, setConfirmation] = useState<M2BackSafetyConfirmation | null>(() =>
    m2ParentNavigationService.getPendingConfirmation()
  );
  const [rootPromptActive, setRootPromptActive] = useState<boolean>(
    () => m2ParentNavigationService.getState().rootBackPromptActive
  );

  useEffect(() => {
    const unsub = m2ParentNavigationService.subscribe(() => {
      const state = m2ParentNavigationService.getState();
      setConfirmation(state.pendingConfirmation);
      setRootPromptActive(state.rootBackPromptActive);
    });
    return unsub;
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {confirmation && (
        <div
          id="m2-back-safety-confirm-backdrop"
          data-testid="m2-back-safety-confirm-modal"
          role="dialog"
          aria-modal="true"
          aria-label={confirmation.title}
          className="fixed inset-0 z-[1000000] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-150"
          style={{ zIndex: 1000000 }}
          onClick={() => m2ParentNavigationService.cancelPendingBack()}
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-4 ${
              confirmation.type === 'FINANCIAL_TX'
                ? 'bg-slate-900 border-amber-500/50 shadow-amber-950/40'
                : 'bg-slate-900 border-rose-500/40 shadow-rose-950/30'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2.5 rounded-xl border ${
                    confirmation.type === 'FINANCIAL_TX'
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  }`}
                >
                  {confirmation.type === 'FINANCIAL_TX' ? (
                    <ShieldAlert className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                    {confirmation.type === 'FINANCIAL_TX'
                      ? 'Financial Transaction Safety Guard'
                      : 'Unsaved Changes Guard'}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-0.5">{confirmation.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => m2ParentNavigationService.cancelPendingBack()}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Stay on current screen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 border border-slate-800 rounded-xl p-3">
              {confirmation.message}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                data-testid="m2-back-safety-stay-btn"
                onClick={() => m2ParentNavigationService.cancelPendingBack()}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              >
                {confirmation.secondaryStayLabel}
              </button>
              <button
                type="button"
                data-testid="m2-back-safety-confirm-btn"
                onClick={() => m2ParentNavigationService.confirmPendingBack()}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  confirmation.type === 'FINANCIAL_TX'
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{confirmation.primaryConfirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {rootPromptActive && !confirmation && (
        <div
          id="m2-root-back-toast"
          data-testid="m2-root-back-toast"
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[999998] px-4 py-2 rounded-full bg-slate-900/95 border border-amber-500/40 text-amber-100 text-xs font-mono font-semibold shadow-2xl backdrop-blur-md pointer-events-none whitespace-nowrap"
        >
          Press Back again to exit application
        </div>
      )}
    </>,
    document.body
  );
};
