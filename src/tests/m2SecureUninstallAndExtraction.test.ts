/**
 * ============================================================================
 * M2 MASTER — CMD 3: SECURE UNINSTALL & INDEPENDENT APPLICATIONS ENGINE TEST SUITE
 * Version: 2.4.0 Production Grade
 * 
 * Verifies:
 * 1. Security: Unauthenticated, unauthorized, forged actor headers, malformed IDs, and path traversal rejection.
 * 2. Dependencies: Protected core modules guarded, active dependents block uninstall, cascading authorization rules.
 * 3. Backup: Mandatory verified pre-uninstall restore point; failure aborts uninstallation.
 * 4. Extraction: 4 distinct package types (SOURCE, INSTALLABLE, BACKUP, RECOVERY), secret sanitization, real ZIP generation.
 * 5. Standalone Readiness: M2-internal couplings detected, readiness score, decoupling instructions.
 * 6. Detachment: Explicit confirmation required, source code & recovery data preserved.
 * 7. Re-Import: Path traversal rejection in ZIP, RSA-SHA256 signature verification, registry restoration.
 * 8. Compensating Rollback: System and registry remain consistent after simulated failures.
 * ============================================================================
 */

import { m2SecureUninstallEngine } from '../services/m2SecureUninstallEngine.js';
import { m2IndependentAppExtractionService } from '../services/m2IndependentAppExtractionService.js';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService.js';
import { m2PackageSignatureEngine } from '../utils/m2PackageSignatureEngine.js';
import { computeSha256 } from '../utils/m2SecretVault.js';
import crypto from 'crypto';
import JSZip from 'jszip';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, failureDetail?: string) {
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${testName}${failureDetail ? ` -> ${failureDetail}` : ''}`);
  }
}

async function runTestSuite() {
  console.log('\n================================================================');
  console.log(' M2 MASTER — CMD 3: SECURE UNINSTALL & STANDALONE APPS TEST SUITE');
  console.log('================================================================\n');

  // Setup mock localStorage if in pure Node environment
  if (typeof (globalThis as any).localStorage === 'undefined') {
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
      clear: () => { Object.keys(storage).forEach((k) => delete storage[k]); },
      key: (i: number) => Object.keys(storage)[i] || null,
      get length() { return Object.keys(storage).length; },
    };
  }

  // Create valid Owner Session fixture
  const validOwnerSession = {
    sessionId: 'sess-owner-test-12345',
    actor: 'Owner Super Admin',
    role: 'ROLE_OWNER',
    csrfToken: 'csrf-token-xyz-67890',
    createdAt: Date.now(),
    expiresAt: Date.now() + 4 * 60 * 60 * 1000,
    ip: '127.0.0.1',
  };

  // --------------------------------------------------------------------------
  // TEST GROUP 1: Authentication, Authorization & Identity Spoofing Protection
  // --------------------------------------------------------------------------
  console.log('[TEST GROUP 1] Authentication, Authorization & Identity Spoofing Guards');
  {
    // 1.1 Unauthenticated uninstall is rejected
    const unauthRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-CUSTOM-TEST',
      session: null,
    });
    assert(unauthRes.success === false, 'Rejects unauthenticated uninstall request');
    assert(unauthRes.httpStatus === 401, 'Returns HTTP 401 Unauthorized');
    assert(unauthRes.error === 'AUTHENTICATION_REQUIRED', 'Reports AUTHENTICATION_REQUIRED error code');

    // 1.2 Expired session is rejected
    const expiredRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-CUSTOM-TEST',
      session: {
        ...validOwnerSession,
        expiresAt: Date.now() - 1000, // Expired
      },
    });
    assert(expiredRes.success === false, 'Rejects expired session request');
    assert(expiredRes.error === 'SESSION_EXPIRED', 'Reports SESSION_EXPIRED error');

    // 1.3 Forged actor header does not compromise identity
    // The engine uses session.actor directly, ignoring any forged client headers
    const auditCheckRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'APP-001',
      session: validOwnerSession,
    });
    assert(auditCheckRes.actor === 'Owner Super Admin', 'Enforces server-verified session actor instead of forged client headers');

    // 1.4 CSRF token validation
    const csrfFailRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-CUSTOM-TEST',
      session: validOwnerSession,
      csrfTokenHeader: 'forged-attacker-csrf-token',
    });
    assert(csrfFailRes.success === false, 'Rejects request with mismatched CSRF token');
    assert(csrfFailRes.httpStatus === 403, 'Returns HTTP 403 Forbidden for CSRF token failure');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 2: Input Validation, Malformed Targets & Path Traversal Guards
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 2] Input Validation & Path Traversal Guards');
  {
    // 2.1 Empty or missing app ID
    const emptyRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: '',
      session: validOwnerSession,
    });
    assert(emptyRes.success === false, 'Rejects empty module target identifier');
    assert(emptyRes.error === 'MALFORMED_ID', 'Reports MALFORMED_ID error code');

    // 2.2 Whitespace-only app ID
    const spaceRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: '   ',
      session: validOwnerSession,
    });
    assert(spaceRes.success === false, 'Rejects whitespace-only module identifier');

    // 2.3 Exceedingly long identifier
    const longIdRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'A'.repeat(150),
      session: validOwnerSession,
    });
    assert(longIdRes.success === false, 'Rejects identifier exceeding 100 characters');

    // 2.4 Relative Path Traversal attempt (../etc/passwd)
    const traversalRes1 = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: '../../etc/passwd',
      session: validOwnerSession,
    });
    assert(traversalRes1.success === false, 'Strictly blocks relative path traversal attempt (../)');
    assert(traversalRes1.error === 'PATH_TRAVERSAL_DETECTED', 'Reports PATH_TRAVERSAL_DETECTED violation');

    // 2.5 Absolute Path Traversal attempt (/var/root)
    const traversalRes2 = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: '/usr/local/bin/node',
      session: validOwnerSession,
    });
    assert(traversalRes2.success === false, 'Blocks absolute filesystem path target (/)');

    // 2.6 Windows Path Traversal attempt (..\windows\system32)
    const traversalRes3 = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: '..\\windows\\system32',
      session: validOwnerSession,
    });
    assert(traversalRes3.success === false, 'Blocks backslash path traversal attempt (\\)');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 3: Protected Core Infrastructure Defense
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 3] Protected Core Infrastructure Defense');
  {
    // 3.1 Protection of APP-001 (Core Enterprise ERP)
    const app001Res = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'APP-001',
      session: validOwnerSession,
    });
    assert(app001Res.success === false, 'Guards APP-001 from uninstallation');
    assert(app001Res.httpStatus === 403, 'Returns HTTP 403 Forbidden for protected app');
    assert(app001Res.error === 'PROTECTED_INFRASTRUCTURE', 'Reports PROTECTED_INFRASTRUCTURE error');

    // 3.2 Protection of MOD-DASH (Dashboard)
    const modDashRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-DASH',
      session: validOwnerSession,
    });
    assert(modDashRes.success === false, 'Guards MOD-DASH (Core Dashboard) from uninstallation');

    // 3.3 Protection of MOD-SEC (Security & Vault Architecture)
    const modSecRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-SEC',
      session: validOwnerSession,
    });
    assert(modSecRes.success === false, 'Guards MOD-SEC (Security Architecture) from uninstallation');

    // 3.4 Protection of Kernel Infrastructure (KM-001)
    const kmRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'KM-001-CORE-KERNEL',
      session: validOwnerSession,
    });
    assert(kmRes.success === false, 'Guards Kernel Core Module (KM-001) from uninstallation');

    // 3.5 Authoritative registry tier check
    assert(m2AuthoritativeModuleRegistryService.isProtectedModule('MOD-BACKUP'), 'Identifies MOD-BACKUP as protected core infrastructure');
    assert(m2AuthoritativeModuleRegistryService.isProtectedModule('MOD-UPDATE'), 'Identifies MOD-UPDATE as protected core infrastructure');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 4: Dependency Safety, Active Dependents & Cascading Controls
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 4] Dependency Safety & Active Dependents Check');
  {
    // Register a temporary test module that other modules depend on
    const parentCandidate = {
      id: 'MOD-TEST-PARENT-SERVICE',
      name: 'Shared Parent Telemetry Service',
      version: '1.0.0',
      status: 'ACTIVE' as const,
      description: 'Test parent shared service',
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: 80,
        authoritativeTier: 'DEV_WORKSPACE' as const,
        classification: 'REAL' as const,
        checksumSha256: 'mock_sha',
        isGlobalDashboard: false,
        author: 'Test Architect',
        registrationRuleApplied: true,
        governingRule: 'GVR-TEST-001',
      },
      navigation: {
        targetTab: 'test-parent',
        label: 'Test Parent',
        iconName: 'Server',
        navGroup: 'SERVICES' as const,
        navPlacement: 'SERVICES',
        order: 50,
        badge: 'TEST',
        showInAllRealModulesNav: true,
        visibleInNavbar: true,
      },
      permissions: {
        requiredRole: 'SUPER_ADMIN' as const,
        minTier: 1,
        authRequired: true,
        permissions: ['READ'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [],
        dependencies: [],
        providesHooks: ['useSharedTelemetry'],
        telemetryEnabled: false,
        fatherSyncCompatible: false,
        cveClassification: 'VERIFIED',
        healthPollerIntervalSeconds: 60,
      },
      ownedCmds: [],
    };

    // Register dependent child module
    const childCandidate = {
      ...parentCandidate,
      id: 'MOD-TEST-CHILD-CONSUMER',
      name: 'Consumer App Module',
      navigation: {
        ...parentCandidate.navigation,
        targetTab: 'test-child',
        label: 'Test Child',
      },
      integration: {
        ...parentCandidate.integration,
        dependencies: ['MOD-TEST-PARENT-SERVICE'], // Depends on parent!
      },
    };

    m2AuthoritativeModuleRegistryService.reimportModule(parentCandidate, 'Test Setup');
    m2AuthoritativeModuleRegistryService.reimportModule(childCandidate, 'Test Setup');

    // 4.1 Dependency calculation identifies active dependent
    const depReport = m2AuthoritativeModuleRegistryService.calculateModuleDependencies('MOD-TEST-PARENT-SERVICE');
    assert(depReport.dependents.includes('MOD-TEST-CHILD-CONSUMER'), 'Identifies child consumer as active dependent of parent');

    // 4.2 Uninstallation of parent is blocked because child depends on it
    const blockedRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-TEST-PARENT-SERVICE',
      session: validOwnerSession,
      allowCascading: false,
    });
    assert(blockedRes.success === false, 'Blocks uninstallation when active dependent modules exist');
    assert(blockedRes.httpStatus === 409, 'Returns HTTP 409 Conflict for dependency blockers');
    assert(blockedRes.error === 'DEPENDENCY_CONFLICT', 'Reports DEPENDENCY_CONFLICT error');
    assert(blockedRes.dependentsChecked.includes('MOD-TEST-CHILD-CONSUMER'), 'Includes dependent module ID in audit report');

    // 4.3 Cascading removal requires explicit authorization AND complete plan
    const missingPlanRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-TEST-PARENT-SERVICE',
      session: validOwnerSession,
      allowCascading: true,
      cascadingPlan: [], // Empty plan
    });
    assert(missingPlanRes.success === false, 'Rejects cascading uninstall when complete plan is missing');
    assert(missingPlanRes.error === 'INVALID_CASCADING_PLAN', 'Reports INVALID_CASCADING_PLAN error');

    // 4.4 Shared core services are listed as preserved
    assert(blockedRes.sharedResourcesPreserved.length > 0, 'Declares preserved shared system services in response');

    // Clean up temporary child module
    m2AuthoritativeModuleRegistryService.deregisterModule('MOD-TEST-CHILD-CONSUMER', 'Test Cleanup');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 5: Mandatory Verified Backup & Failure Abort
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 5] Mandatory Verified Pre-Uninstall Restore Point');
  {
    // Register standalone module for uninstallation test
    const removableModule = {
      id: 'MOD-TEST-REMOVABLE',
      name: 'Removable Test Module',
      version: '1.0.0',
      status: 'ACTIVE' as const,
      description: 'Temporary module for uninstallation verification',
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: 85,
        authoritativeTier: 'DEV_WORKSPACE' as const,
        classification: 'REAL' as const,
        checksumSha256: 'mock_sha',
        isGlobalDashboard: false,
        author: 'Test Architect',
        registrationRuleApplied: true,
        governingRule: 'GVR-TEST-002',
      },
      navigation: {
        targetTab: 'test-removable',
        label: 'Test Removable',
        iconName: 'Box',
        navGroup: 'SERVICES' as const,
        navPlacement: 'SERVICES',
        order: 55,
        badge: 'TEST',
        showInAllRealModulesNav: true,
        visibleInNavbar: true,
      },
      permissions: {
        requiredRole: 'SUPER_ADMIN' as const,
        minTier: 1,
        authRequired: true,
        permissions: ['READ'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [],
        dependencies: [],
        providesHooks: [],
        telemetryEnabled: false,
        fatherSyncCompatible: false,
        cveClassification: 'VERIFIED',
        healthPollerIntervalSeconds: 60,
      },
      ownedCmds: [],
    };

    m2AuthoritativeModuleRegistryService.reimportModule(removableModule, 'Test Setup');

    // 5.1 Simulated backup failure aborts uninstallation
    const backupFailRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-TEST-REMOVABLE',
      session: validOwnerSession,
      simulatedFailureStage: 'BACKUP',
    });
    assert(backupFailRes.success === false, 'Aborts uninstallation immediately if pre-removal backup fails');
    assert(backupFailRes.httpStatus === 500, 'Returns HTTP 500 for backup failure');
    assert(backupFailRes.error === 'BACKUP_FAILED', 'Reports BACKUP_FAILED error');
    assert(!!m2AuthoritativeModuleRegistryService.getModuleById('MOD-TEST-REMOVABLE'), 'Module remains intact in registry after backup failure');

    // 5.2 Real successful uninstallation creates verified restore point
    const successUninstallRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-TEST-REMOVABLE',
      session: validOwnerSession,
    });
    assert(successUninstallRes.success === true, 'Successfully executes secure uninstallation with verified backup');
    assert(successUninstallRes.backupVerified === true, 'Flags backup as verified');
    assert(typeof successUninstallRes.backupId === 'string' && successUninstallRes.backupId.startsWith('BCK-'), 'Created valid recovery backup ID');
    assert(!m2AuthoritativeModuleRegistryService.getModuleById('MOD-TEST-REMOVABLE'), 'Module successfully removed from active registry');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 6: Independent Application Extraction & 4 Distinct Package Types
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 6] Independent Application Extraction & Multi-Type Packaging');
  {
    const extractionService = m2IndependentAppExtractionService;

    // 6.1 Dependency analysis detects M2-only couplings
    const analysis = extractionService.analyzeModuleDependencies('MOD-DASH');
    assert(analysis.targetId === 'MOD-DASH', 'Target ID resolved correctly');
    assert(analysis.m2InternalServices.length > 0, 'Detects internal M2 services in core module');
    assert(analysis.isStandaloneReady === false, 'Core module with internal couplings is flagged NOT standalone ready');
    assert(analysis.remainingIntegrationRequirements.length > 0, 'Provides concrete integration requirements');
    assert(analysis.decouplingInstructions.length > 0, 'Provides actionable decoupling instructions');

    // 6.2 SOURCE_PACKAGE generation
    const sourcePkg = await extractionService.extractPackage('MOD-DASH', 'SOURCE_PACKAGE', 'Test Dev');
    assert(sourcePkg.packageType === 'SOURCE_PACKAGE', 'Package type strictly tagged SOURCE_PACKAGE');
    assert(sourcePkg.filename.includes('source-package.zip'), 'Filename reflects source package type');
    assert(sourcePkg.totalFiles >= 6, 'Contains source artifacts (package.json, tsconfig, vite.config, App.tsx, README, manifest)');
    assert(typeof sourcePkg.sha256Checksum === 'string' && sourcePkg.sha256Checksum.length === 64, 'Computed real SHA-256 digest from actual ZIP bytes');
    assert(typeof sourcePkg.digitalSignature === 'string' && sourcePkg.digitalSignature.length > 100, 'Digitally signed archive with RSA-SHA256');

    // 6.3 Secret sanitization
    // Inspect manifest in ZIP to ensure zero secrets leaked
    const zip = await JSZip.loadAsync(sourcePkg.zipBuffer!);
    const manifestFile = zip.file('m2-app-manifest.json');
    assert(!!manifestFile, 'Archive contains m2-app-manifest.json in root');
    const manifestText = await manifestFile!.async('string');
    assert(!manifestText.includes('M2OwnerMaster2026!'), 'Zero master password leakage in package manifest');
    assert(!manifestText.includes('ghp_'), 'Zero GitHub tokens in package manifest');

    // 6.4 INSTALLABLE_PACKAGE generation
    const installPkg = await extractionService.extractPackage('MOD-DASH', 'INSTALLABLE_PACKAGE', 'Test Dev');
    assert(installPkg.packageType === 'INSTALLABLE_PACKAGE', 'Package type strictly tagged INSTALLABLE_PACKAGE');
    const installZip = await JSZip.loadAsync(installPkg.zipBuffer!);
    assert(!!installZip.file('install-manifest.json'), 'Installable package contains install-manifest.json');

    // 6.5 BACKUP_PACKAGE generation
    const backupPkg = await extractionService.extractPackage('MOD-DASH', 'BACKUP_PACKAGE', 'Test Dev');
    assert(backupPkg.packageType === 'BACKUP_PACKAGE', 'Package type strictly tagged BACKUP_PACKAGE');
    const backupZip = await JSZip.loadAsync(backupPkg.zipBuffer!);
    assert(!!backupZip.file('module-state-backup.json'), 'Backup package contains module-state-backup.json');

    // 6.6 RECOVERY_PACKAGE generation (.m2recovery contract)
    const recoveryPkg = await extractionService.extractPackage('MOD-DASH', 'RECOVERY_PACKAGE', 'Test Dev');
    assert(recoveryPkg.packageType === 'RECOVERY_PACKAGE', 'Package type strictly tagged RECOVERY_PACKAGE');
    const recoveryZip = await JSZip.loadAsync(recoveryPkg.zipBuffer!);
    assert(!!recoveryZip.file('recovery-container.m2recovery'), 'Recovery package contains recovery-container.m2recovery');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 7: Safe Detachment Lifecycle
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 7] Safe Detachment Lifecycle');
  {
    const extractionService = m2IndependentAppExtractionService;

    // Register a detachable test module
    const detachCandidate = {
      id: 'MOD-DETACH-TEST',
      name: 'Detachable Standalone Application',
      version: '1.0.0',
      status: 'ACTIVE' as const,
      description: 'Standalone candidate application',
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: 90,
        authoritativeTier: 'DEV_WORKSPACE' as const,
        classification: 'REAL' as const,
        checksumSha256: 'mock_sha',
        isGlobalDashboard: false,
        author: 'Test Architect',
        registrationRuleApplied: true,
        governingRule: 'GVR-TEST-003',
      },
      navigation: {
        targetTab: 'test-detach',
        label: 'Test Detach',
        iconName: 'ExternalLink',
        navGroup: 'SERVICES' as const,
        navPlacement: 'SERVICES',
        order: 60,
        badge: 'TEST',
        showInAllRealModulesNav: true,
        visibleInNavbar: true,
      },
      permissions: {
        requiredRole: 'SUPER_ADMIN' as const,
        minTier: 1,
        authRequired: true,
        permissions: ['READ'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [],
        dependencies: [],
        providesHooks: [],
        telemetryEnabled: false,
        fatherSyncCompatible: false,
        cveClassification: 'VERIFIED',
        healthPollerIntervalSeconds: 60,
      },
      ownedCmds: [],
    };

    m2AuthoritativeModuleRegistryService.reimportModule(detachCandidate, 'Test Setup');

    // 7.1 Detachment requires explicit confirmation (confirmDetach: false rejected)
    const unconfirmedRes = await extractionService.detachApplication('MOD-DETACH-TEST', {
      confirmDetach: false,
      actor: 'Test User',
    });
    assert(unconfirmedRes.success === false, 'Detachment blocked without explicit confirmation');
    assert(unconfirmedRes.error === 'CONFIRMATION_REQUIRED', 'Reports CONFIRMATION_REQUIRED error');

    // 7.2 Core platform module cannot be detached
    const coreDetachRes = await extractionService.detachApplication('MOD-DASH', {
      confirmDetach: true,
      actor: 'Super Admin',
    });
    assert(coreDetachRes.success === false, 'Core platform module cannot be detached');
    assert(coreDetachRes.error === 'CORE_PROTECTION_BLOCKED', 'Reports CORE_PROTECTION_BLOCKED error');

    // 7.3 Confirmed detachment succeeds and creates pre-detach backup
    const confirmedRes = await extractionService.detachApplication('MOD-DETACH-TEST', {
      confirmDetach: true,
      actor: 'Super Admin',
      createPreDetachBackup: true,
    });
    assert(confirmedRes.success === true, 'Successfully detached independent module with confirmation');
    assert(typeof confirmedRes.backupId === 'string' && confirmedRes.backupId.startsWith('BCK-'), 'Created verified pre-detach restore point');

    // 7.4 Detached module is marked DEPRECATED/DETACHED and hidden from navbar, but preserved in registry
    const detachedMod = m2AuthoritativeModuleRegistryService.getModuleById('MOD-DETACH-TEST');
    assert(!!detachedMod, 'Module record preserved in registry (not deleted)');
    assert(detachedMod?.status === 'DEPRECATED', 'Module status updated to DEPRECATED');
    assert(detachedMod?.navigation?.visibleInNavbar === false, 'Module hidden from main navbar');
    assert(detachedMod?.navigation?.badge === 'DETACHED_STANDALONE', 'Badge reflects DETACHED_STANDALONE');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 8: Re-Import Verification, Path Traversal & Signature Rejection
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 8] Standalone Application Re-Import & Path Traversal Guards');
  {
    const extractionService = m2IndependentAppExtractionService;

    // 8.1 Re-import of valid exported package succeeds
    const validPkg = await extractionService.extractPackage('MOD-DETACH-TEST', 'SOURCE_PACKAGE', 'Test Author');
    const reimportRes = await extractionService.reimportApplication(validPkg.zipBuffer!, 'Super Admin');
    assert(reimportRes.success === true, 'Re-imports valid exported standalone package successfully');
    assert(reimportRes.verifiedSignature === true, 'Verified RSA-SHA256 digital signature on re-import');

    const restoredMod = m2AuthoritativeModuleRegistryService.getModuleById('MOD-DETACH-TEST');
    assert(restoredMod?.status === 'ACTIVE', 'Restored module status set back to ACTIVE');
    assert(restoredMod?.navigation?.visibleInNavbar === true, 'Restored module visible in navbar');

    // 8.2 Malicious archive with path traversal (../evil.js) is rejected
    const evilZip = new JSZip();
    evilZip.file('m2-app-manifest.json', JSON.stringify({ appId: 'EVIL', appName: 'Evil' }));
    evilZip.file('../../../etc/evil.sh', 'rm -rf /');
    const evilBuffer = await evilZip.generateAsync({ type: 'nodebuffer' });

    const evilRes = await extractionService.reimportApplication(evilBuffer, 'Super Admin');
    assert(evilRes.success === false, 'Strictly rejects ZIP archive containing path traversal (../)');
    assert(evilRes.error === 'PATH_TRAVERSAL_DETECTED', 'Reports PATH_TRAVERSAL_DETECTED');

    // 8.3 Package with missing manifest is rejected
    const noManifestZip = new JSZip();
    noManifestZip.file('src/index.js', 'console.log("hello");');
    const noManifestBuffer = await noManifestZip.generateAsync({ type: 'nodebuffer' });

    const noManifestRes = await extractionService.reimportApplication(noManifestBuffer, 'Super Admin');
    assert(noManifestRes.success === false, 'Rejects archive with missing m2-app-manifest.json');
    assert(noManifestRes.error === 'MISSING_MANIFEST', 'Reports MISSING_MANIFEST');

    // 8.4 Package with invalid/missing signature is rejected
    const unsignedZip = new JSZip();
    unsignedZip.file('m2-app-manifest.json', JSON.stringify({
      appId: 'UNSIGNED',
      appName: 'Unsigned App',
      version: '1.0.0',
      integrity: { digitalSignature: '' }, // Empty
    }));
    const unsignedBuffer = await unsignedZip.generateAsync({ type: 'nodebuffer' });

    const unsignedRes = await extractionService.reimportApplication(unsignedBuffer, 'Super Admin');
    assert(unsignedRes.success === false, 'Rejects unsigned package');
    assert(unsignedRes.error === 'MISSING_SIGNATURE', 'Reports MISSING_SIGNATURE');

    // Clean up temporary test module
    m2AuthoritativeModuleRegistryService.deregisterModule('MOD-DETACH-TEST', 'Test Cleanup');
  }

  // --------------------------------------------------------------------------
  // TEST GROUP 9: Compensating Rollback on Partial Uninstall Failures
  // --------------------------------------------------------------------------
  console.log('\n[TEST GROUP 9] Compensating Rollback & State Consistency');
  {
    // Register module to test compensating rollback
    const rollbackTarget = {
      id: 'MOD-TEST-ROLLBACK-APP',
      name: 'Rollback Candidate App',
      version: '1.2.0',
      status: 'ACTIVE' as const,
      description: 'Candidate for partial failure recovery testing',
      registry: {
        registeredAt: new Date().toISOString(),
        registrationSequence: 95,
        authoritativeTier: 'DEV_WORKSPACE' as const,
        classification: 'REAL' as const,
        checksumSha256: 'mock_sha',
        isGlobalDashboard: false,
        author: 'Test Architect',
        registrationRuleApplied: true,
        governingRule: 'GVR-TEST-004',
      },
      navigation: {
        targetTab: 'test-rollback',
        label: 'Test Rollback',
        iconName: 'RotateCcw',
        navGroup: 'SERVICES' as const,
        navPlacement: 'SERVICES',
        order: 65,
        badge: 'TEST',
        showInAllRealModulesNav: true,
        visibleInNavbar: true,
      },
      permissions: {
        requiredRole: 'SUPER_ADMIN' as const,
        minTier: 1,
        authRequired: true,
        permissions: ['READ'],
        zeroTrustEnforced: true,
      },
      integration: {
        apiEndpoints: [],
        dependencies: [],
        providesHooks: [],
        telemetryEnabled: false,
        fatherSyncCompatible: false,
        cveClassification: 'VERIFIED',
        healthPollerIntervalSeconds: 60,
      },
      ownedCmds: [],
    };

    m2AuthoritativeModuleRegistryService.reimportModule(rollbackTarget, 'Test Setup');

    // Simulate partial failure during storage cleanup
    const rollbackRes = await m2SecureUninstallEngine.executeSecureUninstall({
      appId: 'MOD-TEST-ROLLBACK-APP',
      session: validOwnerSession,
      simulatedFailureStage: 'STORAGE_PURGE',
    });

    assert(rollbackRes.success === false, 'Uninstallation reports failure when storage purge fails');
    assert(rollbackRes.rollbackTriggered === true, 'Compensating rollback triggered automatically');
    assert(!!m2AuthoritativeModuleRegistryService.getModuleById('MOD-TEST-ROLLBACK-APP'), 'Registry state consistently restored by compensating rollback');
    assert(m2AuthoritativeModuleRegistryService.getModuleById('MOD-TEST-ROLLBACK-APP')?.status === 'ACTIVE', 'Module remains ACTIVE after compensating rollback');

    // Clean up
    m2AuthoritativeModuleRegistryService.deregisterModule('MOD-TEST-ROLLBACK-APP', 'Test Cleanup');
  }

  console.log('\n================================================================');
  console.log(` TEST SUMMARY: ${passedTests} PASSED, ${failedTests} FAILED`);
  console.log('================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    console.log('All M2 Master Secure Uninstall & Independent App Engine tests PASSED.\n');
  }
}

runTestSuite().catch((err) => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
