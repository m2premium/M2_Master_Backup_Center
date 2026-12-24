// src/tests/m2LayoutSpaceOptimizer.test.ts
// Test suite for M2 Dynamic Layout & Space Optimizer Safe Removal & Rollback

import {
  m2LayoutAuditService,
  classifyElementSafety,
  checkProtectedStatus,
  LayoutViolationType,
} from '../services/m2LayoutAuditService';

function runTests() {
  console.log('--- Starting M2 Dynamic Layout & Space Optimizer Audit Tests ---');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName}`);
      failed++;
    }
  }

  // Mock DOM environment if running in Node
  if (typeof document === 'undefined') {
    // Basic mock for unit testing classification logic
    const createMockElement = (
      tagName: string,
      classes: string = '',
      attributes: Record<string, string> = {},
      textContent: string = ''
    ) => {
      const el: any = {
        tagName: tagName.toUpperCase(),
        className: classes,
        classList: {
          contains: (cls: string) => classes.includes(cls),
        },
        getAttribute: (attr: string) => attributes[attr] || null,
        setAttribute: (attr: string, val: string) => { attributes[attr] = val; },
        removeAttribute: (attr: string) => { delete attributes[attr]; },
        textContent,
        children: [],
        style: {
          display: '',
          height: '',
          minHeight: '',
          margin: '',
          padding: '',
          overflow: '',
          visibility: '',
          opacity: '',
          filter: '',
          setProperty: (prop: string, val: string) => { (el.style as any)[prop] = val; },
        },
        closest: (selector: string) => {
          if (selector.includes('header') && (classes.includes('header') || tagName === 'HEADER')) return el;
          if (selector.includes('nav') && (classes.includes('nav') || tagName === 'NAV')) return el;
          if (selector.includes('m2-player') && classes.includes('m2-player')) return el;
          if (selector.includes('m2-alpha') && classes.includes('m2-alpha')) return el;
          return null;
        },
        querySelectorAll: (sel: string) => [],
        getBoundingClientRect: () => ({ width: 300, height: 48, top: 0, left: 0, right: 300, bottom: 48 }),
      };
      return el;
    };

    // Test 1: Protected Elements (Header)
    const headerEl = createMockElement('header', 'm2-header');
    const headerCheck = checkProtectedStatus(headerEl);
    assert(headerCheck.isProtected === true, 'Global Header must be classified as PROTECTED');

    // Test 2: Protected Elements (Button)
    const buttonEl = createMockElement('button', 'm2-button');
    const buttonCheck = checkProtectedStatus(buttonEl);
    assert(buttonCheck.isProtected === true, 'Buttons must be classified as PROTECTED');

    // Test 3: Protected Elements (M2 Player)
    const playerEl = createMockElement('div', 'm2-player');
    const playerCheck = checkProtectedStatus(playerEl);
    assert(playerCheck.isProtected === true, 'M2 Player subsystem must be classified as PROTECTED');

    // Test 4: Protected Elements (M2 Alpha)
    const alphaEl = createMockElement('div', 'm2-alpha');
    const alphaCheck = checkProtectedStatus(alphaEl);
    assert(alphaCheck.isProtected === true, 'M2 Alpha subsystem must be classified as PROTECTED');

    // Test 5: Safe to Remove Classification (Hidden Element Waste)
    const ghostEl = createMockElement('div', 'ghost-spacer', {}, '');
    const rect: any = { width: 300, height: 48 };
    const style: any = {
      visibility: 'hidden',
      opacity: '0',
      filter: '',
      display: 'block',
    };
    const safety = classifyElementSafety(ghostEl, rect, style, 'HIDDEN_ELEMENT_SPACE');
    assert(safety.status === 'SAFE_TO_REMOVE', 'Invisible empty element classified as SAFE_TO_REMOVE');
    assert(safety.confidenceScore >= 95, 'High confidence score (>=95%) for confirmed invisible waste');
    assert(safety.recoveredSpace.width === 300 && safety.recoveredSpace.height === 48, 'Accurate space measurement');

    // Test 6: Safe to Review Classification (Structural element)
    const structuralEl = createMockElement('div', 'content-frame', {}, 'Some content');
    const structStyle: any = {
      visibility: 'visible',
      opacity: '1',
      display: 'block',
      filter: '',
    };
    const structSafety = classifyElementSafety(structuralEl, rect, structStyle, 'UNUSED_MIN_HEIGHT');
    assert(structSafety.status === 'SAFE_TO_REVIEW', 'Uncertain / structural container marked as SAFE_TO_REVIEW');
    assert(structSafety.isSafeToRemove === false, 'Safe to remove is false for SAFE_TO_REVIEW');
  }

  console.log(`\nTests finished: ${passed} passed, ${failed} failed.`);
  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
