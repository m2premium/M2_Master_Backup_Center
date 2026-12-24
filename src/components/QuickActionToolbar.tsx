import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Camera,
  RotateCcw,
  Zap,
  CheckCircle2,
  Sparkles,
  Loader2,
  Cpu,
  Layers,
  HardDrive,
  Database,
  Terminal,
  Activity,
  ArrowUpRight,
  Bug,
  HeartPulse,
  Package,
  Wrench,
  Boxes,
  Lock,
  RefreshCw,
  GripVertical
} from 'lucide-react';

export interface QuickActionToolbarProps {
  activeTab: string;
  onTriggerAction?: (actionId: string, cmdId: string) => void;
  onNavigateTab?: (tabId: string) => void;
}

interface CommandActionConfig {
  cmdId: string;
  cmdTitle: string;
  actions: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    description: string;
  }[];
}

const COMMAND_ACTION_REGISTRY: Record<string, CommandActionConfig> = {
  // CMD-001
  'workspace-foundation': {
    cmdId: 'CMD-001',
    cmdTitle: 'Workspace Foundation',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Validate workspace hierarchy & path boundaries' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot workspace foundation state' },
      { id: 'verify-environment', label: 'Verify Environment', icon: Terminal, accentColor: 'text-yellow-400 hover:bg-yellow-500/20 border-yellow-500/30', description: 'Check Node/Vite runtimes & port 3000 ingress' },
    ],
  },
  'development-workspace': {
    cmdId: 'CMD-001',
    cmdTitle: 'Workspace Foundation',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Validate workspace hierarchy & path boundaries' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot workspace foundation state' },
    ],
  },
  'cmd-001': {
    cmdId: 'CMD-001',
    cmdTitle: 'Workspace Foundation',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Validate workspace hierarchy & path boundaries' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot workspace foundation state' },
    ],
  },

  // CMD-002
  'project-structure': {
    cmdId: 'CMD-002',
    cmdTitle: 'Project Structure Manager',
    actions: [
      { id: 'run-ast-scan', label: 'AST Structure Scan', icon: Layers, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Scan 18 standardized directory paths' },
      { id: 'enforce-hierarchy', label: 'Enforce Hierarchy', icon: ShieldCheck, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Lock protected kernel & recovery directories' },
      { id: 'create-structure-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Backup directory manifest hash' },
    ],
  },
  'cmd-002': {
    cmdId: 'CMD-002',
    cmdTitle: 'Project Structure Manager',
    actions: [
      { id: 'run-ast-scan', label: 'AST Structure Scan', icon: Layers, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Scan 18 standardized directory paths' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Lock protected kernel & recovery directories' },
    ],
  },

  // CMD-003
  'enterprise-configuration-engine': {
    cmdId: 'CMD-003',
    cmdTitle: 'Configuration & Repositories',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Scan 17 source repos & system vaults' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Generate snapshot in .m2recovery' },
      { id: 'sync-all-repos', label: 'Sync 17 Repositories', icon: RotateCcw, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Sync standard and hidden repo structures' },
    ],
  },
  'source-repository-manager': {
    cmdId: 'CMD-003',
    cmdTitle: 'Source Repository Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Scan 17 source repos & system vaults' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Generate snapshot in .m2recovery' },
      { id: 'sync-all-repos', label: 'Sync Repositories', icon: RotateCcw, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Run complete branch & checksum sync' },
    ],
  },
  'cmd-003': {
    cmdId: 'CMD-003',
    cmdTitle: 'Enterprise Config Engine',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify all config files & schema tokens' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Create config snapshot point' },
    ],
  },

  // Service Mesh & Launcher
  'enterprise-service-manager': {
    cmdId: 'SVC-MESH',
    cmdTitle: 'Enterprise Service Manager',
    actions: [
      { id: 'run-service-health', label: 'Health Telemetry Scan', icon: Activity, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Probe 12 enterprise micro-services' },
      { id: 'restart-degraded', label: 'Auto-Restart Degraded', icon: RotateCcw, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Execute zero-downtime service recycling' },
      { id: 'create-service-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-yellow-400 hover:bg-yellow-500/20 border-yellow-500/30', description: 'Snapshot service registry definitions' },
    ],
  },
  'development-launcher': {
    cmdId: 'LAUNCHER',
    cmdTitle: 'Development Launcher Console',
    actions: [
      { id: 'run-launcher-check', label: 'Run Boot Health Check', icon: Activity, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify 8 launcher stages and database sockets' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot launcher configuration' },
    ],
  },
  'cmd-004': {
    cmdId: 'SVC-MESH',
    cmdTitle: 'Enterprise Service Manager',
    actions: [
      { id: 'run-service-health', label: 'Run Integrity Scan', icon: Activity, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Probe enterprise micro-services' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot service registry' },
    ],
  },

  // CMD-005
  'environment-profile-manager': {
    cmdId: 'CMD-005',
    cmdTitle: 'Environment Profiles',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Validate Production / Staging / Dev env tokens' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save profile parameters snapshot' },
      { id: 'sync-env-keys', label: 'Sync Env Keys', icon: Zap, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Validate .env.example parity' },
    ],
  },
  'enterprise-dependency-manager': {
    cmdId: 'CMD-005',
    cmdTitle: 'Dependency Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Dependency Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Check for circular references & missing packages' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot dependency DAG tree' },
    ],
  },
  'cmd-005': {
    cmdId: 'CMD-005',
    cmdTitle: 'Environment Profile Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Validate production and staging profiles' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save profile snapshot' },
    ],
  },

  // CMD-006
  'ai-config-manager': {
    cmdId: 'CMD-006',
    cmdTitle: 'AI Configuration Manager',
    actions: [
      { id: 'run-ai-diagnostic', label: 'AI Diagnostic Probe', icon: Sparkles, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Check Gemini API latency & rate limit headroom' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot prompt models & fine-tuning states' },
      { id: 'enforce-guardrails', label: 'Enforce AI Guardrails', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify token quotas & content filters' },
    ],
  },
  'enterprise-startup-manager': {
    cmdId: 'CMD-006',
    cmdTitle: 'Startup Manager',
    actions: [
      { id: 'run-startup-audit', label: 'Audit Boot Sequence', icon: Cpu, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Inspect 18 boot stage execution times' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save boot order configuration' },
    ],
  },
  'cmd-006': {
    cmdId: 'CMD-006',
    cmdTitle: 'AI Configuration Manager',
    actions: [
      { id: 'run-ai-diagnostic', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Check AI configuration parameters' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save AI config checkpoint' },
    ],
  },

  // CMD-007
  'db-config-manager': {
    cmdId: 'CMD-007',
    cmdTitle: 'Database Configuration Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Probe pool connections & migration indexes' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save schema snapshot & transaction log' },
      { id: 'test-pool-latency', label: 'Test Pool Latency', icon: Database, accentColor: 'text-yellow-400 hover:bg-yellow-500/20 border-yellow-500/30', description: 'Measure query round-trip under simulated load' },
    ],
  },
  'enterprise-event-bus': {
    cmdId: 'CMD-007',
    cmdTitle: 'Enterprise Event Bus',
    actions: [
      { id: 'run-integrity-scan', label: 'Audit Event Subscriptions', icon: Activity, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify topic subscriber delivery rates' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot active pub/sub channel bindings' },
    ],
  },
  'cmd-007': {
    cmdId: 'CMD-007',
    cmdTitle: 'Database Configuration Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Check database pool health' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Create database configuration snapshot' },
    ],
  },

  // CMD-008
  'build-tools': {
    cmdId: 'CMD-008',
    cmdTitle: 'Build Tools Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify Vite, esbuild, and Node build pipelines' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save build script hashes & tool configurations' },
      { id: 'clean-build-cache', label: 'Purge Build Cache', icon: RotateCcw, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Re-index dist/ artifacts & Vite metadata' },
    ],
  },
  'build-tools-manager': {
    cmdId: 'CMD-008',
    cmdTitle: 'Build Tools Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify pipeline configurations' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save build tools snapshot' },
    ],
  },
  'cmd-008': {
    cmdId: 'CMD-008',
    cmdTitle: 'Build Tools Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Verify pipeline configurations' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save build tools snapshot' },
    ],
  },

  // CMD-009
  'enterprise-error-management-engine': {
    cmdId: 'CMD-009',
    cmdTitle: 'Error Management Engine',
    actions: [
      { id: 'run-error-audit', label: 'Run Integrity Scan', icon: Bug, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Audit unhandled exceptions and telemetry streams' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save crash dump and system state snapshot' },
      { id: 'flush-telemetry', label: 'Flush Telemetry Buffer', icon: RotateCcw, accentColor: 'text-yellow-400 hover:bg-yellow-500/20 border-yellow-500/30', description: 'Sync active error stacks to permanent audit log' },
    ],
  },
  'testing-framework': {
    cmdId: 'CMD-009',
    cmdTitle: 'Testing Framework Manager',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Test Suites', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Execute integration and validation test pipelines' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot test metrics and coverage assertions' },
    ],
  },
  'cmd-009': {
    cmdId: 'CMD-009',
    cmdTitle: 'Error & Testing Engine',
    actions: [
      { id: 'run-error-audit', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Run system error diagnostic' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Snapshot test & error state' },
    ],
  },

  // CMD-010
  'enterprise-platform-health-engine': {
    cmdId: 'CMD-010',
    cmdTitle: 'Platform Health Engine',
    actions: [
      { id: 'run-health-probe', label: 'Run Integrity Scan', icon: HeartPulse, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Execute comprehensive 12-point platform health check' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Create full system state recovery checkpoint' },
      { id: 'trigger-auto-heal', label: 'Trigger Auto-Heal', icon: Zap, accentColor: 'text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30', description: 'Apply automatic remediation for degraded resources' },
    ],
  },
  'self-healing': {
    cmdId: 'CMD-010',
    cmdTitle: 'Self-Healing Engine',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Scan for drift and integrity issues' },
      { id: 'trigger-auto-heal', label: 'Trigger Auto-Heal', icon: Zap, accentColor: 'text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30', description: 'Execute automated recovery routine' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Capture snapshot before repair' },
    ],
  },
  'cmd-010': {
    cmdId: 'CMD-010',
    cmdTitle: 'Platform Health & Self-Healing',
    actions: [
      { id: 'run-health-probe', label: 'Run Integrity Scan', icon: HeartPulse, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Execute health scan' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save platform snapshot' },
    ],
  },

  // CMD-ALL General Support
  'master-controller': {
    cmdId: 'CMD-ALL',
    cmdTitle: 'Master Implementation Controller',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Run full platform cross-command audit' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Save master system checkpoint' },
      { id: 'sync-all-commands', label: 'Sync Commands', icon: RefreshCw, accentColor: 'text-yellow-400 hover:bg-yellow-500/20 border-yellow-500/30', description: 'Synchronize CMD-001 through CMD-010 state' },
    ],
  },
  'platform-bootstrap': {
    cmdId: 'CMD-000',
    cmdTitle: 'Platform Bootstrap',
    actions: [
      { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Check bootstrap installation readiness' },
      { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Capture pre-install snapshot' },
    ],
  },
};

export const QuickActionToolbar: React.FC<QuickActionToolbarProps> = ({
  activeTab,
  onTriggerAction,
  onNavigateTab,
}) => {
  const [inProgressAction, setInProgressAction] = useState<string | null>(null);
  const [successAction, setSuccessAction] = useState<string | null>(null);

  // Movable Floating Toolbar Position Support
  const [position, setPosition] = useState<{ x: number; y: number } | null>(() => {
    try {
      const saved = localStorage.getItem('m2_quick_action_toolbar_pos_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {
      // Ignore
    }
    return null;
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number; moved: boolean }>({
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
    moved: false,
  });

  const toolbarRef = useRef<HTMLDivElement>(null);

  const clampPosition = (x: number, y: number) => {
    const maxX = Math.max(10, window.innerWidth - 320);
    const maxY = Math.max(60, window.innerHeight - 60);
    return {
      x: Math.min(Math.max(10, x), maxX),
      y: Math.min(Math.max(56, y), maxY),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const currentRect = toolbarRef.current?.getBoundingClientRect();
    const currentX = currentRect ? currentRect.left : window.innerWidth - 360;
    const currentY = currentRect ? currentRect.top : window.innerHeight - 80;

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: currentX,
      posY: currentY,
      moved: false,
    };
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const next = clampPosition(dragRef.current.posX + dx, dragRef.current.posY + dy);
    setPosition(next);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore
    }
    if (dragRef.current.moved && position) {
      try {
        localStorage.setItem('m2_quick_action_toolbar_pos_v1', JSON.stringify(position));
      } catch {
        // Ignore
      }
    }
  };

  // Match direct config or fallback for any cmd-00x tab
  let commandConfig = COMMAND_ACTION_REGISTRY[activeTab];
  if (!commandConfig && activeTab.startsWith('cmd-')) {
    commandConfig = {
      cmdId: activeTab.toUpperCase(),
      cmdTitle: `Command ${activeTab.toUpperCase()}`,
      actions: [
        { id: 'run-integrity-scan', label: 'Run Integrity Scan', icon: ShieldCheck, accentColor: 'text-amber-400 hover:bg-amber-500/20 border-amber-500/30', description: 'Execute integrity check for this command' },
        { id: 'create-snapshot', label: 'Create Snapshot', icon: Camera, accentColor: 'text-orange-400 hover:bg-orange-500/20 border-orange-500/30', description: 'Create recovery snapshot in vault' },
      ],
    };
  }

  if (!commandConfig) {
    return null;
  }

  const handleActionClick = (actionId: string, label: string) => {
    if (inProgressAction) return; // Prevent duplicate execution

    setInProgressAction(actionId);
    setSuccessAction(null);

    // Call parent handler if provided
    if (onTriggerAction) {
      onTriggerAction(actionId, commandConfig.cmdId);
    }

    // Simulate async API execution with guaranteed loading spinner state
    setTimeout(() => {
      setInProgressAction(null);
      setSuccessAction(actionId);

      setTimeout(() => {
        setSuccessAction(null);
      }, 3000);
    }, 1200);
  };

  return (
    <div
      ref={toolbarRef}
      id="quick-action-floating-toolbar"
      style={
        position
          ? { left: `${position.x}px`, top: `${position.y}px`, right: 'auto', bottom: 'auto' }
          : undefined
      }
      className={`fixed z-40 transform transition-shadow duration-200 opacity-100 animate-in fade-in select-none ${
        position ? '' : 'bottom-12 right-6'
      }`}
    >
      <div className="bg-[#140b08]/95 dark:bg-[#0b1329]/95 backdrop-blur-md border border-amber-600/40 dark:border-sky-500/40 rounded-xl p-2.5 shadow-2xl shadow-black/80 flex items-center space-x-2.5 max-w-2xl">
        {/* Command Badge with Drag Handle */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 bg-amber-500/10 dark:bg-sky-500/10 border border-amber-500/30 dark:border-sky-500/30 rounded-lg shrink-0 cursor-grab active:cursor-grabbing hover:bg-amber-500/20 transition-colors ${
            isDragging ? 'cursor-grabbing ring-1 ring-amber-400' : ''
          }`}
          title="Drag anywhere to move Quick Action toolbar"
        >
          <GripVertical className="w-3 h-3 text-amber-400/70" />
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-mono text-xs font-bold text-amber-400 dark:text-sky-400 tracking-wider">
            {commandConfig.cmdId}
          </span>
          <span className="hidden sm:inline text-xs text-stone-400 dark:text-slate-400 font-medium border-l border-amber-500/20 dark:border-sky-500/20 pl-2">
            Quick Actions
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {commandConfig.actions.map((action) => {
            const Icon = action.icon;
            const isLoading = inProgressAction === action.id;
            const isSuccess = successAction === action.id;

            return (
              <button
                key={action.id}
                id={`quick-action-btn-${action.id}`}
                disabled={inProgressAction !== null}
                onClick={() => handleActionClick(action.id, action.label)}
                title={action.description}
                className={`relative group flex items-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all duration-200 ${
                  isLoading
                    ? 'bg-amber-500/20 dark:bg-sky-500/20 border-amber-400 dark:border-sky-400 text-amber-200 dark:text-sky-200 cursor-wait'
                    : isSuccess
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-sm shadow-emerald-500/20'
                    : `bg-stone-900/80 dark:bg-slate-900/80 border-stone-800 dark:border-slate-800 ${action.accentColor} text-stone-200 dark:text-slate-200 hover:text-white`
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400 dark:text-sky-400 shrink-0" />
                ) : isSuccess ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                )}

                <span className="whitespace-nowrap font-medium">
                  {isLoading ? 'Processing...' : isSuccess ? 'Completed' : action.label}
                </span>

                {/* Subtle Tooltip on hover */}
                <span className="pointer-events-none absolute -top-9 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-stone-950 dark:bg-slate-950 text-stone-300 dark:text-slate-300 text-[10px] rounded border border-stone-800 dark:border-slate-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-50">
                  {action.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
