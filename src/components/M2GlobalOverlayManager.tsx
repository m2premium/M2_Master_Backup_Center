import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { X } from 'lucide-react';
import { BACK_PRIORITY, m2ParentNavigationService } from '../services/m2ParentNavigationService';

export type OverlayType =
  | 'SEARCH_POPUP'
  | 'OPTIMISATIONS_POPUP'
  | 'NOTIFICATIONS_POPUP'
  | 'HEADER_MENU_POPUP'
  | 'COMMAND_PANEL'
  | 'DROPDOWN'
  | 'MODAL'
  | 'CONFIRMATION'
  | 'CRITICAL_SYSTEM_DIALOG'
  | 'CUSTOM';

export type OverlayPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface OverlayAnchor {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  align?: 'left' | 'center' | 'right';
  targetElementId?: string;
  boundingClientRect?: DOMRect | { top: number; left: number; right: number; bottom: number; width: number; height: number };
}

export interface M2OverlayInstance {
  id: string;
  type: OverlayType;
  title?: string;
  content: React.ReactNode;
  anchor?: OverlayAnchor;
  priority?: OverlayPriority;
  isModal?: boolean; // If true, renders backdrop and blocks background interactions
  dismissalPolicy?: 'OUTSIDE_CLICK' | 'ESCAPE_KEY' | 'EXPLICIT_ONLY' | 'ALL';
  accessibilityMetadata?: {
    ariaLabel?: string;
    ariaDescribedBy?: string;
    role?: string;
  };
  customProps?: Record<string, any>;
  onClose?: () => void;
}

export interface M2GlobalOverlayContextValue {
  overlays: M2OverlayInstance[];
  activeOverlayId: string | null;
  openOverlay: (overlay: M2OverlayInstance) => void;
  closeOverlay: (id: string) => void;
  replaceOverlay: (id: string, newOverlay: M2OverlayInstance) => void;
  updateOverlay: (id: string, partial: Partial<M2OverlayInstance>) => void;
  clearAllOverlays: () => void;
  isOverlayOpen: (id: string) => boolean;
  toggleOverlay: (overlay: M2OverlayInstance) => void;
}

const M2GlobalOverlayContext = createContext<M2GlobalOverlayContextValue | null>(null);

export const M2GlobalOverlayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overlays, setOverlays] = useState<M2OverlayInstance[]>([]);
  const [activeOverlayId, setActiveOverlayId] = useState<string | null>(null);
  const overlaysRef = useRef<M2OverlayInstance[]>([]);
  overlaysRef.current = overlays;

  const openOverlay = useCallback((overlay: M2OverlayInstance) => {
    setOverlays((prev) => {
      const existingIdx = prev.findIndex((o) => o.id === overlay.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = { ...updated[existingIdx], ...overlay };
        return updated;
      }
      return [...prev, overlay];
    });
    setActiveOverlayId(overlay.id);
  }, []);

  const closeOverlay = useCallback((id: string) => {
    setOverlays((prev) => {
      const target = prev.find((o) => o.id === id);
      if (target && target.onClose) {
        const cb = target.onClose;
        queueMicrotask(() => {
          try {
            cb();
          } catch (e) {
            console.error('[M2GlobalOverlayManager] Error during overlay onClose callback:', e);
          }
        });
      }
      return prev.filter((o) => o.id !== id);
    });
    setActiveOverlayId((prevActive) => (prevActive === id ? null : prevActive));
  }, []);

  const replaceOverlay = useCallback((id: string, newOverlay: M2OverlayInstance) => {
    setOverlays((prev) => {
      const filtered = prev.filter((o) => o.id !== id);
      return [...filtered, newOverlay];
    });
    setActiveOverlayId(newOverlay.id);
  }, []);

  const updateOverlay = useCallback((id: string, partial: Partial<M2OverlayInstance>) => {
    setOverlays((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...partial } : o))
    );
  }, []);

  const clearAllOverlays = useCallback(() => {
    const cbs = overlaysRef.current.map((o) => o.onClose).filter(Boolean) as (() => void)[];
    setOverlays([]);
    setActiveOverlayId(null);
    queueMicrotask(() => {
      cbs.forEach((cb) => {
        try {
          cb();
        } catch (e) {
          console.error('[M2GlobalOverlayManager] Error clearing overlay:', e);
        }
      });
    });
  }, []);

  const isOverlayOpen = useCallback((id: string) => {
    return overlaysRef.current.some((o) => o.id === id);
  }, []);

  const toggleOverlay = useCallback((overlay: M2OverlayInstance) => {
    setOverlays((prev) => {
      const exists = prev.some((o) => o.id === overlay.id);
      if (exists) {
        const target = prev.find((o) => o.id === overlay.id);
        if (target && target.onClose) {
          const cb = target.onClose;
          queueMicrotask(() => {
            try {
              cb();
            } catch (e) {}
          });
        }
        return prev.filter((o) => o.id !== overlay.id);
      }
      return [...prev, overlay];
    });
  }, []);

  // Register topmost dismissible overlay with unified M2 System Back Engine (Escape + Android/iOS/Browser Back)
  useEffect(() => {
    const dismissibleOverlays = (overlays || []).filter(
      (o) => !o.dismissalPolicy || o.dismissalPolicy === 'ESCAPE_KEY' || o.dismissalPolicy === 'ALL' || o.dismissalPolicy === 'OUTSIDE_CLICK'
    );
    if (dismissibleOverlays.length === 0) return;

    const topOverlay = dismissibleOverlays[dismissibleOverlays.length - 1];
    const priority =
      topOverlay.isModal ||
      topOverlay.priority === 'CRITICAL' ||
      topOverlay.priority === 'HIGH' ||
      topOverlay.type === 'MODAL' ||
      topOverlay.type === 'CONFIRMATION' ||
      topOverlay.type === 'CRITICAL_SYSTEM_DIALOG'
        ? BACK_PRIORITY.MODAL + 2
        : BACK_PRIORITY.DRAWER + 2;

    return m2ParentNavigationService.registerBackLayer({
      id: `global-overlay:${topOverlay.id}`,
      priority,
      label: topOverlay.title || topOverlay.id,
      dismissOnEscape:
        !topOverlay.dismissalPolicy ||
        topOverlay.dismissalPolicy === 'ESCAPE_KEY' ||
        topOverlay.dismissalPolicy === 'ALL',
      handler: () => {
        closeOverlay(topOverlay.id);
        return true;
      },
    });
  }, [overlays, closeOverlay]);

  return (
    <M2GlobalOverlayContext.Provider
      value={{
        overlays: overlays || [],
        activeOverlayId,
        openOverlay,
        closeOverlay,
        replaceOverlay,
        updateOverlay,
        clearAllOverlays,
        isOverlayOpen,
        toggleOverlay,
      }}
    >
      {children}
    </M2GlobalOverlayContext.Provider>
  );
};

// Hook for components to request overlays
export const useGlobalOverlayManager = (): M2GlobalOverlayContextValue => {
  const ctx = useContext(M2GlobalOverlayContext);
  if (!ctx) {
    console.warn('[M2GlobalOverlayManager] INITIALIZATION FAILURE: Provider missing. Reverting to safe fallback behavior.');
    return {
      overlays: [],
      activeOverlayId: null,
      openOverlay: () => {},
      closeOverlay: () => {},
      replaceOverlay: () => {},
      updateOverlay: () => {},
      clearAllOverlays: () => {},
      isOverlayOpen: () => false,
      toggleOverlay: () => {},
    };
  }
  return ctx;
};

// Z-index Stacking Calculator based on Priority and Overlay Type
const getZIndexClass = (priority?: OverlayPriority, type?: OverlayType): string => {
  if (type === 'CRITICAL_SYSTEM_DIALOG' || priority === 'CRITICAL') return 'z-[90]';
  if (type === 'CONFIRMATION' || priority === 'HIGH') return 'z-[80]';
  if (type === 'MODAL' || type === 'OPTIMISATIONS_POPUP' || priority === 'MEDIUM') return 'z-[70]';
  return 'z-[60]'; // Default POPUP / DROPDOWN / SEARCH
};

// Global Overlay Layer Component - Renders at the application root
export const M2GlobalOverlayLayer: React.FC = () => {
  const { overlays, closeOverlay } = useGlobalOverlayManager();

  if (!overlays || overlays.length === 0) return null;

  return (
    <div id="m2-global-overlay-layer" className="fixed inset-0 pointer-events-none z-[60]">
      {(overlays || []).map((overlay) => {
        const zClass = getZIndexClass(overlay.priority, overlay.type);
        const allowsOutsideClick =
          overlay.dismissalPolicy === 'OUTSIDE_CLICK' ||
          overlay.dismissalPolicy === 'ALL' ||
          !overlay.dismissalPolicy;

        return (
          <div
            key={overlay.id}
            data-overlay-id={overlay.id}
            className={`fixed inset-0 pointer-events-auto flex items-center justify-center ${zClass}`}
            onClick={(e) => {
              if (e.target === e.currentTarget && allowsOutsideClick) {
                closeOverlay(overlay.id);
              }
            }}
          >
            {/* Modal Backdrop when isModal is true */}
            {overlay.isModal && (
              <div
                className="absolute inset-0 bg-slate-950/75 backdrop-blur-md transition-opacity animate-fade-in"
                onClick={() => {
                  if (allowsOutsideClick) {
                    closeOverlay(overlay.id);
                  }
                }}
              />
            )}

            {/* Overlay Content Instance */}
            <div
              className="relative pointer-events-auto max-w-full max-h-full overflow-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()} // Isolate events from triggering background handlers
              role={overlay.accessibilityMetadata?.role || 'dialog'}
              aria-label={overlay.accessibilityMetadata?.ariaLabel || overlay.title || 'M2 Global Overlay Window'}
              aria-describedby={overlay.accessibilityMetadata?.ariaDescribedBy}
            >
              {overlay.content}
            </div>
          </div>
        );
      })}
    </div>
  );
};
