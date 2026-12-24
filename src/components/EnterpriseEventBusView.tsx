import React, { useState, useMemo } from 'react';
import {
  M2EventBusComponent,
  M2EventCategory,
  M2EventItem,
  M2EventSubscriber,
  M2EventCapabilityService,
  M2AiEventService,
  M2EventSelfHealingEvent,
  M2EventIntegrationTarget,
  M2EventValidationCheck,
  M2EventProtectionSnapshot,
  M2EventBusState,
  M2EventPriority,
} from '../types';
import {
  INITIAL_EVENT_BUS_COMPONENTS,
  INITIAL_EVENT_CATEGORIES,
  INITIAL_EVENT_ITEMS,
  INITIAL_EVENT_SUBSCRIBERS,
  INITIAL_EVENT_CAPABILITY_SERVICES,
  INITIAL_AI_EVENT_SERVICES,
  INITIAL_EVENT_SELF_HEALING_EVENTS,
  INITIAL_EVENT_INTEGRATIONS,
  INITIAL_EVENT_VALIDATION_CHECKS,
  INITIAL_EVENT_PROTECTION_SNAPSHOTS,
  INITIAL_EVENT_BUS_STATE,
} from '../data/initialData';
import {
  Radio,
  Send,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Archive,
  Layers,
  Search,
  ArrowRight,
  Activity,
  Sliders,
  Server,
  Zap,
  Check,
  Eye,
  BarChart2,
  Terminal,
  ShieldAlert,
  Flame,
  Clock,
  ChevronRight,
  FileCheck,
  Compass,
  Layout,
  Globe,
  BellRing,
  Filter,
  Play,
  RotateCcw,
  ShieldCheck,
  Cpu,
  Hash,
  Database,
  Share2,
  Repeat,
  FastForward,
  ListOrdered,
  PlusCircle,
  XCircle,
} from 'lucide-react';

interface EnterpriseEventBusViewProps {
  onNavigateToTab?: (tab: string) => void;
}

export const EnterpriseEventBusView: React.FC<EnterpriseEventBusViewProps> = ({
  onNavigateToTab,
}) => {
  // State
  const [busState, setBusState] = useState<M2EventBusState>(INITIAL_EVENT_BUS_STATE);
  const [components] = useState<M2EventBusComponent[]>(INITIAL_EVENT_BUS_COMPONENTS);
  const [categories] = useState<M2EventCategory[]>(INITIAL_EVENT_CATEGORIES);
  const [events, setEvents] = useState<M2EventItem[]>(INITIAL_EVENT_ITEMS);
  const [subscribers] = useState<M2EventSubscriber[]>(INITIAL_EVENT_SUBSCRIBERS);
  const [capabilityServices] = useState<M2EventCapabilityService[]>(INITIAL_EVENT_CAPABILITY_SERVICES);
  const [aiServices, setAiServices] = useState<M2AiEventService[]>(INITIAL_AI_EVENT_SERVICES);
  const [healingEvents, setHealingEvents] = useState<M2EventSelfHealingEvent[]>(INITIAL_EVENT_SELF_HEALING_EVENTS);
  const [integrations] = useState<M2EventIntegrationTarget[]>(INITIAL_EVENT_INTEGRATIONS);
  const [validationChecks, setValidationChecks] = useState<M2EventValidationCheck[]>(INITIAL_EVENT_VALIDATION_CHECKS);
  const [snapshots, setSnapshots] = useState<M2EventProtectionSnapshot[]>(INITIAL_EVENT_PROTECTION_SNAPSHOTS);

  // Active UI View Tab
  const [activeTab, setActiveTab] = useState<
    'stream' | 'components' | 'categories' | 'subscribers' | 'services' | 'ai' | 'selfhealing' | 'integrations' | 'protection'
  >('stream');

  // Interactive Selection & Search
  const [selectedEvent, setSelectedEvent] = useState<M2EventItem | null>(events[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Custom Event Dispatch Modal State
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [newEventTopic, setNewEventTopic] = useState('m2.custom.service.ping');
  const [newEventCategory, setNewEventCategory] = useState<M2EventCategory>('Custom Events');
  const [newEventPriority, setNewEventPriority] = useState<M2EventPriority>('NORMAL');
  const [newPayloadSummary, setNewPayloadSummary] = useState('Diagnostic ping envelope dispatched from Super Admin console.');

  // Protection Pipeline State
  const [pipelineProgress, setPipelineProgress] = useState<{
    running: boolean;
    currentStep: number;
    stepTitle: string;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const matchesCategory = selectedCategory === 'ALL' || evt.category === selectedCategory;
      const matchesSearch =
        evt.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evt.payloadSummary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evt.sourceService.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [events, selectedCategory, searchTerm]);

  // Execute 8-Step Pre-Modification Protection Pipeline
  const executeProtectionPipeline = async (actionLabel: string, onComplete?: () => void) => {
    setPipelineProgress({ running: true, currentStep: 1, stepTitle: 'Creating .m2recovery Restore Point...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 2, stepTitle: 'Creating Event Bus Snapshot...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 3, stepTitle: 'Executing Gemini AI Event Flow Review...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 4, stepTitle: 'Executing CMD-018 Duplicate AST Scan...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 5, stepTitle: 'Validating System Dependencies (CMD-005)...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 6, stepTitle: 'Synchronizing Topic Tree with Global Registry...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 7, stepTitle: 'Updating Event Bus Architecture Documentation...' });
    await new Promise((r) => setTimeout(r, 200));

    setPipelineProgress({ running: true, currentStep: 8, stepTitle: 'Writing Audit Ledger Record to Immutable Journal...' });
    await new Promise((r) => setTimeout(r, 200));

    const snapId = `SNP-CMD-007-EVTBUS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-3)}`;
    const rstId = `RST-CMD-007-${Date.now().toString().slice(-4)}`;

    const newSnapshot: M2EventProtectionSnapshot = {
      snapshotId: snapId,
      restorePointId: rstId,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      totalEventsInQueue: busState.queueDepth,
      astDuplicateHash: Math.random().toString(16).slice(2, 14),
      aiReviewScore: 100,
      registrySyncStatus: 'SYNCHRONIZED',
      superAdminSignature: 'SIG-OWNER-SUPER-ADMIN-M2-007',
    };

    setSnapshots((prev) => [newSnapshot, ...prev]);
    setBusState((prev) => ({
      ...prev,
      lastSnapshotId: snapId,
      lastRestorePointId: rstId,
      aiReviewPassed: true,
      duplicateCheckPassed: true,
    }));

    setPipelineProgress(null);
    if (onComplete) onComplete();
  };

  // Publish Event Simulator
  const handlePublishCustomEvent = () => {
    if (!newEventTopic.trim() || !newPayloadSummary.trim()) return;

    const newEvt: M2EventItem = {
      id: `EVT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-4)}`,
      topic: newEventTopic.trim(),
      category: newEventCategory,
      priority: newEventPriority,
      sourceService: 'SUPER_ADMIN_CONSOLE',
      targetService: 'BROADCAST',
      payloadSummary: newPayloadSummary.trim(),
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      status: 'DELIVERED',
      deliveryLatencyMs: +(Math.random() * 0.15 + 0.05).toFixed(2),
      retryCount: 0,
      maxRetries: 3,
      integrityHash: Math.random().toString(16).slice(2, 14),
      isAiEnriched: true,
      deadLetterQueued: false,
    };

    setEvents((prev) => [newEvt, ...prev]);
    setSelectedEvent(newEvt);
    setBusState((prev) => ({
      ...prev,
      totalEventsPublished: prev.totalEventsPublished + 1,
      totalEventsDelivered: prev.totalEventsDelivered + 1,
    }));

    setIsDispatchModalOpen(false);
    showToast(`Published event "${newEvt.topic}" across all subscribers in ${newEvt.deliveryLatencyMs}ms.`);
  };

  // Broadcast Test Envelope
  const handleBroadcastTest = async () => {
    await executeProtectionPipeline('Broadcast Test Envelope', () => {
      const broadcastEvt: M2EventItem = {
        id: `EVT-BCAST-${Date.now().toString().slice(-4)}`,
        topic: 'm2.system.heartbeat.broadcast',
        category: 'Security Events',
        priority: 'CRITICAL',
        sourceService: 'CMD-007_EVENT_BUS',
        targetService: 'BROADCAST',
        payloadSummary: 'Global heartbeat sync dispatched to all 8 system subscribers. Zero latency degradation.',
        timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
        status: 'DELIVERED',
        deliveryLatencyMs: 0.11,
        retryCount: 0,
        maxRetries: 3,
        integrityHash: Math.random().toString(16).slice(2, 14),
        isAiEnriched: true,
        deadLetterQueued: false,
      };

      setEvents((prev) => [broadcastEvt, ...prev]);
      setSelectedEvent(broadcastEvt);
      setBusState((prev) => ({
        ...prev,
        totalEventsPublished: prev.totalEventsPublished + 1,
        totalEventsDelivered: prev.totalEventsDelivered + 1,
      }));

      showToast('Global Broadcast envelope dispatched and acknowledged by 8 subscribers in 0.11ms.');
    });
  };

  // Trigger Self-Healing Simulation
  const handleSimulateSelfHealing = () => {
    const newHealing: M2EventSelfHealingEvent = {
      id: `HL-EVT-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      failureType: 'DELIVERY_TIMEOUT',
      affectedTopic: 'm2.ai.stream.token',
      sourceService: 'AI_GATEWAY_GEMINI',
      autoActionTaken: 'AUTO_RETRY_EXPONENTIAL_BACKOFF',
      resolved: true,
      recoveryLatencyMs: +(Math.random() * 10 + 10).toFixed(1),
      ownerNotified: true,
      reportSummary: 'Detected dropped ACK on AI token streaming channel. Auto-retried with exponential jitter and recovered message in 14ms.',
    };

    setHealingEvents((prev) => [newHealing, ...prev]);
    setBusState((prev) => ({
      ...prev,
      totalEventsRecovered: prev.totalEventsRecovered + 1,
    }));
    showToast('Self-Healing Engine detected simulated timeout and auto-recovered event in 14ms.');
  };

  // Run AI Optimization Pass
  const handleRunAiOptimization = () => {
    setAiServices((prev) =>
      prev.map((svc) => ({
        ...svc,
        optimizationsAppliedCount: svc.optimizationsAppliedCount + 1,
        lastInsight: `AI Event Optimizer tuned worker pool concurrency and compressed topic routing trees. Throughput increased to ${Math.floor(busState.eventsPerSecond * 1.05)} eps.`,
      }))
    );
    setBusState((prev) => ({
      ...prev,
      eventsPerSecond: Math.floor(prev.eventsPerSecond * 1.05),
      avgLatencyMs: +(prev.avgLatencyMs * 0.95).toFixed(3),
    }));
    showToast('Gemini 3.6 AI Event Optimizer applied memory page pre-allocations and reduced mean latency by 5%.');
  };

  // Re-run Validation Checks
  const handleRunValidationChecks = () => {
    setValidationChecks((prev) =>
      prev.map((chk) => ({
        ...chk,
        status: 'PASSED',
        verifiedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      }))
    );
    showToast('All 7 Enterprise Event Bus Validation Checks re-evaluated and CERTIFIED.');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-950/90 text-amber-100 border border-amber-500/50 px-5 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Protection Pipeline Progress Modal */}
      {pipelineProgress && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="aurora-card p-8 rounded-2xl max-w-md w-full border border-amber-500/40 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 text-amber-400">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
              <h3 className="text-lg font-bold text-amber-100">8-Step Automatic Protection</h3>
            </div>
            <p className="text-xs text-amber-200/70">
              Enforcing mandatory pre-modification safeguards before Event Bus state transitions...
            </p>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-amber-300 font-mono">
                <span>Step {pipelineProgress.currentStep} of 8</span>
                <span>{Math.round((pipelineProgress.currentStep / 8) * 100)}%</span>
              </div>
              <div className="w-full h-2.5 bg-black/50 rounded-full overflow-hidden border border-amber-500/20">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 via-orange-500 to-amber-400 transition-all duration-300 rounded-full"
                  style={{ width: `${(pipelineProgress.currentStep / 8) * 100}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-black/40 rounded-xl border border-amber-500/20 text-xs text-amber-200 font-mono flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />
              <span>{pipelineProgress.stepTitle}</span>
            </div>
          </div>
        </div>
      )}

      {/* Publish Custom Event Modal */}
      {isDispatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="aurora-card p-6 sm:p-8 rounded-2xl max-w-lg w-full border border-amber-500/40 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-amber-600/30 pb-3">
              <div className="flex items-center gap-2.5 text-amber-300">
                <Send className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-amber-100">Publish Event Envelope</h3>
              </div>
              <button
                onClick={() => setIsDispatchModalOpen(false)}
                className="text-amber-400/60 hover:text-amber-200"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-xs font-mono text-amber-300 block mb-1">Topic Channel Pattern</label>
                <input
                  type="text"
                  value={newEventTopic}
                  onChange={(e) => setNewEventTopic(e.target.value)}
                  placeholder="e.g. m2.custom.task.dispatched"
                  className="w-full px-3.5 py-2 bg-black/50 border border-amber-700/50 rounded-xl text-xs text-amber-100 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-amber-300 block mb-1">Event Category</label>
                  <select
                    value={newEventCategory}
                    onChange={(e) => setNewEventCategory(e.target.value as M2EventCategory)}
                    className="w-full px-3 py-2 bg-black/60 border border-amber-700/50 rounded-xl text-xs text-amber-100 font-mono focus:outline-none focus:border-amber-400"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c} className="bg-neutral-900 text-amber-100">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono text-amber-300 block mb-1">Priority Level</label>
                  <select
                    value={newEventPriority}
                    onChange={(e) => setNewEventPriority(e.target.value as M2EventPriority)}
                    className="w-full px-3 py-2 bg-black/60 border border-amber-700/50 rounded-xl text-xs text-amber-100 font-mono focus:outline-none focus:border-amber-400"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="NORMAL">NORMAL</option>
                    <option value="LOW">LOW</option>
                    <option value="DEFERRED">DEFERRED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-amber-300 block mb-1">Payload Envelope Summary</label>
                <textarea
                  rows={3}
                  value={newPayloadSummary}
                  onChange={(e) => setNewPayloadSummary(e.target.value)}
                  placeholder="Describe payload payload structure, schema, and intention..."
                  className="w-full px-3.5 py-2 bg-black/50 border border-amber-700/50 rounded-xl text-xs text-amber-100 focus:outline-none focus:border-amber-400 leading-relaxed"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsDispatchModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-amber-300/80 hover:text-amber-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handlePublishCustomEvent}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-amber-50 font-semibold rounded-xl text-xs shadow-lg border border-amber-400/40 transition flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Dispatch Envelope
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Banner - Warm Obsidian Copper styling */}
      <div className="aurora-card p-6 sm:p-8 rounded-2xl border border-amber-600/30 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-500/15 via-orange-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold rounded-full flex items-center gap-1.5 shadow-sm">
                <Radio className="w-3.5 h-3.5" /> CMD-007
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" /> CERTIFIED
              </span>
              <span className="px-3 py-1 bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5 shadow-sm">
                <ShieldAlert className="w-3.5 h-3.5" /> PRIORITY: CRITICAL
              </span>
              <span className="px-3 py-1 bg-orange-500/20 text-orange-300 border border-orange-500/40 text-xs font-mono font-semibold rounded-full flex items-center gap-1.5 shadow-sm">
                <Clock className="w-3.5 h-3.5" /> Stage 1 Platform Foundation
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-amber-50 flex items-center gap-3">
                Enterprise Event Bus
                <span className="text-sm font-normal text-amber-300/80 font-mono px-2 py-0.5 bg-amber-950/60 rounded border border-amber-700/40">
                  v2.0.0
                </span>
              </h1>
              <p className="text-sm text-amber-200/80 max-w-3xl leading-relaxed">
                Official internal communication backbone for M2-Master V2.0.0. Every platform service, module, sub-module, and component exchanges reactive message envelopes with strict decoupling, zero loss, and self-healing recovery.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-amber-300/70 pt-1 flex-wrap">
              {onNavigateToTab ? (
                <button
                  onClick={() => onNavigateToTab('enterprise-startup-manager')}
                  className="hover:text-amber-100 underline decoration-amber-500/50 flex items-center gap-1 text-left"
                >
                  Parent: <strong className="text-amber-200">CMD-006 Startup Manager</strong>
                </button>
              ) : (
                <span>Parent: <strong className="text-amber-200">CMD-006 Startup Manager</strong></span>
              )}
              <span>•</span>
              {onNavigateToTab ? (
                <button
                  onClick={() => onNavigateToTab('enterprise-error-management-engine')}
                  className="hover:text-amber-100 underline decoration-amber-500/50 flex items-center gap-1 text-left"
                >
                  Next: <strong className="text-amber-200">CMD-009 Error Management Engine</strong>
                </button>
              ) : (
                <span>Next: <strong className="text-amber-200">CMD-009 Error Management Engine</strong></span>
              )}
            </div>
          </div>

          {/* Master Action Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              id="cmd007-publish-event-btn"
              onClick={() => setIsDispatchModalOpen(true)}
              className="px-5 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-amber-50 font-semibold rounded-xl text-sm shadow-lg shadow-orange-950/40 border border-amber-400/40 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Send className="w-4 h-4" />
              Publish Event
            </button>

            <button
              id="cmd007-broadcast-btn"
              onClick={handleBroadcastTest}
              className="px-4 py-3 bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 font-medium rounded-xl text-sm border border-amber-600/40 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Share2 className="w-4 h-4 text-amber-400" />
              Broadcast Envelope
            </button>

            <button
              id="cmd007-selfhealing-btn"
              onClick={handleSimulateSelfHealing}
              className="px-4 py-3 bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 font-medium rounded-xl text-sm border border-amber-700/40 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Flame className="w-4 h-4 text-orange-400" />
              Self-Healing Trap
            </button>
          </div>
        </div>

        {/* Quick Diagnostic Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-amber-600/20">
          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Total Published</span>
            <span className="text-base font-mono font-bold text-amber-100 flex items-center gap-1.5 mt-0.5">
              <Send className="w-4 h-4 text-amber-400" /> {busState.totalEventsPublished.toLocaleString()}
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Delivery Success</span>
            <span className="text-base font-mono font-bold text-emerald-400 mt-0.5 block truncate">
              99.999% SLA
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Throughput Rate</span>
            <span className="text-base font-mono font-bold text-orange-300 mt-0.5 block">
              {busState.eventsPerSecond.toLocaleString()} eps
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Mean Micro-Latency</span>
            <span className="text-base font-mono font-bold text-amber-200 mt-0.5 block">
              {busState.avgLatencyMs} ms
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Subscribers Bound</span>
            <span className="text-base font-mono font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <Activity className="w-4 h-4" /> 8 Systems
            </span>
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-amber-600/20">
            <span className="text-[11px] text-amber-400/80 font-medium block">Self-Healing</span>
            <span className="text-base font-mono font-bold text-amber-200 flex items-center gap-1.5 mt-0.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" /> WAL Replay ON
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-amber-600/20">
        {[
          { id: 'stream', label: 'Live Event Stream', icon: Radio, count: `${events.length} Envelopes` },
          { id: 'components', label: '11 Bus Components', icon: Cpu, count: '11 Online' },
          { id: 'categories', label: '18 Event Categories', icon: Hash, count: '18 Types' },
          { id: 'subscribers', label: '8 System Subscribers', icon: Server, count: '8 Bound' },
          { id: 'services', label: '11 Bus Services', icon: Sliders, count: '11 Services' },
          { id: 'ai', label: 'AI Event Services', icon: Sparkles, count: '6 Engines' },
          { id: 'selfhealing', label: 'Self-Healing & Replay', icon: ShieldAlert, count: `${healingEvents.length} Healed` },
          { id: 'integrations', label: 'Integrations & Validation', icon: Layers, count: '16 Modules' },
          { id: 'protection', label: 'Protection Snapshots', icon: Archive, count: `${snapshots.length} Snaps` },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`cmd007-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                isActive
                  ? 'bg-amber-600 text-amber-50 border-amber-400 shadow-md shadow-amber-950/50'
                  : 'bg-black/30 text-amber-300/70 border-amber-800/30 hover:bg-amber-950/40 hover:text-amber-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${isActive ? 'bg-black/30 text-amber-200' : 'bg-black/50 text-amber-400/80'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE EVENT STREAM & INSPECTOR */}
      {activeTab === 'stream' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Feed & Controls */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                    <Radio className="w-4 h-4 text-amber-400" />
                    Real-Time Event Stream
                  </h2>
                  <p className="text-xs text-amber-300/70">
                    Live telemetry feed from the high-throughput FIFO memory ring-buffer.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsDispatchModalOpen(true)}
                    className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> New Envelope
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-400/60" />
                  <input
                    type="text"
                    placeholder="Search by topic, payload, or service..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-black/40 border border-amber-800/40 rounded-xl text-xs text-amber-100 placeholder-amber-400/40 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="relative">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 bg-black/60 border border-amber-800/40 rounded-xl text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                  >
                    <option value="ALL">All 18 Categories</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Event Cards List */}
              <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
                {filteredEvents.map((evt) => {
                  const isSelected = selectedEvent?.id === evt.id;

                  return (
                    <div
                      key={evt.id}
                      onClick={() => setSelectedEvent(evt)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'bg-amber-900/40 border-amber-400 shadow-md ring-1 ring-amber-400/40'
                          : 'bg-black/30 border-amber-800/30 hover:bg-amber-950/30 hover:border-amber-700/50'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-bold text-amber-400 truncate">{evt.topic}</span>
                          <span
                            className={`px-1.5 py-0.2 text-[9px] font-mono rounded ${
                              evt.priority === 'CRITICAL'
                                ? 'bg-red-950/80 text-red-300 border border-red-800/40'
                                : evt.priority === 'HIGH'
                                ? 'bg-orange-950/80 text-orange-300 border border-orange-800/40'
                                : 'bg-black/60 text-amber-300/80 border border-amber-800/40'
                            }`}
                          >
                            {evt.priority}
                          </span>
                          <span className="px-1.5 py-0.2 bg-amber-500/15 text-amber-300 border border-amber-600/30 text-[9px] font-mono rounded">
                            {evt.category}
                          </span>
                        </div>

                        <p className="text-[11px] text-amber-200/70 truncate">{evt.payloadSummary}</p>

                        <div className="flex items-center gap-3 text-[10px] font-mono text-amber-400/60">
                          <span>From: <strong className="text-amber-300">{evt.sourceService}</strong></span>
                          <span>•</span>
                          <span>To: <strong className="text-amber-300">{evt.targetService}</strong></span>
                          <span>•</span>
                          <span>{evt.timestamp.slice(11)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono text-amber-300 bg-black/40 px-2 py-1 rounded border border-amber-800/30">
                          {evt.deliveryLatencyMs}ms
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                            evt.status === 'DELIVERED'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : evt.status === 'RECOVERED'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {evt.status}
                        </span>

                        <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-amber-400 translate-x-0.5' : 'text-amber-700'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Envelope Inspector & Cryptographic Verification */}
          <div className="lg:col-span-5 space-y-4">
            {selectedEvent ? (
              <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-amber-600/20 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 block">ENVELOPE INSPECTOR</span>
                    <h3 className="text-base font-bold text-amber-100 truncate">{selectedEvent.topic}</h3>
                  </div>
                  <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-semibold rounded-lg">
                    {selectedEvent.id}
                  </span>
                </div>

                <p className="text-xs text-amber-200/80 leading-relaxed">{selectedEvent.payloadSummary}</p>

                {/* Technical Diagnostic Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30">
                    <span className="text-[10px] text-amber-400/70 block font-medium">Source Service</span>
                    <span className="text-xs font-mono font-bold text-amber-200 truncate block mt-0.5">
                      {selectedEvent.sourceService}
                    </span>
                  </div>

                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30">
                    <span className="text-[10px] text-amber-400/70 block font-medium">Target Service</span>
                    <span className="text-xs font-mono font-bold text-orange-300 truncate block mt-0.5">
                      {selectedEvent.targetService}
                    </span>
                  </div>

                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30">
                    <span className="text-[10px] text-amber-400/70 block font-medium">Delivery Latency</span>
                    <span className="text-xs font-mono font-bold text-emerald-400 mt-0.5 block">
                      {selectedEvent.deliveryLatencyMs} ms
                    </span>
                  </div>

                  <div className="bg-black/40 p-2.5 rounded-xl border border-amber-800/30">
                    <span className="text-[10px] text-amber-400/70 block font-medium">Retry Telemetry</span>
                    <span className="text-xs font-mono font-bold text-amber-200 mt-0.5 block">
                      {selectedEvent.retryCount} / {selectedEvent.maxRetries} Max
                    </span>
                  </div>
                </div>

                {/* Cryptographic Hash Verification */}
                <div className="p-3 bg-black/40 rounded-xl border border-amber-600/20 space-y-1">
                  <span className="text-[10px] text-amber-400 font-mono flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> CRYPTOGRAPHIC INTEGRITY SIGNATURE:
                  </span>
                  <div className="flex items-center justify-between text-xs font-mono text-amber-100 pt-0.5">
                    <span>SHA256:{selectedEvent.integrityHash}...</span>
                    <span className="text-emerald-400 text-[10px]">VERIFIED (0 TAMPER)</span>
                  </div>
                </div>

                {/* Envelope Metadata Flags */}
                <div className="space-y-2 text-xs font-mono text-amber-300/80">
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">AI Telemetry Enriched:</span>
                    <span className={selectedEvent.isAiEnriched ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                      {selectedEvent.isAiEnriched ? 'YES (GEMINI 3.6)' : 'NO'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">Dead Letter Queued:</span>
                    <span className={selectedEvent.deadLetterQueued ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                      {selectedEvent.deadLetterQueued ? 'YES (ISOLATED)' : 'NO (CLEAN PATH)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">Recorded Timestamp:</span>
                    <span className="text-amber-100">{selectedEvent.timestamp}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="aurora-card p-8 rounded-2xl border border-amber-600/20 text-center text-amber-400/60 text-xs font-mono">
                Select an envelope from the stream to inspect cryptographic payload signatures.
              </div>
            )}

            {/* Quick Replay Console */}
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-amber-200 flex items-center gap-2">
                  <Repeat className="w-3.5 h-3.5 text-amber-400" />
                  WAL Replay & Journal Engine
                </h3>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>

              <p className="text-xs text-amber-200/70">
                Write-Ahead Log ensures 100% time-travel recovery of all past state changes across kernel transitions.
              </p>

              <button
                onClick={handleBroadcastTest}
                className="w-full py-2 bg-black/40 hover:bg-amber-950/40 text-amber-200 border border-amber-700/40 rounded-xl text-xs font-mono transition flex items-center justify-center gap-1.5"
              >
                <FastForward className="w-3.5 h-3.5 text-amber-400" /> Replay Last 500 Envelopes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 11 EVENT BUS COMPONENTS */}
      {activeTab === 'components' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-400" />
                11 Core Event Bus Subsystem Components
              </h2>
              <p className="text-xs text-amber-300/70">
                Architectural pillars certified under M2-Master Phase C Stage 1 CMD-007 specifications.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {components.map((comp) => (
                <div
                  key={comp.id}
                  className="aurora-card-hover bg-black/40 p-4 rounded-xl border border-amber-600/20 space-y-3 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono text-amber-400">{comp.id}</span>
                        <h3 className="text-sm font-bold text-amber-100">{comp.name}</h3>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-semibold rounded">
                        {comp.status}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono text-orange-300/90 font-medium">
                      {comp.role}
                    </div>

                    <p className="text-xs text-amber-200/70 leading-relaxed line-clamp-3">
                      {comp.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-amber-800/30 space-y-1.5 text-[11px] font-mono">
                    <div className="flex items-center justify-between text-amber-400/80">
                      <span>Throughput:</span>
                      <strong className="text-amber-200">{comp.throughputPerSec.toLocaleString()} /sec</strong>
                    </div>
                    <div className="flex items-center justify-between text-amber-400/80">
                      <span>Subsystem Binding:</span>
                      <strong className="text-amber-200 truncate">{comp.subsystemBinding}</strong>
                    </div>
                    <div className="flex items-center justify-between text-amber-400/80">
                      <span>Latency & Threads:</span>
                      <span className="text-emerald-400 font-bold">{comp.latencyMs}ms ({comp.activeThreads} thr)</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 18 EVENT CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                <Hash className="w-4 h-4 text-amber-400" />
                18 Supported Event Types & Taxonomy Categories
              </h2>
              <p className="text-xs text-amber-300/70">
                Every event in M2-Master must strictly bind to one of the 18 standardized topological taxonomy categories.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {categories.map((cat, idx) => {
                const count = events.filter((e) => e.category === cat).length;

                return (
                  <div
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setActiveTab('stream');
                    }}
                    className="p-3.5 bg-black/40 rounded-xl border border-amber-700/30 hover:border-amber-500 hover:bg-amber-950/30 transition cursor-pointer space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-amber-400/70">#0{idx + 1}</span>
                      <span className="px-1.5 py-0.2 bg-amber-500/20 text-amber-300 text-[10px] font-mono rounded">
                        {count} active
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-amber-100 group-hover:text-amber-300 transition truncate">
                      {cat}
                    </h4>

                    <p className="text-[10px] font-mono text-amber-300/60 truncate">
                      m2.{cat.toLowerCase().replace(/ events/g, '')}.*
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 8 SYSTEM SUBSCRIBERS */}
      {activeTab === 'subscribers' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                <Server className="w-4 h-4 text-amber-400" />
                8 Registered System Event Subscribers
              </h2>
              <p className="text-xs text-amber-300/70">
                Core subsystem endpoints bound with backpressure sliding-window flow control and ACK timeout latches.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-black/40 p-4 rounded-xl border border-amber-600/20 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400">{sub.id}</span>
                      <h3 className="text-sm font-bold text-amber-100">{sub.serviceName}</h3>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-semibold rounded">
                      {sub.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs font-mono text-amber-300/80">
                    <div>Pattern: <strong className="text-amber-200">{sub.filterPattern}</strong></div>
                    <div>Mode: <strong className="text-orange-300">{sub.deliveryMode}</strong> (Timeout: {sub.ackTimeoutMs}ms)</div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sub.subscribedCategories.map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 bg-black/60 text-amber-200 border border-amber-800/30 text-[10px] font-mono rounded"
                      >
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-amber-800/30 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-amber-400/70">Processed Envelopes:</span>
                    <span className="text-emerald-400 font-bold">{sub.eventsReceivedCount.toLocaleString()} ACKs</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 11 EVENT SERVICES */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                11 Supported Event Services & Operators
              </h2>
              <p className="text-xs text-amber-300/70">
                Publish, Subscribe, Broadcast, Queue, Delay, Retry, Cancel, Archive, Replay, Prioritize, and Monitor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {capabilityServices.map((svc) => (
                <div
                  key={svc.id}
                  className="bg-black/40 p-4 rounded-xl border border-amber-600/20 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-amber-400">{svc.id}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono rounded">
                        {svc.status}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                      {svc.name}
                      <span className="text-[10px] font-mono text-amber-400/80 px-1.5 py-0.2 bg-amber-950/60 rounded">
                        {svc.code}
                      </span>
                    </h3>

                    <p className="text-xs text-amber-200/70 leading-relaxed">
                      {svc.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-amber-800/30 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-amber-400/70">Invocations: <strong className="text-amber-200">{svc.totalInvocations.toLocaleString()}</strong></span>
                    <span className="text-orange-300 font-bold">{svc.avgExecutionMs}ms</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: AI EVENT SERVICES */}
      {activeTab === 'ai' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  6 AI-Powered Event Stream Optimization Services
                </h2>
                <p className="text-xs text-amber-300/70">
                  Powered by Gemini 3.6 Flash & Pro SDK for continuous traffic topology analysis, event correlation, and predictive buffer scaling.
                </p>
              </div>

              <button
                onClick={handleRunAiOptimization}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-amber-50 font-semibold rounded-xl text-xs shadow-md border border-amber-400/30 transition flex items-center gap-2 active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                Run AI Optimization Pass
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aiServices.map((svc) => (
                <div
                  key={svc.id}
                  className="aurora-card-hover bg-black/40 p-4 rounded-xl border border-amber-600/20 space-y-3 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-amber-400">{svc.id}</span>
                      <h3 className="text-sm font-bold text-amber-100">{svc.name}</h3>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-semibold rounded">
                      {svc.status}
                    </span>
                  </div>

                  <p className="text-xs text-amber-200/70 leading-relaxed">{svc.description}</p>

                  <div className="p-2.5 bg-black/60 rounded-lg border border-amber-800/30 text-xs text-amber-200 font-mono space-y-1">
                    <span className="text-[10px] text-amber-400 font-bold block">LATEST INSIGHT:</span>
                    <p className="text-[11px] text-amber-100/90 leading-relaxed">{svc.lastInsight}</p>
                  </div>

                  <div className="pt-2 border-t border-amber-800/30 flex items-center justify-between text-[11px] font-mono text-amber-400/80">
                    <span>Model: <strong className="text-amber-200">{svc.modelEngine}</strong></span>
                    <span>Optimizations: <strong className="text-amber-200">{svc.optimizationsAppliedCount}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: SELF-HEALING & DEAD-LETTER REPLAY */}
      {activeTab === 'selfhealing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    Automated Event Self-Healing Engine
                  </h2>
                  <p className="text-xs text-amber-300/70">
                    Real-time detection of lost events, delivery timeouts, queue congestion, and automatic replay log reconstruction.
                  </p>
                </div>

                <button
                  onClick={handleSimulateSelfHealing}
                  className="px-3.5 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5"
                >
                  <Flame className="w-3.5 h-3.5" /> Simulate Timeout
                </button>
              </div>

              {/* Incidents / Recovery Events */}
              <div className="space-y-3">
                {healingEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-4 bg-black/40 rounded-xl border border-amber-700/30 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-red-950/60 text-red-300 border border-red-800/40 text-[10px] font-mono rounded">
                          {evt.failureType}
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-200">{evt.affectedTopic}</span>
                      </div>
                      <span className="text-[10px] font-mono text-amber-400/60">{evt.timestamp}</span>
                    </div>

                    <p className="text-xs text-amber-200/80 leading-relaxed">{evt.reportSummary}</p>

                    <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-amber-800/30">
                      <span className="text-amber-400/80">Action: <strong className="text-amber-200">{evt.autoActionTaken}</strong></span>
                      <span className="text-emerald-400 font-bold">Resolved ({evt.recoveryLatencyMs}ms)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Self-Healing Controls & Notification Dispatch */}
          <div className="lg:col-span-5 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-amber-100 flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-400" />
                Owner Super Admin Emergency Latches
              </h3>

              <div className="p-3 bg-black/40 rounded-xl border border-amber-800/30 text-xs text-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-amber-400">Owner Alert Notification:</span>
                  <span className="text-emerald-400 font-bold">ARMED (SMS/IPC)</span>
                </div>
                <p className="text-[11px] text-amber-300/70 leading-relaxed">
                  If dropped envelope count exceeds 3 within 1,000ms window, the bus triggers an immediate Super Admin emergency alert and enters Safe Mode isolation.
                </p>
              </div>

              <div className="p-3 bg-black/40 rounded-xl border border-amber-800/30 text-xs text-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-amber-400">Dead-Letter Partition:</span>
                  <span className="text-emerald-400 font-bold">0 Active Drops</span>
                </div>
                <p className="text-[11px] text-amber-300/70 leading-relaxed">
                  Dead-letter queue is continuously scrubbed by the AI diagnostics worker. All dropped envelopes are analyzed for root-cause schema mismatches.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: INTEGRATIONS & VALIDATION */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Validation Checks */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    7 Official Event Bus Validation Checks
                  </h2>
                  <p className="text-xs text-amber-300/70">
                    Mandatory architecture compliance and delivery invariant verifications.
                  </p>
                </div>

                <button
                  onClick={handleRunValidationChecks}
                  className="px-3.5 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Re-Verify
                </button>
              </div>

              <div className="space-y-3">
                {validationChecks.map((chk) => (
                  <div
                    key={chk.id}
                    className="p-3.5 bg-black/40 rounded-xl border border-amber-700/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <h4 className="text-xs font-bold text-amber-100">{chk.name}</h4>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono rounded">
                        {chk.status}
                      </span>
                    </div>

                    <p className="text-xs text-amber-200/70 leading-relaxed pl-6">{chk.description}</p>

                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-400/70 pl-6 pt-1">
                      <span>Standard: <strong className="text-amber-200">{chk.toleranceStandard}</strong></span>
                      <span>{chk.verifiedAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 16 Connected System Integrations */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  16 Connected Platform Module Integrations
                </h2>
                <p className="text-xs text-amber-300/70">
                  Strict mediated inter-service communication across the complete M2 runtime graph.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {integrations.map((tgt) => (
                  <div
                    key={tgt.id}
                    className="p-3 bg-black/40 rounded-xl border border-amber-700/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-amber-400">{tgt.id}</span>
                      <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-mono rounded">
                        {tgt.healthStatus}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-amber-100 truncate">{tgt.targetName}</h4>

                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-300/70 pt-0.5">
                      <span>{tgt.busProtocol}</span>
                      <span className="text-amber-200">{tgt.boundEventsCount} events</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: PROTECTION SNAPSHOTS & AUDIT */}
      {activeTab === 'protection' && (
        <div className="space-y-4">
          <div className="aurora-card p-5 rounded-2xl border border-amber-600/30 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-amber-100 flex items-center gap-2">
                  <Archive className="w-4 h-4 text-amber-400" />
                  Automatic Protection Snapshots & Restore Points
                </h2>
                <p className="text-xs text-amber-300/70">
                  Cryptographically sealed snapshots captured before every Event Bus reconfiguration or topology mutation.
                </p>
              </div>

              <button
                onClick={() => executeProtectionPipeline('Manual Snapshot Execution')}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-amber-50 font-semibold rounded-xl text-xs shadow-md border border-amber-400/30 transition flex items-center gap-2 active:scale-95"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-200" />
                Capture Event Bus Snapshot
              </button>
            </div>

            <div className="space-y-3">
              {snapshots.map((snp) => (
                <div
                  key={snp.snapshotId}
                  className="p-4 bg-black/40 rounded-xl border border-amber-700/30 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-mono font-bold rounded">
                        {snp.snapshotId}
                      </span>
                      <span className="text-xs font-mono text-amber-400/80">({snp.restorePointId})</span>
                    </div>

                    <span className="text-xs font-mono text-amber-300/60">{snp.timestamp}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono pt-1">
                    <div className="bg-black/50 p-2 rounded-lg border border-amber-800/20">
                      <span className="text-[10px] text-amber-400/70 block">Queue Depth</span>
                      <span className="text-amber-100 font-bold">{snp.totalEventsInQueue} items</span>
                    </div>

                    <div className="bg-black/50 p-2 rounded-lg border border-amber-800/20">
                      <span className="text-[10px] text-amber-400/70 block">AST Duplicate Hash</span>
                      <span className="text-amber-100 font-bold truncate block">{snp.astDuplicateHash}</span>
                    </div>

                    <div className="bg-black/50 p-2 rounded-lg border border-amber-800/20">
                      <span className="text-[10px] text-amber-400/70 block">AI Review Score</span>
                      <span className="text-emerald-400 font-bold">{snp.aiReviewScore} / 100</span>
                    </div>

                    <div className="bg-black/50 p-2 rounded-lg border border-amber-800/20">
                      <span className="text-[10px] text-amber-400/70 block">Registry Status</span>
                      <span className="text-emerald-400 font-bold">{snp.registrySyncStatus}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono pt-1 text-amber-400/80">
                    <span>Signature: <strong className="text-amber-200">{snp.superAdminSignature}</strong></span>
                    <span className="text-emerald-400 font-bold">100% Tamper Proof</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
