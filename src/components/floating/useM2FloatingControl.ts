// src/components/floating/useM2FloatingControl.ts
// React hook connecting floating UI controls to M2FloatingControlEngine

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  FloatingControlId,
  FloatingControlPosition,
  FloatingControlState,
} from '../../types/m2FloatingControlTypes';
import { m2FloatingControlEngine } from '../../services/m2FloatingControlEngine';

export interface UseM2FloatingControlOptions {
  onTap?: () => void;
  dragHandleSelector?: string;
  enableKeyboardNudge?: boolean;
}

export function useM2FloatingControl(
  controlId: FloatingControlId,
  options: UseM2FloatingControlOptions = {}
) {
  const [controlState, setControlState] = useState<FloatingControlState | undefined>(() =>
    m2FloatingControlEngine.getControl(controlId)
  );

  const containerRef = useRef<HTMLDivElement | null>(null);

  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    basePos: FloatingControlPosition;
    moved: boolean;
  }>({
    startX: 0,
    startY: 0,
    basePos: { x: 0, y: 0 },
    moved: false,
  });

  const lastTapTimeRef = useRef<number>(0);

  const triggerTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTapTimeRef.current < 280) return;
    lastTapTimeRef.current = now;
    if (options.onTap) {
      options.onTap();
    }
  }, [options]);

  // Subscribe to engine state
  useEffect(() => {
    const unsub = m2FloatingControlEngine.subscribe((engineState) => {
      const current = engineState.controls[controlId];
      if (current) {
        setControlState({ ...current });
      }
    });
    return unsub;
  }, [controlId]);

  // Keep dimensions synced with rendered element
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          m2FloatingControlEngine.updateSize(controlId, {
            width: Math.round(width),
            height: Math.round(height),
          });
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [controlId]);

  // Pointer Down (Mouse, Touch, Pen)
  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      // Only main button (left click)
      if (e.button !== 0) return;

      // If dragHandleSelector is specified, check if clicked element matches
      if (options.dragHandleSelector) {
        const target = e.target as HTMLElement;
        if (!target.closest(options.dragHandleSelector)) {
          return;
        }
      } else if (!options.onTap) {
        // If clicking an interactive button or input inside the control, don't drag unless it's a drag handle
        const target = e.target as HTMLElement;
        const interactive = target.closest('button, input, select, textarea, a');
        const isDragGrip = target.closest('[data-drag-handle="true"]');
        if (interactive && !isDragGrip) {
          return;
        }
      }

      const currentPos = controlState?.position || { x: 0, y: 0 };

      dragStartRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        basePos: { ...currentPos },
        moved: false,
      };

      m2FloatingControlEngine.startDrag(controlId);

      try {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      } catch {
        // Fallback
      }
    },
    [controlId, controlState?.position, options.dragHandleSelector, options.onTap]
  );

  // Pointer Move
  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!controlState?.isDragging) return;

      const dx = e.clientX - dragStartRef.current.startX;
      const dy = e.clientY - dragStartRef.current.startY;

      // Distinguish tap from drag: threshold > 4px
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragStartRef.current.moved = true;
      }

      if (dragStartRef.current.moved) {
        m2FloatingControlEngine.dragMove(
          controlId,
          dx,
          dy,
          dragStartRef.current.basePos
        );
      }
    },
    [controlId, controlState?.isDragging]
  );

  // Pointer Up
  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!controlState?.isDragging) return;

      try {
        (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      } catch {
        // Fallback
      }

      m2FloatingControlEngine.endDrag(controlId);

      // If user moved less than 4px, treat as Tap/Click
      if (!dragStartRef.current.moved) {
        triggerTap();
      }
    },
    [controlId, controlState?.isDragging, triggerTap]
  );

  // Pointer Cancel
  const handlePointerCancel = useCallback(() => {
    if (controlState?.isDragging) {
      m2FloatingControlEngine.endDrag(controlId);
    }
  }, [controlId, controlState?.isDragging]);

  // Double click resets position
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      m2FloatingControlEngine.resetPosition(controlId);
    },
    [controlId]
  );

  // Keyboard accessibility: Arrow keys nudge position
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!options.enableKeyboardNudge || !controlState) return;

      const step = e.shiftKey ? 40 : 10;
      let newX = controlState.position.x;
      let newY = controlState.position.y;
      let handled = false;

      switch (e.key) {
        case 'ArrowUp':
          newY -= step;
          handled = true;
          break;
        case 'ArrowDown':
          newY += step;
          handled = true;
          break;
        case 'ArrowLeft':
          newX -= step;
          handled = true;
          break;
        case 'ArrowRight':
          newX += step;
          handled = true;
          break;
        case 'Home':
          m2FloatingControlEngine.resetPosition(controlId);
          handled = true;
          break;
      }

      if (handled) {
        e.preventDefault();
        e.stopPropagation();
        m2FloatingControlEngine.setPosition(controlId, { x: newX, y: newY }, true);
      }
    },
    [controlId, controlState, options.enableKeyboardNudge]
  );

  return {
    controlState,
    containerRef,
    position: controlState?.position || { x: 10, y: 70 },
    zIndex: controlState?.zIndex || 45,
    isDragging: !!controlState?.isDragging,
    visibility: controlState?.visibility || 'VISIBLE',
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleDoubleClick,
    handleKeyDown,
    triggerTap,
    resetPosition: () => m2FloatingControlEngine.resetPosition(controlId),
    setPosition: (pos: FloatingControlPosition) =>
      m2FloatingControlEngine.setPosition(controlId, pos, true),
  };
}
