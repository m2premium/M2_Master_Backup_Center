// src/components/m2module/M2ModuleConnectionSetupModal.tsx
// Connection Setup Window for Manual Pairing and Configuration of M2-MODULE

import React, { useState } from 'react';
import {
  X,
  Radio,
  Server,
  Key,
  Shield,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Hash,
  Link,
} from 'lucide-react';
import { validateStrictTrackingEndpointUrl } from '../../services/m2ChildTrackingContract';
import { m2ChildTrackerService } from '../../services/m2ModuleChildTrackerService';
import { M2ChildTrackerState } from '../../types/m2ModuleChildTypes';

interface M2ModuleConnectionSetupModalProps {
  state: M2ChildTrackerState;
  onClose: () => void;
}

export const M2ModuleConnectionSetupModal: React.FC<M2ModuleConnectionSetupModalProps> = ({
  state,
  onClose,
}) => {
  const [fatherUrl, setFatherUrl] = useState(state.config.fatherServerUrl);
  const [numericRegCode, setNumericRegCode] = useState(
    state.config.childRegistrationNumber ? String(state.config.childRegistrationNumber) : '1850'
  );
  const [pairingToken, setPairingToken] = useState(state.config.pairingToken);
  const [telemetryHours, setTelemetryHours] = useState(state.config.telemetryIntervalHours);
  const [geoTracking, setGeoTracking] = useState(state.config.geolocationTrackingEnabled);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setTestResult(null);

    const urlValidation = validateStrictTrackingEndpointUrl(fatherUrl.trim(), true, {
      allowRelativeApiPath: false,
    });
    if (!urlValidation.valid) {
      setTestResult({
        success: false,
        message: urlValidation.reason || 'Invalid Father Server URL.',
      });
      setIsTesting(false);
      return;
    }

    // Validate that registration code is pure numeric integer
    const parsedNum = parseInt(numericRegCode, 10);
    if (isNaN(parsedNum) || parsedNum <= 0 || /[^0-9]/.test(numericRegCode.trim())) {
      setTestResult({
        success: false,
        message: 'Registration Code must be purely numeric integers only (e.g. 1850). Strictly no prefixes like M2-CH- or letters.',
      });
      setIsTesting(false);
      return;
    }

    try {
      m2ChildTrackerService.updateConfig({
        fatherServerUrl: urlValidation.normalizedUrl,
        childRegistrationNumber: parsedNum,
        pairingToken: pairingToken.trim(),
        telemetryIntervalHours: telemetryHours,
        geolocationTrackingEnabled: geoTracking,
      });

      const res = await m2ChildTrackerService.pairWithFather(
        urlValidation.normalizedUrl,
        parsedNum,
        pairingToken.trim()
      );

      setTestResult(res);
      if (res.success) {
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Connection test failed' });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100 font-mono">
                  M2-MODULE Connection Setup
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                  CHILD TRACKER
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Manual Pairing & Father Synchronization Configuration
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleTestAndSave} className="space-y-4">
          {/* Father Server URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-blue-400" />
              Father Server Endpoint URL:
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={fatherUrl}
                onChange={(e) => setFatherUrl(e.target.value)}
                placeholder="http://0.0.0.0:3000 or https://m2-father.cloud"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <p className="text-[11px] text-slate-500 font-mono">
              Target authoritative M2 AI Master instance (Application Tracking Center host).
            </p>
          </div>

          {/* Numbers-only Registration Code */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-amber-400" />
                Child Registration Code (Numbers Only):
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/40">
                NO PREFIX
              </span>
            </label>
            <input
              type="text"
              required
              value={numericRegCode}
              onChange={(e) => setNumericRegCode(e.target.value)}
              placeholder="e.g. 1850, 1857"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-amber-300 font-bold focus:outline-none focus:border-amber-500"
            />
            <p className="text-[11px] text-slate-500 font-mono">
              The Father-issued sequential numeric registration integer. Do not include prefixes (e.g. input <span className="text-amber-400">1850</span>, not M2-CH-1850).
            </p>
          </div>

          {/* Pairing Token / HMAC Secret */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-purple-400" />
              Pairing Token / Authentication Secret:
            </label>
            <input
              type="password"
              value={pairingToken}
              onChange={(e) => setPairingToken(e.target.value)}
              placeholder="m2_auth_ct_..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Telemetry Schedule & Location Preferences */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <label className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Telemetry Interval:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={telemetryHours}
                  onChange={(e) => setTelemetryHours(Number(e.target.value))}
                  className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-cyan-300 font-bold focus:outline-none"
                />
                <span className="text-xs text-slate-400 font-mono">Hours (Default: 5)</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
              <label className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                Geolocation Tracking:
              </label>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">Permission-Aware GPS</span>
                <button
                  type="button"
                  onClick={() => setGeoTracking(!geoTracking)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                    geoTracking
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {geoTracking ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            </div>
          </div>

          {/* Test & Save Results Banner */}
          {testResult && (
            <div
              className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2 ${
                testResult.success
                  ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200'
                  : 'bg-rose-950/80 border-rose-800 text-rose-200'
              }`}
            >
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-mono text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isTesting}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer active:scale-95 transition-all"
            >
              {isTesting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Testing & Pairing...
                </>
              ) : (
                <>
                  <Link className="w-4 h-4" />
                  Save & Verify Connection
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
