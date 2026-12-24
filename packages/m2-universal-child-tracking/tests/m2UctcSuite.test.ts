// packages/m2-universal-child-tracking/tests/m2UctcSuite.test.ts
// Portable unit self-test verifying core M2-UCTC v1.0.0 contract guarantees.

import assert from 'node:assert/strict';
import {
  MemoryStorageAdapter,
  checkM2ContractCompatibility,
  containsForbiddenMasterSecret,
  initializeM2Tracking,
  importM2TrackingConfiguration,
  resetM2TrackingInstancesForTests,
  validateStrictEndpointUrl,
} from '../index';

export function runPortablePackageSelfTest() {
  resetM2TrackingInstancesForTests();
  const storage = new MemoryStorageAdapter();

  const init1 = initializeM2Tracking({
    childAppId: 'm2-schools-self-test',
    appName: 'M2 Schools',
    packageIdentity: 'com.m2.schools.selftest',
    storageAdapter: storage,
  });
  assert.equal(init1.success, true);
  assert.equal(init1.alreadyInstalled, false);

  // Duplicate installation guard
  const initDup = initializeM2Tracking({
    childAppId: 'm2-schools-self-test',
    appName: 'M2 Schools',
    packageIdentity: 'com.m2.schools.selftest',
    storageAdapter: storage,
  });
  assert.equal(initDup.success, false);
  assert.equal(initDup.alreadyInstalled, true);

  // JSON-in-URL rejection
  const jsonUrlReject = importM2TrackingConfiguration(
    { apiUrl: '{"apiIdentifier":"M2-API-1","baseUrl":"https://api.example.com"}' },
    'm2-schools-self-test'
  );
  assert.equal(jsonUrlReject.success, false);
  assert.equal(jsonUrlReject.state.connectionStatus, 'INVALID CONFIGURATION');

  // Strict URL check + Contract check + Secret hygiene
  assert.equal(validateStrictEndpointUrl('ftp://invalid.example').valid, false);
  assert.equal(checkM2ContractCompatibility({ apiVersion: '4.0.0-M2FT', apiIdentifier: 'M2-FATHER-TRACKING-API' }).compatible, true);
  assert.equal(containsForbiddenMasterSecret('clean public connector'), false);

  resetM2TrackingInstancesForTests();
}
