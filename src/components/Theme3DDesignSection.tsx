import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Layers,
  Box,
  Eye,
  CheckCircle2,
  Lock,
  RefreshCw,
  Zap,
  Sliders,
  ShieldCheck,
  Smartphone,
  Laptop,
  Check,
  Flame,
  Maximize2,
  RotateCcw,
  Palette,
  Compass,
  Layout,
  Cpu,
  Monitor,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ThemeItem, AuthMotionProfileId, AppMotionProfileId, DepthLevel } from '../types';
import {
  m2ThemeExecutionService,
  AUTH_MOTION_PROFILES,
  APP_MOTION_PROFILES,
  ActiveThemeExecutionState,
} from '../services/m2ThemeExecutionService';

interface Theme3DDesignSectionProps {
  themes: ThemeItem[];
  currentSelectedTheme: ThemeItem;
  onThemeSelect: (themeId: string) => void;
  onApplyThemeSuccess?: (theme: ThemeItem, message: string) => void;
}

export const Theme3DDesignSection: React.FC<Theme3DDesignSectionProps> = ({
  themes,
  currentSelectedTheme,
  onThemeSelect,
  onApplyThemeSuccess,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [executionState, setExecutionState] = useState<ActiveThemeExecutionState>(
    m2ThemeExecutionService.getState()
  );

  // Subscribe to service updates
  useEffect(() => {
    const unsubscribe = m2ThemeExecutionService.subscribe((state) => {
      setExecutionState(state);
    });
    return unsubscribe;
  }, []);

  // Selection states for 3D staging
  const [selectedTheme, setSelectedTheme] = useState<ThemeItem>(currentSelectedTheme);
  const [selectedAuthMotion, setSelectedAuthMotion] = useState<AuthMotionProfileId>(
    (currentSelectedTheme.compatibleAuthMotion?.[0] as AuthMotionProfileId) || 'AUTH-ELEGANT-LANDING'
  );
  const [selectedAppMotion, setSelectedAppMotion] = useState<AppMotionProfileId>(
    (currentSelectedTheme.compatibleAppMotion?.[0] as AppMotionProfileId) || 'APP-SMOOTH-FLOW'
  );
  const [selectedScope, setSelectedScope] = useState<'SYSTEM' | 'DEVELOPMENT APP' | 'BOTH'>('BOTH');
  const [activePreviewMode, setActivePreviewMode] = useState<'auth' | 'app' | 'depth-layers'>('auth');
  
  // Real execution state
  const [isApplying, setIsApplying] = useState(false);
  const [applyLogs, setApplyLogs] = useState<string[]>([]);
  const [applyFeedback, setApplyFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Synchronize when currentSelectedTheme prop changes
  useEffect(() => {
    setSelectedTheme(currentSelectedTheme);
    if (currentSelectedTheme.compatibleAuthMotion?.length) {
      setSelectedAuthMotion(currentSelectedTheme.compatibleAuthMotion[0] as AuthMotionProfileId);
    }
    if (currentSelectedTheme.compatibleAppMotion?.length) {
      setSelectedAppMotion(currentSelectedTheme.compatibleAppMotion[0] as AppMotionProfileId);
    }
  }, [currentSelectedTheme]);

  // Handle 1-Click Execution
  const handleOneClickApply = async () => {
    setIsApplying(true);
    setApplyFeedback(null);
    setApplyLogs(['[INITIALIZING] Starting One-Click Theme & 3D Motion Execution Pipeline...']);

    try {
      const result = await m2ThemeExecutionService.applyThemeWithMotion({
        theme: selectedTheme,
        authMotionId: selectedAuthMotion,
        appMotionId: selectedAppMotion,
        scope: selectedScope,
      });

      setApplyLogs(result.logs);

      if (result.success) {
        setApplyFeedback({
          success: true,
          message: `Theme "${selectedTheme.name}" and 3D Motion Profiles applied globally!`,
        });
        if (onApplyThemeSuccess) {
          onApplyThemeSuccess(selectedTheme, result.message);
        }
      } else {
        setApplyFeedback({
          success: false,
          message: result.message || 'Theme application failed.',
        });
      }
    } catch (err: any) {
      setApplyFeedback({
        success: false,
        message: err.message || 'Execution exception occurred.',
      });
    } finally {
      setIsApplying(false);
    }
  };

  const handleRollback = () => {
    const success = m2ThemeExecutionService.rollbackToPrevious();
    if (success) {
      setApplyFeedback({
        success: true,
        message: 'Rolled back appearance and motion to previous stable checkpoint.',
      });
    }
  };

  // Filter 3D & Premium themes
  const spatialAndPremiumThemes = themes.filter(
    (t) => t.category === 'SPATIAL_3D' || t.category === 'PREMIUM' || t.category === 'TECHNOLOGY'
  );

  return (
    <div id="m2-3d-design-section" className="space-y-6">
      {/* SECTION BANNER */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/60 via-slate-900/90 to-cyan-950/60 border-2 border-purple-500/40 shadow-[0_0_35px_rgba(168,85,247,0.25)] relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-purple-900/80 text-purple-200 border border-purple-400/50 flex items-center gap-1.5 shadow-sm">
                <Box className="w-3.5 h-3.5 text-purple-300 animate-pulse" />
                M2 3D UI DESIGN ENGINE
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                1-CLICK RUNTIME APPLICATION
              </span>
              <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                ACTIVE ENGINE
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              3D UI Design & Motion Engine
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Visually calibrate and execute spatial depth layers, light-refracting cards, and synchronized motion profiles. Apply high-fidelity physics to the <strong>Authentication Gate</strong> and <strong>Internal App Pages</strong> in a single click.
            </p>
          </div>

          {/* QUICK TELEMETRY & ROLLBACK */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {executionState.rollbackAvailable && (
              <button
                onClick={handleRollback}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-slate-300 text-xs font-mono font-bold transition-all shadow-sm cursor-pointer hover:scale-[1.02] active:scale-95"
                title="Roll back to previous theme checkpoint"
              >
                <RotateCcw className="w-4 h-4 text-cyan-400" />
                <span>Rollback Checkpoint</span>
              </button>
            )}

            <button
              onClick={handleOneClickApply}
              disabled={isApplying}
              className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white text-xs font-mono font-black shadow-[0_0_25px_rgba(168,85,247,0.5)] transition-all cursor-pointer hover:scale-[1.02] active:scale-95 disabled:opacity-50"
            >
              {isApplying ? (
                <>
                  <RefreshCw className="w-4 h-4 text-white animate-spin" />
                  <span>Applying Globally...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-cyan-200 fill-current" />
                  <span>One-Click Apply Now</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* FEEDBACK BANNER */}
      {applyFeedback && (
        <div
          className={`p-4 rounded-2xl border-2 flex items-center justify-between shadow-lg transition-all ${
            applyFeedback.success
              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
              : 'bg-rose-950/80 border-rose-400 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
          }`}
        >
          <div className="flex items-center gap-3">
            {applyFeedback.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span className="text-xs font-mono font-bold">{applyFeedback.message}</span>
          </div>
          <button
            onClick={() => setApplyFeedback(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* MAIN 3D WORKBENCH GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: THEME & MOTION PROFILE SELECTION (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          {/* 1. THEME SELECTION PALETTE */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-black font-mono text-white">
                  1. SELECT VISUAL THEME
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {spatialAndPremiumThemes.length} Curated
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
              {themes.map((theme) => {
                const isSelected = selectedTheme.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      setSelectedTheme(theme);
                      onThemeSelect(theme.id);
                      if (theme.compatibleAuthMotion?.length) {
                        setSelectedAuthMotion(theme.compatibleAuthMotion[0] as AuthMotionProfileId);
                      }
                      if (theme.compatibleAppMotion?.length) {
                        setSelectedAppMotion(theme.compatibleAppMotion[0] as AppMotionProfileId);
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-purple-950/60 border-2 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.3)] ring-1 ring-purple-400/50'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9px] font-mono font-bold text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/30">
                          {theme.category || 'PROFESSIONAL'}
                        </span>
                        {theme.depthLevel && (
                          <span className="text-[9px] font-mono text-purple-300">
                            {theme.depthLevel}
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-white truncate">{theme.name}</h4>
                    </div>

                    <div className="flex items-center gap-1 mt-2.5 h-3 rounded overflow-hidden">
                      {theme.previewPalette.map((col, idx) => (
                        <div
                          key={idx}
                          className="flex-1 h-full"
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. INDEPENDENT MOTION PROFILE SELECTORS */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-black font-mono text-white">
                  2. CONFIGURE MOTION PROFILES
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Independent Profiles</span>
            </div>

            {/* A. Authentication Motion Profile */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold text-purple-300 flex items-center gap-1.5">
                  <Laptop className="w-3.5 h-3.5 text-purple-400" />
                  Authentication Page Motion:
                </label>
                <span className="text-[10px] font-mono text-slate-400">Landing & Card</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {AUTH_MOTION_PROFILES.map((prof) => {
                  const isSelected = selectedAuthMotion === prof.id;
                  const isCompatible = selectedTheme.compatibleAuthMotion?.includes(prof.id);
                  return (
                    <button
                      key={prof.id}
                      onClick={() => setSelectedAuthMotion(prof.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-purple-950/70 border-2 border-purple-400 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold font-mono">{prof.name}</span>
                          {isCompatible && (
                            <span className="text-[8px] font-mono bg-emerald-950 text-emerald-300 px-1 py-0.2 rounded border border-emerald-500/30">
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">{prof.shortDescription}</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-purple-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B. App Pages Motion Profile */}
            <div className="space-y-2 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  App Pages Motion:
                </label>
                <span className="text-[10px] font-mono text-slate-400">Internal Views</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {APP_MOTION_PROFILES.map((prof) => {
                  const isSelected = selectedAppMotion === prof.id;
                  const isCompatible = selectedTheme.compatibleAppMotion?.includes(prof.id);
                  return (
                    <button
                      key={prof.id}
                      onClick={() => setSelectedAppMotion(prof.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-cyan-950/70 border-2 border-cyan-400 text-white shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold font-mono">{prof.name}</span>
                          {isCompatible && (
                            <span className="text-[8px] font-mono bg-emerald-950 text-emerald-300 px-1 py-0.2 rounded border border-emerald-500/30">
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">{prof.shortDescription}</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-cyan-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scope Selection */}
            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <span className="text-xs font-mono text-slate-400">Target Application Scope:</span>
              <div className="grid grid-cols-3 gap-2">
                {(['SYSTEM', 'DEVELOPMENT APP', 'BOTH'] as const).map((sc) => (
                  <button
                    key={sc}
                    onClick={() => setSelectedScope(sc)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer text-center ${
                      selectedScope === sc
                        ? 'bg-purple-950 text-purple-200 border-2 border-purple-400 shadow-sm'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 3D INTERACTIVE PREVIEW STAGE (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          {/* PREVIEW CONTAINER */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-black font-mono text-white">
                  3. INTERACTIVE 3D PREVIEW STAGE
                </h3>
              </div>

              {/* View mode toggle tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
                <button
                  onClick={() => setActivePreviewMode('auth')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    activePreviewMode === 'auth'
                      ? 'bg-purple-950 text-purple-300 border border-purple-500/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Auth Gate
                </button>
                <button
                  onClick={() => setActivePreviewMode('app')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    activePreviewMode === 'app'
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  App Pages
                </button>
                <button
                  onClick={() => setActivePreviewMode('depth-layers')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    activePreviewMode === 'depth-layers'
                      ? 'bg-pink-950 text-pink-300 border border-pink-500/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  3D Depth Stack
                </button>
              </div>
            </div>

            {/* LIVE 3D CANVAS */}
            <div
              className="min-h-[380px] rounded-2xl border-2 p-6 flex flex-col justify-center items-center relative overflow-hidden transition-all duration-500"
              style={{
                backgroundColor: selectedTheme.config.background,
                borderColor: selectedTheme.config.borderAccent || selectedTheme.config.border,
                boxShadow: selectedTheme.config.shadow,
              }}
            >
              {/* Background ambient lighting glow */}
              <div
                className="absolute w-72 h-72 rounded-full blur-3xl opacity-30 pointer-events-none"
                style={{
                  backgroundColor: selectedTheme.config.primary,
                  top: '10%',
                  right: '10%',
                }}
              />
              <div
                className="absolute w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
                style={{
                  backgroundColor: selectedTheme.config.secondary,
                  bottom: '10%',
                  left: '10%',
                }}
              />

              {/* A. AUTH GATE PREVIEW SIMULATION */}
              {activePreviewMode === 'auth' && (
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-sm rounded-2xl p-6 border shadow-2xl relative z-10 space-y-4"
                  style={{
                    backgroundColor: selectedTheme.config.surface,
                    borderColor: selectedTheme.config.border,
                    color: selectedTheme.config.text,
                    borderRadius: selectedTheme.config.borderRadius || '16px',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center shadow-md"
                        style={{
                          backgroundColor: selectedTheme.config.primary,
                          color: selectedTheme.config.primaryForeground,
                        }}
                      >
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold tracking-tight">Security Access</h4>
                        <span className="text-[10px] opacity-75 font-mono">M2 Pre-Boot Gate</span>
                      </div>
                    </div>
                    <span
                      className="text-[9px] font-mono font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: selectedTheme.config.surfaceElevated,
                        color: selectedTheme.config.accent,
                        borderColor: selectedTheme.config.border,
                      }}
                    >
                      {selectedAuthMotion}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div
                      className="p-2.5 rounded-xl border text-xs font-mono opacity-80"
                      style={{
                        backgroundColor: selectedTheme.config.surfaceElevated,
                        borderColor: selectedTheme.config.border,
                      }}
                    >
                      Operator: admin@m2-enterprise
                    </div>
                    <div
                      className="p-2.5 rounded-xl border text-xs font-mono opacity-80"
                      style={{
                        backgroundColor: selectedTheme.config.surfaceElevated,
                        borderColor: selectedTheme.config.border,
                      }}
                    >
                      ••••••••••••
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-2.5 rounded-xl font-mono text-xs font-black shadow-lg cursor-pointer flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: selectedTheme.config.buttonBg,
                      color: selectedTheme.config.primaryForeground,
                      borderRadius: selectedTheme.config.borderRadius || '12px',
                    }}
                  >
                    <span>Authenticate Session</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </motion.button>
                </motion.div>
              )}

              {/* B. APP PAGES PREVIEW SIMULATION */}
              {activePreviewMode === 'app' && (
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="w-full max-w-md space-y-3 relative z-10"
                >
                  <div
                    className="p-4 rounded-2xl border shadow-lg flex items-center justify-between"
                    style={{
                      backgroundColor: selectedTheme.config.surface,
                      borderColor: selectedTheme.config.border,
                      color: selectedTheme.config.text,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="p-2 rounded-xl"
                        style={{
                          backgroundColor: selectedTheme.config.primary,
                          color: selectedTheme.config.primaryForeground,
                        }}
                      >
                        <Cpu className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold">M2 Engine Telemetry</h4>
                        <p className="text-[10px] opacity-75 font-mono">Profile: {selectedAppMotion}</p>
                      </div>
                    </div>
                    <span
                      className="text-xs font-mono font-bold px-2 py-1 rounded"
                      style={{
                        backgroundColor: selectedTheme.config.statusSuccess + '20',
                        color: selectedTheme.config.statusSuccess,
                      }}
                    >
                      99.98% HEALTHY
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className="p-3.5 rounded-2xl border shadow-md space-y-1"
                      style={{
                        backgroundColor: selectedTheme.config.surfaceElevated,
                        borderColor: selectedTheme.config.border,
                        color: selectedTheme.config.text,
                      }}
                    >
                      <span className="text-[10px] opacity-75 font-mono">DATABASE IOPS</span>
                      <div className="text-base font-black" style={{ color: selectedTheme.config.accent }}>
                        14,280/s
                      </div>
                    </div>
                    <div
                      className="p-3.5 rounded-2xl border shadow-md space-y-1"
                      style={{
                        backgroundColor: selectedTheme.config.surfaceElevated,
                        borderColor: selectedTheme.config.border,
                        color: selectedTheme.config.text,
                      }}
                    >
                      <span className="text-[10px] opacity-75 font-mono">GPU LATENCY</span>
                      <div className="text-base font-black" style={{ color: selectedTheme.config.secondary }}>
                        1.2 ms
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* C. 3D DEPTH STACK SIMULATION */}
              {activePreviewMode === 'depth-layers' && (
                <div className="relative w-full max-w-sm h-64 flex items-center justify-center perspective-[1000px]">
                  {/* Layer 3: Back Layer */}
                  <motion.div
                    animate={{
                      rotateX: [10, -5, 10],
                      rotateY: [-15, 15, -15],
                      translateZ: -40,
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute w-56 h-36 rounded-2xl border p-3 shadow-2xl opacity-60"
                    style={{
                      backgroundColor: selectedTheme.config.surfaceElevated,
                      borderColor: selectedTheme.config.border,
                      color: selectedTheme.config.textMuted,
                      transform: 'translateY(-20px) scale(0.9)',
                    }}
                  >
                    <span className="text-[9px] font-mono font-bold">Layer 3: Ambient Void</span>
                  </motion.div>

                  {/* Layer 2: Mid Layer */}
                  <motion.div
                    animate={{
                      rotateX: [10, -5, 10],
                      rotateY: [-15, 15, -15],
                      translateZ: 0,
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute w-60 h-40 rounded-2xl border p-4 shadow-xl opacity-90"
                    style={{
                      backgroundColor: selectedTheme.config.surface,
                      borderColor: selectedTheme.config.borderAccent || selectedTheme.config.border,
                      color: selectedTheme.config.text,
                      transform: 'translateY(0px)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold">Layer 2: Surface</span>
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: selectedTheme.config.primary }}
                      />
                    </div>
                  </motion.div>

                  {/* Layer 1: Foreground Floating Card */}
                  <motion.div
                    animate={{
                      rotateX: [10, -5, 10],
                      rotateY: [-15, 15, -15],
                      translateZ: 40,
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute w-64 h-44 rounded-2xl border-2 p-4 shadow-2xl z-20 flex flex-col justify-between"
                    style={{
                      backgroundColor: selectedTheme.config.surface,
                      borderColor: selectedTheme.config.primary,
                      color: selectedTheme.config.text,
                      boxShadow: `0 20px 40px -10px ${selectedTheme.config.accentGlow || 'rgba(0,0,0,0.5)'}`,
                      transform: 'translateY(20px)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" style={{ color: selectedTheme.config.primary }} />
                        <span className="text-xs font-bold font-mono">Layer 1: Floating Bevel</span>
                      </div>
                      <span
                        className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: selectedTheme.config.primary,
                          color: selectedTheme.config.primaryForeground,
                        }}
                      >
                        {selectedTheme.depthLevel || 'spatial-3d'}
                      </span>
                    </div>

                    <div className="text-[10px] font-mono opacity-80">
                      Synchronized with: <strong className="text-cyan-300">{selectedAuthMotion}</strong>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>

            {/* PIPELINE LOGS (if applied) */}
            {applyLogs.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1 max-h-32 overflow-y-auto">
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  Real Execution Log Trail:
                </div>
                {applyLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={
                      log.includes('[SUCCESS]')
                        ? 'text-emerald-400 font-bold'
                        : log.includes('[ERROR]')
                        ? 'text-rose-400 font-bold'
                        : 'text-slate-300'
                    }
                  >
                    {log}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
