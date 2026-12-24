// src/services/m2PeerModuleBridgeService.ts
/**
 * M2 PEER-TO-PEER CONNECTED MODULE NAVIGATION BRIDGE
 * Derives bidirectional connected peer relationships from m2AuthoritativeModuleRegistryService
 * plus runtime information-sharing channels so any module can jump directly to its connected
 * sibling modules and return/toggle back-and-forth without using M2GlobalModuleHeader.
 */

import { m2AuthoritativeModuleRegistryService } from './m2AuthoritativeModuleRegistryService';
import { m2ParentNavigationService } from './m2ParentNavigationService';

export interface ConnectedPeerLink {
  moduleId: string;
  moduleName: string;
  targetTab: string;
  sharedChannel: string;
  relationType: 'BIDIRECTIONAL' | 'SHARED_DATA' | 'DEPENDENCY' | 'CONSUMER';
}

export interface PeerHopRecord {
  tab: string;
  moduleName: string;
  sharedChannel?: string;
}

export interface PeerHopState {
  currentTab: string;
  previousPeer: PeerHopRecord | null;
  forwardPeer: PeerHopRecord | null;
  history: PeerHopRecord[];
}

interface CuratedPeerEdge {
  a: string; // canonical tab
  b: string; // canonical tab
  sharedChannel: string;
}

const TAB_ALIASES: Record<string, string> = {
  'child-tracker': 'm2-module',
  'm2-child-tracker': 'm2-module',
  'm2module': 'm2-module',
  'mod-child': 'm2-module',
  'child-module': 'm2-module',
  'child-control-panel': 'm2-child-control-panel',
  'm2-ccp': 'm2-child-control-panel',
  'ccp': 'm2-child-control-panel',
  'mod-m2-ccp': 'm2-child-control-panel',
  'alpha': 'm2-alpha',
  'm2alpha': 'm2-alpha',
  'voice-assistant': 'm2-alpha',
  'assistant': 'm2-alpha',
  'mod-m2-alpha': 'm2-alpha',
  'knowledge': 'm2-knowledge',
  'mod-m2-knowledge': 'm2-knowledge',
  'neural-intelligence': 'm2-neural-intelligence',
  'nie': 'm2-neural-intelligence',
  'm2-nie': 'm2-neural-intelligence',
  'mod-m2-nie': 'm2-neural-intelligence',
  'workflow-engine': 'm2-workflow-engine',
  'workflow': 'm2-workflow-engine',
  'mod-m2-workflow': 'm2-workflow-engine',
  'm2-crashed-centre': 'crashed-centre',
  'crash-center': 'crashed-centre',
  'crashed-center': 'crashed-centre',
  'crash-centre': 'crashed-centre',
  'm2-crash': 'crashed-centre',
  'mod-crashed-centre': 'crashed-centre',
  'sentinel': 'crashed-centre',
  'dev-engine': 'm2-dev-engine',
  'developer-engine': 'm2-dev-engine',
  'mod-m2-dev-engine': 'm2-dev-engine',
  'mod-m2-universal-api': 'universal-api',
  'api-discovery': 'universal-api',
  'universal-api-discovery': 'universal-api',
  'm2-api-discovery': 'universal-api',
  'mod-api-discovery': 'universal-api',
  'cve-control': 'cve',
  'mod-009': 'cve',
  'module-009': 'cve',
  'cve-001': 'cve',
  'command-visibility-engine': 'cve',
  'architecture-repair': 'master-repair',
  'repair-suite': 'master-repair',
  'update-center-module': 'update-center',
  'mod-005': 'update-center',
  'health-ai-monitor': 'system-ai-monitoring',
  'health-ai': 'system-ai-monitoring',
  'health-monitoring': 'system-ai-monitoring',
  'mod-006': 'system-ai-monitoring',
  'module-006': 'system-ai-monitoring',
  'ai-monitoring': 'system-ai-monitoring',
  'mod-system-ai-monitoring': 'system-ai-monitoring',
  'global-communication-center': 'global-communication',
  'communication': 'global-communication',
  'global-comm': 'global-communication',
  'comm-center': 'global-communication',
  'mod-007': 'global-communication',
  'module-007': 'global-communication',
  'satellite': 'setlite',
  'sat': 'setlite',
  'setlite-monitor': 'setlite',
  'mod-011': 'setlite',
  'module-011': 'setlite',
  'satellite-telemetry': 'setlite',
  'm2-verification': 'verification',
  'system-verification': 'verification',
  'mod-m2-verify': 'verification',
  'application-identity': 'app-identity',
  'tracking-center': 'app-identity',
  'mod-m2-app-identity': 'app-identity',
  'social-media': 'm2-social-media',
  'social': 'm2-social-media',
  'mod-m2-social-media': 'm2-social-media',
  'advanced': 'advanced-system',
  'settings': 'advanced-system',
  'system-info': 'advanced-system',
  'system-center': 'advanced-system',
  'diagnostics': 'advanced-system',
  'sdp': 'm2-sdp',
  'surveillance-device-presence': 'm2-sdp',
  'device-presence': 'm2-sdp',
  'mod-010': 'm2-sdp',
  'module-010': 'm2-sdp',
  '23': 'universal-package',
  'module-023': 'universal-package',
  'mod-023': 'universal-package',
  'themes-manager': 'themes',
  'theme-manager': 'themes',
  'theme': 'themes',
  'global-hover-styles': 'global-hover-styles',
  'hover-engine': 'global-hover-styles',
  'm2-hover': 'global-hover-styles',
};

const MODULE_ID_TO_TAB: Record<string, string> = {
  'MOD-DASH': 'dashboard',
  'MODULE-002': 'advanced-system',
  'MODULE-007': 'global-communication',
  'MODULE-011': 'setlite',
  'MODULE-012': 'm2-module',
  'MOD-M2-MODULE-TRACKER': 'm2-module',
  'MOD-M2-ALPHA': 'm2-alpha',
  'NAV-004': 'navigation',
  'MOD-005-DB': 'database',
  'MODULE-005': 'update-center',
  'MOD-013-BACKUP': 'backup-recovery',
  'MODULE-003': 'themes',
  'MODULE-006': 'system-ai-monitoring',
  'MOD-CRASHED-CENTRE': 'crashed-centre',
  'MOD-M2-NIE': 'm2-neural-intelligence',
  'MOD-M2-WORKFLOW': 'm2-workflow-engine',
  'MOD-M2-KNOWLEDGE': 'm2-knowledge',
  'MOD-M2-VERIFY': 'verification',
  'MOD-M2-APP-IDENTITY': 'app-identity',
  'MOD-M2-DEV-ENGINE': 'm2-dev-engine',
  'MOD-M2-UNIVERSAL-API': 'universal-api',
  'MOD-M2-SOCIAL-MEDIA': 'm2-social-media',
  '23': 'universal-package',
  'MOD-M2-CCP': 'm2-child-control-panel',
  'MOD-AI-CONSOLE': 'ai-platform',
};

const TAB_DISPLAY_NAMES: Record<string, string> = {
  'dashboard': 'Master Dashboard',
  'm2-module': 'Child Tracker',
  'm2-child-control-panel': 'Child Control Panel',
  'm2-alpha': 'M2 Alpha AI',
  'm2-knowledge': 'M2 Knowledge',
  'm2-neural-intelligence': 'Neural Intelligence Engine',
  'm2-workflow-engine': 'Workflow Engine',
  'crashed-centre': 'Crashed Centre',
  'm2-dev-engine': 'Dev Engine',
  'universal-api': 'Universal API Discovery',
  'ai-platform': 'AI Integration Platform',
  'cve': 'Command Visibility Engine',
  'master-repair': 'Master Repair Suite',
  'security': 'Zero-Trust Security',
  'database': 'Database Engine',
  'backup-recovery': 'Backup & Recovery',
  'update-center': 'Update Center',
  'verification': 'System Verification',
  'app-identity': 'App Identity Registry',
  'm2-social-media': 'M2 Social Media',
  'global-communication': 'Global Communication',
  'setlite': 'Satellite Telemetry',
  'system-ai-monitoring': 'System AI Monitoring',
  'advanced-system': 'Advanced & System',
  'm2-sdp': 'Device Presence (SDP)',
  'universal-package': 'Universal Package Hub',
  'themes': 'Themes Engine',
  'global-hover-styles': 'Global Hover Engine',
  'navigation': 'Enterprise Navigation',
  'build': 'Build Engine',
  'framework': 'App Framework',
  'apps': 'Registered Applications',
  'infrastructure': 'Backend Gateway',
};

// Curated bidirectional information-sharing & workflow clusters across M2 Master
const CURATED_PEER_EDGES: CuratedPeerEdge[] = [
  // Intelligence & Knowledge Ecosystem
  { a: 'm2-alpha', b: 'm2-knowledge', sharedChannel: 'Global Research & Knowledge Vault' },
  { a: 'm2-alpha', b: 'm2-neural-intelligence', sharedChannel: 'Neural Token & Embedding Bus' },
  { a: 'm2-alpha', b: 'm2-workflow-engine', sharedChannel: 'Multi-Step Automation Bridge' },
  { a: 'm2-alpha', b: 'crashed-centre', sharedChannel: 'AI Auto-Triage & Self-Healing' },
  { a: 'm2-alpha', b: 'ai-platform', sharedChannel: 'AI Core & Provider Gateway' },
  { a: 'm2-knowledge', b: 'verification', sharedChannel: 'Provenance & Audit Gates' },
  { a: 'm2-knowledge', b: 'm2-neural-intelligence', sharedChannel: 'Semantic Vector Indexing' },
  { a: 'm2-neural-intelligence', b: 'm2-workflow-engine', sharedChannel: 'Agentic Task Execution' },
  { a: 'm2-neural-intelligence', b: 'system-ai-monitoring', sharedChannel: 'Inference Health Metrics' },

  // Parent-Child Fleet & Platform Governance Lifecycle
  { a: 'm2-module', b: 'm2-child-control-panel', sharedChannel: 'Unified Child Control & Tracking' },
  { a: 'm2-module', b: 'app-identity', sharedChannel: 'Child App Serial & Lineage' },
  { a: 'm2-module', b: 'global-communication', sharedChannel: 'SOS & Geofence Alert Gateway' },
  { a: 'm2-child-control-panel', b: 'security', sharedChannel: 'Access PIN & Guardrails' },
  { a: 'm2-dev-engine', b: 'universal-api', sharedChannel: 'Schema & Endpoint Discovery' },
  { a: 'm2-dev-engine', b: 'crashed-centre', sharedChannel: 'Exception Trace & Hotfix' },

  // Resilience, Telemetry & Monitoring
  { a: 'crashed-centre', b: 'master-repair', sharedChannel: 'Root-Cause Architecture Repair' },
  { a: 'system-ai-monitoring', b: 'ai-platform', sharedChannel: 'Model Latency & Provider Logs' },
  { a: 'system-ai-monitoring', b: 'advanced-system', sharedChannel: 'Kernel Performance Console' },

  // Satellite & Global Communications
  { a: 'setlite', b: 'm2-module', sharedChannel: 'GPS Geofence & Location Stream' },
  { a: 'm2-social-media', b: 'global-communication', sharedChannel: 'Omnichannel Dispatch Feed' },
  { a: 'global-communication', b: 'm2-alpha', sharedChannel: 'Voice & Multilingual Dispatch' },

  // Data, Storage, Package, Governance & Verification
  { a: 'database', b: 'backup-recovery', sharedChannel: 'Snapshot & Replication Vault' },
  { a: 'database', b: 'update-center', sharedChannel: 'Schema & Version Migrations' },
  { a: 'database', b: 'm2-module', sharedChannel: 'Encrypted Child Telemetry Store' },
  { a: 'backup-recovery', b: 'update-center', sharedChannel: 'Pre-Update Rollback Safety' },
  { a: 'verification', b: 'cve', sharedChannel: 'Compliance & Policy Checks' },
  { a: 'themes', b: 'global-hover-styles', sharedChannel: 'Shared Skin & Interaction Tokens' },
  { a: 'universal-package', b: 'build', sharedChannel: 'Package Manifest & Dependency Graph' },
  { a: 'universal-package', b: 'framework', sharedChannel: 'Shared SDK Runtime Bundles' },
  { a: 'apps', b: 'm2-child-control-panel', sharedChannel: 'Active Registered App Fleet' },
  { a: 'apps', b: 'app-identity', sharedChannel: 'Canonical App Registry IDs' },
];

class M2PeerModuleBridgeService {
  private history: PeerHopRecord[] = [];
  private forwardStack: PeerHopRecord[] = [];
  private listeners: Set<() => void> = new Set();

  public normalizeTab(rawTab: string): string {
    const clean = (rawTab || '').trim().toLowerCase();
    return TAB_ALIASES[clean] || clean || 'dashboard';
  }

  public getTabDisplayName(tab: string): string {
    const norm = this.normalizeTab(tab);
    if (TAB_DISPLAY_NAMES[norm]) return TAB_DISPLAY_NAMES[norm];
    const mod = m2AuthoritativeModuleRegistryService
      .getAllModulesRaw()
      .find((m) => this.normalizeTab(m.navigation?.targetTab || '') === norm || MODULE_ID_TO_TAB[m.id] === norm);
    return mod?.name || norm;
  }

  private resolveModuleTab(moduleIdOrTab: string): string | null {
    if (MODULE_ID_TO_TAB[moduleIdOrTab]) {
      return MODULE_ID_TO_TAB[moduleIdOrTab];
    }
    const mod = m2AuthoritativeModuleRegistryService
      .getAllModulesRaw()
      .find((m) => m.id === moduleIdOrTab);
    if (mod?.navigation?.targetTab) {
      return this.normalizeTab(mod.navigation.targetTab);
    }
    return null;
  }

  private getModuleIdForTab(tab: string): string {
    const norm = this.normalizeTab(tab);
    const mod = m2AuthoritativeModuleRegistryService
      .getAllModulesRaw()
      .find((m) => this.normalizeTab(m.navigation?.targetTab || '') === norm || MODULE_ID_TO_TAB[m.id] === norm);
    if (mod) return mod.id;
    const entry = Object.entries(MODULE_ID_TO_TAB).find(([, v]) => v === norm);
    return entry ? entry[0] : norm.toUpperCase();
  }

  /**
   * Computes all peer/sibling modules connected to the given activeTab.
   * Combines live `m2AuthoritativeModuleRegistryService` dependencies + reverse consumers
   * + curated bidirectional information-sharing edges, deduplicated by targetTab.
   */
  public getConnectedPeers(currentTab: string): ConnectedPeerLink[] {
    const norm = this.normalizeTab(currentTab);
    if (!norm || norm === 'dashboard') return [];

    const peerMap = new Map<string, ConnectedPeerLink>();
    const addPeer = (link: ConnectedPeerLink) => {
      if (!link.targetTab || link.targetTab === norm || link.targetTab === 'dashboard') return;
      if (!peerMap.has(link.targetTab)) {
        peerMap.set(link.targetTab, link);
      }
    };

    // 1. Authoritative Registry dependencies & reverse dependencies
    const allModules = m2AuthoritativeModuleRegistryService.getAllModulesRaw();
    const currentMods = allModules.filter(
      (m) => this.normalizeTab(m.navigation?.targetTab || '') === norm || MODULE_ID_TO_TAB[m.id] === norm
    );

    for (const curMod of currentMods) {
      for (const depId of curMod.integration?.dependencies || []) {
        const depTab = this.resolveModuleTab(depId);
        if (depTab) {
          addPeer({
            moduleId: depId,
            moduleName: this.getTabDisplayName(depTab),
            targetTab: depTab,
            sharedChannel: curMod.integration?.providesHooks?.[0]
              ? `Shared Hook: ${curMod.integration.providesHooks[0]}`
              : 'Registry Dependency Link',
            relationType: 'DEPENDENCY',
          });
        }
      }

      // Reverse consumers that depend on curMod
      for (const otherMod of allModules) {
        if ((otherMod.integration?.dependencies || []).includes(curMod.id)) {
          const otherTab = this.resolveModuleTab(otherMod.id);
          if (otherTab) {
            addPeer({
              moduleId: otherMod.id,
              moduleName: this.getTabDisplayName(otherTab),
              targetTab: otherTab,
              sharedChannel: otherMod.integration?.providesHooks?.[0]
                ? `Consumer: ${otherMod.integration.providesHooks[0]}`
                : 'Shared Consumer Integration',
              relationType: 'CONSUMER',
            });
          }
        }
      }
    }

    // 2. Curated Bidirectional Information-Sharing Channels
    for (const edge of CURATED_PEER_EDGES) {
      if (edge.a === norm) {
        addPeer({
          moduleId: this.getModuleIdForTab(edge.b),
          moduleName: this.getTabDisplayName(edge.b),
          targetTab: edge.b,
          sharedChannel: edge.sharedChannel,
          relationType: 'BIDIRECTIONAL',
        });
      } else if (edge.b === norm) {
        addPeer({
          moduleId: this.getModuleIdForTab(edge.a),
          moduleName: this.getTabDisplayName(edge.a),
          targetTab: edge.a,
          sharedChannel: edge.sharedChannel,
          relationType: 'BIDIRECTIONAL',
        });
      }
    }

    return Array.from(peerMap.values());
  }

  public areDirectlyConnected(tabA: string, tabB: string): boolean {
    const normB = this.normalizeTab(tabB);
    return this.getConnectedPeers(tabA).some((p) => p.targetTab === normB);
  }

  /**
   * Direct peer-to-peer jump from inside the active module (bypassing M2GlobalModuleHeader).
   */
  public jumpToPeer(
    fromTab: string,
    toTab: string,
    sharedChannel?: string,
    navigatorFn?: (tab: string) => void
  ): string {
    const normFrom = this.normalizeTab(fromTab);
    const normTo = this.normalizeTab(toTab);
    if (!normTo || normFrom === normTo) return normTo;

    const last = this.history[this.history.length - 1];
    if (!last || last.tab !== normFrom) {
      this.history.push({
        tab: normFrom,
        moduleName: this.getTabDisplayName(normFrom),
        sharedChannel,
      });
      if (this.history.length > 20) this.history.shift();
    }
    this.forwardStack = [];

    if (navigatorFn) {
      navigatorFn(normTo);
    } else {
      m2ParentNavigationService.navigateToTab(normTo);
    }

    this.notify();
    return normTo;
  }

  /**
   * Return directly to the previous connected peer module (pushing current onto forward stack so user can toggle back).
   */
  public returnToPreviousPeer(
    currentTab: string,
    navigatorFn?: (tab: string) => void
  ): string | null {
    const normCurrent = this.normalizeTab(currentTab);
    const prev = this.history.pop();
    if (!prev) return null;

    this.forwardStack.push({
      tab: normCurrent,
      moduleName: this.getTabDisplayName(normCurrent),
      sharedChannel: prev.sharedChannel,
    });

    if (navigatorFn) {
      navigatorFn(prev.tab);
    } else {
      m2ParentNavigationService.navigateToTab(prev.tab);
    }

    this.notify();
    return prev.tab;
  }

  /**
   * Toggle forward again back into the peer module we returned from.
   */
  public goForwardPeer(
    currentTab: string,
    navigatorFn?: (tab: string) => void
  ): string | null {
    const normCurrent = this.normalizeTab(currentTab);
    const next = this.forwardStack.pop();
    if (!next) return null;

    this.history.push({
      tab: normCurrent,
      moduleName: this.getTabDisplayName(normCurrent),
      sharedChannel: next.sharedChannel,
    });

    if (navigatorFn) {
      navigatorFn(next.tab);
    } else {
      m2ParentNavigationService.navigateToTab(next.tab);
    }

    this.notify();
    return next.tab;
  }

  public getHopState(currentTab: string): PeerHopState {
    const norm = this.normalizeTab(currentTab);
    return {
      currentTab: norm,
      previousPeer: this.history.length > 0 ? this.history[this.history.length - 1] : null,
      forwardPeer: this.forwardStack.length > 0 ? this.forwardStack[this.forwardStack.length - 1] : null,
      history: [...this.history],
    };
  }

  public clearPeerHistory(): void {
    this.history = [];
    this.forwardStack = [];
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch {}
    });
  }
}

export const m2PeerModuleBridgeService = new M2PeerModuleBridgeService();
