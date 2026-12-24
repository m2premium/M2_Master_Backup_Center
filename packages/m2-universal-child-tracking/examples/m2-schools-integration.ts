// packages/m2-universal-child-tracking/examples/m2-schools-integration.ts
// Complete 7-Step Integration Example for M2 Schools (or M2 Hotels / M2 Wallet / M2 Intelligence AI)

import {
  initializeM2Tracking,
  importM2TrackingConfiguration,
  registerChildApp,
  connectToM2Master,
  getM2ConnectionStatus,
  requestTrackingPermission,
  startAuthorizedTracking,
  synchronizeTrackingData,
  revokeM2Authorization,
} from '../index';

export async function runM2SchoolsIntegrationExample(m2MasterGeneratedJson: string) {
  // STEP 1 & 2: Initialize M2-UCTC (duplicate install protected by childAppId)
  const init = initializeM2Tracking({
    childAppId: 'm2-schools',
    appName: 'M2 Schools',
    packageIdentity: 'com.m2.schools.portal',
    platform: 'Web',
    familyScopeId: 'FAM-SCHOOLS-01',
  });

  // STEP 3: Import M2 Master generated JSON configuration (never pasted into URL inputs)
  const imported = importM2TrackingConfiguration(m2MasterGeneratedJson, 'm2-schools');
  if (!imported.success) {
    throw new Error(`Configuration invalid: ${imported.error}`);
  }

  // STEP 4: Register Child App unique identity & mint short-lived credentials
  const reg = await registerChildApp({ appVersion: '2.1.0' }, 'm2-schools');
  if (!reg.success) {
    throw new Error(`Registration failed: ${reg.error}`);
  }

  // STEP 5: Real HTTP connection validation (Tracking remains INACTIVE automatically)
  const conn = await connectToM2Master('m2-schools');
  console.log('Connection status:', conn.connectionStatus, 'Tracking active:', getM2ConnectionStatus('m2-schools').trackingActive);

  // STEP 6: Explicit Guardian Authorization & OS Location Consent
  const perm = await requestTrackingPermission(
    {
      guardianFullName: 'Amina Bello',
      guardianEmail: 'amina.bello@family-m2.example',
      guardianConsentGranted: true,
      osLocationPermission: 'granted',
      foregroundGps: true,
      deviceName: 'M2 Schools Bus Tablet',
    },
    'm2-schools'
  );
  if (!perm.success) {
    throw new Error(`Permission denied: ${perm.error}`);
  }

  // STEP 7: Start Authorized Tracking & Synchronize GPS Telemetry
  await startAuthorizedTracking('m2-schools');
  const syncRes = await synchronizeTrackingData(
    { latitude: 12.0022, longitude: 8.592, city: 'Kano', country: 'Nigeria' },
    'm2-schools'
  );
  console.log('Synced telemetry points:', syncRes.syncedCount);

  return { init, conn, syncRes, revoke: () => revokeM2Authorization('Session closed', 'm2-schools') };
}
