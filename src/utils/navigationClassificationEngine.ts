import {
  NavigationGroupId,
  NavigationGroup,
  NavigationItem,
  MasterConsoleComponent,
  MasterConsoleCategory,
  AiAuditLedgerRecord,
  M2ComponentScope,
  M2ScrollBehavior,
} from '../types';

/**
 * ============================================================================
 * M2 NAVIGATION CLASSIFICATION ENGINE
 * Version: 1.0.0
 * 
 * Reorganizes the complete M2-Master component registry into THREE top-level
 * Navigation groups:
 *   - NAV-001: PLATFORM & GOVERN (Order 001)
 *   - NAV-002: BUILD & EXTEND (Order 002)
 *   - NAV-003: INTELLIGENCE & OPERATIONS (Order 003)
 * 
 * Dynamic Fallback: Any new or unclassified component is gracefully routed to:
 *   NAV-003 -> UNCLASSIFIED / REVIEW REQUIRED
 * ============================================================================
 */

export interface NavClassificationResult {
  navGroupId: NavigationGroupId;
  navGroupCode: 'NAV-001' | 'NAV-002' | 'NAV-003';
  navGroupName: string;
  subSection: string;
  priorityOrder: number;
  isUnclassified: boolean;
  classificationStatus?: 'CLASSIFIED' | 'REVIEW REQUIRED';
}

export interface NavClassificationAuditSummary {
  auditId: string;
  timestamp: string;
  totalComponents: number;
  classifiedCount: number;
  reviewRequiredCount: number;
  groupBreakdown: {
    'NAV-001': number;
    'NAV-002': number;
    'NAV-003': number;
  };
  unclassifiedComponentIds: string[];
  records: Array<{
    componentId: string;
    componentName: string;
    targetTab?: string;
    navGroupId: NavigationGroupId;
    subSection: string;
    classificationStatus: 'CLASSIFIED' | 'REVIEW REQUIRED';
    isUnclassified: boolean;
  }>;
}

export const TOP_LEVEL_NAV_METADATA = {
  'NAV-001': {
    code: 'NAV-001',
    name: 'PLATFORM & GOVERN',
    order: 1,
    iconName: 'Shield',
    description: 'Core platform architecture, kernel foundation, GVR policy, PBF, CVE, security platform, database platform, version control, backup & recovery, and .m2pkg package engine',
  },
  'NAV-002': {
    code: 'NAV-002',
    name: 'BUILD & EXTEND',
    order: 2,
    iconName: 'Download',
    description: 'Developer workspace foundation, project structure, source repositories, dev launcher, environment manager, AI/DB configuration, build tools, testing, and lifecycle platform',
  },
  'NAV-003': {
    code: 'NAV-003',
    name: 'INTELLIGENCE & OPERATIONS',
    order: 3,
    iconName: 'Zap',
    description: 'Enterprise AI platform, AI assistants, search, self-healing, telemetry, global registries, event bus, services, and system configuration',
  },
} as const;

/**
 * Deterministic mapping rules based on Component ID, Type, Category, and Target Tab.
 */
export function classifyComponent(
  component: Partial<MasterConsoleComponent> | { id: string; type?: string; name?: string; targetTab?: string }
): NavClassificationResult {
  const id = (component.id || '').toUpperCase();
  const type = (component.type || '').toUpperCase();
  const name = (component.name || '').toUpperCase();
  const targetTab = (component.targetTab || '').toLowerCase();

  // NAV-004: Live Module Registry & Repair -> Serial Group 3 (NAV-003)
  if (
    id.startsWith('NAV-004') ||
    id.startsWith('MOD-REG-') ||
    targetTab === 'live-module-registry' ||
    name.includes('LIVE MODULE NAVIGATION') ||
    name.includes('LIVE MODULE REGISTRY')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Live Module Registry',
      priorityOrder: 10,
      isUnclassified: false,
    };
  }

  // Master Architecture Repair
  if (
    id.includes('REPAIR') ||
    targetTab === 'master-repair' ||
    name.includes('MASTER REPAIR') ||
    name.includes('ARCHITECTURE REPAIR')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Platform Governance & Repair',
      priorityOrder: 1,
      isUnclassified: false,
    };
  }

  // ==========================================================================
  // GROUP 1: NAV-001 (PLATFORM & GOVERN)
  // Architecture, Core Kernel, GVR, PBF, CVE, Enterprise Core Platform,
  // Security Platform, Database Platform, Version Control, Backup & Disaster Recovery,
  // Universal Package Engine (.m2pkg)
  // ==========================================================================

  // 1. Architecture & Enterprise Core Platform
  if (
    id.startsWith('PLAT-') ||
    id.startsWith('BST-') ||
    id.startsWith('REG-BST') ||
    targetTab === 'platform-bootstrap' ||
    targetTab === 'installation-bootstrap' ||
    targetTab === 'platform-environments-foundation' ||
    name.includes('BOOTSTRAP') ||
    name.includes('PLATFORM ROOT') ||
    name.includes('ENVIRONMENTS FOUNDATION')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Architecture & Core Platform',
      priorityOrder: 1,
      isUnclassified: false,
    };
  }

  // 2. Core Kernel
  if (
    id.startsWith('KM-') ||
    id.startsWith('KERN-') ||
    type === 'ARCHITECTURE' ||
    targetTab === 'kernel' ||
    name.includes('KERNEL')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Core Kernel',
      priorityOrder: 2,
      isUnclassified: false,
    };
  }

  // 3. GVR (Global Visibility Rules)
  if (
    id.startsWith('GVR-') ||
    type === 'GVR' ||
    name.includes('GLOBAL VISIBILITY') ||
    name.includes('GVR-001') ||
    name.includes('INHERITANCE GOVERNANCE') ||
    name.includes('ISOLATION POLICY')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Global Visibility (GVR)',
      priorityOrder: 3,
      isUnclassified: false,
    };
  }

  // 4. CVE (Central Visibility Engine)
  if (
    id.startsWith('CVE-') ||
    type === 'CVE' ||
    targetTab === 'cve-control' ||
    name.includes('CENTRAL VISIBILITY ENGINE') ||
    name.includes('RBAC TOKEN ENFORCEMENT')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Central Visibility Engine',
      priorityOrder: 4,
      isUnclassified: false,
    };
  }

  // 5. PBF (Permanent Built-In Foundations)
  if (
    id.startsWith('PBF-')
  ) {
    if (id === 'PBF-001') {
      return {
        navGroupId: 'NAV-001',
        navGroupCode: 'NAV-001',
        navGroupName: 'PLATFORM & GOVERN',
        subSection: 'Permanent Built-In Foundation',
        priorityOrder: 5,
        isUnclassified: false,
      };
    }
    if (id === 'PBF-002') {
      return {
        navGroupId: 'NAV-001',
        navGroupCode: 'NAV-001',
        navGroupName: 'PLATFORM & GOVERN',
        subSection: 'Security Platform',
        priorityOrder: 5,
        isUnclassified: false,
      };
    }
    if (id === 'PBF-004' || targetTab === 'backup-recovery') {
      return {
        navGroupId: 'NAV-001',
        navGroupCode: 'NAV-001',
        navGroupName: 'PLATFORM & GOVERN',
        subSection: 'Backup & Disaster Recovery',
        priorityOrder: 5,
        isUnclassified: false,
      };
    }
    if (id === 'PBF-005' || targetTab === 'version-manager') {
      return {
        navGroupId: 'NAV-001',
        navGroupCode: 'NAV-001',
        navGroupName: 'PLATFORM & GOVERN',
        subSection: 'Version Control',
        priorityOrder: 5,
        isUnclassified: false,
      };
    }
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Permanent Built-In Foundation',
      priorityOrder: 5,
      isUnclassified: false,
    };
  }

  // 6. Security Platform
  if (
    id.startsWith('SRV-001') ||
    id.startsWith('SEC-') ||
    targetTab === 'security-architecture' ||
    name.includes('SECURITY ACCESS') ||
    name.includes('AUTH GATEWAY') ||
    name.includes('SECURITY ARCHITECTURE')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Security Platform',
      priorityOrder: 6,
      isUnclassified: false,
    };
  }

  // 7. Database Platform
  if (
    id === 'MOD-006' ||
    id === 'REG-006-DBENG-001' ||
    targetTab === 'database-manager' ||
    (targetTab === 'database' && !name.includes('CONFIG')) ||
    name.includes('DATABASE SCHEMA & QUERY ABSTRACTION') ||
    name.includes('DATABASE ARCHITECTURE & MANAGEMENT')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Database Platform',
      priorityOrder: 7,
      isUnclassified: false,
    };
  }

  // 8. Version Control
  if (
    id.startsWith('VER-') ||
    targetTab === 'version-manager' ||
    name.includes('ENTERPRISE VERSION')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Version Control',
      priorityOrder: 8,
      isUnclassified: false,
    };
  }

  // 9. Backup & Disaster Recovery
  if (
    id.startsWith('EXT-001') ||
    id.startsWith('BCK-') ||
    targetTab === 'backup-recovery' ||
    name.includes('DISASTER VAULT') ||
    name.includes('BACKUP & DISASTER')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Backup & Disaster Recovery',
      priorityOrder: 9,
      isUnclassified: false,
    };
  }

  // 10. Universal Package Engine (.m2pkg)
  if (
    id === 'MOD-011' ||
    id.startsWith('PKG-') ||
    targetTab === 'universal-package-engine' ||
    name.includes('.M2PKG') ||
    name.includes('UNIVERSAL PACKAGE HUB') ||
    name.includes('UNIVERSAL PACKAGE ENGINE')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Universal Package Engine',
      priorityOrder: 10,
      isUnclassified: false,
    };
  }

  // ==========================================================================
  // GROUP 2: NAV-002 (BUILD & EXTEND)
  // Dev Workspace Foundation, Project Structure Manager, Source Repository Manager,
  // Dev Launcher, Environment Profile Manager, AI Config Manager, DB Config Manager,
  // Build Tools Manager, Testing Framework Manager, Application Lifecycle Platform,
  // Universal Extension Installer, Hierarchy Tree Engine, AI Studio Console,
  // Rename Engine, Cross-Platform Deployment
  // ==========================================================================

  // 1. Dev Workspace Foundation
  if (
    id === 'CMD-001' ||
    targetTab === 'workspace-foundation' ||
    name.includes('DEVELOPMENT WORKSPACE FOUNDATION')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Workspace & Structure',
      priorityOrder: 1,
      isUnclassified: false,
    };
  }

  // 2. Project Structure Manager
  if (
    id === 'CMD-002' ||
    targetTab === 'project-structure' ||
    name.includes('PROJECT STRUCTURE MANAGER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Workspace & Structure',
      priorityOrder: 2,
      isUnclassified: false,
    };
  }

  // 3. Source Repository Manager
  if (
    id === 'CMD-003-REPO' ||
    id === 'REG-REP-001' ||
    targetTab === 'source-repository-manager' ||
    name.includes('SOURCE REPOSITORY MANAGER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Source Repositories',
      priorityOrder: 3,
      isUnclassified: false,
    };
  }

  // 4. Dev Launcher
  if (
    id === 'CMD-004-LCH' ||
    id === 'REG-LCH-001' ||
    targetTab === 'development-launcher' ||
    targetTab === 'launcher' ||
    name.includes('DEVELOPMENT LAUNCHER') ||
    name.includes('LAUNCHER CONSOLE')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Launcher & Runtime',
      priorityOrder: 4,
      isUnclassified: false,
    };
  }

  // 5. Environment Profile Manager
  if (
    id === 'CMD-005-ENV' ||
    id === 'REG-ENV-001' ||
    targetTab === 'environment-profile-manager' ||
    name.includes('ENVIRONMENT PROFILE MANAGER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Environments & Profiles',
      priorityOrder: 5,
      isUnclassified: false,
    };
  }

  // 6. AI Config Manager
  if (
    id === 'CMD-006' ||
    (targetTab === 'cmd-006' && name.includes('AI CONFIG')) ||
    name.includes('AI CONFIGURATION MANAGER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Configuration Managers',
      priorityOrder: 6,
      isUnclassified: false,
    };
  }

  // 7. DB Config Manager
  if (
    id === 'CMD-007-DB' ||
    id === 'CMD-007' ||
    (targetTab === 'cmd-007' && name.includes('DATABASE')) ||
    name.includes('DATABASE CONFIGURATION MANAGER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Configuration Managers',
      priorityOrder: 7,
      isUnclassified: false,
    };
  }

  // 8. Build Tools Manager
  if (
    id === 'CMD-008' ||
    targetTab === 'cmd-008' ||
    targetTab === 'build-tools' ||
    name.includes('BUILD TOOLS MANAGER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Build & Deployment',
      priorityOrder: 8,
      isUnclassified: false,
    };
  }

  // 9. Testing Framework Manager
  if (
    id === 'CMD-009-TEST' ||
    targetTab === 'cmd-009' ||
    targetTab === 'testing-framework' ||
    name.includes('TESTING FRAMEWORK')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Testing & Quality',
      priorityOrder: 9,
      isUnclassified: false,
    };
  }

  // 10. Application Lifecycle Platform & Universal Extension Installer
  if (
    id === 'MOD-005' ||
    id === 'REG-005-INST-001' ||
    id === 'REG-001-APP-001' ||
    targetTab === 'apps' ||
    name.includes('APPLICATION LIFECYCLE') ||
    name.includes('EXTENSION INSTALLER')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Applications & Lifecycle',
      priorityOrder: 10,
      isUnclassified: false,
    };
  }

  // 11. Hierarchy Tree Engine
  if (
    id.startsWith('HIER-') ||
    id.startsWith('REG-000-HIERARCHY') ||
    targetTab === 'hierarchy' ||
    name.includes('HIERARCHY')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Hierarchy & Architecture',
      priorityOrder: 11,
      isUnclassified: false,
    };
  }

  // 12. Advanced & System Information Center
  if (
    id.startsWith('ADVSYS-') ||
    id.startsWith('REG-011-ADVSYS') ||
    targetTab === 'advanced-system' ||
    targetTab === 'advanced' ||
    targetTab === 'settings' ||
    targetTab === 'system-info' ||
    name.includes('ADVANCED & SYSTEM')
  ) {
    return {
      navGroupId: 'NAV-001',
      navGroupCode: 'NAV-001',
      navGroupName: 'PLATFORM & GOVERN',
      subSection: 'Diagnostics & System',
      priorityOrder: 12,
      isUnclassified: false,
    };
  }

  // 13. Rename Engine
  if (
    id === 'ENG-001' ||
    targetTab === 'rename-engine' ||
    name.includes('RENAME ENGINE')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Refactoring & Tools',
      priorityOrder: 13,
      isUnclassified: false,
    };
  }

  // 14. Cross-Platform Deployment
  if (
    name.includes('DEPLOYMENT') ||
    name.includes('CROSS-PLATFORM')
  ) {
    return {
      navGroupId: 'NAV-002',
      navGroupCode: 'NAV-002',
      navGroupName: 'BUILD & EXTEND',
      subSection: 'Build & Deployment',
      priorityOrder: 14,
      isUnclassified: false,
    };
  }

  // ==========================================================================
  // GROUP 3: NAV-003 (INTELLIGENCE & OPERATIONS)
  // Enterprise AI Platform, M2 AI Master Console, AI Assistant & Knowledge Engine,
  // AI Search Engine, Platform Health & Telemetry, Enterprise Self-Healing Engine,
  // Diagnostic Audit Logs, Global Registry Engine, Global Multi-Registry Hub,
  // Event Bus Engine, Enterprise Error Engine, Enterprise Startup Manager,
  // Enterprise Dependency Manager, Enterprise Service Manager, Enterprise Configuration Engine,
  // Global Hover & Interaction Engine, Screen Viewport & Overlay Manager,
  // System Settings & Profile Config, Unclassified / Review Required
  // ==========================================================================

  // 1. Enterprise AI Platform & AI Engines
  if (
    id === 'AI-001' ||
    id === 'SRV-002' ||
    id === 'ENG-007' ||
    targetTab === 'ai-platform' ||
    targetTab === 'ai-console' ||
    name.includes('ENTERPRISE AI PLATFORM') ||
    name.includes('AI BUILD ADVISOR') ||
    name.includes('AI ASSISTANT GATEWAY')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'AI & Intelligence',
      priorityOrder: 1,
      isUnclassified: false,
    };
  }

  // 2. AI Assistant & Knowledge Engine + AI Search Engine
  if (
    id === 'MOD-007' ||
    id.startsWith('REG-011-AISCH') ||
    id.startsWith('REG-011-AIKNOW') ||
    name.includes('AI SEARCH') ||
    name.includes('AI KNOWLEDGE')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'AI & Intelligence',
      priorityOrder: 2,
      isUnclassified: false,
    };
  }

  // 3. Platform Health & Telemetry Metrics + Diagnostics
  if (
    id === 'ENG-002' ||
    id === 'REG-020-TELE-001' ||
    id === 'REG-020-AUDIT-001' ||
    targetTab === 'enterprise-platform-health-engine' ||
    targetTab === 'diagnostics' ||
    name.includes('HEALTH & TELEMETRY') ||
    name.includes('DIAGNOSTIC') ||
    name.includes('8-POINT FORMAL VALIDATION')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Operations & Telemetry',
      priorityOrder: 3,
      isUnclassified: false,
    };
  }

  // 4. Enterprise Self-Healing Engine
  if (
    id === 'CMD-010' ||
    id === 'PBF-003' ||
    targetTab === 'cmd-010' ||
    name.includes('SELF-HEALING')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Operations & Telemetry',
      priorityOrder: 4,
      isUnclassified: false,
    };
  }

  // 5. Global Registry Engine & Global Multi-Registry Hub
  if (
    id.startsWith('REG-') ||
    targetTab === 'registries' ||
    name.includes('GLOBAL REGISTRY') ||
    name.includes('PACKAGE REGISTRY HUB')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Global Registries',
      priorityOrder: 5,
      isUnclassified: false,
    };
  }

  // 6. Event Bus Engine
  if (
    id === 'PBF-008' ||
    id.startsWith('REG-BUS') ||
    targetTab === 'enterprise-event-bus' ||
    targetTab === 'event-bus' ||
    name.includes('EVENT BUS')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Platform Services & Bus',
      priorityOrder: 6,
      isUnclassified: false,
    };
  }

  // 7. Enterprise Error Engine
  if (
    id.startsWith('REG-ERR') ||
    targetTab === 'enterprise-error-management-engine' ||
    name.includes('ERROR MANAGEMENT') ||
    name.includes('ERROR ENGINE')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Platform Services & Bus',
      priorityOrder: 7,
      isUnclassified: false,
    };
  }

  // 8. Enterprise Startup Manager
  if (
    id.startsWith('REG-STM') ||
    targetTab === 'enterprise-startup-manager' ||
    name.includes('STARTUP MANAGER')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Platform Services & Bus',
      priorityOrder: 8,
      isUnclassified: false,
    };
  }

  // 9. Enterprise Dependency Manager
  if (
    id.startsWith('REG-DPM') ||
    targetTab === 'enterprise-dependency-manager' ||
    name.includes('DEPENDENCY MANAGER')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Platform Services & Bus',
      priorityOrder: 9,
      isUnclassified: false,
    };
  }

  // 10. Enterprise Service Manager
  if (
    id.startsWith('REG-SVM') ||
    targetTab === 'enterprise-service-manager' ||
    name.includes('SERVICE MANAGER')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Platform Services & Bus',
      priorityOrder: 10,
      isUnclassified: false,
    };
  }

  // 11. Enterprise Configuration Engine
  if (
    id.startsWith('REG-CFG') ||
    targetTab === 'enterprise-configuration-engine' ||
    name.includes('ENTERPRISE CONFIGURATION ENGINE')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Platform Services & Bus',
      priorityOrder: 11,
      isUnclassified: false,
    };
  }

  // 12. Global Hover & Interaction Engine + Screen Viewport & Overlays
  if (
    id.startsWith('UI-') ||
    id.startsWith('THM-') ||
    id.startsWith('REG-UI') ||
    targetTab === 'global-hover-styles' ||
    type === 'GLOBAL UI' ||
    type === 'THEMES' ||
    name.includes('HOVER') ||
    name.includes('VIEWPORT') ||
    name.includes('OVERLAY') ||
    name.includes('THEME')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'UI & Viewports',
      priorityOrder: 12,
      isUnclassified: false,
    };
  }

  // 13. System Settings & Profile Config & Navigation & Network
  if (
    id === 'MOD-001' ||
    id === 'MOD-002' ||
    id === 'MOD-003' ||
    id === 'NET-001' ||
    id === 'NAV-001-GRP' ||
    type === 'NAVIGATION' ||
    type === 'NETWORK' ||
    targetTab === 'governance' ||
    targetTab === 'navigation-manager' ||
    targetTab === 'navigation' ||
    targetTab === 'modules' ||
    name.includes('USER ACCOUNTS') ||
    name.includes('MASTER PLATFORM SETTINGS') ||
    name.includes('ADMINISTRATION PLATFORM') ||
    name.includes('INGRESS SERVICE') ||
    name.includes('NAVIGATION')
  ) {
    return {
      navGroupId: 'NAV-003',
      navGroupCode: 'NAV-003',
      navGroupName: 'INTELLIGENCE & OPERATIONS',
      subSection: 'Governance & Settings',
      priorityOrder: 13,
      isUnclassified: false,
    };
  }

  // ==========================================================================
  // DEFAULT / UNCLASSIFIED -> NAV-003 (UNCLASSIFIED / REVIEW REQUIRED)
  // ==========================================================================
  return {
    navGroupId: 'NAV-003',
    navGroupCode: 'NAV-003',
    navGroupName: 'INTELLIGENCE & OPERATIONS',
    subSection: 'Unclassified / Review Required',
    priorityOrder: 99,
    isUnclassified: true,
  };
}

/**
 * Enriches all components in the live component registry with their computed
 * navigation classification metadata.
 */
export function reclassifyAllComponents(
  components: MasterConsoleComponent[]
): MasterConsoleComponent[] {
  return components.map((comp) => {
    const classification = classifyComponent(comp);
    const scope: M2ComponentScope = comp.componentScope || (
      comp.id === 'PLAT-001' || comp.id === 'm2-global-app-header'
        ? 'GLOBAL'
        : 'MODULE'
    );
    const scrollBehavior: M2ScrollBehavior = comp.scrollBehavior || (
      scope === 'GLOBAL' ? 'PERSISTENT_STICKY' : 'SCROLLABLE_FLOW'
    );
    return {
      ...comp,
      navGroup: classification.navGroupId,
      navSubSection: classification.subSection,
      componentScope: scope,
      scrollBehavior,
    };
  });
}

/**
 * Filter components by assigned navigation group.
 */
export function getComponentsByNavGroup(
  components: MasterConsoleComponent[],
  groupId: NavigationGroupId
): MasterConsoleComponent[] {
  return components.filter((c) => {
    const assigned = c.navGroup || classifyComponent(c).navGroupId;
    return assigned === groupId;
  });
}

/**
 * ============================================================================
 * AUTOMATED AUDIT ROUTINE (NAV-003 AUDIT ENGINE)
 * ============================================================================
 * Evaluates all registry components against the 3-Tier Navigation Classification
 * Engine, logs classification telemetry and summary results, and flags any
 * unclassifiable components as 'REVIEW REQUIRED' routed to NAV-003.
 */
export function runNavigationClassificationAudit(
  components: MasterConsoleComponent[] | Array<{ id: string; name?: string; type?: string; targetTab?: string }>
): NavClassificationAuditSummary {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const auditId = `AUD-NAV-CLS-${Date.now()}`;

  const groupBreakdown = {
    'NAV-001': 0,
    'NAV-002': 0,
    'NAV-003': 0,
  };

  const unclassifiedComponentIds: string[] = [];
  let classifiedCount = 0;
  let reviewRequiredCount = 0;

  const records = components.map((comp) => {
    const result = classifyComponent(comp);
    const classificationStatus: 'CLASSIFIED' | 'REVIEW REQUIRED' = result.isUnclassified
      ? 'REVIEW REQUIRED'
      : 'CLASSIFIED';

    if (result.isUnclassified) {
      reviewRequiredCount++;
      unclassifiedComponentIds.push(comp.id || 'UNKNOWN_ID');
    } else {
      classifiedCount++;
    }

    if (result.navGroupId in groupBreakdown) {
      groupBreakdown[result.navGroupId]++;
    }

    return {
      componentId: comp.id || 'UNKNOWN_ID',
      componentName: comp.name || comp.id || 'Unnamed Component',
      targetTab: comp.targetTab,
      navGroupId: result.navGroupId,
      subSection: result.subSection,
      classificationStatus,
      isUnclassified: result.isUnclassified,
    };
  });

  return {
    auditId,
    timestamp,
    totalComponents: components.length,
    classifiedCount,
    reviewRequiredCount,
    groupBreakdown,
    unclassifiedComponentIds,
    records,
  };
}

/**
 * Creates a compliant AiAuditLedgerRecord for the AI Audit Ledger based on
 * a navigation update or classification audit routine execution.
 */
export function createNavigationAuditLedgerRecord(
  summary: NavClassificationAuditSummary,
  triggerEvent: string = 'NAVIGATION_UPDATE_AUTOMATED_AUDIT'
): AiAuditLedgerRecord {
  const isAllClassified = summary.reviewRequiredCount === 0;
  const status: 'SUCCESS' | 'REJECTED' | 'ROLLED_BACK' = isAllClassified ? 'SUCCESS' : 'SUCCESS';

  const unclassifiedText = summary.reviewRequiredCount > 0
    ? ` [WARNING: ${summary.reviewRequiredCount} unclassifiable components marked as 'REVIEW REQUIRED' under NAV-003: ${summary.unclassifiedComponentIds.join(', ')}]`
    : ` [All ${summary.totalComponents} components deterministically classified into NAV-001/002/003]`;

  return {
    id: `AUD-LEDGER-NAV-${Date.now()}`,
    requestId: summary.auditId,
    callerId: 'M2_NAVIGATION_CLASSIFICATION_ENGINE',
    action: `AUDIT_${triggerEvent}`,
    provider: 'Google Gemini',
    executionLevel: 3,
    status,
    rollbackSupported: true,
    timestamp: summary.timestamp,
    details: `Automated navigation audit routine executed on navigation update. Audited ${summary.totalComponents} registry components. Breakdown: NAV-001 (Platform & Govern): ${summary.groupBreakdown['NAV-001']}, NAV-002 (Build & Extend): ${summary.groupBreakdown['NAV-002']}, NAV-003 (Intelligence & Operations): ${summary.groupBreakdown['NAV-003']}.${unclassifiedText}`,
  };
}

