// src/components/common/M2ModuleHeroCard.tsx
// =========================================================================
// M2 MASTER — SHARED GLOBAL NAVIGATION UNIFICATION
// Module Actions Bar (Preserves genuine module controls, eliminates redundant headers)
//
// In accordance with M2 Global Navigation Header Unification:
// - Navigation is authoritatively governed by the Global Navigation Header.
// - Redundant Prev/Dashboard and Next navigation headers are removed.
// - Genuine module actions (Create, Update, Upgrade, Rename, Restore, Actions)
//   are preserved inside their module content area.
// =========================================================================

import React from 'react';
import { Settings2 } from 'lucide-react';
import { m2ModuleAdvancedSystemService } from '../../services/m2ModuleAdvancedSystemService';

export interface M2ModuleHeroCardProps {
  // Module Identity
  moduleName: string;
  moduleId?: string;

  // Genuine Module Actions & Controls (Update, Upgrade, Rename, Tools, etc.)
  navigationButtons?: React.ReactNode;
  
  // Legacy navigation props preserved for interface backwards-compatibility
  onBack?: () => void;
  backLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
  showAdvancedSystem?: boolean;

  // Module Summary
  summary?: string;

  // Optional styling & ID overrides
  className?: string;
  id?: string;
  enable3D?: boolean;
  sticky?: boolean;
}

export const M2ModuleHeroCard: React.FC<M2ModuleHeroCardProps> = ({
  moduleName,
  moduleId,
  navigationButtons,
  showAdvancedSystem = false,
  className = '',
  id,
}) => {
  // If there are no genuine module actions and no advanced system shortcut requested, render nothing
  if (!navigationButtons && !showAdvancedSystem) {
    return null;
  }

  return (
    <div
      id={id || `module-actions-${moduleName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
      className={`m2-module-actions-bar w-full flex items-center justify-between gap-2 py-1.5 px-3 rounded-xl bg-slate-900/95 border border-slate-800/80 mb-2.5 select-none ${className}`}
      aria-label={`${moduleName} module action controls`}
    >
      <div className="flex items-center gap-2 flex-wrap min-w-0">
        {/* Genuine Module Actions & Controls */}
        {navigationButtons}

        {/* Standardized Advanced & System Action */}
        {showAdvancedSystem && (
          <button
            type="button"
            onClick={() => m2ModuleAdvancedSystemService.open(moduleId || moduleName)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-850 hover:bg-slate-800 text-cyan-300 hover:text-cyan-200 border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            title={`Open Advanced & System technical information for ${moduleName}`}
            aria-label={`Advanced & System for ${moduleName}`}
          >
            <Settings2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Advanced & System</span>
          </button>
        )}
      </div>
    </div>
  );
};
