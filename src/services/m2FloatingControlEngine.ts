// src/services/m2FloatingControlEngine.ts
// M2 SINGLE CMD — GLOBAL MOVABLE FLOATING CONTROL ENGINE
// Centralized runtime controller for all M2 floating controls (FLOAT-M2-PLAYER, FLOAT-M2-ALPHA, FLOAT-M2-NAVBAR, etc.)

import {
  FloatingControlConfig,
  FloatingControlId,
  FloatingControlPosition,
  FloatingControlSize,
  FloatingControlState,
  FloatingControlVisibility,
  FloatingSnapMode,
  FloatingControlEngineState,
} from '../types/m2FloatingControlTypes';

const STORAGE_KEY = 'm2_global_floating_controls_positions_v2';

// Standard layout bounds for M2 application shell
const GLOBAL_TOP_HEADER_HEIGHT = 56;
const GLOBAL_BOTTOM_STATUS_HEIGHT = 38;
const SCREEN_EDGE_MARGIN = 8;
const EDGE_SNAP_THRESHOLD = 30;

class M2FloatingControlEngine {
  private static instance: M2FloatingControlEngine;
  private state: FloatingControlEngineState;
  private configs: Map<string, FloatingControlConfig> = new Map();
  private listeners: Set<(state: FloatingControlEngineState) => void> = new Set();
  private isInitialized = false;

  private constructor() {
    this.state = {
      controls: {},
      activeDragId: null,
      globalSnapMode: 'FREE',
    };

    this.registerDefaultControls();
    this.initBrowserListeners();
  }

  public static getInstance(): M2FloatingControlEngine {
    if (!M2FloatingControlEngine.instance) {
      M2FloatingControlEngine.instance = new M2FloatingControlEngine();
    }
    return M2FloatingControlEngine.instance;
  }

  private registerDefaultControls() {
    // 1. FLOAT-M2-NAVBAR: Movable navigation toggle button
    this.register({
      id: 'FLOAT-M2-NAVBAR',
      type: 'NAVBAR',
      name: 'M2 Navigation Bar Floating Button',
      defaultPosition: { x: 14, y: 74 },
      size: { width: 40, height: 40 },
      zIndex: 45,
      visibility: 'VISIBLE',
      dragEnabled: true,
      snapMode: 'FREE',
    });

    // 2. FLOAT-M2-ALPHA: Movable persistent Alpha Assistant Bar
    this.register({
      id: 'FLOAT-M2-ALPHA',
      type: 'ALPHA',
      name: 'M2 Alpha Floating Interaction Bar',
      defaultPosition: (vp) => ({
        x: Math.max(14, vp.width - 320),
        y: Math.max(GLOBAL_TOP_HEADER_HEIGHT + 14, vp.height - 110),
      }),
      size: { width: 300, height: 44 },
      zIndex: 46,
      visibility: 'VISIBLE',
      dragEnabled: true,
      snapMode: 'FREE',
    });

    // 3. FLOAT-M2-PLAYER: Movable persistent Media Player Pill
    this.register({
      id: 'FLOAT-M2-PLAYER',
      type: 'PLAYER',
      name: 'M2 Floating Media Player Pill',
      defaultPosition: (vp) => ({
        x: Math.max(14, Math.floor((vp.width - 380) / 2)),
        y: Math.max(GLOBAL_TOP_HEADER_HEIGHT + 14, vp.height - 58),
      }),
      size: { width: 380, height: 44 },
      zIndex: 47,
      visibility: 'VISIBLE',
      dragEnabled: true,
      snapMode: 'FREE',
    });
  }

  private initBrowserListeners() {
    if (typeof window === 'undefined') return;

    // Window resize & orientation change handler
    const handleViewportChange = () => {
      this.recalculateAllBounds();
    };

    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', handleViewportChange);

    // Initial safe layout calculation
    setTimeout(() => {
      this.recalculateAllBounds();
      this.isInitialized = true;
    }, 50);
  }

  /**
   * Registers a floating control in the centralized engine.
   */
  public register(config: FloatingControlConfig): void {
    this.configs.set(config.id, config);

    // Check for saved position
    const savedPositions = this.loadSavedPositions();
    const saved = savedPositions[config.id];

    const vp = this.getViewportDimensions();
    const defaultPos =
      typeof config.defaultPosition === 'function'
        ? config.defaultPosition(vp)
        : config.defaultPosition;

    const initialPos = saved || defaultPos;
    const clampedPos = this.clampPosition(config.id, initialPos.x, initialPos.y, config.size);

    const bounds = this.calculateBounds(config.size, config.id);

    this.state.controls[config.id] = {
      id: config.id,
      type: config.type,
      name: config.name,
      position: clampedPos,
      savedPosition: clampedPos,
      size: config.size,
      zIndex: config.zIndex || 45,
      visibility: config.visibility || 'VISIBLE',
      dragEnabled: config.dragEnabled ?? true,
      snapMode: config.snapMode || 'FREE',
      isDragging: false,
      bounds,
      lastInteractionTime: Date.now(),
    };

    this.notify();
  }

  /**
   * Returns current engine state.
   */
  public getState(): FloatingControlEngineState {
    return this.state;
  }

  /**
   * Returns a specific control's state.
   */
  public getControl(id: FloatingControlId): FloatingControlState | undefined {
    return this.state.controls[id];
  }

  /**
   * Subscribes to engine state changes.
   */
  public subscribe(listener: (state: FloatingControlEngineState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  /**
   * Updates position for a specific floating control independently.
   */
  public setPosition(
    id: FloatingControlId,
    newPos: FloatingControlPosition,
    persist: boolean = true
  ): void {
    const control = this.state.controls[id];
    if (!control) return;

    let targetX = newPos.x;
    let targetY = newPos.y;

    // Optional Edge Snapping if control or engine is set to EDGE_SNAP
    const snapMode = control.snapMode || this.state.globalSnapMode;
    if (snapMode === 'EDGE_SNAP') {
      const bounds = control.bounds;
      if (Math.abs(targetX - bounds.minX) < EDGE_SNAP_THRESHOLD) {
        targetX = bounds.minX;
      } else if (Math.abs(targetX - bounds.maxX) < EDGE_SNAP_THRESHOLD) {
        targetX = bounds.maxX;
      }
    }

    const clamped = this.clampPosition(id, targetX, targetY, control.size);

    control.position = clamped;
    control.lastInteractionTime = Date.now();

    if (persist) {
      control.savedPosition = clamped;
      this.persistPosition(id, clamped);
    }

    this.notify();
  }

  /**
   * Updates the rendered dimensions of a floating control and re-clamps if needed.
   */
  public updateSize(id: FloatingControlId, size: FloatingControlSize): void {
    const control = this.state.controls[id];
    if (!control) return;

    if (control.size.width === size.width && control.size.height === size.height) {
      return;
    }

    control.size = size;
    control.bounds = this.calculateBounds(size, id);
    control.position = this.clampPosition(id, control.position.x, control.position.y, size);

    this.notify();
  }

  /**
   * Starts dragging an individual floating control, raising its z-index (bring-to-front).
   */
  public startDrag(id: FloatingControlId): void {
    const control = this.state.controls[id];
    if (!control || !control.dragEnabled) return;

    this.state.activeDragId = id;
    control.isDragging = true;
    control.zIndex = 48; // Bring to front among floating controls

    this.notify();
  }

  /**
   * Handles dragging movement by delta offsets.
   */
  public dragMove(id: FloatingControlId, deltaX: number, deltaY: number, basePos: FloatingControlPosition): void {
    const control = this.state.controls[id];
    if (!control || !control.isDragging) return;

    const nextX = basePos.x + deltaX;
    const nextY = basePos.y + deltaY;

    this.setPosition(id, { x: nextX, y: nextY }, false);
  }

  /**
   * Ends dragging for a control, saving its final position and restoring standard z-index.
   */
  public endDrag(id: FloatingControlId): void {
    const control = this.state.controls[id];
    if (!control) return;

    control.isDragging = false;
    this.state.activeDragId = null;

    // Reset base z-index per config
    const config = this.configs.get(id);
    control.zIndex = config?.zIndex || 45;

    // Apply edge snap on release if configured
    this.setPosition(id, control.position, true);
  }

  /**
   * Sets visibility state for an individual floating control.
   */
  public setVisibility(id: FloatingControlId, visibility: FloatingControlVisibility): void {
    const control = this.state.controls[id];
    if (!control) return;

    control.visibility = visibility;
    this.notify();
  }

  /**
   * Configures snap mode for an individual control or globally.
   */
  public setSnapMode(id: FloatingControlId, snapMode: FloatingSnapMode): void {
    const control = this.state.controls[id];
    if (control) {
      control.snapMode = snapMode;
      this.notify();
    }
  }

  /**
   * Resets position for a single control back to its responsive default.
   */
  public resetPosition(id: FloatingControlId): void {
    const config = this.configs.get(id);
    const control = this.state.controls[id];
    if (!config || !control) return;

    const vp = this.getViewportDimensions();
    const defaultPos =
      typeof config.defaultPosition === 'function'
        ? config.defaultPosition(vp)
        : config.defaultPosition;

    this.setPosition(id, defaultPos, true);
  }

  /**
   * Resets all registered floating controls back to their defaults.
   */
  public resetAllPositions(): void {
    const vp = this.getViewportDimensions();

    this.configs.forEach((config) => {
      const control = this.state.controls[config.id];
      if (!control) return;

      const defaultPos =
        typeof config.defaultPosition === 'function'
          ? config.defaultPosition(vp)
          : config.defaultPosition;

      const clamped = this.clampPosition(config.id, defaultPos.x, defaultPos.y, control.size);
      control.position = clamped;
      control.savedPosition = clamped;
    });

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }

    this.state.lastResetTime = Date.now();
    this.notify();
  }

  /**
   * Recalculates screen boundaries for all controls (e.g. on resize or orientation flip).
   */
  public recalculateAllBounds(): void {
    if (typeof window === 'undefined') return;

    Object.values(this.state.controls).forEach((ctrl) => {
      ctrl.bounds = this.calculateBounds(ctrl.size, ctrl.id);
      ctrl.position = this.clampPosition(ctrl.id, ctrl.position.x, ctrl.position.y, ctrl.size);
    });

    this.notify();
  }

  /**
   * Calculates safe boundary envelope for a given element size and control ID.
   * FLOAT-M2-NAVBAR allows complete full-screen freedom (top, bottom, left, right, center).
   */
  private calculateBounds(size: FloatingControlSize, id?: FloatingControlId) {
    if (typeof window === 'undefined') {
      return { minX: 8, maxX: 1000, minY: 8, maxY: 800 };
    }

    const vp = this.getViewportDimensions();
    const minX = SCREEN_EDGE_MARGIN;
    const maxX = Math.max(minX, vp.width - size.width - SCREEN_EDGE_MARGIN);
    const isNavbar = id === 'FLOAT-M2-NAVBAR';
    const minY = isNavbar ? SCREEN_EDGE_MARGIN : GLOBAL_TOP_HEADER_HEIGHT;
    const maxY = isNavbar
      ? Math.max(minY, vp.height - size.height - SCREEN_EDGE_MARGIN)
      : Math.max(minY, vp.height - size.height - GLOBAL_BOTTOM_STATUS_HEIGHT);

    return { minX, maxX, minY, maxY };
  }

  /**
   * Clamps (x, y) coordinates within safe viewport boundaries.
   */
  public clampPosition(
    id: FloatingControlId,
    x: number,
    y: number,
    size?: FloatingControlSize
  ): FloatingControlPosition {
    const control = this.state.controls[id];
    const actualSize = size || control?.size || { width: 40, height: 40 };
    const bounds = this.calculateBounds(actualSize, id);

    return {
      x: Math.round(Math.min(Math.max(bounds.minX, x), bounds.maxX)),
      y: Math.round(Math.min(Math.max(bounds.minY, y), bounds.maxY)),
    };
  }

  private getViewportDimensions(): { width: number; height: number } {
    if (typeof window === 'undefined') {
      return { width: 1280, height: 800 };
    }
    return {
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }

  private loadSavedPositions(): Record<string, FloatingControlPosition> {
    if (typeof window === 'undefined') return {};
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Ignore
    }
    return {};
  }

  private persistPosition(id: string, pos: FloatingControlPosition): void {
    if (typeof window === 'undefined') return;
    try {
      const current = this.loadSavedPositions();
      current[id] = pos;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      // Ignore
    }
  }

  private notify() {
    this.listeners.forEach((listener) => {
      try {
        listener(this.state);
      } catch (err) {
        console.error('[M2FloatingControlEngine] Listener notification error:', err);
      }
    });
  }
}

export const m2FloatingControlEngine = M2FloatingControlEngine.getInstance();
