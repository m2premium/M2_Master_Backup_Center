import React, { useState, useEffect } from 'react';
import {
  Maximize2,
  Minimize2,
  X,
  Pin,
  PinOff,
  Move,
  Grid,
  Columns,
  Square,
  Boxes,
  RotateCcw,
  Scaling,
} from 'lucide-react';
import { WorkspaceWindow } from '../types';

/**
 * Authoritative Workspace Window Deduplication Engine.
 * Guarantees zero duplicate windows by ID, Title, or Module Identifier.
 */
export const deduplicateWorkspaceWindows = (winList: WorkspaceWindow[]): WorkspaceWindow[] => {
  if (!Array.isArray(winList)) return [];
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const result: WorkspaceWindow[] = [];

  for (const win of winList) {
    if (!win || !win.id) continue;
    const cleanId = win.id.trim();
    const cleanTitle = (win.title || '').trim().toLowerCase();
    const cleanModule = (win.moduleId || '').trim().toLowerCase();
    const dedupeKey = cleanTitle ? `${cleanTitle}::${cleanModule}` : cleanId;

    if (seenIds.has(cleanId) || (cleanTitle && seenKeys.has(dedupeKey))) {
      continue;
    }

    seenIds.add(cleanId);
    if (cleanTitle) seenKeys.add(dedupeKey);
    result.push(win);
  }
  return result;
};

interface FloatingWorkspaceManagerProps {
  windows?: WorkspaceWindow[];
  setWindows: React.Dispatch<React.SetStateAction<WorkspaceWindow[]>>;
  activeWindowId: string | null;
  setActiveWindowId: (id: string | null) => void;
  renderWindowContent?: (win: WorkspaceWindow) => React.ReactNode;
  onSaveSession?: () => void;
  onResetLayout?: () => void;
}

const defaultRenderWindowContent = (win: WorkspaceWindow) => (
  <div className="p-4 space-y-3">
    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
      <span className="font-bold text-sm text-slate-100">{win.title}</span>
      <span className="font-mono text-[10px] text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
        {win.id}
      </span>
    </div>
    <p className="text-xs text-slate-300 leading-relaxed">
      {win.subtitle || 'Active Enterprise Module Workspace Stage'}
    </p>
    <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/80 font-mono text-xs text-slate-400 space-y-1">
      <div className="flex justify-between">
        <span>Target View:</span>
        <span className="text-cyan-300 font-bold">{win.activeTab || 'modules'}</span>
      </div>
      <div className="flex justify-between">
        <span>Window Status:</span>
        <span className="text-emerald-400 font-bold">OPERATIONAL</span>
      </div>
      <div className="flex justify-between">
        <span>Snapshot Size:</span>
        <span className="text-slate-300">{win.size.width}x{win.size.height}</span>
      </div>
    </div>
  </div>
);

export const FloatingWorkspaceManager: React.FC<FloatingWorkspaceManagerProps> = ({
  windows = [],
  setWindows,
  activeWindowId,
  setActiveWindowId,
  renderWindowContent = defaultRenderWindowContent,
  onSaveSession = () => {},
  onResetLayout = () => {},
}) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizingId, setResizingId] = useState<{ id: string; direction: string } | null>(null);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, w: 0, h: 0, posX: 0 });

  // Strictly deduplicate window list on every render
  const safeWindows = windows || [];
  const wins = deduplicateWorkspaceWindows(safeWindows);

  // If duplicate items existed in state, sanitize state immediately
  useEffect(() => {
    if (safeWindows.length !== (wins || []).length) {
      setWindows(wins);
    }
  }, [safeWindows.length, wins.length, setWindows]);

  // Handle Mouse Header Dragging
  const handleMouseDownHeader = (e: React.MouseEvent, win: WorkspaceWindow) => {
    if (win.isMaximized || (e.target as HTMLElement).closest('button, input, select')) return;
    setDraggingId(win.id);
    setActiveWindowId(win.id);
    setDragOffset({
      x: e.clientX - win.position.x,
      y: e.clientY - win.position.y,
    });
  };

  // Handle Touch Header Dragging
  const handleTouchStartHeader = (e: React.TouchEvent, win: WorkspaceWindow) => {
    if (win.isMaximized || (e.target as HTMLElement).closest('button, input, select')) return;
    const touch = e.touches[0];
    setDraggingId(win.id);
    setActiveWindowId(win.id);
    setDragOffset({
      x: touch.clientX - win.position.x,
      y: touch.clientY - win.position.y,
    });
  };

  // Global Mouse / Touch move listeners for workspace dragging & resizing with rAF throttling
  useEffect(() => {
    if (!draggingId && !resizingId) return;

    let rAFId: number | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rAFId) cancelAnimationFrame(rAFId);
      rAFId = requestAnimationFrame(() => {
        if (draggingId) {
          setWindows((prev) =>
            deduplicateWorkspaceWindows(prev).map((win) => {
              if (win.id === draggingId) {
                const newX = Math.max(0, Math.min(window.innerWidth - win.size.width, clientX - dragOffset.x));
                const newY = Math.max(60, Math.min(window.innerHeight - win.size.height - 50, clientY - dragOffset.y));
                if (win.position.x === newX && win.position.y === newY) return win;
                return {
                  ...win,
                  position: { x: newX, y: newY },
                };
              }
              return win;
            })
          );
        } else if (resizingId) {
          const deltaX = clientX - resizeStart.x;
          const deltaY = clientY - resizeStart.y;

          setWindows((prev) =>
            deduplicateWorkspaceWindows(prev).map((win) => {
              if (win.id === resizingId.id) {
                let newW = resizeStart.w;
                let newH = resizeStart.h;
                let newX = win.position.x;

                if (resizingId.direction.includes('r')) {
                  newW = Math.max(280, resizeStart.w + deltaX);
                }
                if (resizingId.direction.includes('l')) {
                  const potentialW = resizeStart.w - deltaX;
                  if (potentialW >= 280) {
                    newW = potentialW;
                    newX = resizeStart.posX + deltaX;
                  }
                }
                if (resizingId.direction.includes('b')) {
                  newH = Math.max(200, resizeStart.h + deltaY);
                }

                return {
                  ...win,
                  position: { ...win.position, x: newX },
                  size: { width: newW, height: newH },
                };
              }
              return win;
            })
          );
        }
      });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const touch = e.touches[0];
      const clientX = touch.clientX;
      const clientY = touch.clientY;

      if (rAFId) cancelAnimationFrame(rAFId);
      rAFId = requestAnimationFrame(() => {
        if (draggingId) {
          setWindows((prev) =>
            deduplicateWorkspaceWindows(prev).map((win) => {
              if (win.id === draggingId) {
                const newX = Math.max(0, Math.min(window.innerWidth - win.size.width, clientX - dragOffset.x));
                const newY = Math.max(60, Math.min(window.innerHeight - win.size.height - 50, clientY - dragOffset.y));
                if (win.position.x === newX && win.position.y === newY) return win;
                return {
                  ...win,
                  position: { x: newX, y: newY },
                };
              }
              return win;
            })
          );
        }
      });
    };

    const handleMouseUp = () => {
      if (rAFId) cancelAnimationFrame(rAFId);
      setDraggingId(null);
      setResizingId(null);
      onSaveSession();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      if (rAFId) cancelAnimationFrame(rAFId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [draggingId, resizingId, dragOffset, resizeStart, onSaveSession, setWindows]);

  const handleStartResizeWindow = (win: WorkspaceWindow, direction: string, clientX: number, clientY: number) => {
    setActiveWindowId(win.id);
    setResizingId({ id: win.id, direction });
    setResizeStart({
      x: clientX,
      y: clientY,
      w: win.size.width,
      h: win.size.height,
      posX: win.position.x,
    });
  };

  // Window Controls
  const toggleMaximize = (id: string) => {
    setWindows((prev) =>
      deduplicateWorkspaceWindows(prev).map((win) =>
        win.id === id ? { ...win, isMaximized: !win.isMaximized } : win
      )
    );
    onSaveSession();
  };

  const toggleMinimize = (id: string) => {
    setWindows((prev) =>
      deduplicateWorkspaceWindows(prev).map((win) =>
        win.id === id ? { ...win, isMinimized: !win.isMinimized } : win
      )
    );
    onSaveSession();
  };

  const togglePin = (id: string) => {
    setWindows((prev) =>
      deduplicateWorkspaceWindows(prev).map((win) =>
        win.id === id ? { ...win, isPinned: !win.isPinned } : win
      )
    );
    onSaveSession();
  };

  const closeWindow = (id: string) => {
    setWindows((prev) => deduplicateWorkspaceWindows(prev).filter((win) => win.id !== id));
    if (activeWindowId === id) {
      setActiveWindowId(null);
    }
    onSaveSession();
  };

  const closeAllWindows = () => {
    setWindows([]);
    setActiveWindowId(null);
    onSaveSession();
  };

  const visibleWins = wins.filter((w) => !w.isMinimized && !w.isClosed);
  const minimizedWins = wins.filter((w) => w.isMinimized && !w.isClosed);

  // If no windows exist or all are closed, return null so no container is rendered at page bottom
  if (wins.length === 0) {
    return null;
  }

  return (
    <div id="m2-floating-workspace-layer" className="fixed inset-0 pointer-events-none z-[45] overflow-hidden">
      {/* Active Floating Windows */}
      {visibleWins.map((win) => {
        const isFocus = activeWindowId === win.id;

        return (
          <div
            key={win.id}
            onClick={() => setActiveWindowId(win.id)}
            style={{
              position: 'fixed',
              top: win.isMaximized ? 64 : win.position.y,
              left: win.isMaximized ? 0 : win.position.x,
              width: win.isMaximized ? '100vw' : `${win.size.width}px`,
              height: win.isMaximized ? 'calc(100vh - 100px)' : `${win.size.height}px`,
              zIndex: isFocus ? 48 : win.isPinned ? 47 : 46,
            }}
            className={`pointer-events-auto flex flex-col rounded-2xl border bg-slate-950/95 shadow-2xl backdrop-blur-xl transition-all ${
              isFocus
                ? 'border-cyan-500/80 ring-2 ring-cyan-500/30 shadow-cyan-950/50'
                : 'border-slate-800/90 shadow-black/80'
            }`}
          >
            {/* Window Header Bar */}
            <div
              onMouseDown={(e) => handleMouseDownHeader(e, win)}
              onTouchStart={(e) => handleTouchStartHeader(e, win)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-t-2xl border-b select-none cursor-grab active:cursor-grabbing ${
                isFocus
                  ? 'bg-gradient-to-r from-slate-900 via-cyan-950/50 to-slate-900 border-cyan-500/40'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Move className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span className="font-bold text-xs text-slate-100 truncate">{win.title}</span>
                {win.subtitle && (
                  <span className="hidden sm:inline-block font-mono text-[10px] text-slate-400 truncate">
                    • {win.subtitle}
                  </span>
                )}
              </div>

              {/* Window Controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePin(win.id);
                  }}
                  className={`p-1 rounded transition-colors ${
                    win.isPinned
                      ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={win.isPinned ? 'Unpin Window' : 'Pin Window On Top'}
                >
                  {win.isPinned ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMinimize(win.id);
                  }}
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                  title="Minimize Window"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMaximize(win.id);
                  }}
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                  title={win.isMaximized ? 'Restore Size' : 'Maximize Window'}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow(win.id);
                  }}
                  className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-rose-500/10"
                  title="Close Window"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Window Body Canvas */}
            <div className="flex-1 overflow-auto p-4 text-xs font-sans text-slate-200 custom-scrollbar">
              {renderWindowContent(win)}
            </div>

            {/* Resizable Handles */}
            {!win.isMaximized && (
              <>
                <div
                  onMouseDown={(e) => handleStartResizeWindow(win, 'r', e.clientX, e.clientY)}
                  onTouchStart={(e) => handleStartResizeWindow(win, 'r', e.touches[0].clientX, e.touches[0].clientY)}
                  className="absolute top-0 right-0 bottom-0 w-2.5 cursor-ew-resize hover:bg-cyan-500/30 z-20"
                  title="Resize width"
                />
                <div
                  onMouseDown={(e) => handleStartResizeWindow(win, 'l', e.clientX, e.clientY)}
                  onTouchStart={(e) => handleStartResizeWindow(win, 'l', e.touches[0].clientX, e.touches[0].clientY)}
                  className="absolute top-0 left-0 bottom-0 w-2.5 cursor-ew-resize hover:bg-cyan-500/30 z-20"
                  title="Resize width"
                />
                <div
                  onMouseDown={(e) => handleStartResizeWindow(win, 'b', e.clientX, e.clientY)}
                  onTouchStart={(e) => handleStartResizeWindow(win, 'b', e.touches[0].clientX, e.touches[0].clientY)}
                  className="absolute bottom-0 left-0 right-0 h-2.5 cursor-ns-resize hover:bg-cyan-500/30 z-20"
                  title="Resize height"
                />
                <div
                  onMouseDown={(e) => handleStartResizeWindow(win, 'se', e.clientX, e.clientY)}
                  onTouchStart={(e) => handleStartResizeWindow(win, 'se', e.touches[0].clientX, e.touches[0].clientY)}
                  className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize bg-cyan-500/30 rounded-tl flex items-center justify-center hover:bg-cyan-500 transition-colors z-30"
                  title="Resize window"
                >
                  <Scaling className="w-3 h-3 text-slate-950" />
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* Floating Minimized Windows Dock (Bottom Right, Unobtrusive) */}
      {minimizedWins.length > 0 && (
        <div className="fixed bottom-12 right-6 pointer-events-auto flex items-center gap-2 p-2 bg-slate-950/90 border border-cyan-500/40 rounded-xl shadow-2xl backdrop-blur-xl z-[47] animate-fade-in">
          <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase px-1">
            DOCK ({minimizedWins.length}):
          </span>
          {minimizedWins.map((win) => (
            <button
              key={win.id}
              onClick={() => toggleMinimize(win.id)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-xs font-medium text-slate-300 hover:border-cyan-500/50 hover:text-white transition-all shadow-sm"
              title={`Restore ${win.title}`}
            >
              <Square className="h-3 w-3 text-cyan-400" />
              <span className="truncate max-w-[120px]">{win.title}</span>
            </button>
          ))}
          <button
            onClick={closeAllWindows}
            className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
            title="Close All Docked Windows"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
