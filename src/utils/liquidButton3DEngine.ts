// src/utils/liquidButton3DEngine.ts
// Authoritative Liquid 3D Button Engine for M2 AI Master
// Provides real-time cursor-following 3D perspective tilt, liquid specular tracking, and tactile press dynamics

export function initLiquidButton3DEngine() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Track active tilted button for smooth reset
  let activeBtn: HTMLElement | null = null;
  let rafId: number | null = null;

  const handlePointerMove = (e: PointerEvent) => {
    // Check if hovering over any button or role="button"
    const target = (e.target as HTMLElement | null)?.closest(
      'button:not(:disabled):not(.no-3d):not([data-no-3d]), [role="button"]:not([aria-disabled="true"]):not(.no-3d):not([data-no-3d]), .liquid-button:not(:disabled)'
    ) as HTMLElement | null;

    if (!target) {
      if (activeBtn) {
        resetButton(activeBtn);
        activeBtn = null;
      }
      return;
    }

    if (activeBtn && activeBtn !== target) {
      resetButton(activeBtn);
    }
    activeBtn = target;

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Calculate tilt angles bounded between -14deg and +14deg
      const normX = Math.max(0, Math.min(1, x / rect.width));
      const normY = Math.max(0, Math.min(1, y / rect.height));

      const rotateY = (normX - 0.5) * 16;
      const rotateX = (normY - 0.5) * -16;

      target.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px) scale(1.025)`;

      // Dynamic liquid highlight reflection following cursor
      target.style.setProperty('--liquid-x', `${(normX * 100).toFixed(1)}%`);
      target.style.setProperty('--liquid-y', `${(normY * 100).toFixed(1)}%`);
    });
  };

  const resetButton = (btn: HTMLElement) => {
    btn.style.transform = '';
    btn.style.removeProperty('--liquid-x');
    btn.style.removeProperty('--liquid-y');
  };

  const handlePointerOut = (e: PointerEvent) => {
    const fromTarget = (e.target as HTMLElement | null)?.closest(
      'button, [role="button"], .liquid-button'
    ) as HTMLElement | null;
    const toTarget = (e.relatedTarget as HTMLElement | null)?.closest(
      'button, [role="button"], .liquid-button'
    ) as HTMLElement | null;

    if (fromTarget && fromTarget !== toTarget) {
      resetButton(fromTarget);
      if (activeBtn === fromTarget) {
        activeBtn = null;
      }
    }
  };

  // Add passive pointer listeners
  document.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('pointerout', handlePointerOut, { passive: true });
}
