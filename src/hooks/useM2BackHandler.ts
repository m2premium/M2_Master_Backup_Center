// src/hooks/useM2BackHandler.ts
// Reusable React hooks for M2 Universal System Back integration,
// step-by-step nested sub-tab history, state preservation, and safety guards.

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  BACK_PRIORITY,
  BackLayerPriorityValue,
  m2ParentNavigationService,
} from '../services/m2ParentNavigationService';

export interface UseM2BackLayerOptions {
  id: string;
  priority: BackLayerPriorityValue;
  label?: string;
  handler: () => boolean | void;
  checkGuards?: boolean;
  dismissOnEscape?: boolean;
}

/**
 * Registers a dynamic back-dismissible layer (Modal, Drawer, Fullscreen, Nested view)
 * while `active` is true. Uses a ref for `handler` to keep LIFO ordering stable across renders.
 */
export function useM2BackLayer(active: boolean, options: UseM2BackLayerOptions): void {
  const handlerRef = useRef(options.handler);
  handlerRef.current = options.handler;

  useEffect(() => {
    if (!active) return;
    return m2ParentNavigationService.registerBackLayer({
      id: options.id,
      priority: options.priority,
      label: options.label,
      checkGuards: options.checkGuards,
      dismissOnEscape: options.dismissOnEscape,
      handler: () => handlerRef.current(),
    });
  }, [active, options.id, options.priority, options.label, options.checkGuards, options.dismissOnEscape]);
}

/**
 * Preserves component UI state (filters, pagination, search queries, selections)
 * across module/tab transitions and back/forward navigation.
 */
export function useM2PreservedState<T>(
  stateKey: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const saved = m2ParentNavigationService.getScreenState<T>(stateKey);
    return saved !== undefined ? saved : initialValue;
  });

  useEffect(() => {
    m2ParentNavigationService.saveScreenState(stateKey, value);
  }, [stateKey, value]);

  return [value, setValue];
}

interface NestedTabSnapshot<T extends string> {
  active: T;
  trail: T[];
}

/**
 * Provides step-by-step nested sub-tab navigation inside a module with automatic
 * state preservation and `BACK_PRIORITY.NESTED` registration.
 * Pressing System Back steps through `trail` one sub-tab at a time before returning
 * to the module parent or previous route.
 */
export function useM2NestedSubTab<T extends string>(
  screenKey: string,
  defaultTab: T,
  options: { checkGuards?: boolean } = {}
): [T, (nextTab: T) => void, () => boolean] {
  const [snapshot, setSnapshot] = useState<NestedTabSnapshot<T>>(() => {
    const saved = m2ParentNavigationService.getScreenState<NestedTabSnapshot<T>>(`nested:${screenKey}`);
    if (saved && saved.active) {
      return saved;
    }
    return { active: defaultTab, trail: [defaultTab] };
  });

  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  useEffect(() => {
    m2ParentNavigationService.saveScreenState(`nested:${screenKey}`, snapshot);
  }, [screenKey, snapshot]);

  const selectSubTab = useCallback((nextTab: T) => {
    setSnapshot((prev) => {
      if (prev.active === nextTab) return prev;
      // Avoid consecutive duplicates
      const nextTrail =
        prev.trail[prev.trail.length - 1] === nextTab
          ? prev.trail
          : [...prev.trail.slice(-19), nextTab];
      return {
        active: nextTab,
        trail: nextTrail,
      };
    });
  }, []);

  const stepBackSubTab = useCallback((): boolean => {
    const cur = snapshotRef.current;
    if (cur.trail.length > 1) {
      const nextTrail = cur.trail.slice(0, -1);
      const prevTab = nextTrail[nextTrail.length - 1] || defaultTab;
      setSnapshot({ active: prevTab, trail: nextTrail });
      return true;
    }
    if (cur.active !== defaultTab) {
      setSnapshot({ active: defaultTab, trail: [defaultTab] });
      return true;
    }
    return false;
  }, [defaultTab]);

  const hasNestedHistory = snapshot.trail.length > 1 || snapshot.active !== defaultTab;

  useM2BackLayer(hasNestedHistory, {
    id: `nested-subtab:${screenKey}`,
    priority: BACK_PRIORITY.NESTED,
    label: `Sub-view (${screenKey})`,
    checkGuards: options.checkGuards,
    dismissOnEscape: false,
    handler: stepBackSubTab,
  });

  return [snapshot.active, selectSubTab, stepBackSubTab];
}

/**
 * Registers an unsaved form / dirty editor guard while `isDirty` is true.
 */
export function useM2DirtyFormGuard(
  id: string,
  label: string,
  isDirty: boolean,
  onDiscard?: () => void,
  message?: string
): void {
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;
  const onDiscardRef = useRef(onDiscard);
  onDiscardRef.current = onDiscard;

  useEffect(() => {
    if (!isDirty) return;
    return m2ParentNavigationService.registerUnsavedGuard({
      id,
      label,
      message,
      hasUnsavedChanges: () => isDirtyRef.current,
      onDiscard: () => onDiscardRef.current?.(),
    });
  }, [id, label, isDirty, message]);
}

/**
 * Registers a pending financial transaction safety guard while `hasPendingTransaction` is true.
 */
export function useM2FinancialSafetyGuard(
  id: string,
  label: string,
  hasPendingTransaction: boolean,
  onKeepInBackground?: () => void,
  message?: string
): void {
  const pendingRef = useRef(hasPendingTransaction);
  pendingRef.current = hasPendingTransaction;
  const keepRef = useRef(onKeepInBackground);
  keepRef.current = onKeepInBackground;

  useEffect(() => {
    if (!hasPendingTransaction) return;
    return m2ParentNavigationService.registerFinancialGuard({
      id,
      label,
      message,
      hasPendingTransaction: () => pendingRef.current,
      onKeepInBackground: () => keepRef.current?.(),
    });
  }, [id, label, hasPendingTransaction, message]);
}

export { BACK_PRIORITY };
