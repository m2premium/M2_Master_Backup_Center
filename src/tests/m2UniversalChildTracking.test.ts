// src/tests/m2UniversalChildTracking.test.ts
// M2-CMD-CHILD-TRACKING-001 — PHASE 9 Comprehensive Validation Suite
// Verifies all 13 required scenarios plus architectural preservation & secret hygiene.

import assert from 'node:assert/strict';
import {
  m2UniversalChildTrackingApiProvider,
  resolveDefaultTrackingApiEndpoint,
} from '../services/m2UniversalChildTrackingApiProvider';
import { m2UniversalChildTrackingEngine } from '../services/m2UniversalChildTrackingEngine';
import {
  m2UniversalChildTrackingConnector,
  UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID,
  UNIVERSAL_CHILD_TRACKING_DISPLAY_NAME,
  detectChildAppClassification,
} from '../services/m2UniversalChildTrackingConnector';
import {
  verifyChildAppAuthorization,
  validateTrackingEndpointSecurity,
} from '../services/m2UniversalChildTrackingSecurity';
import { m2ChildAppBridgeService } from '../services/m2ChildAppBridgeService';
import { m2ChildTrackerService } from '../services/m2ModuleChildTrackerService';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

async function runTests() {
  console.log('=== M2-CMD-CHILD-TRACKING-001 VALIDATION SUITE ===\n');

  // 1. Central Child Tracking API initialization & configuration
  const defaultEndpoint = resolveDefaultTrackingApiEndpoint();
  const initialConfig = m2UniversalChildTrackingApiProvider.getApiConfig();
  assert.ok(defaultEndpoint.includes('/api/m2-child-tracking'), 'Default endpoint must include /api/m2-child-tracking');
  assert.equal(initialConfig.operationalStatus, 'OPERATIONAL', 'Central API must initialize OPERATIONAL');
  assert.equal(initialConfig.requireHttpsTls, true, 'HTTPS/TLS enforcement must default to true');

  const insecureReject = m2UniversalChildTrackingApiProvider.updateApiConfig(
    { activeEndpoint: 'http://unencrypted.external.example/api' },
    'mm.yongcoder@gmail.com',
    'OWNER_ADMIN'
  );
  assert.equal(insecureReject.success, false, 'Non-HTTPS external endpoint must be rejected');

  const validHttpsUpdate = m2UniversalChildTrackingApiProvider.updateApiConfig(
    { activeEndpoint: 'https://tracking-hub.m2-master.example/api/m2-child-tracking' },
    'mm.yongcoder@gmail.com',
    'OWNER_ADMIN'
  );
  assert.equal(validHttpsUpdate.success, true, 'HTTPS central endpoint update must succeed');

  const nonAdminReject = m2UniversalChildTrackingApiProvider.updateApiConfig(
    { activeEndpoint: defaultEndpoint },
    'intruder@example.com',
    'VIEWER'
  );
  assert.equal(nonAdminReject.success, false, 'Non-admin API config mutation must be rejected');

  // Restore default endpoint cleanly
  const restoreRes = m2UniversalChildTrackingApiProvider.updateApiConfig(
    { activeEndpoint: defaultEndpoint },
    'mm.yongcoder@gmail.com',
    'OWNER_ADMIN'
  );
  assert.equal(restoreRes.success, true, 'Restoring default endpoint must succeed');
  console.log('[PASS] 1. Central Child Tracking API initialization, HTTPS/TLS & config management');

  // 2. Child App registration & API connection testing
  const regResult = m2UniversalChildTrackingApiProvider.registerChildApp({
    appName: 'M2 SafeWalk Junior',
    packageIdentity: 'com.m2.child.safewalk',
    platform: 'Android',
    familyScopeId: 'FAM-SAFEWALK-01',
    autoVerifyIdentity: true,
  });
  assert.ok(regResult.app.appRegistrationId.startsWith('M2-CA-'), 'Unique App Registration ID must be issued');
  assert.ok(regResult.accessToken.startsWith('m2at_'), 'Short-lived scoped access token must be issued');
  assert.ok(regResult.refreshToken.startsWith('m2rt_'), 'Rotatable refresh token must be issued');

  const connTest = await m2UniversalChildTrackingApiProvider.testApiConnection({
    endpoint: defaultEndpoint,
    appRegistrationId: regResult.app.appRegistrationId,
    accessToken: regResult.accessToken,
  });
  assert.equal(connTest.success, true, 'API connection test must succeed for valid registered app');
  assert.equal(connTest.credentialValid, true, 'Credential verification must pass during connection test');
  console.log('[PASS] 2. Child App registration & API connection testing');

  // 3, 4, 5, 6. Complete 7-Step Enrollment + Guardian Auth + Device Pairing + Permission Authorization
  const s1 = m2UniversalChildTrackingApiProvider.step1RequestEnrollment({
    appName: 'M2 School Bus Guard',
    packageIdentity: 'com.m2.child.busguard',
    platform: 'Android',
    childDisplayName: 'Hauwa Sani',
    familyScopeId: 'FAM-BUS-99',
  });
  assert.equal(s1.enrollment.currentStep, 1, 'Step 1 status should be recorded');
  assert.equal(s1.app.identityVerified, false, 'Newly requested app must not be pre-verified until Step 2');

  // Verify unverified app is rejected prior to Step 2
  const preVerifyGpsReject = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: s1.app.appRegistrationId,
    deviceId: 'ANY',
    accessToken: s1.accessToken,
    latitude: 12.0,
    longitude: 8.5,
    osPermissionState: 'granted',
  });
  assert.equal(preVerifyGpsReject.success, false, 'Unverified app must be rejected prior to Step 2');
  assert.equal(preVerifyGpsReject.reasonCode, 'UNVERIFIED_CHILD_APP');

  const s2 = m2UniversalChildTrackingApiProvider.step2VerifyApplicationIdentity(s1.enrollment.enrollmentId);
  assert.equal(s2.success, true);
  assert.equal(s2.enrollment?.currentStep, 2);

  // Reject guardian without MFA
  const s3Bad = m2UniversalChildTrackingApiProvider.step3AuthenticateGuardian(s1.enrollment.enrollmentId, {
    fullName: 'Unverified Guardian',
    email: 'no-mfa@example.com',
    mfaVerified: false,
  });
  assert.equal(s3Bad.success, false, 'Guardian without MFA verification must be rejected');

  const s3 = m2UniversalChildTrackingApiProvider.step3AuthenticateGuardian(s1.enrollment.enrollmentId, {
    fullName: 'Sani Abdullahi',
    email: 'sani.abdullahi@family-m2.example',
    role: 'PARENT',
    mfaVerified: true,
  });
  assert.equal(s3.success, true);
  assert.equal(s3.enrollment?.currentStep, 3);
  assert.ok(s3.guardian?.guardianId);

  const s4 = m2UniversalChildTrackingApiProvider.step4IssueEnrollmentRecord(s1.enrollment.enrollmentId);
  assert.equal(s4.success, true);
  assert.equal(s4.enrollment?.currentStep, 4);

  const s5 = m2UniversalChildTrackingApiProvider.step5PairDevice(s1.enrollment.enrollmentId, {
    deviceName: 'Redmi Note 13 (Hauwa)',
    platform: 'Android',
    osVersion: 'Android 14',
  });
  assert.equal(s5.success, true);
  assert.equal(s5.enrollment?.currentStep, 5);
  assert.ok(s5.device?.deviceId);

  // Step 6 with denied OS permission disables background location strictly
  const s6DeniedOs = m2UniversalChildTrackingApiProvider.step6ApproveTrackingPermissions(
    s1.enrollment.enrollmentId,
    s3.guardian!.guardianId,
    {
      foregroundGps: true,
      backgroundLocation: true,
      osLocationPermission: 'denied',
    }
  );
  assert.equal(s6DeniedOs.success, true);
  assert.equal(
    s6DeniedOs.device?.permissions.backgroundLocation,
    false,
    'Background location must remain false when OS location permission is denied'
  );

  // Now approve with granted OS permission
  const s6 = m2UniversalChildTrackingApiProvider.step6ApproveTrackingPermissions(
    s1.enrollment.enrollmentId,
    s3.guardian!.guardianId,
    {
      foregroundGps: true,
      backgroundLocation: true,
      osLocationPermission: 'granted',
      onlineStatusTelemetry: true,
      lastSeenTelemetry: true,
    }
  );
  assert.equal(s6.success, true);
  assert.equal(s6.device?.permissions.backgroundLocation, true);

  const s7 = m2UniversalChildTrackingApiProvider.step7ActivateTrackingConnection(s1.enrollment.enrollmentId);
  assert.equal(s7.success, true);
  assert.equal(s7.enrollment?.status, 'STEP_7_ACTIVE');
  assert.equal(s7.device?.trackingActive, true);
  console.log('[PASS] 3-6. Full 7-Step Enrollment, Guardian MFA Auth, Device Pairing & OS/Parent Permission Controls');

  // 7 & 8. GPS telemetry synchronization, Last Known Location, Online/Offline Status, Last Seen, Dashboard Updates
  const enrolledDeviceId = s7.device!.deviceId;
  const enrolledAppId = s1.app.appRegistrationId;
  const liveToken = m2UniversalChildTrackingApiProvider.getEphemeralAccessTokenForApp(enrolledAppId)!;

  // Reject GPS push when OS permission reported denied
  const osDeniedPush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: enrolledDeviceId,
    accessToken: liveToken,
    latitude: 12.0155,
    longitude: 8.5322,
    osPermissionState: 'denied',
  });
  assert.equal(osDeniedPush.success, false);
  assert.equal(osDeniedPush.reasonCode, 'OS_LOCATION_PERMISSION_REQUIRED');

  const gpsPush1 = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: enrolledDeviceId,
    accessToken: liveToken,
    latitude: 12.0155,
    longitude: 8.5322,
    accuracyMeters: 5.2,
    city: 'Kano',
    country: 'Nigeria',
    captureMode: 'BACKGROUND_GPS',
    osPermissionState: 'granted',
    batteryPct: 89,
  });
  assert.equal(gpsPush1.success, true, 'Permitted BACKGROUND_GPS update must succeed');
  assert.equal(gpsPush1.location?.latitude, 12.0155);

  const statusUpdate = m2UniversalChildTrackingEngine.setDeviceOnlineStatus(
    enrolledDeviceId,
    enrolledAppId,
    liveToken,
    'STANDBY'
  );
  assert.equal(statusUpdate.success, true);
  assert.equal(statusUpdate.device?.onlineStatus, 'STANDBY');

  const syncRes = m2UniversalChildTrackingEngine.synchronizeDeviceTracking(
    enrolledDeviceId,
    enrolledAppId,
    liveToken,
    { latencyMs: 14, signalStrengthPct: 95 }
  );
  assert.equal(syncRes.success, true);
  assert.ok(syncRes.syncedAt);

  const historyOk = m2UniversalChildTrackingEngine.getTrackingHistoryForAuthorizedActor({
    deviceId: enrolledDeviceId,
    actorRole: 'PARENT',
    guardianId: s3.guardian!.guardianId,
  });
  assert.equal(historyOk.allowed, true);
  assert.equal(historyOk.lastKnownLocation?.latitude, 12.0155);
  assert.ok((historyOk.history?.length || 0) >= 1);

  const infraSnapshot = m2UniversalChildTrackingApiProvider.getSnapshot();
  assert.ok(infraSnapshot.registeredApps.some((a) => a.appRegistrationId === enrolledAppId));
  assert.ok(infraSnapshot.activityLogs.length > 0);
  assert.ok(infraSnapshot.auditLogs.length > 0);
  console.log('[PASS] 7-8. GPS telemetry sync, Last Known Location, Online/Offline status & Dashboard state');

  // 9. Unauthorized access rejection
  const badTokenPush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: enrolledDeviceId,
    accessToken: 'forged_token_xyz',
    latitude: 12.1,
    longitude: 8.6,
    osPermissionState: 'granted',
  });
  assert.equal(badTokenPush.success, false);
  assert.equal(badTokenPush.reasonCode, 'INVALID_ACCESS_TOKEN');

  const unregisteredPush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: 'M2-CA-FAKE-999',
    deviceId: enrolledDeviceId,
    accessToken: 'fake',
    latitude: 12.1,
    longitude: 8.6,
    osPermissionState: 'granted',
  });
  assert.equal(unregisteredPush.success, false);
  assert.equal(unregisteredPush.reasonCode, 'UNREGISTERED_CHILD_APP');

  // Verify expired token rejection
  const enrolledAppRecord = m2UniversalChildTrackingApiProvider
    .getSnapshot()
    .registeredApps.find((a) => a.appRegistrationId === enrolledAppId);
  const expiredCheck = verifyChildAppAuthorization(
    enrolledAppRecord,
    liveToken,
    Date.now() + 2 * 3600 * 1000 // +2 hours beyond 15m TTL
  );
  assert.equal(expiredCheck.authorized, false);
  assert.equal(expiredCheck.reasonCode, 'ACCESS_TOKEN_EXPIRED');
  console.log('[PASS] 9. Unauthorized, forged, unregistered & expired token rejection');

  // 10. Cross-family & cross-child access prevention
  const crossFamilyHistory = m2UniversalChildTrackingEngine.getTrackingHistoryForAuthorizedActor({
    deviceId: 'DEV-CT-9001', // Family FAM-NORTH-01
    actorRole: 'PARENT',
    guardianId: s3.guardian!.guardianId, // Family FAM-BUS-99
  });
  assert.equal(crossFamilyHistory.allowed, false, 'Guardian from Family B must NOT view Child/Device from Family A');
  assert.equal(crossFamilyHistory.reasonCode, 'CROSS_FAMILY_ACCESS_DENIED');

  // Cross-app push attempt (App A trying to update Device belonging to FAM-NORTH-01)
  const crossAppPush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: 'DEV-CT-9001',
    accessToken: liveToken,
    latitude: 9.0,
    longitude: 7.0,
    osPermissionState: 'granted',
  });
  assert.equal(crossAppPush.success, false);
  assert.equal(crossAppPush.reasonCode, 'CROSS_APP_ACCESS_DENIED');
  console.log('[PASS] 10. Cross-family & cross-child access isolation enforced');

  // 11. Token rotation & Credential revocation
  const currentRefresh = m2UniversalChildTrackingApiProvider.getEphemeralRefreshTokenForApp(enrolledAppId)!;
  const rotated = m2UniversalChildTrackingApiProvider.rotateAppCredentials(enrolledAppId, {
    presentedRefreshToken: currentRefresh,
    actorRole: 'CHILD_APP',
  });
  assert.equal(rotated.success, true);
  assert.notEqual(rotated.accessToken, liveToken, 'Rotated access token must differ from previous token');

  // Old access token must fail immediately after rotation
  const oldTokenPush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: enrolledDeviceId,
    accessToken: liveToken,
    latitude: 12.02,
    longitude: 8.54,
    osPermissionState: 'granted',
  });
  assert.equal(oldTokenPush.success, false, 'Old access token must fail immediately after rotation');

  // New rotated token succeeds
  const rotatedTokenPush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: enrolledDeviceId,
    accessToken: rotated.accessToken!,
    latitude: 12.02,
    longitude: 8.54,
    osPermissionState: 'granted',
  });
  assert.equal(rotatedTokenPush.success, true, 'New rotated access token must succeed');

  // Revoke credentials
  const revokeRes = m2UniversalChildTrackingApiProvider.revokeChildAppCredentials(
    enrolledAppId,
    'mm.yongcoder@gmail.com',
    'Phase 9 Revocation Test'
  );
  assert.equal(revokeRes.success, true);

  const postRevokePush = m2UniversalChildTrackingEngine.recordGpsLocationUpdate({
    appRegistrationId: enrolledAppId,
    deviceId: enrolledDeviceId,
    accessToken: rotated.accessToken!,
    latitude: 12.03,
    longitude: 8.55,
    osPermissionState: 'granted',
  });
  assert.equal(postRevokePush.success, false, 'Revoked Child App must be rejected immediately');
  assert.equal(postRevokePush.reasonCode, 'CREDENTIAL_REVOKED');
  console.log('[PASS] 11. Refresh token rotation & immediate credential revocation');

  // 12. Future Child App integration & Secret Hygiene (Zero master secrets in Child App code)
  assert.equal(detectChildAppClassification({ name: 'M2 Kids Safety Companion', platform: 'Android' }), 'CHILD_APP');
  assert.equal(detectChildAppClassification({ name: 'Enterprise Ledger Engine', platform: 'Linux' }), 'STANDARD_APP');

  const createdChildApp = m2ChildAppBridgeService.createProject(
    'M2 KidGuard Companion',
    'Android',
    'Smart family safety & child app companion',
    'Manhajar tsaron iyali ta M2',
    {
      classification: 'CHILD_APP',
      includeChildTracking: true,
    }
  );
  assert.equal(createdChildApp.childTrackingIntegration?.enabled, true);
  assert.equal(createdChildApp.childTrackingIntegration?.connectorId, UNIVERSAL_CHILD_TRACKING_CONNECTOR_ID);
  assert.equal(createdChildApp.childTrackingIntegration?.displayName, UNIVERSAL_CHILD_TRACKING_DISPLAY_NAME);
  assert.ok(createdChildApp.childTrackingIntegration?.appRegistrationId?.startsWith('M2-CA-'));
  assert.equal(createdChildApp.childTrackingIntegration?.connectionValidated, true);

  const connectorFile = createdChildApp.files.find(
    (f) => f.path === 'src/integrations/m2UniversalChildTrackingConnector.ts'
  );
  assert.ok(connectorFile, 'Generated Child App must automatically include m2UniversalChildTrackingConnector.ts');
  assert.ok(
    !connectorFile!.content.includes('MASTER_SECRET') &&
      !connectorFile!.content.includes('PRIVATE_KEY') &&
      !connectorFile!.content.includes('m2rt_'),
    'CRITICAL: Generated Child App source code must NEVER contain master API secrets or private refresh tokens'
  );

  // Admin disable opt-out check
  const disabledChildApp = m2UniversalChildTrackingConnector.prepareFutureChildAppIntegration({
    appName: 'Internal Standalone Audit Tool',
    explicitClassification: 'CHILD_APP',
    enabledByAdmin: false,
  });
  assert.equal(disabledChildApp.enabled, false);
  assert.equal(disabledChildApp.appRegistrationId, null);

  // Endpoint validator check
  const tlsCheck = validateTrackingEndpointSecurity('https://api.m2-master.dev/api/m2-child-tracking', true);
  assert.equal(tlsCheck.valid, true);
  assert.equal(tlsCheck.tlsVerified, true);
  console.log('[PASS] 12. Future Child App auto-integration & Zero-Master-Secret source hygiene');

  // 13. Regression check: Existing M2 Child Tracker & Module Registry integrity (No duplicate modules)
  const cmdBlockResult = await m2ChildTrackerService.receiveAndExecuteFatherCommand({
    messageId: 'TEST-CMD-DEL',
    correlationId: 'CORR-TEST-01',
    targetChildRegNumber: 1850,
    commandType: 'DELETE',
    issuedAt: new Date().toISOString(),
    senderAuthority: 'M2-FATHER-CORE-7712-PROD',
    signature: 'HMAC_SHA256_VERIFIED_SIGNATURE',
    payload: {},
  });
  assert.equal(cmdBlockResult.status, 'REJECTED_PROHIBITED');

  const allModules = m2AuthoritativeModuleRegistryService.getAllModules();
  const childTrackerMatches = allModules.filter((m) => m.id === 'MODULE-012' || m.name === 'Child Tracker');
  assert.equal(childTrackerMatches.length, 1, 'Authoritative module registry must keep exactly ONE MODULE-012 Child Tracker (no duplicates)');

  // Verify retention deletion policy
  const retentionCheck = m2UniversalChildTrackingApiProvider.applyRetentionAndDeletionPolicy({
    deleteDeviceId: enrolledDeviceId,
    actorEmail: 'mm.yongcoder@gmail.com',
  });
  assert.ok(retentionCheck.purgedLocationsCount >= 1);
  console.log('[PASS] 13. Existing M2 Child Tracker preservation, MODULE-012 integrity & data retention policy');

  console.log('\nALL 13 M2-CMD-CHILD-TRACKING-001 VALIDATION CHECKS PASSED!');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('TEST FAILURE:', err);
    process.exit(1);
  });
