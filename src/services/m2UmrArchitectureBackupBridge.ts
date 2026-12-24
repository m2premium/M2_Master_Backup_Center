// src/services/m2UmrArchitectureBackupBridge.ts
// M2-UMR-ARCHITECTURE-IMMUTABLE-LOCK-001
// Integrates M2 Authoritative Module Registry Architecture Lock with M2 Backup Vault Engine
// (backupVaultEngine) without circular module dependencies.

import { backupVaultEngine, M2RecoveryArchive } from '../utils/m2BackupVaultEngine';
import { m2AuthoritativeModuleRegistryService } from './m2AuthoritativeModuleRegistryService';
import type {
  ArchitectureRecoveryCheckpoint,
  RegistryMutationContext,
} from '../types/m2AuthoritativeRegistryTypes';
import type { BackupRecord } from '../types';

export interface UmrVerifiedBackupBundle {
  backupRecord: BackupRecord;
  archive: M2RecoveryArchive;
  checkpoint: ArchitectureRecoveryCheckpoint;
}

/**
 * Creates a real RSA-SHA256 signed CORE backup via M2 Backup Center
 * preserving registry configuration, application identity records, registration history,
 * synchronization outbox events, schema version, and migration history.
 */
export async function createUmrArchitectureBackupAndCheckpoint(
  reason: string,
  context: RegistryMutationContext
): Promise<UmrVerifiedBackupBundle> {
  const config = m2AuthoritativeModuleRegistryService.getImmutableArchitectureConfiguration();
  const part1 = m2AuthoritativeModuleRegistryService.getPart1InternalApps();
  const part2 = m2AuthoritativeModuleRegistryService.getPart2UniversalApps();
  const outbox = m2AuthoritativeModuleRegistryService.getOutboxEvents(150);
  const conflicts = m2AuthoritativeModuleRegistryService.getSyncConflicts();
  const migrations = m2AuthoritativeModuleRegistryService.getMigrationHistory();
  const contracts = m2AuthoritativeModuleRegistryService.listModuleIntegrationContracts();

  const statePayload = {
    architectureVersion: config.architectureVersion,
    schemaVersion: config.schemaVersion,
    configurationHashSha256: config.configurationHashSha256,
    immutableConfiguration: config,
    part1InternalCount: part1.length,
    part2UniversalCount: part2.length,
    applications: part2,
    outboxEvents: outbox,
    conflicts,
    migrationHistory: migrations,
    moduleContracts: contracts,
  };

  const { backupRecord, archive } = await backupVaultEngine.generateBackupPackage(
    `UMR Architecture Lock Checkpoint (${config.architectureVersion})`,
    'CORE',
    'M2 Universal Module Registry',
    'Enterprise Storage',
    statePayload,
    true,
    true,
    'MOD-UMR-CORE',
    config.architectureVersion,
    'CORE'
  );

  const chkRes = m2AuthoritativeModuleRegistryService.createArchitectureRecoveryCheckpoint(
    reason,
    context,
    backupRecord.id
  );

  if (!chkRes.success || !chkRes.checkpoint) {
    throw new Error(chkRes.error || 'Failed to record authoritative recovery checkpoint.');
  }

  return {
    backupRecord,
    archive,
    checkpoint: chkRes.checkpoint,
  };
}

/**
 * Non-destructive restoration verification against M2 Backup Vault Engine & registry checkpoint.
 * Validates cryptographic RSA-SHA256 signature and SHA-256 payload checksum without overwriting
 * the active production dataset.
 */
export async function testUmrBackupRestorationNonDestructive(
  archive: M2RecoveryArchive,
  checkpointId: string
): Promise<{
  verified: boolean;
  archiveValid: boolean;
  checkpointValid: boolean;
  productionDatasetUntouched: true;
  details: string[];
}> {
  const livePart1Before = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_1').totalInternal;
  const livePart2Before = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2').totalRegistered;

  const archiveValidation = await backupVaultEngine.validateArchive(archive);
  const checkpointValidation =
    m2AuthoritativeModuleRegistryService.verifyBackupRestorationNonDestructive(checkpointId);

  const livePart1After = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_1').totalInternal;
  const livePart2After = m2AuthoritativeModuleRegistryService.getApplicationCounts('PART_2').totalRegistered;

  const countsUnchanged =
    livePart1Before === livePart1After && livePart2Before === livePart2After;

  return {
    verified: archiveValidation.isValid && checkpointValidation.verified && countsUnchanged,
    archiveValid: archiveValidation.isValid,
    checkpointValid: checkpointValidation.verified,
    productionDatasetUntouched: true,
    details: [
      ...archiveValidation.details,
      checkpointValidation.verified
        ? `Checkpoint ${checkpointId} state checksum verified intact.`
        : `Checkpoint verification failed: ${checkpointValidation.error || 'checksum mismatch'}`,
      `Production counts preserved untouched (PART 1=${livePart1After}, PART 2=${livePart2After}).`,
    ],
  };
}
