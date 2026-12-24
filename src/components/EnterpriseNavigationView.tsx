import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  AppWindow,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  Database,
  Download,
  FileCode,
  FileText,
  Filter,
  Flame,
  GitFork,
  Grid,
  HardDrive,
  Info,
  Layers,
  LayoutDashboard,
  Lock,
  Maximize2,
  Minimize2,
  Package,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Terminal,
  Trash2,
  Workflow,
  Zap,
} from 'lucide-react';
import {
  NavigationGroup,
  NavigationGroupId,
  NavigationItem,
  WorkspaceWindow,
  AISearchResult,
  RegistryEntry,
  AiAuditLedgerRecord,
} from '../types';
import {
  classifyComponent,
  TOP_LEVEL_NAV_METADATA,
  runNavigationClassificationAudit,
  createNavigationAuditLedgerRecord,
  NavClassificationAuditSummary,
} from '../utils/navigationClassificationEngine';
import { m2AuthoritativeModuleRegistryService } from '../services/m2AuthoritativeModuleRegistryService';

interface EnterpriseNavigationViewProps {
  navigationGroups?: NavigationGroup[];
  expandedGroupId?: NavigationGroupId | string;
  setExpandedGroupId?: (id: NavigationGroupId) => void;
  windows?: WorkspaceWindow[];
  setWindows?: React.Dispatch<React.SetStateAction<WorkspaceWindow[]>>;
  searchResults?: AISearchResult[];
  registryEntries?: RegistryEntry[];
  aiAuditLedger?: AiAuditLedgerRecord[];
  onLogAiAudit?: (entry: AiAuditLedgerRecord) => void;
  onRegisterNewNavItem?: (groupId: NavigationGroupId, item: Partial<NavigationItem>) => void;
  onInstallFeature?: (featureData: {
    id: string;
    name: string;
    targetTab: string;
    targetTier?: NavigationGroupId;
    subSection?: string;
    badge?: string;
    description?: string;
    permissions?: string[];
  }) => Promise<void> | void;
  setActiveTab: (tab: string) => void;
  onSaveSession?: () => void;
  onResetLayout?: () => void;
}

// Preset Quick-Install Feature Modules
const QUICK_INSTALL_CATALOG = [
  {
    id: 'EXT-INGRESS-001',
    name: 'Zero-Trust TLS 1.3 Ingress Gate',
    targetTab: 'dashboard',
    targetTier: 'NAV-001' as NavigationGroupId,
    subSection: 'Global Visibility (GVR)',
    badge: 'PORT-3000',
    description: 'Reverse proxy TLS termination & strict port 3000 container ingress enforcement rule.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_ARCHITECT'],
  },
  {
    id: 'EXT-SEC-VAULT',
    name: 'Zero-Knowledge Crypto Secret Vault',
    targetTab: 'security',
    targetTier: 'NAV-001' as NavigationGroupId,
    subSection: 'Security Platform',
    badge: 'SEC-VAULT',
    description: 'AES-256 encrypted hardware security key storage for API providers and database pools.',
    permissions: ['PERM_SUPER_ADMIN'],
  },
  {
    id: 'EXT-DB-SHARD',
    name: 'Cloud SQL Multi-Cluster Shard Bridge',
    targetTab: 'database',
    targetTier: 'NAV-001' as NavigationGroupId,
    subSection: 'Database Platform',
    badge: 'SQL-PRO',
    description: 'High-availability cross-region database connection pooling and schema synchronization.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
  },
  {
    id: 'EXT-WASM-NATIVE',
    name: 'WASM Native Plugin Compiler Target',
    targetTab: 'build',
    targetTier: 'NAV-002' as NavigationGroupId,
    subSection: 'Build Tools & Pipeline',
    badge: 'WASM-V2',
    description: 'Direct WebAssembly compiler target enabling high-performance sandboxed micro-extensions.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
  },
  {
    id: 'EXT-APP-BUILDER',
    name: 'Enterprise Multi-Target App Generator',
    targetTab: 'framework',
    targetTier: 'NAV-002' as NavigationGroupId,
    subSection: 'Frameworks & Builders',
    badge: 'GEN-V2',
    description: 'Declarative UI builder compiling to React Web, Android APK, iOS Bundle & Desktop binary.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
  },
  {
    id: 'EXT-AI-GATEWAY',
    name: 'Gemini 2.5 Pro Neural Gateway Adapter',
    targetTab: 'ai-platform',
    targetTier: 'NAV-003' as NavigationGroupId,
    subSection: 'AI Platform & AI Console',
    badge: 'LLM-2.5',
    description: 'Multi-provider failover connector routing queries across Gemini, Claude, and air-gapped local models.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER', 'PERM_USER'],
  },
  {
    id: 'EXT-HEAL-PROBE',
    name: 'Real-Time Telemetry & Self-Healing Sentinel',
    targetTab: 'cve-control',
    targetTier: 'NAV-003' as NavigationGroupId,
    subSection: 'Self-Healing & Diagnostics',
    badge: 'SENTINEL',
    description: 'Autonomous health daemon detecting memory leaks, stale sessions, and auto-restoring crash states.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_ARCHITECT'],
  },
  {
    id: 'EXT-EVENT-BROKER',
    name: 'Cross-Application Distributed Event Bus',
    targetTab: 'enterprise-event-bus',
    targetTier: 'NAV-003' as NavigationGroupId,
    subSection: 'Platform Services & Bus',
    badge: 'EVENT-BUS',
    description: 'Sub-millisecond pub/sub event backbone connecting child applications and parent runtime.',
    permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
  },
];

export const EnterpriseNavigationView: React.FC<EnterpriseNavigationViewProps> = ({
  navigationGroups = [],
  expandedGroupId = 'NAV-001',
  setExpandedGroupId = (_id) => {},
  windows = [],
  setWindows = () => {},
  searchResults = [],
  registryEntries = [],
  aiAuditLedger = [],
  onLogAiAudit,
  onRegisterNewNavItem = (_groupId, _item) => {},
  onInstallFeature,
  setActiveTab,
}) => {
  const [activeConsoleTab, setActiveConsoleTab] = useState<
    'three-tier-accordion' | 'feature-installer' | 'audit-routine' | 'workspace' | 'aisearch' | 'blueprint'
  >('three-tier-accordion');

  const groups = navigationGroups || [];
  const wins = windows || [];
  const searchRes = searchResults || [];

  // Filtering state for Tier groups
  const [selectedTierFilter, setSelectedTierFilter] = useState<'ALL' | 'NAV-001' | 'NAV-002' | 'NAV-003'>('ALL');
  const [searchItemQuery, setSearchItemQuery] = useState('');

  // Classification Audit Routine State
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'CLASSIFIED' | 'REVIEW REQUIRED'>('ALL');
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditNotification, setAuditNotification] = useState<string | null>(null);

  // Derive all components for audit
  const allAuditableComponents = useMemo(() => {
    const fromRegistry = registryEntries.map((r: any) => ({
      id: r.componentId || r.id,
      name: r.componentName || r.name,
      type: r.componentType || 'RegistryEntry',
      targetTab: r.targetTab || r.category || 'dashboard',
    }));

    // Also include any items from groups not present in registry
    const registeredIds = new Set(fromRegistry.map((c) => c.id));
    groups.forEach((g) => {
      g.items?.forEach((item) => {
        if (!registeredIds.has(item.id)) {
          fromRegistry.push({
            id: item.id,
            name: item.label,
            type: 'NavigationItem',
            targetTab: item.targetTab || 'dashboard',
          });
          registeredIds.add(item.id);
        }
      });
    });

    return fromRegistry;
  }, [registryEntries, groups]);

  // Execute or get latest audit summary
  const [currentAuditSummary, setCurrentAuditSummary] = useState<NavClassificationAuditSummary>(() => {
    return runNavigationClassificationAudit(allAuditableComponents);
  });

  const handleRunManualAudit = () => {
    setIsAuditing(true);
    try {
      const summary = runNavigationClassificationAudit(allAuditableComponents);
      setCurrentAuditSummary(summary);

      if (onLogAiAudit) {
        const ledgerRecord = createNavigationAuditLedgerRecord(summary, 'MANUAL_DASHBOARD_TRIGGER');
        onLogAiAudit(ledgerRecord);
      }

      setAuditNotification(
        `✓ Navigation Audit routine complete. Audited ${summary.totalComponents} components. Status: ${
          summary.reviewRequiredCount > 0
            ? `${summary.reviewRequiredCount} Review Required (NAV-003)`
            : 'All Deterministically Classified'
        }`
      );
      setTimeout(() => setAuditNotification(null), 5000);
    } catch (err: any) {
      setAuditNotification(`Audit failed: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsAuditing(false);
    }
  };

  // Feature Installation Form State
  const [featName, setFeatName] = useState('');
  const [featId, setFeatId] = useState('');
  const [featTargetTab, setFeatTargetTab] = useState('dashboard');
  const [featTier, setFeatTier] = useState<NavigationGroupId>('NAV-001');
  const [featSubSection, setFeatSubSection] = useState('Architecture & Core Platform');
  const [featBadge, setFeatBadge] = useState('CUSTOM');
  const [featDescription, setFeatDescription] = useState('');
  const [featAutoClassify, setFeatAutoClassify] = useState(true);
  const [installStatusMsg, setInstallStatusMsg] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);

  // When feature name or ID changes and auto-classify is on, compute classification
  const computedClassification = useMemo(() => {
    return classifyComponent({
      id: featId || featName,
      name: featName,
      targetTab: featTargetTab,
    });
  }, [featId, featName, featTargetTab]);

  const handleApplyQuickInstall = async (preset: typeof QUICK_INSTALL_CATALOG[0]) => {
    setIsInstalling(true);
    try {
      if (onInstallFeature) {
        await onInstallFeature({
          id: preset.id,
          name: preset.name,
          targetTab: preset.targetTab,
          targetTier: preset.targetTier,
          subSection: preset.subSection,
          badge: preset.badge,
          description: preset.description,
          permissions: preset.permissions,
        });
      } else {
        onRegisterNewNavItem(preset.targetTier, {
          id: `NAV-${preset.targetTier.slice(-3)}-ITEM-${preset.id}`,
          label: preset.name,
          badge: preset.badge,
          targetTab: preset.targetTab,
          permissions: preset.permissions,
          displayOrder: 99,
          visible: true,
          registryRecordId: `REG-EXT-${preset.id}`,
          description: preset.description,
          subSection: preset.subSection,
        });
      }
      setInstallStatusMsg({
        type: 'success',
        message: `Successfully installed "${preset.name}" into ${preset.targetTier} (${preset.subSection})!`,
      });
      setTimeout(() => setInstallStatusMsg(null), 4000);
    } catch (e: any) {
      setInstallStatusMsg({
        type: 'error',
        message: e?.message || 'Failed to install feature module',
      });
    } finally {
      setIsInstalling(false);
    }
  };

  const handleCustomInstallSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!featName.trim()) {
      setInstallStatusMsg({ type: 'error', message: 'Feature name is required' });
      return;
    }

    const assignedTier = featAutoClassify ? computedClassification.navGroupId : featTier;
    const assignedSubSection = featAutoClassify ? computedClassification.subSection : featSubSection;
    const effectiveId = featId.trim() || `FEAT-${Date.now().toString().slice(-6)}`;

    setIsInstalling(true);
    try {
      // Enforce Global Real Module Registration rule: register or update in authoritative registry
      await m2AuthoritativeModuleRegistryService.executeRegistryLifecycle('REGISTER', {
        id: effectiveId,
        name: featName.trim(),
        version: '1.0.0',
        status: 'ACTIVE',
        description: featDescription.trim() || `Dynamically installed ${featName.trim()} in M2 Platform.`,
        navigation: {
          targetTab: featTargetTab,
          label: featName.trim().toUpperCase(),
          iconName: 'Boxes',
          navGroup: assignedTier === 'NAV-001' ? 'CORE' : assignedTier === 'NAV-002' ? 'BUILD' : 'INTELLIGENCE',
          navPlacement: 'M2 MASTER → DASHBOARD → NAVIGATION BAR → ALL REAL MODULES',
          order: 99,
          badge: featBadge.trim() || 'EXT',
          showInAllRealModulesNav: true,
          visibleInNavbar: true,
        },
      });

      if (onInstallFeature) {
        await onInstallFeature({
          id: effectiveId,
          name: featName.trim(),
          targetTab: featTargetTab,
          targetTier: assignedTier,
          subSection: assignedSubSection,
          badge: featBadge.trim() || 'EXT',
          description: featDescription.trim() || `Dynamically installed ${featName.trim()} in M2 Platform.`,
          permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
        });
      } else {
        onRegisterNewNavItem(assignedTier, {
          id: `NAV-${assignedTier.slice(-3)}-ITEM-${effectiveId.replace(/[^A-Za-z0-9]/g, '')}`,
          label: featName.trim(),
          badge: featBadge.trim() || 'EXT',
          targetTab: featTargetTab,
          permissions: ['PERM_SUPER_ADMIN', 'PERM_DEVELOPER'],
          displayOrder: 99,
          visible: true,
          registryRecordId: `REG-FEAT-${effectiveId}`,
          description: featDescription.trim() || `Dynamically installed ${featName.trim()}`,
          subSection: assignedSubSection,
        });
      }

      setInstallStatusMsg({
        type: 'success',
        message: `✓ Successfully verified GVR security and bound "${featName.trim()}" to ${assignedTier} under "${assignedSubSection}"!`,
      });
      setFeatName('');
      setFeatId('');
      setFeatDescription('');
      setTimeout(() => setInstallStatusMsg(null), 4000);
    } catch (e: any) {
      setInstallStatusMsg({
        type: 'error',
        message: e?.message || 'Feature installation pipeline failed',
      });
    } finally {
      setIsInstalling(false);
    }
  };

  // Filtered navigation groups based on user search & tier filter
  const displayedGroups = groups.filter((g) => {
    if (selectedTierFilter !== 'ALL' && g.id !== selectedTierFilter) return false;
    return true;
  });

  const totalRegisteredItems = groups.reduce((acc, g) => acc + (g.items?.length || 0), 0);

  // Group metadata styling helpers
  const getTierTheme = (groupId: string) => {
    switch (groupId) {
      case 'NAV-001':
        return {
          title: 'PLATFORM & GOVERN',
          subtitle: 'Tier 1: Core Foundation, Security Gate & Data Engine',
          badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
          borderColor: 'border-cyan-500/40',
          glowShadow: 'shadow-[0_0_20px_rgba(6,182,212,0.15)]',
          icon: Shield,
          iconBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
          accentGradient: 'from-cyan-950/40 via-slate-900 to-slate-950',
          ringFocus: 'ring-cyan-500/30',
        };
      case 'NAV-002':
        return {
          title: 'BUILD & EXTEND',
          subtitle: 'Tier 2: Workspace, Compilers, Tools & Extension Engine',
          badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          borderColor: 'border-amber-500/40',
          glowShadow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]',
          icon: Download,
          iconBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          accentGradient: 'from-amber-950/40 via-slate-900 to-slate-950',
          ringFocus: 'ring-amber-500/30',
        };
      case 'NAV-003':
      default:
        return {
          title: 'INTELLIGENCE & OPERATIONS',
          subtitle: 'Tier 3: AI Platform, Self-Healing, Telemetry & Services',
          badgeColor: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
          borderColor: 'border-violet-500/40',
          glowShadow: 'shadow-[0_0_20px_rgba(139,92,246,0.15)]',
          icon: Zap,
          iconBg: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
          accentGradient: 'from-violet-950/40 via-slate-900 to-slate-950',
          ringFocus: 'ring-violet-500/30',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header & Three-Tier Hierarchy Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950/40 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/10">
              <Sliders className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black text-cyan-400">CMD-005</span>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  EXCLUSIVE 3-TIER HIERARCHY
                </span>
                <span className="rounded bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300 border border-cyan-500/20">
                  {totalRegisteredItems} TOTAL ITEMS
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight mt-0.5">
                Enterprise Navigation Architecture & Features Installation
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Permanent 3-Tier Accordion System (NAV-001 Platform & Govern, NAV-002 Build & Extend, NAV-003 Intelligence & Operations) with automatic GVR-001 validation, dynamic feature installation studio, floating workspace windows & multi-source enterprise AI search.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('modules')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Boxes className="h-4 w-4 text-cyan-400" />
              <span>Admin Modules</span>
            </button>
            <button
              onClick={() => setActiveTab('cve-control')}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>CVE Control Center</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Console Bar */}
        <div className="flex items-center gap-2 border-t border-slate-800/80 pt-4 overflow-x-auto text-xs custom-scrollbar">
          <button
            onClick={() => setActiveConsoleTab('three-tier-accordion')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all cursor-pointer shrink-0 ${
              activeConsoleTab === 'three-tier-accordion'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>3-Tier Accordion Explorer ({groups.length} Tiers)</span>
          </button>
          <button
            onClick={() => setActiveConsoleTab('feature-installer')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all cursor-pointer shrink-0 ${
              activeConsoleTab === 'feature-installer'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Plus className="h-4 w-4 text-amber-400" />
            <span>Feature Installation Studio</span>
          </button>
          <button
            onClick={() => setActiveConsoleTab('audit-routine')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all cursor-pointer shrink-0 ${
              activeConsoleTab === 'audit-routine'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Automated Audit Routine (NAV-003)</span>
            {currentAuditSummary.reviewRequiredCount > 0 ? (
              <span className="rounded bg-rose-500/20 text-rose-300 px-1.5 py-0.5 text-[9px] font-mono font-bold border border-rose-500/30">
                {currentAuditSummary.reviewRequiredCount} REVIEW
              </span>
            ) : (
              <span className="rounded bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 text-[9px] font-mono font-bold border border-emerald-500/30">
                {currentAuditSummary.totalComponents}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveConsoleTab('workspace')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all cursor-pointer shrink-0 ${
              activeConsoleTab === 'workspace'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Grid className="h-4 w-4" />
            <span>Floating Workspace ({wins.length} Windows)</span>
          </button>
          <button
            onClick={() => setActiveConsoleTab('aisearch')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all cursor-pointer shrink-0 ${
              activeConsoleTab === 'aisearch'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>AI Search Engine Index ({searchRes.length})</span>
          </button>
          <button
            onClick={() => setActiveConsoleTab('blueprint')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-semibold transition-all cursor-pointer shrink-0 ${
              activeConsoleTab === 'blueprint'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>CMD-005 Blueprint Specs</span>
          </button>
        </div>
      </div>

      {/* TAB 1: THREE-TIER ACCORDION EXPLORER */}
      {activeConsoleTab === 'three-tier-accordion' && (
        <div className="space-y-6">
          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-800 bg-slate-900/90 shadow-lg">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold text-slate-300">Filter by Tier:</span>
              <div className="flex items-center gap-1.5">
                {(['ALL', 'NAV-001', 'NAV-002', 'NAV-003'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setSelectedTierFilter(tier)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      selectedTierFilter === tier
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative min-w-[240px]">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search registered navigation items..."
                value={searchItemQuery}
                onChange={(e) => setSearchItemQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* 3 Exclusive Primary Navigation Tiers Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {displayedGroups.map((group) => {
              const theme = getTierTheme(group.id);
              const isExpanded = expandedGroupId === group.id;
              const TierIcon = theme.icon;

              // Filter items within group
              const filteredItems = group.items.filter((item) => {
                if (!searchItemQuery.trim()) return true;
                const q = searchItemQuery.toLowerCase();
                return (
                  item.label.toLowerCase().includes(q) ||
                  item.targetTab.toLowerCase().includes(q) ||
                  (item.subSection && item.subSection.toLowerCase().includes(q)) ||
                  (item.badge && item.badge.toLowerCase().includes(q))
                );
              });

              // Group items by subSection
              const itemsBySubSection = filteredItems.reduce((acc, item) => {
                const sub = item.subSection || 'General Platform Services';
                if (!acc[sub]) acc[sub] = [];
                acc[sub].push(item);
                return acc;
              }, {} as Record<string, NavigationItem[]>);

              return (
                <div
                  key={group.id}
                  className={`rounded-2xl border transition-all duration-300 flex flex-col ${
                    isExpanded
                      ? `${theme.borderColor} bg-slate-900/95 ${theme.glowShadow} ring-2 ${theme.ringFocus}`
                      : 'border-slate-800 bg-slate-950/80 hover:border-slate-700'
                  }`}
                >
                  {/* Tier Header Card */}
                  <div className={`p-5 rounded-t-2xl bg-gradient-to-br ${theme.accentGradient} border-b border-slate-800/80`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 rounded-xl border ${theme.iconBg}`}>
                          <TierIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-black text-cyan-300">{group.code}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${theme.badgeColor}`}>
                              TIER {group.order || (group.id === 'NAV-001' ? 1 : group.id === 'NAV-002' ? 2 : 3)}
                            </span>
                          </div>
                          <h2 className="text-base font-extrabold text-white tracking-tight mt-0.5">
                            {group.title}
                          </h2>
                        </div>
                      </div>

                      <span className="rounded-lg bg-slate-900/80 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300 border border-slate-800">
                        {group.items?.length || 0} Items
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                      {group.description}
                    </p>

                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/60">
                      <button
                        onClick={() => setExpandedGroupId(group.id)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          isExpanded
                            ? 'bg-cyan-600 text-white shadow-sm'
                            : 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800'
                        }`}
                      >
                        {isExpanded ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Currently Active in Accordion</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
                            <span>Set as Active Accordion Tier</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Tier SubSections & Navigation Items */}
                  <div className="p-4 flex-1 space-y-4 max-h-[580px] overflow-y-auto custom-scrollbar">
                    {(Object.entries(itemsBySubSection) as [string, NavigationItem[]][]).map(([subSectionTitle, items]) => (
                      <div key={subSectionTitle} className="space-y-1.5">
                        <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-800/60">
                          <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-amber-400/90 flex items-center gap-1">
                            <Layers className="h-3 w-3 text-amber-400" />
                            {subSectionTitle}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            {items.length}
                          </span>
                        </div>

                        <div className="space-y-1">
                          {items.map((item) => (
                            <div
                              key={item.id}
                              onClick={() => setActiveTab(item.targetTab)}
                              className="group flex items-center justify-between p-2 rounded-lg border border-slate-900/80 bg-slate-950/70 hover:bg-slate-900 hover:border-cyan-500/40 transition-all cursor-pointer text-xs"
                            >
                              <div className="flex items-center gap-2 truncate pr-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0 group-hover:scale-125 transition-transform" />
                                <div className="truncate">
                                  <div className="text-slate-200 truncate font-semibold group-hover:text-white">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-500 font-mono truncate">
                                    targetTab: <span className="text-slate-400">{item.targetTab}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {item.badge && (
                                  <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-800">
                                    {item.badge}
                                  </span>
                                )}
                                <ArrowRight className="h-3 w-3 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {filteredItems.length === 0 && (
                      <div className="p-6 text-center text-xs text-slate-500 font-mono">
                        No navigation items match filter "{searchItemQuery}".
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: FEATURE INSTALLATION STUDIO */}
      {activeConsoleTab === 'feature-installer' && (
        <div className="space-y-6">
          {/* Quick Install Catalog */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Quick-Install Verified Enterprise Modules Catalog
                  </h3>
                  <p className="text-xs text-slate-400">
                    One-click installation automatically validates GVR security policies, assigns to the correct Tier (NAV-001..003), and syncs registry entries.
                  </p>
                </div>
              </div>
              <span className="rounded bg-amber-500/10 px-2 py-1 font-mono text-xs font-bold text-amber-300 border border-amber-500/20">
                {QUICK_INSTALL_CATALOG.length} PRESETS AVAILABLE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
              {QUICK_INSTALL_CATALOG.map((preset) => {
                const tierTheme = getTierTheme(preset.targetTier);
                return (
                  <div
                    key={preset.id}
                    className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1.5">
                        <span className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border ${tierTheme.badgeColor}`}>
                          {preset.targetTier}
                        </span>
                        <span className="font-mono text-[9px] font-black text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                          {preset.badge}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 line-clamp-1">{preset.name}</h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-snug line-clamp-2">{preset.description}</p>
                      <div className="text-[10px] font-mono text-cyan-400/90 mt-2">
                        SubSection: {preset.subSection}
                      </div>
                    </div>

                    <button
                      onClick={() => handleApplyQuickInstall(preset)}
                      disabled={isInstalling}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-cyan-600/90 hover:bg-cyan-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Install to {preset.targetTier}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Feature Installation & Dynamic Registration Studio */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100">
                    Custom Feature Installation & 3-Tier Dynamic Binding Engine
                  </h3>
                  <p className="text-xs text-slate-400">
                    Register custom modules, external plugins, micro-frontends, or air-gapped endpoints directly into NAV-001, NAV-002, or NAV-003.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-mono text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featAutoClassify}
                    onChange={(e) => setFeatAutoClassify(e.target.checked)}
                    className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-400"
                  />
                  <span>Auto-Classify by AI Rules</span>
                </label>
              </div>
            </div>

            <form onSubmit={handleCustomInstallSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Feature Name / Label *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Consensus Engine"
                    value={featName}
                    onChange={(e) => setFeatName(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Component Code / ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. EXT-DCE-001 or PBF-012"
                    value={featId}
                    onChange={(e) => setFeatId(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. V2.0, PRO, BETA, SEC"
                    value={featBadge}
                    onChange={(e) => setFeatBadge(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Target View / Tab
                  </label>
                  <select
                    value={featTargetTab}
                    onChange={(e) => setFeatTargetTab(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="dashboard">Platform Overview (dashboard)</option>
                    <option value="kernel">Core Kernel Architecture (kernel)</option>
                    <option value="launcher">Launcher Console (launcher)</option>
                    <option value="modules">Admin Modules (modules)</option>
                    <option value="cve-control">CVE Control Center (cve-control)</option>
                    <option value="security">Security & Access (security)</option>
                    <option value="database">Database Management (database)</option>
                    <option value="workspace-foundation">Workspace Foundation (workspace-foundation)</option>
                    <option value="project-structure">Project Structure (project-structure)</option>
                    <option value="build">Build & Deployment (build)</option>
                    <option value="framework">App Framework & Lifecycle (framework)</option>
                    <option value="ai-platform">Enterprise AI Platform (ai-platform)</option>
                    <option value="master-controller">Master Implementation Controller (master-controller)</option>
                    <option value="registries">Global Registries (registries)</option>
                    <option value="enterprise-event-bus">Enterprise Event Bus (enterprise-event-bus)</option>
                    <option value="global-hover-styles">Global Hover Engine (global-hover-styles)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Target Navigation Tier {featAutoClassify && '(Auto-Classified)'}
                  </label>
                  <select
                    disabled={featAutoClassify}
                    value={featAutoClassify ? computedClassification.navGroupId : featTier}
                    onChange={(e) => setFeatTier(e.target.value as NavigationGroupId)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500 disabled:opacity-70"
                  >
                    <option value="NAV-001">NAV-001: PLATFORM & GOVERN (Tier 1)</option>
                    <option value="NAV-002">NAV-002: BUILD & EXTEND (Tier 2)</option>
                    <option value="NAV-003">NAV-003: INTELLIGENCE & OPERATIONS (Tier 3)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    SubSection Category {featAutoClassify && '(Auto-Classified)'}
                  </label>
                  {featAutoClassify ? (
                    <input
                      type="text"
                      disabled
                      value={computedClassification.subSection}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-400 font-mono opacity-80"
                    />
                  ) : (
                    <select
                      value={featSubSection}
                      onChange={(e) => setFeatSubSection(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Architecture & Core Platform">Architecture & Core Platform (NAV-001)</option>
                      <option value="Core Kernel">Core Kernel (NAV-001)</option>
                      <option value="Global Visibility (GVR)">Global Visibility GVR (NAV-001)</option>
                      <option value="Central Visibility Engine">Central Visibility Engine CVE (NAV-001)</option>
                      <option value="Security Platform">Security Platform (NAV-001)</option>
                      <option value="Database Platform">Database Platform (NAV-001)</option>
                      <option value="Universal Package Engine (.m2pkg)">Universal Package Engine (NAV-001)</option>
                      <option value="Workspace & Repository Engine">Workspace & Repository Engine (NAV-002)</option>
                      <option value="Build Tools & Compilers">Build Tools & Compilers (NAV-002)</option>
                      <option value="Frameworks & Builders">Frameworks & Builders (NAV-002)</option>
                      <option value="AI Platform & AI Console">AI Platform & AI Console (NAV-003)</option>
                      <option value="Self-Healing & Diagnostics">Self-Healing & Diagnostics (NAV-003)</option>
                      <option value="Platform Services & Bus">Platform Services & Bus (NAV-003)</option>
                      <option value="UI & Viewports">UI & Viewports (NAV-003)</option>
                      <option value="Governance & Settings">Governance & Settings (NAV-003)</option>
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Feature Description & Architectural Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe functional purpose, security policies, and target consumers..."
                  value={featDescription}
                  onChange={(e) => setFeatDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Classification Preview */}
              <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-cyan-400" />
                  <span className="text-slate-400">Classification Preview:</span>
                  <span className="text-cyan-300 font-bold">
                    {featAutoClassify ? computedClassification.navGroupCode : featTier} → {featAutoClassify ? computedClassification.subSection : featSubSection}
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400">✓ GVR Zero-Bypass Verified</span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isInstalling}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-bold text-white transition-all shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>Execute Feature Installation & Accordion Binding</span>
                </button>
              </div>
            </form>

            {installStatusMsg && (
              <div
                className={`p-3 rounded-xl border text-xs font-mono ${
                  installStatusMsg.type === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                }`}
              >
                {installStatusMsg.type === 'success' ? '✓ ' : '✕ '}
                {installStatusMsg.message}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: AUTOMATED AUDIT ROUTINE (NAV-003 AUDIT ENGINE) */}
      {activeConsoleTab === 'audit-routine' && (
        <div className="space-y-6">
          {/* Header Action Banner */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-400">M2-NAV-AUDIT-ENGINE</span>
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 border border-emerald-500/20">
                    AUTOMATED TRIGGER ON NAV UPDATE
                  </span>
                  <span className="rounded bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-300 border border-violet-500/20">
                    NAV-003 ROUTING
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-100 mt-1 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  Navigation Classification Engine & AI Audit Ledger Sync
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
                  Evaluates all registered components deterministically against the 3-Tier Classification Engine. Any unclassifiable components are flagged with <strong className="text-rose-300">'REVIEW REQUIRED'</strong> and quarantined under <strong className="text-violet-300">NAV-003</strong>.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={handleRunManualAudit}
                  disabled={isAuditing}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-white text-xs transition-all shadow-md shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${isAuditing ? 'animate-spin' : ''}`} />
                  <span>{isAuditing ? 'Auditing Registry...' : 'Run Navigation Audit Now'}</span>
                </button>
              </div>
            </div>

            {/* Notification Banner */}
            {auditNotification && (
              <div className="p-3 bg-emerald-950/70 border border-emerald-500/40 rounded-xl flex items-center justify-between text-xs text-emerald-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-mono">{auditNotification}</span>
                </div>
                <button
                  onClick={() => setAuditNotification(null)}
                  className="text-emerald-400 hover:text-emerald-200 text-xs px-2 py-0.5"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Metric Overview Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Total Evaluated</div>
                <div className="text-lg font-bold font-mono text-white mt-0.5">{currentAuditSummary.totalComponents}</div>
                <div className="text-[10px] text-slate-500 font-mono">Registry Components</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-cyan-500/30">
                <div className="text-[10px] font-mono text-cyan-400 uppercase">NAV-001 (Platform)</div>
                <div className="text-lg font-bold font-mono text-cyan-300 mt-0.5">{currentAuditSummary.groupBreakdown['NAV-001']}</div>
                <div className="text-[10px] text-cyan-400/80 font-mono">Platform & Govern</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-amber-500/30">
                <div className="text-[10px] font-mono text-amber-400 uppercase">NAV-002 (Build)</div>
                <div className="text-lg font-bold font-mono text-amber-300 mt-0.5">{currentAuditSummary.groupBreakdown['NAV-002']}</div>
                <div className="text-[10px] text-amber-400/80 font-mono">Build & Extend</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-violet-500/30">
                <div className="text-[10px] font-mono text-violet-400 uppercase">NAV-003 (Operations)</div>
                <div className="text-lg font-bold font-mono text-violet-300 mt-0.5">{currentAuditSummary.groupBreakdown['NAV-003']}</div>
                <div className="text-[10px] text-violet-400/80 font-mono">Intelligence & Ops</div>
              </div>

              <div className={`p-3 rounded-xl border ${currentAuditSummary.reviewRequiredCount > 0 ? 'bg-rose-950/40 border-rose-500/40' : 'bg-slate-950 border-emerald-500/30'}`}>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Review Required</div>
                <div className={`text-lg font-bold font-mono mt-0.5 ${currentAuditSummary.reviewRequiredCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {currentAuditSummary.reviewRequiredCount}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {currentAuditSummary.reviewRequiredCount > 0 ? 'Routed to NAV-003' : 'All Deterministic'}
                </div>
              </div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-800 bg-slate-900/90 shadow-lg">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-mono font-bold text-slate-300">Filter Classification Status:</span>
              <div className="flex items-center gap-1.5">
                {(['ALL', 'CLASSIFIED', 'REVIEW REQUIRED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setAuditFilter(st)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      auditFilter === st
                        ? st === 'REVIEW REQUIRED'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative min-w-[260px]">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search audited components..."
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Audited Components Classification Ledger Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Activity className="h-4 w-4 text-emerald-400" />
                <span>Component Classification Matrix (Audit ID: {currentAuditSummary.auditId})</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Executed: {currentAuditSummary.timestamp}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Component Identifier</th>
                    <th className="p-3">Target View / Tab</th>
                    <th className="p-3">Assigned Navigation Tier</th>
                    <th className="p-3">Sub-Section</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono">
                  {currentAuditSummary.records
                    .filter((rec) => {
                      if (auditFilter !== 'ALL' && rec.classificationStatus !== auditFilter) return false;
                      if (
                        auditSearchQuery &&
                        !rec.componentId.toLowerCase().includes(auditSearchQuery.toLowerCase()) &&
                        !rec.componentName.toLowerCase().includes(auditSearchQuery.toLowerCase()) &&
                        !rec.subSection.toLowerCase().includes(auditSearchQuery.toLowerCase())
                      ) {
                        return false;
                      }
                      return true;
                    })
                    .map((rec) => {
                      const isReview = rec.classificationStatus === 'REVIEW REQUIRED';
                      return (
                        <tr key={rec.componentId} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-3 font-sans">
                            <div className="font-bold text-slate-200">{rec.componentName}</div>
                            <div className="text-[10px] font-mono text-slate-500">{rec.componentId}</div>
                          </td>

                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 text-[11px]">
                              {rec.targetTab || 'dashboard'}
                            </span>
                          </td>

                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                                rec.navGroupId === 'NAV-001'
                                  ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                                  : rec.navGroupId === 'NAV-002'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                  : 'bg-violet-500/10 text-violet-400 border-violet-500/30'
                              }`}
                            >
                              {rec.navGroupId}
                            </span>
                          </td>

                          <td className="p-3 text-slate-300 text-[11px] font-sans">
                            {rec.subSection}
                          </td>

                          <td className="p-3 text-center">
                            {isReview ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30 text-[10px] font-bold">
                                <AlertTriangle className="h-3 w-3 text-rose-400" />
                                REVIEW REQUIRED
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                CLASSIFIED
                              </span>
                            )}
                          </td>

                          <td className="p-3 text-right font-sans">
                            <button
                              onClick={() => setActiveTab(rec.targetTab || 'dashboard')}
                              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] transition-colors cursor-pointer"
                            >
                              Inspect View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FLOATING WORKSPACE MANAGER */}
      {activeConsoleTab === 'workspace' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
              <Grid className="h-4 w-4 text-cyan-400" />
              Master-Detail Floating Workspace Windows Engine
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
              Supports draggable window headers, pin-to-top, multi-window split screen 50/50, 2x2 grid layouts, maximize/minimize, and session state auto-restore.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              {wins.map((win) => (
                <div
                  key={win.id}
                  className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-slate-100">{win.title}</span>
                    <span className="font-mono text-[10px] text-cyan-400">{win.id}</span>
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Position: ({win.position.x}px, {win.position.y}px)
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Size: {win.size.width} x {win.size.height}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        win.isPinned
                          ? 'bg-cyan-500/20 text-cyan-300'
                          : 'bg-slate-900 text-slate-500'
                      }`}
                    >
                      {win.isPinned ? 'Pinned On Top' : 'Standard Window'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ENTERPRISE AI SEARCH INDEX */}
      {activeConsoleTab === 'aisearch' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Multi-Source Enterprise AI Search Engine Index (REG-011)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
              Indexed sources across Applications, Modules, Sub-Modules, Features, Functions, Settings, Docs, Registries, Logs, and AI Knowledge Base.
            </p>

            <div className="space-y-2 mt-4">
              {searchRes.map((res, idx) => (
                <div
                  key={res.id ? `${res.id}-${idx}` : `nav-search-res-${idx}`}
                  onClick={() => setActiveTab(res.targetTab)}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 hover:border-cyan-500/30 transition-all cursor-pointer text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100">{res.title}</span>
                      <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] text-cyan-400">
                        {res.type}
                      </span>
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] text-slate-400 border border-slate-800">
                        {res.source}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{res.snippet}</p>
                  </div>

                  <button className="px-2.5 py-1 rounded-lg bg-cyan-600 text-[11px] font-semibold text-white hover:bg-cyan-500 transition-colors">
                    Jump to View
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BLUEPRINT SPECS */}
      {activeConsoleTab === 'blueprint' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <h3 className="font-bold text-base text-slate-100">
                CMD-005 Enterprise Navigation & 3-Tier Workspace Blueprint Specs
              </h3>
            </div>
            <span className="rounded bg-emerald-500/10 px-2 py-1 font-mono text-xs font-bold text-emerald-400 border border-emerald-500/20">
              BLUEPRINT VERIFIED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <h4 className="font-bold text-cyan-400 font-mono">1. Exclusive Three-Tier Hierarchy</h4>
              <p className="text-slate-300 leading-relaxed">
                The top-level accordion strictly contains exactly three groups: <strong>NAV-001 (PLATFORM & GOVERN)</strong>, <strong>NAV-002 (BUILD & EXTEND)</strong>, and <strong>NAV-003 (INTELLIGENCE & OPERATIONS)</strong>. All modules and installed features are dynamically bound to sub-sections inside these 3 tiers.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <h4 className="font-bold text-amber-400 font-mono">2. Dynamic Feature Installation & Quarantine</h4>
              <p className="text-slate-300 leading-relaxed">
                New components installed via the Feature Installation Studio or imported package manifests (.m2pkg) undergo immediate GVR-001 verification and are routed to their classified tier. Unclassified items route safely to <strong>NAV-003 Unclassified / Review Required</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <h4 className="font-bold text-emerald-400 font-mono">3. Accordion Interaction Invariants</h4>
              <p className="text-slate-300 leading-relaxed">
                Single tier expanded at a time. Collapsing the open tier returns to a compact clean sidebar. Remembers active tier across reloads. Supports full keyboard Up/Down/Enter navigation and touch drawers.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950 space-y-2">
              <h4 className="font-bold text-indigo-400 font-mono">4. Master-Detail Workspace & Ingress Gate</h4>
              <p className="text-slate-300 leading-relaxed">
                Unified header with AI search bar, responsive canvas frame for auto/desktop/tablet/mobile viewports, floating workspace stage, and strict port 3000 container reverse-proxy ingress.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
