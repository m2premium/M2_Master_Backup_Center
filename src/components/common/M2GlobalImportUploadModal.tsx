// src/components/common/M2GlobalImportUploadModal.tsx
// Authoritative M2 Master Global Import & Upload Modal
// Implements the Global Import/Upload Standard:
// - Two primary options: [PASTE JSON] and [OPEN DEVICE -> ZIP FILE]
// - Real-time syntax & integrity validation
// - Safe archive inspection (path traversal & malicious executable protection)
// - Preview before execution
// - Update existing authoritative modules in-place (no duplicates)
// - Truthful success & error reporting
// - Fully accessible, theme-compliant, and responsive

import React, { useState, useEffect, useRef } from 'react';
import {
  m2GlobalImportUploadService,
  M2GlobalImportModalState,
  M2ImportResolution,
} from '../../services/m2GlobalImportUploadService';
import { BACK_PRIORITY, useM2BackLayer, useM2DirtyFormGuard } from '../../hooks/useM2BackHandler';
import {
  FileCode2,
  FolderArchive,
  Upload,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Boxes,
  FileText,
  Layers,
  Database,
  Code,
  HardDrive,
  Check,
  Info,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const M2GlobalImportUploadModal: React.FC = () => {
  const [modalState, setModalState] = useState<M2GlobalImportModalState>(
    m2GlobalImportUploadService.getState()
  );
  const [jsonInput, setJsonInput] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = m2GlobalImportUploadService.subscribe(() => {
      setModalState(m2GlobalImportUploadService.getState());
    });
    return unsub;
  }, []);

  const hasUnsavedJsonDraft =
    modalState.isOpen &&
    modalState.activeTab === 'PASTE_JSON' &&
    jsonInput.trim().length > 0;

  useM2DirtyFormGuard(
    'm2-global-import-json-draft',
    'Import / Upload JSON Editor',
    hasUnsavedJsonDraft,
    () => {
      setJsonInput('');
      setLocalError(null);
    },
    'You have unvalidated JSON content in the Import Editor. Discard it and return?'
  );

  useM2BackLayer(modalState.isOpen, {
    id: 'm2-global-import-upload-modal',
    priority: BACK_PRIORITY.MODAL,
    label: 'Global Import / Upload Modal',
    checkGuards: modalState.activeTab === 'PASTE_JSON',
    handler: () => {
      if (modalState.isProcessing) return true;
      if (modalState.activeTab === 'PASTE_JSON' || modalState.activeTab === 'OPEN_DEVICE' || modalState.activeTab === 'PREVIEW') {
        m2GlobalImportUploadService.setTab('CHOOSE');
        return true;
      }
      m2GlobalImportUploadService.closeModal();
      setJsonInput('');
      setLocalError(null);
      return true;
    },
  });

  if (!modalState.isOpen) return null;

  const { activeTab, previewData, reportData, selectedResolution, isProcessing, errorMessage, options } =
    modalState;

  const title = options.title || 'IMPORT / UPLOAD';
  const subtitle = options.subtitle || 'Choose your authoritative input method';

  // Handle Close
  const handleClose = () => {
    m2GlobalImportUploadService.closeModal();
    setJsonInput('');
    setLocalError(null);
  };

  // Handle JSON Submit
  const handleValidateJson = async () => {
    setLocalError(null);
    setIsInspecting(true);
    try {
      await m2GlobalImportUploadService.validateJsonInput(jsonInput);
    } catch (err: any) {
      setLocalError(err.message || 'Invalid JSON input');
    } finally {
      setIsInspecting(false);
    }
  };

  // Prettify JSON
  const handleFormatJson = () => {
    try {
      if (!jsonInput.trim()) return;
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setLocalError(null);
    } catch (err: any) {
      setLocalError(`Cannot format: ${err.message}`);
    }
  };

  // Handle File Selection
  const handleFilePicked = async (file: File) => {
    setLocalError(null);
    setIsInspecting(true);
    try {
      await m2GlobalImportUploadService.inspectZipFile(file);
    } catch (err: any) {
      setLocalError(err.message || 'Failed to inspect ZIP file');
    } finally {
      setIsInspecting(false);
    }
  };

  // Drag and Drop handlers
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFilePicked(e.dataTransfer.files[0]);
    }
  };

  // Handle Import Execution
  const handleExecuteImport = async () => {
    setLocalError(null);
    try {
      await m2GlobalImportUploadService.executeImport(selectedResolution);
    } catch (err: any) {
      setLocalError(err.message || 'Import execution failed');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="m2-import-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900/90 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 id="m2-import-title" className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>{title}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-semibold">
                  M2 STANDARD
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
            </div>
          </div>

          <button
            id="m2-import-close-btn"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Close Dialog (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Global Error Banner */}
        {(errorMessage || localError) && (
          <div className="px-5 py-2.5 bg-rose-500/15 border-b border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs shrink-0">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold">ERROR: </span>
              <span>{errorMessage || localError}</span>
            </div>
            <button
              onClick={() => {
                setLocalError(null);
              }}
              className="text-rose-400 hover:text-rose-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4 custom-scrollbar">
          {/* TAB 1: CHOOSE INPUT METHOD */}
          {activeTab === 'CHOOSE' && (
            <div className="space-y-4">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                <Info className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  Authoritative M2 Rule: Generic Import/Upload supports both direct <strong>JSON</strong> and device{' '}
                  <strong>ZIP</strong> archives with safe verification and in-place module updates.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {/* Option 1: PASTE JSON */}
                <button
                  id="m2-import-option-json"
                  onClick={() => m2GlobalImportUploadService.setTab('PASTE_JSON')}
                  className="p-5 rounded-xl border-2 border-slate-800 hover:border-cyan-500/60 bg-slate-950/70 hover:bg-slate-900 transition-all text-left group flex flex-col justify-between min-h-[180px] cursor-pointer shadow-md"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                      <FileCode2 className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wide">OPTION 1</div>
                    <h4 className="text-sm font-bold text-slate-100 mt-1 group-hover:text-cyan-300">PASTE JSON</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      Paste JSON directly to validate syntax, inspect schema structure, preview contents, and confirm
                      controlled execution.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-cyan-400 mt-4 group-hover:translate-x-1 transition-transform">
                    <span>Open JSON Editor</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>

                {/* Option 2: OPEN DEVICE (ZIP FILE) */}
                <button
                  id="m2-import-option-zip"
                  onClick={() => m2GlobalImportUploadService.setTab('OPEN_DEVICE')}
                  className="p-5 rounded-xl border-2 border-slate-800 hover:border-indigo-500/60 bg-slate-950/70 hover:bg-slate-900 transition-all text-left group flex flex-col justify-between min-h-[180px] cursor-pointer shadow-md"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                      <FolderArchive className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wide">OPTION 2</div>
                    <h4 className="text-sm font-bold text-slate-100 mt-1 group-hover:text-indigo-300">
                      OPEN DEVICE (ZIP)
                    </h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      Open device file picker to select a ZIP package. Performs archive integrity inspection, detects
                      components, and extracts safely.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-indigo-400 mt-4 group-hover:translate-x-1 transition-transform">
                    <span>Open File Picker</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PASTE JSON */}
          {activeTab === 'PASTE_JSON' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => m2GlobalImportUploadService.setTab('CHOOSE')}
                    className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Back</span>
                  </button>
                  <span className="text-slate-600">|</span>
                  <span className="text-xs font-semibold text-cyan-300">Paste JSON Content</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleFormatJson}
                    className="text-[11px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
                    title="Prettify JSON"
                  >
                    Format JSON
                  </button>
                  <button
                    onClick={() => setJsonInput('')}
                    className="text-[11px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-300 border border-slate-700 transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="relative">
                <textarea
                  id="m2-import-json-textarea"
                  rows={10}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder={`{\n  "id": "MOD-CUSTOM",\n  "name": "Custom Module",\n  "version": "1.0.0",\n  "description": "..."\n}`}
                  className="w-full p-3.5 bg-slate-950 text-slate-100 text-xs font-mono rounded-xl border border-slate-800 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 custom-scrollbar resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-mono text-slate-500">
                  {jsonInput.length} chars • {jsonInput.split('\n').length} lines
                </span>
                <button
                  id="m2-import-validate-json-btn"
                  onClick={handleValidateJson}
                  disabled={!jsonInput.trim() || isInspecting}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isInspecting ? 'Validating...' : 'Validate & Preview JSON'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: OPEN DEVICE (ZIP) */}
          {activeTab === 'OPEN_DEVICE' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => m2GlobalImportUploadService.setTab('CHOOSE')}
                  className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Back</span>
                </button>
                <span className="text-xs font-semibold text-indigo-300">Device File Picker (ZIP)</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".zip,application/zip,application/x-zip-compressed"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFilePicked(e.target.files[0]);
                  }
                }}
              />

              {/* Drag and drop target */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragOver
                    ? 'border-indigo-400 bg-indigo-950/40 scale-[0.99]'
                    : 'border-slate-700/80 hover:border-indigo-500/60 bg-slate-950/50 hover:bg-slate-900/60'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mb-3">
                  <FolderArchive className="w-7 h-7" />
                </div>

                <h4 className="text-sm font-bold text-slate-100">
                  {isInspecting ? 'Inspecting Archive...' : 'Select or Drop M2 ZIP Package'}
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Click to open device file picker or drag and drop a <strong>.zip</strong> archive here.
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    Supports .ZIP (up to 100 MB)
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                    Integrity Protected
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: IMPORT PREVIEW */}
          {activeTab === 'PREVIEW' && previewData && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono uppercase text-slate-400">IMPORT PREVIEW</span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    {previewData.type}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Detected Entity:</span>
                    <span className="font-bold text-slate-200 truncate block">{previewData.detectedTitle}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Classification:</span>
                    <span className="font-mono text-cyan-300 font-semibold">{previewData.detectedType}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Files / Items:</span>
                    <span className="font-mono text-slate-200">{previewData.fileCount} items</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Modules Detected:</span>
                    <span className="font-mono text-indigo-300">{previewData.moduleCount}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Compatibility:</span>
                    <span className="font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {previewData.compatibility}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Security Validation:</span>
                    <span className="font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> {previewData.security}
                    </span>
                  </div>
                </div>
              </div>

              {/* Authoritative Duplicate / In-Place Resolution Notice */}
              {previewData.existingMatch ? (
                <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Existing Authoritative Module Found: {previewData.existingMatch.name} ({previewData.existingMatch.id})</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Under M2 Rule 9, authoritative modules must be <strong>UPDATED IN PLACE</strong> rather than creating a duplicate. Select your resolution method:
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {previewData.allowedResolutions.map((res) => (
                      <button
                        key={res}
                        onClick={() => m2GlobalImportUploadService.setSelectedResolution(res)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-mono font-semibold transition-all cursor-pointer ${
                          selectedResolution === res
                            ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {res === 'UPDATE' ? 'UPDATE IN PLACE' : res}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    New Component: No duplicate ID collision detected. Component will be safely registered in M2 Master.
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  onClick={() => m2GlobalImportUploadService.setTab('CHOOSE')}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  Cancel & Restart
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleClose}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="m2-import-confirm-execute-btn"
                    onClick={handleExecuteImport}
                    disabled={isProcessing}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/30 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isProcessing ? 'Processing Import...' : 'CONFIRM & EXECUTE IMPORT'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: TRUTHFUL REPORT */}
          {activeTab === 'REPORT' && reportData && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-950/40 rounded-xl border border-emerald-500/40 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>IMPORT COMPLETE</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">TYPE:</span>
                    <span className="font-mono font-bold text-slate-200">{reportData.type}</span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">IMPORTED:</span>
                    <span className="font-mono font-bold text-emerald-400">{reportData.importedCount}</span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">UPDATED:</span>
                    <span className="font-mono font-bold text-cyan-400">{reportData.updatedCount}</span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">VERIFICATION:</span>
                    <span className="font-mono font-bold text-emerald-400">{reportData.verification}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-300 font-sans">
                  <strong>Source:</strong> {reportData.source}
                </div>
              </div>

              {/* Execution details */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-400 uppercase">Operational Audit Ledger</span>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 max-h-36 overflow-y-auto space-y-1 font-mono text-[11px] text-slate-300">
                  {reportData.details.map((line, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-500">✓</span>
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dismiss */}
              <div className="flex justify-end pt-2">
                <button
                  id="m2-import-done-btn"
                  onClick={handleClose}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-600/30 cursor-pointer"
                >
                  DONE
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
