import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { ThemeItem } from '../types';
import { INITIAL_THEMES } from '../data/themesData';
import { m2ThemeExecutionService } from '../services/m2ThemeExecutionService';
import { m2ModuleSkinControllerService } from '../services/m2ModuleSkinControllerService';

interface ThemesManagerViewProps {
  onApplySystemTheme?: (theme: ThemeItem) => void;
  onApplyDevAppTheme?: (appId: string, theme: ThemeItem) => void;
  onNavigateToTab?: (tab: string) => void;
}

const AUTHORITATIVE_COLOUR_STYLES = INITIAL_THEMES;

const THEME_DISPLAY_NAMES: Record<string, string> = {
  'THEME-OBSIDIAN-GOLD': 'Obsidian Gold',
  'THEME-JARVIS-HUD': 'Jarvis Cyber HUD',
  'THEME-DEFAULT-001': 'Obsidian Copper',
  'THEME-AZURE-PULSE': 'Azure Pulse',
  'THEME-ROYAL-VIOLET': 'Royal Violet',
};

export const ThemesManagerView: React.FC<ThemesManagerViewProps> = ({
  onApplySystemTheme,
}) => {
  const [activeThemeId, setActiveThemeId] = useState<string>(
    () => m2ThemeExecutionService.getActiveTheme()?.id || AUTHORITATIVE_COLOUR_STYLES[0].id
  );
  const [isApplyingId, setIsApplyingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = m2ThemeExecutionService.subscribe((state) => {
      if (state.activeThemeId) {
        setActiveThemeId(state.activeThemeId);
      }
    });
    return () => unsub();
  }, []);

  const handleSelectColour = async (theme: ThemeItem) => {
    setIsApplyingId(theme.id);
    try {
      await m2ThemeExecutionService.executeApplyTheme(theme, 'SYSTEM');
      if (theme.id === 'THEME-OBSIDIAN-GOLD') {
        m2ModuleSkinControllerService.applyObsidianGoldGlobally();
      } else if (theme.id === 'THEME-JARVIS-HUD') {
        m2ModuleSkinControllerService.applyJarvisGlobally();
      } else if (theme.id === 'THEME-AZURE-PULSE') {
        m2ModuleSkinControllerService.applyAzureGlobally();
      } else if (theme.id === 'THEME-ROYAL-VIOLET') {
        m2ModuleSkinControllerService.applyVioletGlobally();
      } else {
        m2ModuleSkinControllerService.applyCopperGlobally();
      }
      setActiveThemeId(theme.id);
      onApplySystemTheme?.(theme);
    } finally {
      setIsApplyingId(null);
    }
  };

  return (
    <div
      className="flex-1 flex flex-col justify-center min-h-full p-4 sm:p-6 transition-colors"
      style={{
        backgroundColor: 'var(--theme-bg, #070503)',
        color: 'var(--theme-text-primary, #fff8eb)',
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-6xl mx-auto">
        {AUTHORITATIVE_COLOUR_STYLES.map((theme) => {
          const isActive = activeThemeId === theme.id;
          const isLoading = isApplyingId === theme.id;
          const displayName = THEME_DISPLAY_NAMES[theme.id] || theme.name;

          return (
            <div
              key={theme.id}
              data-theme-card={theme.id}
              onClick={() => handleSelectColour(theme)}
              className="p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-5"
              style={{
                backgroundColor: isActive ? theme.config.surface : 'var(--theme-card, rgba(17, 12, 6, 0.92))',
                borderColor: isActive ? theme.config.primary : theme.config.border,
                boxShadow: isActive
                  ? `0 0 28px ${theme.config.accentGlow}`
                  : `0 6px 20px rgba(0, 0, 0, 0.45)`,
              }}
            >
              <div className="space-y-4">
                {/* Top Luminous Wave Colour Bar */}
                <div
                  className="h-24 rounded-xl border p-3 flex items-end justify-between relative overflow-hidden"
                  style={{
                    background: `radial-gradient(ellipse at 75% 15%, ${theme.config.accentGlow} 0%, transparent 62%), linear-gradient(135deg, ${theme.config.background} 0%, ${theme.config.surface} 55%, ${theme.config.surfaceElevated} 100%)`,
                    borderColor: theme.config.primary,
                    boxShadow: `inset 0 0 18px ${theme.config.accentGlow}`,
                  }}
                >
                  <div className="flex items-center gap-2 relative z-10">
                    <span
                      className="w-7 h-7 rounded-full border border-white/30 shadow-md"
                      style={{ backgroundColor: theme.config.primary }}
                    />
                    <span
                      className="w-5 h-5 rounded-full border border-white/25"
                      style={{ backgroundColor: theme.config.secondary }}
                    />
                    <span
                      className="w-5 h-5 rounded-full border border-white/20"
                      style={{ backgroundColor: theme.config.surfaceElevated }}
                    />
                  </div>

                  {isActive && (
                    <span
                      className="relative z-10 text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: theme.config.primary,
                        color: theme.config.primaryForeground,
                      }}
                    >
                      ACTIVE
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-black text-white">{displayName}</h3>
                  <span className="text-xs font-mono" style={{ color: theme.config.textMuted }}>
                    {theme.config.primary}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectColour(theme);
                }}
                className="w-full py-2.5 px-4 rounded-xl font-mono text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 border"
                style={
                  isActive
                    ? {
                        backgroundColor: theme.config.primary,
                        color: theme.config.primaryForeground,
                        borderColor: theme.config.secondary,
                      }
                    : {
                        backgroundColor: theme.config.surfaceElevated,
                        color: theme.config.text,
                        borderColor: theme.config.border,
                      }
                }
              >
                {isActive && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                <span>{isLoading ? 'Applying...' : isActive ? 'Active Colour' : 'Apply Colour'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
