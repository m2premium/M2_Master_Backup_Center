// src/services/m2UiSoundService.ts
// Centralized M2 Global UI Interaction Sound Engine
// Low-latency Web Audio API implementation with deduplication, accessibility, and user preference persistence

export interface UiSoundSettings {
  enabled: boolean;
  volume: number; // 0.0 to 1.0
}

class M2UiSoundService {
  private static instance: M2UiSoundService;
  private audioCtx: AudioContext | null = null;
  private clickBuffer: AudioBuffer | null = null;
  private settings: UiSoundSettings = {
    enabled: true,
    volume: 0.35,
  };
  private lastPlayTimestamp = 0;
  private minIntervalMs = 45; // Deduplication throttle threshold
  private listeners: Set<(settings: UiSoundSettings) => void> = new Set();
  private isInitialized = false;

  private constructor() {
    this.loadSettings();
  }

  public static getInstance(): M2UiSoundService {
    if (!M2UiSoundService.instance) {
      M2UiSoundService.instance = new M2UiSoundService();
    }
    return M2UiSoundService.instance;
  }

  /**
   * Load stored sound preferences from localStorage
   */
  private loadSettings(): void {
    if (typeof window === 'undefined') return;
    try {
      const storedEnabled = localStorage.getItem('m2_ui_sound_enabled');
      if (storedEnabled !== null) {
        this.settings.enabled = storedEnabled === 'true';
      }

      const storedVolume = localStorage.getItem('m2_ui_sound_volume');
      if (storedVolume !== null) {
        const parsed = parseFloat(storedVolume);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.settings.volume = parsed;
        }
      }
    } catch {
      // Fallback to defaults if storage is unavailable
    }
  }

  /**
   * Save current sound preferences
   */
  private saveSettings(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('m2_ui_sound_enabled', String(this.settings.enabled));
      localStorage.setItem('m2_ui_sound_volume', String(this.settings.volume));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Initialize or resume the Web Audio Context and pre-render the click sound buffer
   */
  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return null;
      this.audioCtx = new AudioCtxClass();
      this.generateClickBuffer();
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }

    return this.audioCtx;
  }

  /**
   * Pre-render a clean, subtle, premium digital UI click/tap sound into an AudioBuffer.
   * Features a crisp micro-transient with a fast exponential decay (~18ms).
   * Free of harshness, perfectly balanced for repeated UI interactions.
   */
  private generateClickBuffer(): void {
    if (!this.audioCtx) return;

    const sampleRate = this.audioCtx.sampleRate;
    const duration = 0.02; // 20 milliseconds
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = this.audioCtx.createBuffer(1, frameCount, sampleRate);
    const channelData = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      const t = i / sampleRate;
      // Frequency drops from 1700Hz to 380Hz exponentially
      const freq = 380 + 1320 * Math.exp(-t * 220);
      const phase = 2 * Math.PI * freq * t;
      // Exponential decay envelope with micro-attack
      const attack = Math.min(1, i / 8);
      const decay = Math.exp(-t * 190);
      const sample = Math.sin(phase) * attack * decay;

      // Add a subtle touch of soft saturation
      channelData[i] = Math.tanh(sample * 1.2) * 0.85;
    }

    this.clickBuffer = buffer;
  }

  /**
   * Play the subtle UI click/tap sound.
   * Strictly enforces:
   * 1. Enabled check
   * 2. Deduplication throttle (max 1 sound per 45ms window)
   * 3. Volume scaling
   */
  public playClick(force = false): void {
    if (!this.settings.enabled && !force) return;
    if (this.settings.volume <= 0.01) return;

    const now = Date.now();
    if (now - this.lastPlayTimestamp < this.minIntervalMs) {
      return; // Deduplicate rapid/bubbled events
    }
    this.lastPlayTimestamp = now;

    try {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;

      if (!this.clickBuffer) {
        this.generateClickBuffer();
      }

      if (this.clickBuffer) {
        const source = ctx.createBufferSource();
        source.buffer = this.clickBuffer;

        const gainNode = ctx.createGain();
        // Master UI volume curve
        gainNode.gain.value = this.settings.volume * 0.7;

        source.connect(gainNode);
        gainNode.connect(ctx.destination);
        source.start(0);
      }
    } catch {
      // Fail silently without disrupting user interaction
    }
  }

  /**
   * Initialize Global Event Listeners.
   * Listens for intentional user clicks, touches, and keyboard activations (Enter / Space on buttons).
   * Deduplicates bubbling and ignores passive scrolling, hover, text selection, and background updates.
   */
  public initGlobalListeners(): void {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    // Helper to check if an element is an intentional interactive control
    const isInteractiveElement = (target: HTMLElement | null): boolean => {
      if (!target) return false;

      // Check if clicked element or its parent is interactive
      const interactiveEl = target.closest(
        'button, [role="button"], [role="tab"], [role="menuitem"], [role="switch"], a[href], input[type="checkbox"], input[type="radio"], select, [data-sound="click"], .interactive-click'
      ) as HTMLElement | null;

      if (!interactiveEl) return false;

      // Ignore disabled elements
      if (
        (interactiveEl as HTMLButtonElement).disabled ||
        interactiveEl.getAttribute('aria-disabled') === 'true' ||
        interactiveEl.classList.contains('disabled')
      ) {
        return false;
      }

      // Explicit opt-out flag for non-clickable containers
      if (interactiveEl.getAttribute('data-sound-disabled') === 'true') {
        return false;
      }

      return true;
    };

    // Global Click / Tap listener (Capture phase to catch before stopPropagation)
    const handleClick = (e: MouseEvent) => {
      // Only process trusted user interactions
      if (e.isTrusted === false) return;
      const target = e.target as HTMLElement | null;
      if (isInteractiveElement(target)) {
        this.playClick();
      }
    };

    // Global Keyboard activation listener (Enter / Space on focused interactive elements)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isTrusted === false) return;
      if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        // Ignore typing spaces/enters inside text inputs or textareas
        if (
          target &&
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) &&
          (target as HTMLInputElement).type !== 'checkbox' &&
          (target as HTMLInputElement).type !== 'radio' &&
          (target as HTMLInputElement).type !== 'button' &&
          (target as HTMLInputElement).type !== 'submit'
        ) {
          return;
        }

        if (isInteractiveElement(target)) {
          this.playClick();
        }
      }
    };

    // Attach listeners
    document.addEventListener('click', handleClick, { capture: true, passive: true });
    document.addEventListener('keydown', handleKeyDown, { capture: true, passive: true });
  }

  public isEnabled(): boolean {
    return this.settings.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
    this.saveSettings();
    this.notifyListeners();
    if (enabled) {
      // Gentle feedback tap when user enables sound
      this.playClick(true);
    }
  }

  public getVolume(): number {
    return this.settings.volume;
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.settings.volume = clamped;
    this.saveSettings();
    this.notifyListeners();
    // Play a preview tap when adjusting volume
    this.playClick(true);
  }

  public getSettings(): UiSoundSettings {
    return { ...this.settings };
  }

  public subscribe(callback: (settings: UiSoundSettings) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    const copy = { ...this.settings };
    this.listeners.forEach((cb) => {
      try {
        cb(copy);
      } catch {}
    });
  }
}

export const m2UiSoundService = M2UiSoundService.getInstance();
