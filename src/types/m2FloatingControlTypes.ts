// src/types/m2FloatingControlTypes.ts
// Authoritative Types for M2 Global Movable Floating Control System

export type FloatingControlId =
  | 'FLOAT-M2-PLAYER'
  | 'FLOAT-M2-ALPHA'
  | 'FLOAT-M2-NAVBAR'
  | (string & {});

export type FloatingControlType = 'PLAYER' | 'ALPHA' | 'NAVBAR' | 'CUSTOM';

export type FloatingControlVisibility = 'VISIBLE' | 'HIDDEN' | 'MINIMIZED' | 'EXPANDED';

export type FloatingSnapMode = 'FREE' | 'EDGE_SNAP';

export interface FloatingControlPosition {
  x: number;
  y: number;
}

export interface FloatingControlSize {
  width: number;
  height: number;
}

export interface FloatingControlBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface FloatingControlConfig {
  id: FloatingControlId;
  type: FloatingControlType;
  name: string;
  defaultPosition:
    | FloatingControlPosition
    | ((viewport: { width: number; height: number }) => FloatingControlPosition);
  size: FloatingControlSize;
  zIndex?: number;
  visibility?: FloatingControlVisibility;
  dragEnabled?: boolean;
  snapMode?: FloatingSnapMode;
  bounds?: Partial<FloatingControlBounds>;
}

export interface FloatingControlState {
  id: FloatingControlId;
  type: FloatingControlType;
  name: string;
  position: FloatingControlPosition;
  savedPosition: FloatingControlPosition;
  size: FloatingControlSize;
  zIndex: number;
  visibility: FloatingControlVisibility;
  dragEnabled: boolean;
  snapMode: FloatingSnapMode;
  isDragging: boolean;
  bounds: FloatingControlBounds;
  lastInteractionTime: number;
}

export interface FloatingControlEngineState {
  controls: Record<string, FloatingControlState>;
  activeDragId: string | null;
  globalSnapMode: FloatingSnapMode;
  lastResetTime?: number;
}
