// src/components/navigation/M2ParentBackButton.tsx
// M2 GLOBAL PARENT NAVIGATION RULE — V1.0
// Universal "← Back to [Immediate Parent]" button & hierarchy breadcrumb.
// Displays the mandatory direct path back to the immediate parent.
// Directive: Never render a button called "Back to M2 Master" (M2 Master is accessed via Home [ 🏠 ]).

import React, { useState, useEffect } from 'react';
import { ChevronRight, Layers, CornerUpLeft } from 'lucide-react';
import {
  m2ParentNavigationService,
  M2NavigationNode,
  M2NavigationLevel,
} from '../../services/m2ParentNavigationService';

export interface M2ParentBackButtonProps {
  /** Optional explicit override for immediate parent name */
  parentName?: string;
  /** Optional explicit override callback for back action */
  onBack?: () => void;
  /** Optional explicit label for the current child view */
  currentLabel?: string;
  /** Optional hierarchy level (MODULE, SECTION, ENGINE, FUNCTION, DETAIL) */
  level?: M2NavigationLevel;
  /** Additional custom class names */
  className?: string;
  /** Compact mode (button only without trail) */
  compact?: boolean;
}

export const M2ParentBackButton: React.FC<M2ParentBackButtonProps> = ({
  parentName: propParentName,
  onBack: propOnBack,
  currentLabel: propCurrentLabel,
  level: propLevel,
  className = '',
  compact = false,
}) => {
  const [navState, setNavState] = useState(() => m2ParentNavigationService.getState());

  useEffect(() => {
    const unsub = m2ParentNavigationService.subscribe(() => {
      setNavState(m2ParentNavigationService.getState());
    });
    return () => unsub();
  }, []);

  // Determine immediate parent name and back handler
  const immediateParent = navState.immediateParent;
  const resolvedParentName = propParentName || immediateParent?.name || '';
  const resolvedCurrentName = propCurrentLabel || navState.currentNode.name;
  const resolvedLevel = propLevel || navState.currentNode.level;

  // USER DIRECTIVE: "Remove a button called back to m2 master"
  // Never render a back button pointing to M2 Master / Root Dashboard
  const isTargetingMaster =
    !resolvedParentName ||
    resolvedParentName.toLowerCase().includes('m2 master') ||
    resolvedParentName.toLowerCase() === 'master' ||
    immediateParent?.id === 'dashboard' ||
    immediateParent?.id === 'm2-master' ||
    immediateParent?.level === 'MASTER';

  // If targeting M2 Master or no valid child parent, do not render this button
  if (isTargetingMaster) {
    return null;
  }

  // If at root or cannot go back without an explicit parent override, don't render
  if (!propParentName && !propOnBack && !navState.canGoBack) {
    return null;
  }

  const handleBackClick = () => {
    if (propOnBack) {
      propOnBack();
      return;
    }
    m2ParentNavigationService.navigateBack();
  };

  const handleBreadcrumbClick = (node: M2NavigationNode) => {
    m2ParentNavigationService.navigateToAncestor(node.id);
  };

  const getLevelBadgeColor = (lvl: M2NavigationLevel) => {
    switch (lvl) {
      case 'DETAIL':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/40';
      case 'FUNCTION':
        return 'bg-purple-950/80 text-purple-300 border-purple-500/40';
      case 'ENGINE':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
      case 'SECTION':
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40';
      case 'MODULE':
        return 'bg-blue-950/80 text-blue-300 border-blue-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div
      id="m2-parent-navigation-bar"
      className={`flex items-center justify-between flex-wrap gap-2 px-3 py-1.5 bg-slate-900/90 border border-slate-800/90 rounded-xl backdrop-blur-md shadow-sm transition-all ${className}`}
    >
      {/* Primary Action: Direct path back to Immediate Parent */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleBackClick}
          id="m2-immediate-parent-back-btn"
          type="button"
          className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-200 hover:text-white text-xs font-mono font-bold tracking-tight transition-all shadow-[0_2px_8px_rgba(6,182,212,0.15)] hover:shadow-[0_2px_12px_rgba(6,182,212,0.3)] active:scale-95 cursor-pointer"
          title={`Return directly to immediate parent: ${resolvedParentName}`}
        >
          <CornerUpLeft className="h-3.5 w-3.5 text-cyan-400 group-hover:-translate-x-0.5 transition-transform" />
          <span>← Back to {resolvedParentName}</span>
        </button>

        {/* Current View Hierarchy Level Badge */}
        {resolvedLevel && (
          <span
            className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border ${getLevelBadgeColor(
              resolvedLevel
            )}`}
          >
            <Layers className="h-2.5 w-2.5" />
            <span>{resolvedLevel}</span>
          </span>
        )}
      </div>

      {/* Breadcrumb Hierarchy Trail (From immediate ancestor down to Current View) */}
      {!compact && navState.breadcrumbTrail.length > 1 && (
        <nav
          aria-label="Hierarchy Breadcrumb"
          className="hidden md:flex items-center gap-1 text-[11px] font-mono text-slate-400 overflow-x-auto no-scrollbar"
        >
          {navState.breadcrumbTrail.map((node, index) => {
            const isLast = index === navState.breadcrumbTrail.length - 1;
            const isImmediateParent = index === navState.breadcrumbTrail.length - 2;

            return (
              <React.Fragment key={node.id + '-' + index}>
                {index > 0 && <ChevronRight className="h-3 w-3 text-slate-600 shrink-0" />}
                {isLast ? (
                  <span className="text-white font-bold bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700 whitespace-nowrap">
                    {resolvedCurrentName || node.name}
                  </span>
                ) : (
                  <button
                    onClick={() => handleBreadcrumbClick(node)}
                    type="button"
                    className={`hover:underline cursor-pointer whitespace-nowrap transition-colors ${
                      isImmediateParent
                        ? 'text-cyan-400 hover:text-cyan-300 font-semibold'
                        : 'hover:text-slate-200'
                    }`}
                    title={`Jump to ${node.name}`}
                  >
                    {node.name}
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      )}
    </div>
  );
};
