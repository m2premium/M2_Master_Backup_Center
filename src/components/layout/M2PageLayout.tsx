// src/components/layout/M2PageLayout.tsx
// =========================================================================
// M2 SINGLE CMD — GLOBAL APP SPACE OPTIMIZATION & DYNAMIC LAYOUT SYSTEM
// AUTHORITATIVE M2 PAGE LAYOUT ARCHITECTURE (Specification 2)
//
// Hierarchical Structure:
// Global Header
//   ↓
// Module Header / Page Header
//   ↓
// Content (height: auto, min-height: 0, flex: 1, overflow: auto)
//   ↓
// Optional Bottom Player / Status Bar
//
// Space Directives:
// • Content occupies available viewport naturally (content-driven height)
// • Avoids unnecessary height: 100vh, min-height: 100vh, fixed pixel heights, large padding blocks
// • Subtitles hidden and collapsed to 0 height by default
// • Real measured bottom overlay space (52px when floating player is open, 0px otherwise)
// • Responsive clamp padding and gap tokens
// =========================================================================

import React, { useRef, useEffect, useState } from 'react';
import { Settings2 } from 'lucide-react';
import { m2ModuleAdvancedSystemService } from '../../services/m2ModuleAdvancedSystemService';
import { M2ModuleHeroCard, M2ModuleHeroCardProps } from '../common/M2ModuleHeroCard';

export { M2ModuleHeroCard, type M2ModuleHeroCardProps };

export interface M2GlobalHeaderProps {
  children?: React.ReactNode;
  className?: string;
  id?: string;
}

export const M2GlobalHeader: React.FC<M2GlobalHeaderProps> = ({
  children,
  className = '',
  id,
}) => {
  if (!children) return null;
  return (
    <header
      id={id}
      className={`m2-global-header shrink-0 w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md z-30 transition-all ${className}`}
    >
      {children}
    </header>
  );
};

export interface M2NavBarProps {
  children?: React.ReactNode;
  className?: string;
  id?: string;
}

export const M2NavBar: React.FC<M2NavBarProps> = ({
  children,
  className = '',
  id,
}) => {
  if (!children) return null;
  return (
    <nav
      id={id}
      className={`m2-nav-bar shrink-0 w-full border-b border-slate-800/60 bg-slate-900/60 backdrop-blur-sm z-20 transition-all ${className}`}
      aria-label="Module Navigation"
    >
      {children}
    </nav>
  );
};

export interface M2PageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  showSubtitle?: boolean; // Default false per M2 Global Page Title Cleanup directive
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  showAdvancedSystem?: boolean;
  moduleId?: string;
  className?: string;
  id?: string;
}

export const M2PageHeader: React.FC<M2PageHeaderProps> = ({
  title,
  subtitle,
  showSubtitle = false,
  icon,
  badge,
  actions,
  showAdvancedSystem = false,
  moduleId,
  className = '',
  id,
}) => {
  return (
    <header
      id={id}
      className={`m2-page-header m2-module-header relative z-10 w-full bg-slate-900/95 backdrop-blur-xl border border-slate-800/80 rounded-2xl px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0 mb-1.5 sm:mb-2.5 transition-all ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && (
          <div className="p-1.5 sm:p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shrink-0">
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {typeof title === 'string' ? (
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight truncate">
                {title}
              </h1>
            ) : (
              title
            )}
            {badge && <div className="shrink-0 flex items-center">{badge}</div>}
          </div>

          {/* Subtitle is hidden by default and completely collapsed to zero height when not explicitly active */}
          {showSubtitle && subtitle && (
            <p className="m2-page-subtitle text-xs text-slate-400 mt-1 leading-snug">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
        {actions}
        {showAdvancedSystem && (
          <button
            type="button"
            onClick={() =>
              m2ModuleAdvancedSystemService.open(
                moduleId || (typeof title === 'string' ? title : undefined)
              )
            }
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-xl bg-slate-850 hover:bg-slate-800 text-cyan-300 hover:text-cyan-200 border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            title="Open Advanced & System technical information"
            aria-label="Open Advanced & System"
          >
            <Settings2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Advanced & System</span>
          </button>
        )}
      </div>
    </header>
  );
};

export interface M2MainContentProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  hasScroll?: boolean;
}

export const M2MainContent: React.FC<M2MainContentProps> = ({
  children,
  className = '',
  id,
  hasScroll = false,
}) => {
  return (
    <div
      id={id}
      className={`m2-main-content flex-1 w-full min-h-0 h-auto flex flex-col relative ${
        hasScroll ? 'overflow-y-auto custom-scrollbar' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export interface M2BottomOverlayProps {
  children?: React.ReactNode;
  visibleHeightPx?: number; // Actual measured visible height, defaults to 0
  className?: string;
}

export const M2BottomOverlay: React.FC<M2BottomOverlayProps> = ({
  children,
  visibleHeightPx,
  className = '',
}) => {
  const effectiveHeight = visibleHeightPx !== undefined ? visibleHeightPx : 0;

  if (!children && effectiveHeight === 0) return null;

  return (
    <div
      className={`m2-bottom-overlay shrink-0 transition-all ${className}`}
      style={{
        minHeight: effectiveHeight > 0 ? `${effectiveHeight}px` : undefined,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {children}
    </div>
  );
};

export interface M2PageLayoutProps {
  children: React.ReactNode;
  globalHeader?: React.ReactNode;
  navBar?: React.ReactNode;
  header?: React.ReactNode;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  showSubtitle?: boolean;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  showAdvancedSystem?: boolean;
  moduleId?: string;
  bottomOverlay?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  hasScroll?: boolean;
  bottomSpacing?: boolean;
  id?: string;
}

export const M2PageLayout: React.FC<M2PageLayoutProps> = ({
  children,
  globalHeader,
  navBar,
  header,
  title,
  subtitle,
  showSubtitle = false,
  icon,
  badge,
  actions,
  showAdvancedSystem = false,
  moduleId,
  bottomOverlay,
  className = '',
  contentClassName = '',
  hasScroll = false,
  bottomSpacing = true,
  id,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Dynamic available content height calculation
  useEffect(() => {
    if (!containerRef.current) return;
    const updateAvailableHeight = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const available = Math.max(200, viewportHeight - rect.top - (bottomSpacing ? 12 : 0));
      containerRef.current.style.setProperty('--m2-available-content-height', `${available}px`);
    };

    updateAvailableHeight();
    window.addEventListener('resize', updateAvailableHeight);
    return () => window.removeEventListener('resize', updateAvailableHeight);
  }, [bottomSpacing]);

  return (
    <div
      ref={containerRef}
      id={id}
      className={`m2-page-layout m2-page-root w-full flex-1 min-h-0 h-auto flex flex-col relative text-slate-100 ${
        bottomSpacing ? 'pb-1 sm:pb-1.5' : ''
      } ${className}`}
    >
      {/* 1. Global Header (if provided at page level) */}
      {globalHeader && <M2GlobalHeader>{globalHeader}</M2GlobalHeader>}

      {/* 2. Navigation Bar (if provided at page level) */}
      {navBar && <M2NavBar>{navBar}</M2NavBar>}

      {/* 3. Page Header */}
      {header ? (
        header
      ) : title ? (
        <M2PageHeader
          title={title}
          subtitle={subtitle}
          showSubtitle={showSubtitle}
          icon={icon}
          badge={badge}
          actions={actions}
          showAdvancedSystem={showAdvancedSystem}
          moduleId={moduleId}
        />
      ) : null}

      {/* 4. Main Content Area */}
      <M2MainContent className={contentClassName} hasScroll={hasScroll}>
        {children}
      </M2MainContent>

      {/* 5. Bottom Overlay (Accounts only for real visible bottom height) */}
      <M2BottomOverlay>{bottomOverlay}</M2BottomOverlay>
    </div>
  );
};
