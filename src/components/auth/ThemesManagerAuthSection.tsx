import React, { useState, useEffect } from 'react';
import {
  Palette,
  Check,
  Sparkles,
  Flame,
  Cpu,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  Eye,
  Sliders,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthThemeId, AuthThemeDefinition } from '../../types/authThemeTypes';
import { m2AuthThemeService, AUTH_THEMES } from '../../services/m2AuthThemeService';

export const ThemesManagerAuthSection: React.FC = () => {
  const [activeThemeId, setActiveThemeId] = useState<AuthThemeId>(() =>
    m2AuthThemeService.getActiveThemeId()
  );
  const [platformDefaultId, setPlatformDefaultId] = useState<AuthThemeId>(() =>
    m2AuthThemeService.getPlatformDefaultThemeId()
  );
  const [justActivated, setJustActivated] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2AuthThemeService.subscribe((id) => {
      setActiveThemeId(id);
      setPlatformDefaultId(m2AuthThemeService.getPlatformDefaultThemeId());
    });
    return () => unsub();
  }, []);

  const themes = m2AuthThemeService.getAllThemes();
  const currentTheme = m2AuthThemeService.getActiveTheme();

  const handleActivate = (theme: AuthThemeDefinition) => {
    m2AuthThemeService.setActiveTheme(theme.id);
    setActiveThemeId(theme.id);
    setJustActivated(`Successfully activated ${theme.name} as your personal login screen style.`);
    setTimeout(() => {
      setJustActivated(null);
    }, 4500);
  };

  const handleSetPlatformDefault = (theme: AuthThemeDefinition) => {
    m2AuthThemeService.setPlatformDefaultTheme(theme.id);
    setPlatformDefaultId(theme.id);
    setJustActivated(
      `Set ${theme.name} as the platform default for users without a personal preference. Existing personal choices remain untouched.`
    );
    setTimeout(() => {
      setJustActivated(null);
    }, 4500);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900/90 via-slate-800/80 to-slate-900/90 p-6 rounded-3xl border border-slate-700/80 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/80 px-2.5 py-0.5 rounded border border-cyan-500/40 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                PRE-BOOT GATE
              </span>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                {themes.length} AUTHORITATIVE THEMES
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                PERSISTENT LOCAL STORAGE
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Authentication Presentation Themes
            </h2>
            <p className="text-xs text-slate-300 font-sans max-w-2xl leading-relaxed">
              Configure the visual presentation of the M2 Master Pre-Boot Authenticator Security Gate. Switch between the preserved original theme and two animated themes inspired by modern motion standards.
            </p>
          </div>

          {/* Current Active Badge Pill */}
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-700 flex items-center gap-3 shrink-0">
            <div
              className={`w-4 h-4 rounded-full animate-pulse ${
                activeThemeId === 'THEME_ORIGINAL_TEAL'
                  ? 'bg-[#20E6B2]'
                  : activeThemeId === 'THEME_MODERN_ORANGE'
                  ? 'bg-[#FF6B00]'
                  : 'bg-[#00B4D8]'
              }`}
            />
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">ACTIVE LOGIN THEME</div>
              <div className="text-sm font-extrabold text-white font-mono">
                {currentTheme.name}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      <AnimatePresence>
        {justActivated && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-mono flex items-center gap-3 shadow-lg"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="flex-1 font-bold">{justActivated}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Three Themes Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {themes.map((theme) => {
          const isActive = theme.id === activeThemeId;
          const isPlatformDefault = theme.id === platformDefaultId;

          return (
            <motion.div
              key={theme.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className={`rounded-3xl border p-6 flex flex-col justify-between transition-all relative overflow-hidden ${
                isActive
                  ? 'bg-slate-900/90 border-[#20E6B2] shadow-[0_0_35px_rgba(32,230,178,0.2)] ring-2 ring-[#20E6B2]/40'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`text-[10px] font-mono font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border ${
                      theme.id === 'THEME_ORIGINAL_TEAL'
                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                        : theme.id === 'THEME_MODERN_ORANGE'
                        ? 'bg-orange-950/80 border-orange-500/50 text-orange-300'
                        : 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300'
                    }`}
                  >
                    {theme.badge}
                  </span>

                  {isActive && (
                    <span className="flex items-center gap-1 text-xs font-mono font-bold text-[#20E6B2] bg-[#20E6B2]/10 px-2.5 py-0.5 rounded-full border border-[#20E6B2]/40">
                      <Check className="w-3.5 h-3.5" /> ACTIVE
                    </span>
                  )}
                </div>

                {/* Visual Preview Graphic */}
                <div
                  className={`w-full h-40 rounded-2xl relative overflow-hidden mb-4 border flex flex-col justify-between p-4 shadow-inner ${
                    theme.id === 'THEME_PURPLE_NEXUS'
                      ? 'bg-gradient-to-br from-[#05030d] via-[#2e1065] to-[#6d28d9] border-[#a855f7]/50'
                      : theme.id === 'THEME_BLUE_GALAXY'
                      ? 'bg-gradient-to-br from-[#020617] via-[#1e3a8a] to-[#0891b2] border-[#38bdf8]/50'
                      : theme.id === 'THEME_ORIGINAL_TEAL'
                      ? 'bg-gradient-to-b from-[#0e2422] via-[#0a1b19] to-[#071313] border-[#20E6B2]/30'
                      : theme.id === 'THEME_MODERN_ORANGE'
                      ? 'bg-gradient-to-br from-[#FF5100] via-[#C93500] to-[#3D0A00] border-white/30'
                      : 'bg-gradient-to-b from-[#04163d] via-[#02081d] to-[#01040f] border-[#00B4D8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-white/80">
                    <span className="font-black tracking-wider text-white drop-shadow-[0_0_8px_rgba(32,230,178,0.85)]">M2 AI MASTER</span>
                    <span>THEME {theme.themeNumber}</span>
                  </div>

                  {/* Character Illustration Preview */}
                  <div className="flex items-center gap-3 my-auto">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg ${
                        theme.id === 'THEME_ORIGINAL_TEAL'
                          ? 'bg-[#20E6B2] text-black shadow-[#20E6B2]/40'
                          : theme.id === 'THEME_MODERN_ORANGE'
                          ? 'bg-[#FFA043] text-black shadow-[#FF6B00]/50'
                          : 'bg-[#00B4D8] text-black shadow-[#00B4D8]/50'
                      }`}
                    >
                      {theme.id === 'THEME_ORIGINAL_TEAL' ? (
                        <Sparkles className="w-6 h-6" />
                      ) : theme.id === 'THEME_MODERN_ORANGE' ? (
                        <Flame className="w-6 h-6" />
                      ) : (
                        <Cpu className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{theme.characterName}</div>
                      <div className="text-[10px] text-white/70 font-sans">{theme.characterDescription}</div>
                    </div>
                  </div>

                  {/* Mock Form Card Bars */}
                  <div className="w-full bg-black/40 backdrop-blur-md rounded-lg p-1.5 flex items-center gap-2 border border-white/20">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <div className="h-1.5 w-16 bg-white/40 rounded-full" />
                    <div className="h-1.5 w-8 bg-white/20 rounded-full ml-auto" />
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="text-lg font-black text-white tracking-tight mb-2">
                  {theme.name}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {theme.description}
                </p>

                {/* Feature Checklist */}
                <div className="space-y-1.5 mb-6 text-xs text-slate-400 font-sans">
                  {theme.visualFeatures.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleActivate(theme)}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#20E6B2] text-[#071313] shadow-lg shadow-[#20E6B2]/20 font-extrabold cursor-default'
                      : 'bg-white/10 hover:bg-white/20 text-white hover:scale-[1.01]'
                  }`}
                >
                  {isActive ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Currently Active On Login Gate</span>
                    </>
                  ) : (
                    <>
                      <span>Activate {theme.shortTag}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSetPlatformDefault(theme)}
                  disabled={isPlatformDefault}
                  className={`w-full py-2 px-3 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer disabled:cursor-default ${
                    isPlatformDefault
                      ? 'bg-cyan-950/50 border-cyan-500/40 text-cyan-300'
                      : 'bg-transparent border-slate-700 text-slate-300 hover:bg-white/5 hover:border-slate-500'
                  }`}
                >
                  {isPlatformDefault ? 'Platform Default Style' : 'Set as Platform Default (Super Admin)'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 3. Safety Verification Banner */}
      <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 text-xs font-mono text-slate-300 space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>ZERO-TRUST ARCHITECTURAL BOUNDARY ENFORCEMENT</span>
        </div>
        <p className="text-slate-400 leading-relaxed font-sans">
          Theme switching modifies the visual presentation layer only. All authentication logic, Firebase/Auth configuration, session tokens, database records, security rules, and navigation routes remain strictly isolated and protected.
        </p>
      </div>
    </div>
  );
};
