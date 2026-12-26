import React from 'react';
import {
  X,
  Check,
  Palette,
  Sparkles,
  Flame,
  Cpu,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AuthThemeId } from '../../types/authThemeTypes';
import { m2AuthThemeService, AUTH_THEMES } from '../../services/m2AuthThemeService';

interface M2AuthThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeThemeId: AuthThemeId;
  onSelectTheme: (themeId: AuthThemeId) => void;
  shouldReduceMotion?: boolean;
}

export const M2AuthThemeSelectorModal: React.FC<M2AuthThemeSelectorModalProps> = ({
  isOpen,
  onClose,
  activeThemeId,
  onSelectTheme,
  shouldReduceMotion = false,
}) => {
  const themes = m2AuthThemeService.getAllThemes();

  const handleSelect = (id: AuthThemeId) => {
    m2AuthThemeService.setActiveTheme(id);
    onSelectTheme(id);
  };

  const naturalEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-theme-selector-title"
        >
          {/* Backdrop with High-Quality Blur */}
          <motion.div
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            className="relative z-10 w-full max-w-4xl bg-[#09111e] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col text-slate-100"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.3, ease: naturalEase }}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[#20E6B2]/10 border border-[#20E6B2]/30 text-[#20E6B2]">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="auth-theme-selector-title" className="text-lg sm:text-xl font-extrabold text-white">
                    Authentication Presentation Themes
                  </h2>
                  <p className="text-xs text-slate-400 font-mono">
                    Select from {themes.length} authoritative M2 Master visual experiences. Presentation only.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close theme selector"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content — 3 Selectable Theme Previews */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                {themes.map((theme) => {
                  const isActive = theme.id === activeThemeId;

                  return (
                    <div
                      key={theme.id}
                      onClick={() => handleSelect(theme.id)}
                      className={`relative rounded-2xl border p-4 flex flex-col justify-between transition-all duration-200 cursor-pointer text-left group overflow-hidden ${
                        isActive
                          ? 'border-[#20E6B2] bg-white/[0.06] shadow-[0_0_30px_rgba(32,230,178,0.2)] ring-2 ring-[#20E6B2]/30'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
                      }`}
                    >
                      {/* Top Badge & Number */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                              theme.id === 'THEME_PURPLE_NEXUS'
                                ? 'bg-purple-950/70 border-purple-500/45 text-purple-200'
                                : theme.id === 'THEME_BLUE_GALAXY'
                                ? 'bg-blue-950/70 border-sky-400/45 text-sky-200'
                                : theme.id === 'THEME_ORIGINAL_TEAL'
                                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                                : theme.id === 'THEME_MODERN_ORANGE'
                                ? 'bg-orange-950/60 border-orange-500/40 text-orange-300'
                                : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                            }`}
                          >
                            {theme.badge}
                          </span>

                          {isActive && (
                            <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-[#20E6B2] bg-[#20E6B2]/10 px-2 py-0.5 rounded-full border border-[#20E6B2]/30">
                              <Check className="w-3 h-3" /> ACTIVE
                            </span>
                          )}
                        </div>

                        {/* Visual Miniature Mockup Box */}
                        <div
                          className={`w-full h-28 rounded-xl relative overflow-hidden mb-3 border flex items-center justify-center p-2 transition-transform duration-300 group-hover:scale-[1.02] ${
                            theme.id === 'THEME_PURPLE_NEXUS'
                              ? 'bg-gradient-to-br from-[#05030d] via-[#2e1065] to-[#6d28d9] border-[#a855f7]/45'
                              : theme.id === 'THEME_BLUE_GALAXY'
                              ? 'bg-gradient-to-br from-[#020617] via-[#1e3a8a] to-[#0891b2] border-[#38bdf8]/45'
                              : theme.id === 'THEME_ORIGINAL_TEAL'
                              ? 'bg-gradient-to-b from-[#091716] via-[#051110] to-[#020908] border-[#20E6B2]/30'
                              : theme.id === 'THEME_MODERN_ORANGE'
                              ? 'bg-gradient-to-tr from-[#801800] via-[#FF5100] to-[#FFA043] border-white/30'
                              : 'bg-gradient-to-b from-[#030E28] via-[#010818] to-[#00040A] border-[#00B4D8]/30'
                          }`}
                        >
                          {/* Miniature Preview Mascot & Card */}
                          <div className="flex items-center gap-2 w-full max-w-[180px] bg-black/40 backdrop-blur-md rounded-lg p-2 border border-white/20">
                            <div
                              className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white ${
                                theme.id === 'THEME_PURPLE_NEXUS'
                                  ? 'bg-[#a855f7] text-white'
                                  : theme.id === 'THEME_BLUE_GALAXY'
                                  ? 'bg-[#22d3ee] text-[#020617]'
                                  : theme.id === 'THEME_ORIGINAL_TEAL'
                                  ? 'bg-[#20E6B2] text-black'
                                  : theme.id === 'THEME_MODERN_ORANGE'
                                  ? 'bg-[#FF6B00] text-white'
                                  : 'bg-[#00B4D8] text-black'
                              }`}
                            >
                              {theme.id === 'THEME_PURPLE_NEXUS' || theme.id === 'THEME_ORIGINAL_TEAL' ? (
                                <Sparkles className="w-3.5 h-3.5" />
                              ) : theme.id === 'THEME_MODERN_ORANGE' ? (
                                <Flame className="w-3.5 h-3.5" />
                              ) : (
                                <Cpu className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="h-1.5 w-12 bg-white/70 rounded-full" />
                              <div className="h-1 w-16 bg-white/30 rounded-full" />
                            </div>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <h3 className="font-extrabold text-white text-sm tracking-tight mb-1">
                          {theme.name}
                        </h3>
                        <p className="text-xs text-slate-300/80 leading-relaxed mb-3">
                          {theme.description}
                        </p>

                        {/* Visual Key Features List */}
                        <ul className="space-y-1 mb-4 text-[11px] text-slate-400 font-sans">
                          {theme.visualFeatures.slice(0, 3).map((feat, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-white/40 shrink-0 mt-0.5">•</span>
                              <span className="truncate">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Bottom Selection Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(theme.id);
                        }}
                        className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#20E6B2] text-[#071313] shadow-md shadow-[#20E6B2]/20 font-extrabold'
                            : 'bg-white/10 hover:bg-white/20 text-white'
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Active Theme</span>
                          </>
                        ) : (
                          <>
                            <span>Activate Theme {theme.themeNumber}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Safety & Persistence Notice */}
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3 text-xs text-slate-300 font-mono">
                <ShieldCheck className="w-4 h-4 text-[#20E6B2] shrink-0" />
                <span>
                  <strong>Strict Safety Guarantee:</strong> Theme switching affects visual presentation only. Authentication credentials, tokens, session storage, and security rules remain completely unchanged.
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between">
              <div className="text-xs font-mono text-slate-400">
                Selected theme is saved to local storage and persists across reloads.
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
