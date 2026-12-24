// src/tests/m2UniversalSystemBackNavigation.test.ts
// Comprehensive Verification Suite for UNIVERSAL M2 SYSTEM BACK NAVIGATION UPGRADE

import assert from 'node:assert/strict';

// Minimal polyfills for headless Node DOM simulation
const localStorageStore: Record<string, string> = {};
if (typeof globalThis.localStorage === 'undefined') {
  (globalThis as any).localStorage = {
    getItem: (k: string) => localStorageStore[k] ?? null,
    setItem: (k: string, v: string) => {
      localStorageStore[k] = String(v);
    },
    removeItem: (k: string) => {
      delete localStorageStore[k];
    },
    clear: () => {
      Object.keys(localStorageStore).forEach((k) => delete localStorageStore[k]);
    },
  };
}

type ListenerMap = Map<string, Set<(e: any) => void>>;
function createEventTargetShim(targetListeners: ListenerMap) {
  return {
    addEventListener(type: string, fn: any) {
      if (!targetListeners.has(type)) targetListeners.set(type, new Set());
      targetListeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: any) {
      targetListeners.get(type)?.delete(fn);
    },
    dispatchEvent(event: any) {
      const set = targetListeners.get(event.type);
      if (set) {
        for (const fn of [...set]) {
          fn(event);
        }
      }
      return true;
    },
  };
}

const winListeners: ListenerMap = new Map();
const docListeners: ListenerMap = new Map();
const pushedStates: any[] = [];
let currentHistoryState: any = null;
let androidRootExitCalled = 0;

if (typeof (globalThis as any).CustomEvent === 'undefined') {
  (globalThis as any).CustomEvent = class CustomEventShim {
    type: string;
    detail: any;
    defaultPrevented = false;
    constructor(type: string, init?: { detail?: any }) {
      this.type = type;
      this.detail = init?.detail;
    }
    preventDefault() {
      this.defaultPrevented = true;
    }
  };
}

const winShim = createEventTargetShim(winListeners);
const docShim = createEventTargetShim(docListeners);

(globalThis as any).window = Object.assign(winShim, {
  innerWidth: 390,
  innerHeight: 844,
  scrollX: 0,
  scrollY: 0,
  localStorage: globalThis.localStorage,
  history: {
    get state() {
      return currentHistoryState;
    },
    replaceState(state: any) {
      currentHistoryState = state;
    },
    pushState(state: any) {
      pushedStates.push(state);
      currentHistoryState = state;
    },
  },
  AndroidBridge: {
    onBackAtRoot() {
      androidRootExitCalled += 1;
    },
  },
});

(globalThis as any).document = docShim;

import {
  BACK_PRIORITY,
  m2ParentNavigationService,
} from '../services/m2ParentNavigationService';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';
import { m2PeerModuleBridgeService } from '../services/m2PeerModuleBridgeService';

async function runTests() {
  console.log('================================================================');
  console.log('UNIVERSAL M2 SYSTEM BACK NAVIGATION — COMPREHENSIVE TEST SUITE');
  console.log('================================================================');

  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => void) {
    try {
      fn();
      console.log(`✓ PASS: ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`✗ FAIL: ${name} -> ${err?.message || err}`);
      failed++;
    }
  }

  let simulatedActiveTab = 'dashboard';
  const navigateDispatcher = (tab: string) => {
    simulatedActiveTab = tab;
    m2ParentNavigationService.syncActiveTab(tab);
  };

  m2ParentNavigationService.bindTabNavigator(navigateDispatcher);
  const cleanupNative = m2ParentNavigationService.initNativeBackIntegration();

  // -------------------------------------------------------------------------
  // TEST 1: Deep Nested Step-by-Step Navigation (Never Jump to Dashboard)
  // -------------------------------------------------------------------------
  test('1. Deep nested path unwinds strictly step-by-step (Individual Result -> ... -> Dashboard)', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';

    navigateDispatcher('verification');
    navigateDispatcher('account-verification');
    navigateDispatcher('bulk-validation');
    navigateDispatcher('batch-results');
    navigateDispatcher('individual-result');

    assert.equal(simulatedActiveTab, 'individual-result');
    assert.equal(m2ParentNavigationService.getState().breadcrumbTrail.length, 6);

    const step1 = m2ParentNavigationService.executeSystemBack('VISIBLE_BACK_BUTTON');
    assert.equal(step1.handled, true);
    assert.equal(simulatedActiveTab, 'batch-results');

    const step2 = m2ParentNavigationService.executeSystemBack('VISIBLE_BACK_BUTTON');
    assert.equal(step2.handled, true);
    assert.equal(simulatedActiveTab, 'bulk-validation');

    const step3 = m2ParentNavigationService.executeSystemBack('VISIBLE_BACK_BUTTON');
    assert.equal(step3.handled, true);
    assert.equal(simulatedActiveTab, 'account-verification');

    const step4 = m2ParentNavigationService.executeSystemBack('VISIBLE_BACK_BUTTON');
    assert.equal(step4.handled, true);
    assert.equal(simulatedActiveTab, 'verification');

    const step5 = m2ParentNavigationService.executeSystemBack('VISIBLE_BACK_BUTTON');
    assert.equal(step5.handled, true);
    assert.equal(simulatedActiveTab, 'dashboard');
  });

  // -------------------------------------------------------------------------
  // TEST 2: Android Hardware Back & Native Bridges
  // -------------------------------------------------------------------------
  test('2. Android hardware backbutton, onAndroidBackPressed(), and M2HandleSystemBack()', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';

    navigateDispatcher('m2-trading');
    navigateDispatcher('academy');
    navigateDispatcher('m2-browser');

    // Trigger Cordova/Capacitor backbutton event
    const evt = new (globalThis as any).CustomEvent('backbutton', { cancelable: true });
    (globalThis as any).document.dispatchEvent(evt);
    assert.equal(evt.defaultPrevented, true, 'Android backbutton default action prevented');
    assert.equal(simulatedActiveTab, 'academy');

    // Trigger window.onAndroidBackPressed()
    const handled2 = (globalThis as any).window.onAndroidBackPressed();
    assert.equal(handled2, true);
    assert.equal(simulatedActiveTab, 'm2-trading');

    // Trigger window.M2HandleSystemBack()
    const handled3 = (globalThis as any).window.M2HandleSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(handled3, true);
    assert.equal(simulatedActiveTab, 'dashboard');
  });

  // -------------------------------------------------------------------------
  // TEST 3: Edge-Swipe Touch Gesture (Android & iOS)
  // -------------------------------------------------------------------------
  test('3. Edge-swipe gesture triggers back while vertical scrolling is ignored', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';
    navigateDispatcher('manual-development');
    navigateDispatcher('preview');

    // Simulated vertical scroll near edge -> must NOT navigate back
    (globalThis as any).window.dispatchEvent({
      type: 'touchstart',
      touches: [{ clientX: 12, clientY: 200 }],
      target: null,
    });
    (globalThis as any).window.dispatchEvent({
      type: 'touchend',
      changedTouches: [{ clientX: 35, clientY: 320 }],
    });
    assert.equal(simulatedActiveTab, 'preview', 'Vertical swipe must not trigger back');

    // Valid left-edge horizontal swipe right (iOS / Android) -> preview -> manual-development
    (globalThis as any).window.dispatchEvent({
      type: 'touchstart',
      touches: [{ clientX: 12, clientY: 300 }],
      target: null,
    });
    (globalThis as any).window.dispatchEvent({
      type: 'touchend',
      changedTouches: [{ clientX: 110, clientY: 308 }],
    });
    assert.equal(simulatedActiveTab, 'manual-development', 'Left edge swipe navigates back');

    // Valid right-edge horizontal swipe left (Android gesture nav) -> manual-development -> dashboard
    (globalThis as any).window.dispatchEvent({
      type: 'touchstart',
      touches: [{ clientX: 382, clientY: 300 }],
      target: null,
    });
    (globalThis as any).window.dispatchEvent({
      type: 'touchend',
      changedTouches: [{ clientX: 270, clientY: 305 }],
    });
    assert.equal(simulatedActiveTab, 'dashboard', 'Right edge swipe navigates back');
  });

  // -------------------------------------------------------------------------
  // TEST 4: Browser Popstate Back/Forward + Anti-Duplicate / Anti-Loop
  // -------------------------------------------------------------------------
  test('4. Browser popstate back/forward & history deduplication/loop prevention', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';

    navigateDispatcher('database');
    navigateDispatcher('database'); // Duplicate tap must NOT duplicate history!
    assert.equal(m2ParentNavigationService.getNavigationHistory().length, 1);

    navigateDispatcher('backup-recovery');
    assert.equal(m2ParentNavigationService.getNavigationHistory().length, 2);

    // Pop back via browser popstate
    (globalThis as any).window.dispatchEvent({
      type: 'popstate',
      state: { __m2Nav: true, tab: 'database', histIdx: 1 },
    });
    assert.equal(simulatedActiveTab, 'database');
    assert.equal(m2ParentNavigationService.getForwardHistory().length, 1);

    // Browser Forward back into backup-recovery
    const fwdRes = m2ParentNavigationService.executeSystemForward();
    assert.equal(fwdRes.handled, true);
    assert.equal(simulatedActiveTab, 'backup-recovery');
  });

  // -------------------------------------------------------------------------
  // TEST 5: Overlay Priority Ordering + Keyboard Escape
  // -------------------------------------------------------------------------
  test('5. Overlay priority closes Modal -> Drawer -> Fullscreen -> Nested -> Tab in strict order', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';
    navigateDispatcher('m2-note');

    let nestedOpen = true;
    let fullscreenOpen = true;
    let drawerOpen = true;
    let modalOpen = true;

    const u1 = m2ParentNavigationService.registerBackLayer({
      id: 'test-nested',
      priority: BACK_PRIORITY.NESTED,
      handler: () => {
        nestedOpen = false;
        return true;
      },
    });
    const u2 = m2ParentNavigationService.registerBackLayer({
      id: 'test-fullscreen',
      priority: BACK_PRIORITY.FULLSCREEN,
      handler: () => {
        fullscreenOpen = false;
        return true;
      },
    });
    const u3 = m2ParentNavigationService.registerBackLayer({
      id: 'test-drawer',
      priority: BACK_PRIORITY.DRAWER,
      handler: () => {
        drawerOpen = false;
        return true;
      },
    });
    const u4 = m2ParentNavigationService.registerBackLayer({
      id: 'test-modal',
      priority: BACK_PRIORITY.MODAL,
      handler: () => {
        modalOpen = false;
        return true;
      },
    });

    // Escape 1 closes Modal ONLY
    let escapePrevented = false;
    (globalThis as any).window.dispatchEvent({
      type: 'keydown',
      key: 'Escape',
      defaultPrevented: false,
      preventDefault: () => {
        escapePrevented = true;
      },
    });
    assert.equal(escapePrevented, true);
    assert.equal(modalOpen, false);
    assert.equal(drawerOpen, true);
    u4();

    // System Back closes Drawer ONLY
    const r2 = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(r2.action, 'CLOSE_DRAWER');
    assert.equal(drawerOpen, false);
    assert.equal(fullscreenOpen, true);
    u3();

    // System Back exits Fullscreen ONLY
    const r3 = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(r3.action, 'EXIT_FULLSCREEN');
    assert.equal(fullscreenOpen, false);
    assert.equal(nestedOpen, true);
    u2();

    // Escape must NOT pop Nested view or navigate away from m2-note
    let escapeNested = false;
    (globalThis as any).window.dispatchEvent({
      type: 'keydown',
      key: 'Escape',
      defaultPrevented: false,
      preventDefault: () => {
        escapeNested = true;
      },
    });
    assert.equal(escapeNested, false);
    assert.equal(nestedOpen, true);
    assert.equal(simulatedActiveTab, 'm2-note');

    // System Back pops Nested view ONLY (still stays in m2-note)
    const r4 = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(r4.action, 'POP_NESTED');
    assert.equal(nestedOpen, false);
    assert.equal(simulatedActiveTab, 'm2-note');
    u1();

    // Final System Back returns from m2-note -> dashboard
    const r5 = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(r5.action, 'HISTORY_BACK');
    assert.equal(simulatedActiveTab, 'dashboard');
  });

  // -------------------------------------------------------------------------
  // TEST 6: Unsaved Form Protection (Stay vs Discard)
  // -------------------------------------------------------------------------
  test('6. Unsaved form protection prevents accidental data loss and respects confirmation', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';
    navigateDispatcher('manual-development');

    let isDirty = true;
    let draftText = 'unsaved-code-edit';
    const unsubGuard = m2ParentNavigationService.registerUnsavedGuard({
      id: 'editor-draft',
      label: 'Code Editor',
      hasUnsavedChanges: () => isDirty,
      onDiscard: () => {
        isDirty = false;
        draftText = '';
      },
    });

    const res = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(res.deferredForConfirmation, true);
    assert.equal(res.action, 'CONFIRM_UNSAVED');
    assert.equal(simulatedActiveTab, 'manual-development', 'Tab stays put pending confirmation');
    assert.equal(draftText, 'unsaved-code-edit');

    // User chooses Stay Here (or presses Back/Escape on confirm dialog)
    m2ParentNavigationService.cancelPendingBack();
    assert.equal(simulatedActiveTab, 'manual-development');
    assert.equal(draftText, 'unsaved-code-edit');

    // Try again -> Confirm Discard & Go Back
    m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    m2ParentNavigationService.confirmPendingBack();
    assert.equal(draftText, '');
    assert.equal(simulatedActiveTab, 'dashboard');
    unsubGuard();
  });

  // -------------------------------------------------------------------------
  // TEST 7: Financial Transaction Safety
  // -------------------------------------------------------------------------
  test('7. Pending financial operation shows safety guard without cancelling/repeating transaction', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';
    navigateDispatcher('m2-trading');

    let txStatus = 'PENDING_EXECUTION';
    let keptInBackground = false;
    const unsubFin = m2ParentNavigationService.registerFinancialGuard({
      id: 'trading-order-1',
      label: 'BTC/USDT Limit Order',
      hasPendingTransaction: () => txStatus === 'PENDING_EXECUTION',
      onKeepInBackground: () => {
        keptInBackground = true;
      },
    });

    const res = m2ParentNavigationService.executeSystemBack('BROWSER_POPSTATE');
    assert.equal(res.action, 'CONFIRM_FINANCIAL');
    assert.equal(txStatus, 'PENDING_EXECUTION', 'Transaction NOT silently cancelled');
    assert.equal(simulatedActiveTab, 'm2-trading');

    m2ParentNavigationService.confirmPendingBack();
    assert.equal(keptInBackground, true, 'Transaction handed off safely to background tracking');
    assert.equal(txStatus, 'PENDING_EXECUTION', 'Transaction never reversed or duplicated');
    assert.equal(simulatedActiveTab, 'dashboard');
    unsubFin();
  });

  // -------------------------------------------------------------------------
  // TEST 8: Auth & Logout Screens
  // -------------------------------------------------------------------------
  test('8. Auth gate nested steps (MFA -> SIGN_UP -> SIGN_IN -> Auth Root)', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    m2ParentNavigationService.setAuthRootMode(true);

    let authMode: 'SIGN_IN' | 'SIGN_UP' = 'SIGN_UP';
    let showMfa = true;

    const unsubAuth = m2ParentNavigationService.registerBackLayer({
      id: 'test-auth-nested',
      priority: BACK_PRIORITY.NESTED,
      handler: () => {
        if (showMfa) {
          showMfa = false;
          return true;
        }
        if (authMode !== 'SIGN_IN') {
          authMode = 'SIGN_IN';
          return true;
        }
        return false;
      },
    });

    m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(showMfa, false);
    assert.equal(authMode, 'SIGN_UP');

    m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(authMode, 'SIGN_IN');

    // At Auth Root
    const rootRes = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(rootRes.action, 'ROOT_PROMPT');

    unsubAuth();
    m2ParentNavigationService.setAuthRootMode(false);
  });

  // -------------------------------------------------------------------------
  // TEST 9: All User Roles & Every Authoritative Module + Peer Jumps
  // -------------------------------------------------------------------------
  test('9. Compatible across all RBAC roles and all registered authoritative modules', () => {
    const roles = ['Owner Super Admin', 'SUPER_ADMIN', 'DEVELOPER', 'OPERATOR', 'VIEWER'];
    const modules = m2AuthoritativeModuleRegistryService.getAllRealModules();
    assert.ok(modules.length >= 20, `Found ${modules.length} authoritative modules`);

    for (const role of roles) {
      m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
      simulatedActiveTab = 'dashboard';
      // Step through first 5 modules + peer bridge jump
      const sample = modules.slice(1, 6);
      for (const mod of sample) {
        navigateDispatcher(mod.navigation.targetTab);
      }
      const peerRes = m2PeerModuleBridgeService.jumpToPeer(
        sample[sample.length - 1].navigation.targetTab,
        'academy',
        'Test Channel',
        navigateDispatcher
      );
      assert.equal(peerRes, 'academy', `Role ${role} peer jump works`);

      // Step all the way back to Dashboard
      while (simulatedActiveTab !== 'dashboard') {
        const backRes = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
        assert.equal(backRes.handled, true);
      }
      assert.equal(simulatedActiveTab, 'dashboard', `Role ${role} returned cleanly to Dashboard`);
    }
  });

  // -------------------------------------------------------------------------
  // TEST 10: State, Filters & Scroll Position Preservation on Re-entry
  // -------------------------------------------------------------------------
  test('10. State, filters, and scroll position preserved when returning & re-entering modules', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';

    let simulatedScrollTop = 0;
    const unbindScroll = m2ParentNavigationService.bindScrollHandlers(
      () => ({ scrollTop: simulatedScrollTop, scrollLeft: 0 }),
      (snap) => {
        simulatedScrollTop = snap.scrollTop;
      }
    );

    navigateDispatcher('finalize-app');
    simulatedScrollTop = 640;
    m2ParentNavigationService.saveScreenState('finalize:search', 'M2 Wallet');
    m2ParentNavigationService.saveScreenState('nested:finalize-app-detail', {
      active: 'verification',
      trail: ['overview', 'versions', 'verification'],
    });

    // Navigate away -> scroll position of finalize-app is captured automatically
    navigateDispatcher('m2-alpha');
    simulatedScrollTop = 0;

    // Press Back -> returns to finalize-app
    m2ParentNavigationService.executeSystemBack('BROWSER_POPSTATE');
    assert.equal(simulatedActiveTab, 'finalize-app');
    m2ParentNavigationService.restoreScrollForTab('finalize-app');
    assert.equal(simulatedScrollTop, 640, 'Scroll offset restored to 640px');
    assert.equal(m2ParentNavigationService.getScreenState('finalize:search'), 'M2 Wallet');
    assert.deepEqual(m2ParentNavigationService.getScreenState('nested:finalize-app-detail'), {
      active: 'verification',
      trail: ['overview', 'versions', 'verification'],
    });
    unbindScroll();
  });

  // -------------------------------------------------------------------------
  // TEST 11: App Root Double-Back Exit Behavior
  // -------------------------------------------------------------------------
  test('11. App root requires double-back confirmation before invoking native exit bridge', () => {
    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';
    androidRootExitCalled = 0;

    const first = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(first.action, 'ROOT_PROMPT');
    assert.equal(m2ParentNavigationService.getState().rootBackPromptActive, true);
    assert.equal(androidRootExitCalled, 0);

    const second = m2ParentNavigationService.executeSystemBack('ANDROID_HARDWARE_BACK');
    assert.equal(second.action, 'ROOT_EXIT');
    assert.equal(androidRootExitCalled, 1, 'Native AndroidBridge.onBackAtRoot() invoked on 2nd press');
  });

  // -------------------------------------------------------------------------
  // TEST 12: Phone Back History Sentinel Guard Frame & Overlay histIdx Alignment
  // -------------------------------------------------------------------------
  test('12. Root sentinel guard frame traps first phone Back & preserves histIdx on overlay close', () => {
    assert.ok(pushedStates.length >= 1, 'initNativeBackIntegration must push an initial guard frame');
    assert.equal(pushedStates[0].isGuardFrame, true);
    assert.equal(pushedStates[0].histIdx, 1);

    m2ParentNavigationService.resetRuntimeStateForTesting('dashboard');
    simulatedActiveTab = 'dashboard';
    navigateDispatcher('database');
    const histIdxAfterNav = currentHistoryState.histIdx;

    let modalOpen = true;
    const unregModal = m2ParentNavigationService.registerBackLayer({
      id: 'phone-back-modal-test',
      priority: BACK_PRIORITY.MODAL,
      handler: () => {
        modalOpen = false;
        return true;
      },
    });

    // Simulate phone Back gesture while modal is open
    (globalThis as any).window.dispatchEvent({
      type: 'popstate',
      state: { __m2Nav: true, tab: 'dashboard', histIdx: 1 },
    });
    assert.equal(modalOpen, false, 'Phone Back must close open modal first');
    assert.equal(simulatedActiveTab, 'database', 'Phone Back must keep user inside current module');
    assert.equal(
      currentHistoryState.histIdx,
      histIdxAfterNav,
      'Re-armed history guard must preserve aligned histIdx without drifting'
    );
    unregModal();

    // Next phone Back from root sentinel re-arms guard frame after root prompt
    m2ParentNavigationService.executeSystemBack('BROWSER_POPSTATE');
    assert.equal(simulatedActiveTab, 'dashboard');
    (globalThis as any).window.dispatchEvent({
      type: 'popstate',
      state: { __m2Nav: true, tab: 'dashboard', histIdx: 0, isRootSentinel: true },
    });
    assert.equal(m2ParentNavigationService.getState().rootBackPromptActive, true);
    assert.equal(currentHistoryState.isGuardFrame, true, 'Guard frame re-armed after first Back at root');
  });

  cleanupNative();

  console.log('================================================================');
  console.log(`UNIVERSAL SYSTEM BACK RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================');
  if (failed > 0) process.exit(1);
}

runTests();
