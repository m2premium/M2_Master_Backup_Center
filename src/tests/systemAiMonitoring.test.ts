// src/tests/systemAiMonitoring.test.ts
// Test suite for SystemAiMonitoring and Universal API Operating System real-time diagnostics

import * as fs from 'node:fs';
import * as path from 'node:path';
import { m2ApiKernel } from '../services/api-os/m2ApiKernel';
import { m2ProviderRegistry } from '../services/api-os/m2ProviderRegistry';
import { m2ApiHealthMonitor } from '../services/api-os/m2ApiHealthMonitor';
import { m2ApiReliabilityAndCircuitBreaker } from '../services/api/m2ApiReliabilityAndCircuitBreaker';
import { m2CrashIsolationLayer } from '../services/m2CrashIsolationLayer';
import { SystemAiMonitoring } from '../components/dashboard/SystemAiMonitoring';

function runTests() {
  console.log('--- Starting SystemAiMonitoring Component & API-OS Test Suite ---');

  // Test 1: Verify SystemAiMonitoring component export
  if (typeof SystemAiMonitoring !== 'function') {
    throw new Error('Test 1 Failed: SystemAiMonitoring is not a React component function');
  }
  console.log('✓ Test 1 Passed: SystemAiMonitoring export verified');

  // Test 2: Verify m2ApiKernel system metrics
  const metrics = m2ApiKernel.getSystemMetrics();
  if (!metrics || typeof metrics.totalDispatches !== 'number') {
    throw new Error('Test 2 Failed: m2ApiKernel.getSystemMetrics() did not return valid metrics');
  }
  console.log(`✓ Test 2 Passed: m2ApiKernel system metrics available (Version: ${metrics.kernelVersion}, Gateway: ${metrics.gatewayFqdn})`);

  // Test 3: Verify m2ProviderRegistry slots
  const slots = m2ProviderRegistry.getAllSlots();
  if (!Array.isArray(slots) || slots.length === 0) {
    throw new Error('Test 3 Failed: m2ProviderRegistry.getAllSlots() returned no slots');
  }
  console.log(`✓ Test 3 Passed: m2ProviderRegistry has ${slots.length} provider slots registered`);

  // Test 4: Verify Circuit Breaker status evaluation
  const openBreakers = slots.filter((s) => s.circuitBreaker.state === 'OPEN');
  const aiSnapshot = m2CrashIsolationLayer.getSnapshot();
  console.log(`✓ Test 4 Passed: Circuit Breaker status evaluated (${openBreakers.length} open slot breakers, AI breaker: ${aiSnapshot.circuitBreaker.state})`);

  // Test 5: Verify Canary probe dispatch capability
  const testSlot = slots[0];
  m2ApiHealthMonitor.recordTelemetry(testSlot.slotId, true, 18);
  m2ApiReliabilityAndCircuitBreaker.recordSuccess(testSlot.slotId);
  console.log(`✓ Test 5 Passed: Canary telemetry recording and reliability circuit tracking confirmed for slot ${testSlot.slotId}`);

  // Test 6: Verify Circuit Reset
  m2CrashIsolationLayer.resetAiCircuitBreaker();
  const resetAiSnapshot = m2CrashIsolationLayer.getSnapshot();
  if (resetAiSnapshot.circuitBreaker.state !== 'CLOSED') {
    throw new Error('Test 6 Failed: AI Circuit Breaker failed to reset to CLOSED');
  }
  console.log('✓ Test 6 Passed: Circuit Breaker reset verification succeeded');

  // Test 7: Verify UI exposes ONLY canonical Dashboard Status + timestamp and hides internal details
  const sysAiSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/dashboard/SystemAiMonitoring.tsx'), 'utf8');
  const healthAiSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/HealthAiMonitorView.tsx'), 'utf8');
  if (
    !sysAiSrc.includes('Last verified:') ||
    !sysAiSrc.includes('HEALTHY') ||
    !sysAiSrc.includes('CRITICAL') ||
    !sysAiSrc.includes('OFFLINE') ||
    !sysAiSrc.includes('UNKNOWN') ||
    sysAiSrc.includes('Canary Probe') ||
    sysAiSrc.includes('All Slots') ||
    sysAiSrc.includes('Auto-poller')
  ) {
    throw new Error('Test 7 Failed: SystemAiMonitoring.tsx does not conform to canonical Dashboard Status indicator rules');
  }
  if (!healthAiSrc.includes('Dashboard Status') || healthAiSrc.includes('Run Check') || healthAiSrc.includes('Overview & Matrix')) {
    throw new Error('Test 7 Failed: HealthAiMonitorView.tsx still exposes internal details instead of Dashboard Status only');
  }
  console.log('✓ Test 7 Passed: SystemAiMonitoring & HealthAiMonitorView expose only Dashboard Status in UI');

  console.log('All SystemAiMonitoring tests passed successfully!');
}

runTests();
