// src/components/universal-package/types.ts
// Universal Package Module V1.0 Types & Interfaces
// Module ID: 23 | Name: Universal Package

import {
  M2PackageContainer,
  M2PackageManifest,
  M2PackageAuditRecord,
  M2UpdateNegotiationProposal,
  M2ChildApplication,
  M2ParentIdentity,
  M2PackageType,
  M2PackageLifecycleState,
} from '../../types';

export type UniversalPackageSectionId =
  | 'builder'
  | 'formats'
  | 'validation'
  | 'versioning'
  | 'metadata'
  | 'export'
  | 'history'
  | 'distribution';

export interface PackageFormatSpec {
  formatId: string;
  name: string;
  extension: string;
  mimeType: string;
  magicBytes: string;
  compressionAlgorithm: string;
  signatureStandard: string;
  description: string;
  features: string[];
  isDefault?: boolean;
}

export interface PackageBuildDraft {
  packageId: string;
  packageName: string;
  packageVersion: string;
  packageType: M2PackageType;
  targetModuleId: string;
  targetApplicationId: string;
  description: string;
  publisherId: string;
  sourceM2Id: string;
  minimumM2Version: string;
  securityLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'STANDARD';
  dependencies: string[];
  requiredPermissions: string[];
  osTargets: string[];
  format: string;
  includeAssets: boolean;
  signWithKey: boolean;
  autoValidate: boolean;
}

export interface ValidationPipelineStep {
  stepNumber: number;
  id: string;
  title: string;
  description: string;
  status: 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED' | 'SKIPPED';
  detailMessage?: string;
  executionMs?: number;
}

export interface PackageFunctionItem {
  id: string;
  name: string;
  category: string;
  section: UniversalPackageSectionId;
  description: string;
  shortcut?: string;
  isExecutable: boolean;
}
