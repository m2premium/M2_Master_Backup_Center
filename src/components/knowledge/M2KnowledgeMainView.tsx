// src/components/knowledge/M2KnowledgeMainView.tsx
// Authoritative M2 Knowledge & Research Engine View
// Module ID: MOD-M2-KNOWLEDGE
// Complies with SERIAL 004 Architectural Specification

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Sparkles,
  RefreshCw,
  Layers,
  Database,
  CheckCircle2,
  AlertTriangle,
  History,
  Tag,
  ExternalLink,
  ChevronRight,
  Download,
  Filter,
  Lock,
  Terminal,
  Activity,
  Award,
  Cpu,
  Hash,
  Upload,
  FileCode,
  RotateCcw,
  Globe,
  Trash2,
  Check,
  AlertCircle,
  Share2,
  GitFork,
  CornerDownRight,
} from 'lucide-react';
import { m2KnowledgeResearchEngine } from '../../services/m2KnowledgeResearchEngine';
import { m2KnowledgeProvenanceAndAuditVault } from '../../services/knowledge/m2KnowledgeProvenanceAndAuditVault';
import { m2KnowledgeIndexService } from '../../services/knowledge/m2KnowledgeIndexService';
import {
  KnowledgeIndexEntry,
  ResearchReport,
  ProvenanceTrace,
  KnowledgeAuditRecord,
  AuthoritativeTrustStatus,
  KnowledgeEngineStats,
  normalizeTrustStatus,
  KnowledgeRelationshipType,
  KnowledgeFreshnessReport,
  KnowledgeContradictionFinding,
  KnowledgeGraphQueryResult,
} from '../../types/m2KnowledgeEngineTypes';
import { M2ModuleHeroCard } from '../common/M2ModuleHeroCard';
import {
  ConnectorCitationRecord,
  ExplanationLevel,
  GlobalDomainProfileId,
  GlobalIntelligenceReport,
  GlobalKnowledgeDomain,
  MemoryPartitionId,
  UniversalResearchMode,
} from '../../types/m2GlobalIntelligenceTypes';
import { GLOBAL_DOMAIN_PROFILES, m2GlobalKnowledgeRegistry } from '../../data/m2GlobalKnowledgeRegistries';

interface M2KnowledgeMainViewProps {
  setActiveTab?: (tab: string) => void;
}

export const M2KnowledgeMainView: React.FC<M2KnowledgeMainViewProps> = ({ setActiveTab }) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'search' | 'global-intel' | 'ingest' | 'research' | 'graph' | 'contradictions' | 'versioning' | 'provenance'
  >('search');
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [selectedTrustFilter, setSelectedTrustFilter] = useState<string>('ALL');
  const [selectedPartitionFilter, setSelectedPartitionFilter] = useState<string>('ALL');
  const [partitionCounts, setPartitionCounts] = useState<Record<MemoryPartitionId, number>>(() =>
    m2KnowledgeResearchEngine.getPartitionCounts()
  );
  const [searchResults, setSearchResults] = useState<KnowledgeIndexEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<KnowledgeIndexEntry | null>(null);

  // Ingestion form state (manual)
  const [ingestTitle, setIngestTitle] = useState('');
  const [ingestContent, setIngestContent] = useState('');
  const [ingestTopics, setIngestTopics] = useState('SYSTEM_ARCHITECTURE, SECURITY_POLICY');
  const [ingestSourceUri, setIngestSourceUri] = useState('m2://user/doc-01');
  const [ingestStatus, setIngestStatus] = useState<string | null>(null);

  // File Upload State (drag and drop + click)
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ message: string; isError?: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Verification & Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  // Deep Research & Universal Global Intelligence state
  const [researchQuery, setResearchQuery] = useState('Analyze M2 Zero-Trust Kernel Invariants and Module Isolation');
  const [isResearching, setIsResearching] = useState(false);
  const [activeReport, setActiveReport] = useState<ResearchReport | null>(null);
  const [globalIntelReport, setGlobalIntelReport] = useState<GlobalIntelligenceReport | null>(null);
  const [universalDomainId, setUniversalDomainId] = useState<string>('AUTO');
  const [universalMode, setUniversalMode] = useState<UniversalResearchMode>('DEEP');
  const [universalLevel, setUniversalLevel] = useState<ExplanationLevel>('INTERMEDIATE');
  const [universalCountry, setUniversalCountry] = useState<string>('');
  const [universalLang, setUniversalLang] = useState<string>('en');
  const [universalLiveConnectors, setUniversalLiveConnectors] = useState<boolean>(true);

  // Global Knowledge Domains & Official Connectors Explorer state
  const [globalDomainsFilterProfile, setGlobalDomainsFilterProfile] = useState<GlobalDomainProfileId | 'ALL'>('ALL');
  const [globalDomainsSearch, setGlobalDomainsSearch] = useState<string>('');
  const [selectedGlobalDomain, setSelectedGlobalDomain] = useState<GlobalKnowledgeDomain | null>(
    () => m2GlobalKnowledgeRegistry.listDomains()[0] || null
  );
  const [connectorQuery, setConnectorQuery] = useState<string>('malaria prevention WHO guidelines');
  const [connectorQueryLoading, setConnectorQueryLoading] = useState<boolean>(false);
  const [connectorLiveCitations, setConnectorLiveCitations] = useState<ConnectorCitationRecord[]>([]);
  const [connectorQueryNotice, setConnectorQueryNotice] = useState<string | null>(null);

  // Vault & Audit state
  const [vaultItems, setVaultItems] = useState<KnowledgeIndexEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<KnowledgeAuditRecord[]>([]);
  const [engineStats, setEngineStats] = useState<KnowledgeEngineStats>(() => m2KnowledgeResearchEngine.getEngineStats());

  // Graph State & Entity Relationship Linker
  const [graphData, setGraphData] = useState<KnowledgeGraphQueryResult>(() => m2KnowledgeResearchEngine.queryKnowledgeGraph());
  const [linkSourceId, setLinkSourceId] = useState<string>('');
  const [linkTargetId, setLinkTargetId] = useState<string>('');
  const [linkRelationType, setLinkRelationType] = useState<KnowledgeRelationshipType>('SUPPORTS');
  const [linkConfidence, setLinkConfidence] = useState<number>(0.9);
  const [linkJustification, setLinkJustification] = useState<string>('');
  const [linkStatusMessage, setLinkStatusMessage] = useState<string | null>(null);

  // Freshness & Contradictions State
  const [freshnessMaxAge, setFreshnessMaxAge] = useState<number>(30);
  const [freshnessList, setFreshnessList] = useState<KnowledgeFreshnessReport[]>(() => m2KnowledgeResearchEngine.checkFreshness(30));
  const [selectedContradictionCandidateId, setSelectedContradictionCandidateId] = useState<string>('');
  const [contradictionFindings, setContradictionFindings] = useState<KnowledgeContradictionFinding[]>([]);
  const [contradictionStatusMessage, setContradictionStatusMessage] = useState<string | null>(null);

  // Versioning, Rollback & Soft-Delete State
  const [selectedVersionItemId, setSelectedVersionItemId] = useState<string>('');
  const [versionHistoryList, setVersionHistoryList] = useState<KnowledgeIndexEntry[]>([]);
  const [rollbackFeedback, setRollbackFeedback] = useState<string | null>(null);

  // Load initial data
  const refreshData = () => {
    const items = m2KnowledgeProvenanceAndAuditVault.getAllItems(true);
    setVaultItems(items);
    setAuditLogs(m2KnowledgeProvenanceAndAuditVault.getAuditLedger(100));
    setEngineStats(m2KnowledgeResearchEngine.getEngineStats());
    setGraphData(m2KnowledgeResearchEngine.queryKnowledgeGraph());
    setFreshnessList(m2KnowledgeResearchEngine.checkFreshness(freshnessMaxAge));

    if (selectedVersionItemId) {
      setVersionHistoryList(m2KnowledgeResearchEngine.getVersionHistory(selectedVersionItemId));
    }

    const res = m2KnowledgeResearchEngine.searchKnowledge({
      query: searchQuery || '',
      topics: selectedTopic === 'ALL' ? undefined : [selectedTopic],
      memoryPartitions: selectedPartitionFilter === 'ALL' ? undefined : [selectedPartitionFilter as MemoryPartitionId],
    });
    setPartitionCounts(m2KnowledgeResearchEngine.getPartitionCounts());

    let filtered = res.map((r) => r.item);
    if (selectedTrustFilter !== 'ALL') {
      filtered = filtered.filter((item) => normalizeTrustStatus(item.verificationStatus) === selectedTrustFilter);
    }
    setSearchResults(filtered);

    if (filtered.length > 0) {
      if (!selectedEntry || !filtered.some((e) => e.id === selectedEntry.id)) {
        setSelectedEntry(filtered[0]);
      } else {
        const updatedCurrent = filtered.find((e) => e.id === selectedEntry.id);
        if (updatedCurrent) setSelectedEntry(updatedCurrent);
      }
    }
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkSourceId || !linkTargetId) {
      setLinkStatusMessage('Select both a Source and a Target knowledge entity to link.');
      return;
    }
    if (linkSourceId === linkTargetId) {
      setLinkStatusMessage('Source and Target entities cannot be identical.');
      return;
    }

    const ok = m2KnowledgeResearchEngine.linkKnowledge(
      linkSourceId,
      linkTargetId,
      linkRelationType,
      linkConfidence,
      linkJustification || `Operator link: ${linkRelationType}`
    );

    if (ok) {
      setLinkStatusMessage(`Relationship [${linkRelationType}] successfully created in Knowledge Graph!`);
      setLinkJustification('');
      refreshData();
    } else {
      setLinkStatusMessage('Failed to create relationship.');
    }
  };

  const handleScanContradictions = () => {
    if (!selectedContradictionCandidateId) {
      setContradictionStatusMessage('Select a candidate knowledge item to scan for contradictions.');
      return;
    }
    const candidate = m2KnowledgeProvenanceAndAuditVault.getItem(selectedContradictionCandidateId);
    if (!candidate) {
      setContradictionStatusMessage('Selected item not found.');
      return;
    }
    const findings = m2KnowledgeResearchEngine.detectContradictions(candidate);
    setContradictionFindings(findings);
    setContradictionStatusMessage(
      findings.length > 0
        ? `Scan complete: Found ${findings.length} potential contradiction(s) against authoritative knowledge!`
        : 'Scan complete: No contradictory statements detected. Knowledge aligns with invariants.'
    );
  };

  const handleRunFreshnessScan = () => {
    const list = m2KnowledgeResearchEngine.checkFreshness(freshnessMaxAge);
    setFreshnessList(list);
  };

  const handleSelectVersionItem = (itemId: string) => {
    setSelectedVersionItemId(itemId);
    setVersionHistoryList(m2KnowledgeResearchEngine.getVersionHistory(itemId));
    setRollbackFeedback(null);
  };

  const handleRollbackVersion = (itemId: string, version: number) => {
    const caller = { moduleId: 'MOD-M2-KNOWLEDGE', role: 'SUPER_ADMIN' as const };
    const res = m2KnowledgeResearchEngine.rollbackItemVersion(itemId, version, caller);
    if (res) {
      setRollbackFeedback(`Successfully rolled back '${res.title}' to version ${version}.`);
      refreshData();
    } else {
      setRollbackFeedback('Rollback operation failed.');
    }
  };

  const handleTombstoneItem = (itemId: string) => {
    const caller = { moduleId: 'MOD-M2-KNOWLEDGE', role: 'SUPER_ADMIN' as const };
    const success = m2KnowledgeResearchEngine.tombstoneItem(itemId, 'Operator requested soft-deletion', caller);
    if (success) {
      setRollbackFeedback(`Item ${itemId} has been soft-deleted (tombstoned).`);
      refreshData();
    } else {
      setRollbackFeedback('Failed to tombstone item.');
    }
  };

  const handleRestoreItem = (itemId: string) => {
    const caller = { moduleId: 'MOD-M2-KNOWLEDGE', role: 'SUPER_ADMIN' as const };
    const success = m2KnowledgeResearchEngine.restoreItem(itemId, caller);
    if (success) {
      setRollbackFeedback(`Item ${itemId} has been restored and re-indexed.`);
      refreshData();
    } else {
      setRollbackFeedback('Failed to restore item.');
    }
  };

  useEffect(() => {
    refreshData();
  }, [searchQuery, selectedTopic, selectedTrustFilter, selectedPartitionFilter]);

  // Handle document ingestion
  const handleIngest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestTitle.trim() || !ingestContent.trim()) {
      setIngestStatus('Error: Title and Content are required.');
      return;
    }

    const topicsArray = ingestTopics.split(',').map((t) => t.trim().toUpperCase()).filter(Boolean);
    const result = m2KnowledgeResearchEngine.ingestDocument(ingestTitle.trim(), ingestContent.trim(), {
      sourceType: 'USER_INPUT',
      sourceUri: ingestSourceUri.trim() || 'm2://user/manual-ingest',
      moduleOrigin: 'M2_USER_INTERFACE',
      topics: topicsArray,
      actor: 'SUPER_ADMIN',
    });

    if (result.entry) {
      const sanitized = result.entry.metadata?.secretsRedacted;
      const count = result.entry.metadata?.redactedSecretCount || 0;
      const message = sanitized
        ? `Ingested successfully with ${count} sensitive token(s) neutralized! Entry ID: ${result.entry.id}`
        : `Ingested successfully! Entry ID: ${result.entry.id}`;
      setIngestStatus(message);
      setIngestTitle('');
      setIngestContent('');
      refreshData();
      setTimeout(() => setIngestStatus(null), 5000);
    } else {
      setIngestStatus(`Ingestion rejected: Document could not be processed.`);
    }
  };

  // Handle File Upload (Drag & Drop or Manual Selection)
  const processUploadedFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          setUploadStatus({ message: 'File is empty or unreadable.', isError: true });
          return;
        }

        const res = m2KnowledgeResearchEngine.ingestUploadedFile({
          name: file.name,
          size: file.size,
          type: file.type || 'text/plain',
          content: text,
        });

        if (res.isDuplicate) {
          setUploadStatus({
            message: `Identical content already exists in Vault (ID: ${res.duplicateOfId}). Zero duplicates recorded.`,
            isError: false,
          });
        } else {
          const redactedCount = res.entry.metadata?.redactedSecretCount || 0;
          setUploadStatus({
            message: `File '${file.name}' ingested successfully! (ID: ${res.entry.id}${
              redactedCount > 0 ? `, ${redactedCount} secrets sanitized` : ''
            })`,
            isError: false,
          });
        }
        refreshData();
      } catch (err: any) {
        setUploadStatus({ message: `Ingestion failed: ${err?.message || 'Unknown error'}`, isError: true });
      }
    };
    reader.onerror = () => {
      setUploadStatus({ message: 'Error reading selected file.', isError: true });
    };
    reader.readAsText(file);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processUploadedFile(e.target.files[0]);
    }
  };

  // Ingest from Active Browser Tab
  const handleIngestActiveBrowserTab = () => {
    const res = m2KnowledgeResearchEngine.ingestActiveBrowserTab({
      moduleId: 'MOD-M2-KNOWLEDGE',
      role: 'SUPER_ADMIN',
      tier: 3,
      grantedPermissions: ['PERM_KNOWLEDGE_WRITE'],
    });

    if (res.success && res.entry) {
      setUploadStatus({
        message: `Captured and indexed active Browser tab: '${res.entry.title}' (ID: ${res.entry.id})`,
        isError: false,
      });
      refreshData();
    } else {
      setUploadStatus({
        message: res.error || 'No active browser tab found to ingest.',
        isError: true,
      });
    }
  };

  // Run Verification Gate on selected item
  const handleRunVerificationGate = async () => {
    if (!selectedEntry || actionLoading) return;
    setActionLoading(true);
    setVerificationFeedback(null);
    try {
      const decision = await m2KnowledgeResearchEngine.verifyItem(selectedEntry.id, 'M2KnowledgeVerificationGate');
      setVerificationFeedback(
        `Verification completed: [${decision.newStatus}] (Score: ${(decision.overallScore * 100).toFixed(1)}%). ${
          decision.reasons.join(' ')
        }`
      );
      refreshData();
    } catch (err: any) {
      setVerificationFeedback(`Verification failed: ${err?.message || 'Check subsystem state'}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Promote Item
  const handlePromoteItem = (target: AuthoritativeTrustStatus) => {
    if (!selectedEntry || actionLoading) return;
    setActionLoading(true);
    try {
      const res = m2KnowledgeResearchEngine.promoteToVerified(
        selectedEntry.id,
        `Operator manual certification to ${target}`,
        {
          moduleId: 'MOD-M2-KNOWLEDGE',
          role: 'SUPER_ADMIN',
          tier: 3,
          grantedPermissions: ['PERM_KNOWLEDGE_WRITE'],
        },
        target
      );
      if (res.success) {
        setVerificationFeedback(`Item promoted to ${target} successfully.`);
        refreshData();
      } else {
        setVerificationFeedback(`Promotion error: ${res.error}`);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Dispute Item
  const handleDisputeItem = () => {
    if (!selectedEntry || actionLoading) return;
    setActionLoading(true);
    try {
      const res = m2KnowledgeResearchEngine.disputeItem(
        selectedEntry.id,
        'Flagged as CONFLICTING or requiring operational review by operator.',
        {
          moduleId: 'MOD-M2-KNOWLEDGE',
          role: 'SUPER_ADMIN',
          tier: 3,
          grantedPermissions: ['PERM_KNOWLEDGE_WRITE'],
        }
      );
      if (res.success) {
        setVerificationFeedback('Item flagged as CONFLICTING.');
        refreshData();
      } else {
        setVerificationFeedback(`Dispute error: ${res.error}`);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Mark Outdated
  const handleMarkOutdated = () => {
    if (!selectedEntry || actionLoading) return;
    setActionLoading(true);
    try {
      const res = m2KnowledgeResearchEngine.markOutdated(
        selectedEntry.id,
        'Marked as superseded or obsolete.',
        {
          moduleId: 'MOD-M2-KNOWLEDGE',
          role: 'SUPER_ADMIN',
          tier: 3,
          grantedPermissions: ['PERM_KNOWLEDGE_WRITE'],
        }
      );
      if (res.success) {
        setVerificationFeedback('Item marked as OUTDATED.');
        refreshData();
      } else {
        setVerificationFeedback(`Error: ${res.error}`);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Handle deep research + M2 Global Intelligence Universal Research
  const handleRunResearch = async () => {
    if (!researchQuery.trim()) return;
    setIsResearching(true);
    try {
      const [localReport, universalReport] = await Promise.all([
        m2KnowledgeResearchEngine.performDeepResearch(researchQuery.trim(), {
          maxCitations: 10,
          generateComparison: true,
        }),
        m2KnowledgeResearchEngine.conductUniversalResearch({
          query: researchQuery.trim(),
          mode: universalMode,
          explanationLevel: universalLevel,
          domainIds: universalDomainId === 'AUTO' ? undefined : [universalDomainId],
          context: {
            country: universalCountry || undefined,
            languageCode: universalLang,
          },
          languageCode: universalLang,
          includeLiveConnectors: universalLiveConnectors,
          includeLocalVault: true,
          callerModuleId: 'MOD-M2-KNOWLEDGE',
        }),
      ]);
      setActiveReport(localReport);
      setGlobalIntelReport(universalReport);
      refreshData();
    } catch (err: any) {
      console.error('Research error:', err);
    } finally {
      setIsResearching(false);
    }
  };

  const handleOpenSearchInM2Browser = (q: string) => {
    const clean = (q || '').trim();
    if (!clean) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        void navigator.clipboard.writeText(clean);
      }
    } catch {}
    setConnectorQueryNotice?.(`Copied search query "${clean}" (M2 Browser standalone module removed).`);
  };

  const handleQueryGlobalConnectors = async (queryOverride?: string) => {
    const q = (queryOverride ?? connectorQuery).trim();
    if (!q) return;
    setConnectorQueryLoading(true);
    setConnectorQueryNotice(null);
    try {
      const domains = selectedGlobalDomain ? [selectedGlobalDomain] : m2GlobalKnowledgeRegistry.detectDomainsForQuery(q);
      const res = await fetch('/api/v1/global-intel/connectors/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          domainIds: domains.map((d) => d.domainId),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const cits = Array.isArray(data.citations) ? data.citations : [];
        setConnectorLiveCitations(cits);
        setConnectorQueryNotice(`Retrieved ${cits.length} external record(s) from official allowlisted connectors.`);
      } else {
        setConnectorQueryNotice(`Connector endpoint returned HTTP ${res.status}.`);
      }
    } catch {
      setConnectorQueryNotice('Offline or connector gateway unreachable; use M2 Browser external search.');
    } finally {
      setConnectorQueryLoading(false);
    }
  };

  const handleIngestCitationToPartitionE = (cit: ConnectorCitationRecord) => {
    const res = m2KnowledgeResearchEngine.ingestDocument(
      cit.title,
      `${cit.excerpt}\n\nPrimary Source: ${cit.connectorName} (${cit.publishedDate || 'Date N/A'}) — ${cit.url}`,
      {
        sourceType: 'AUTHORIZED_ONLINE',
        sourceUri: cit.url,
        moduleOrigin: 'MOD-M2-KNOWLEDGE',
        topics: ['GLOBAL_KNOWLEDGE', cit.connectorId.toUpperCase()],
        initialVerificationStatus: 'SOURCE-SUPPORTED',
        actor: 'MOD-M2-KNOWLEDGE',
      }
    );
    if (res.entry) {
      res.entry.memoryPartition = 'E_OFFICIAL_EXTERNAL_RECORDS';
      m2KnowledgeProvenanceAndAuditVault.saveItem(
        res.entry,
        'MOD-M2-KNOWLEDGE',
        'INGEST',
        `Ingested official citation into Partition E (${cit.connectorName})`
      );
      m2KnowledgeIndexService.indexItem(res.entry);
      setConnectorQueryNotice(`Ingested "${cit.title}" into Partition E (Official External Records).`);
      refreshData();
    }
  };

  const topicsList = useMemo(() => {
    const set = new Set<string>();
    vaultItems.forEach((item) => {
      item.topics.forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [vaultItems]);

  // Badge Styling for 8 Canonical Tiers
  const renderTrustBadge = (rawStatus: string) => {
    const status = normalizeTrustStatus(rawStatus as any);
    switch (status) {
      case 'VERIFIED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> VERIFIED
          </span>
        );
      case 'SOURCE-SUPPORTED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> SOURCE-SUPPORTED
          </span>
        );
      case 'M2-DOCUMENTED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-blue-500/10 text-blue-300 border border-blue-500/30 flex items-center gap-1">
            <BookOpen className="w-3 h-3" /> M2-DOCUMENTED
          </span>
        );
      case 'USER-PROVIDED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30 flex items-center gap-1">
            <Tag className="w-3 h-3" /> USER-PROVIDED
          </span>
        );
      case 'INFERRED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <Cpu className="w-3 h-3" /> INFERRED (AI)
          </span>
        );
      case 'UNVERIFIED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-700/40 text-slate-300 border border-slate-600/40 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> UNVERIFIED
          </span>
        );
      case 'OUTDATED':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-orange-500/10 text-orange-300 border border-orange-500/30 flex items-center gap-1">
            <RotateCcw className="w-3 h-3" /> OUTDATED
          </span>
        );
      case 'CONFLICTING':
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-rose-500/10 text-rose-300 border border-rose-500/30 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> CONFLICTING
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col space-y-4 font-sans pb-2">
      {/* ============================================================ */}
      {/* 1. MINIMAL 3-ITEM MODULE HERO CARD: MODULE NAME | NAV BUTTONS | SUMMARY */}
      {/* ============================================================ */}
      <M2ModuleHeroCard
        moduleName="M2 Knowledge"
        summary="Authoritative knowledge base, research archives, multi-tier provenance and citation verification."
        onBack={setActiveTab ? () => setActiveTab('dashboard') : undefined}
        backLabel="Dashboard"
        navigationButtons={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={refreshData}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Vault</span>
            </button>
            {setActiveTab && (
              <>
                <button
                  onClick={() => setActiveTab('m2-browser')}
                  className="px-3 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/70 text-cyan-200 border border-cyan-500/40 font-mono text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                >
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  <span>M2 Browser</span>
                </button>
                <button
                  onClick={() => setActiveTab('academy')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>M2 Academy</span>
                </button>
              </>
            )}
          </div>
        }
      />

      {/* 8-TIER TRUST METRICS STRIP (Below Hero Card) */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-md">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-emerald-500/20">
            <span className="text-emerald-400 block text-[9px] uppercase font-bold">1. Verified</span>
            <span className="text-base font-bold text-emerald-300">{engineStats.verifiedCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-cyan-500/20">
            <span className="text-cyan-400 block text-[9px] uppercase font-bold">2. Source-Sup.</span>
            <span className="text-base font-bold text-cyan-300">{engineStats.sourceSupportedCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-blue-500/20">
            <span className="text-blue-400 block text-[9px] uppercase font-bold">3. M2-Doc.</span>
            <span className="text-base font-bold text-blue-300">{engineStats.m2DocumentedCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-purple-500/20">
            <span className="text-purple-400 block text-[9px] uppercase font-bold">4. User-Prov.</span>
            <span className="text-base font-bold text-purple-300">{engineStats.userProvidedCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-amber-500/20">
            <span className="text-amber-400 block text-[9px] uppercase font-bold">5. Inferred (AI)</span>
            <span className="text-base font-bold text-amber-300">{engineStats.inferredCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-700/40">
            <span className="text-slate-400 block text-[9px] uppercase font-bold">6. Unverified</span>
            <span className="text-base font-bold text-slate-300">{engineStats.unverifiedCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-orange-500/20">
            <span className="text-orange-400 block text-[9px] uppercase font-bold">7. Outdated</span>
            <span className="text-base font-bold text-orange-300">{engineStats.outdatedCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-rose-500/20">
            <span className="text-rose-400 block text-[9px] uppercase font-bold">8. Conflicting</span>
            <span className="text-base font-bold text-rose-300">{engineStats.conflictingCount}</span>
          </div>
        </div>

        {/* 5-PARTITION KNOWLEDGE MEMORY SEPARATION BAR */}
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedPartitionFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                selectedPartitionFilter === 'ALL'
                  ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 font-bold'
                  : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Partitions
            </button>
            {[
              { id: 'A_PERMANENT_REFERENCE', label: 'A. Permanent Reference' },
              { id: 'B_TEMPORARY_RESEARCH', label: 'B. Temp Research' },
              { id: 'C_USER_CONVERSATION_MEMORY', label: 'C. Conversation' },
              { id: 'D_UPLOADED_DOCUMENTS', label: 'D. Uploaded Docs' },
              { id: 'E_OFFICIAL_EXTERNAL_RECORDS', label: 'E. Official External' },
            ].map((part) => (
              <button
                key={part.id}
                type="button"
                onClick={() => setSelectedPartitionFilter(part.id)}
                className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                  selectedPartitionFilter === part.id
                    ? 'bg-cyan-600/25 border-cyan-400 text-cyan-200 font-bold'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {part.label} ({partitionCounts[part.id as MemoryPartitionId] || 0})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-emerald-300 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25">
              {m2GlobalKnowledgeRegistry.listDomains().length} Domains • {m2GlobalKnowledgeRegistry.listConnectors().filter((c) => c.enabled).length} Connectors
            </span>
            <button
              type="button"
              onClick={() => {
                const cleared = m2KnowledgeResearchEngine.purgeTemporaryResearchPartition('MOD-M2-KNOWLEDGE');
                setVerificationFeedback(`Cleared ${cleared} item(s) from Partition B (Temporary Research). Permanent Vault preserved.`);
                refreshData();
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300 text-[10px] cursor-pointer"
            >
              Clear Temp Partition (B)
            </button>
          </div>
        </div>
      </div>

      {/* 2. NAVIGATION SUBTABS */}
      <div className="flex border-b border-slate-800 gap-2 pb-1 overflow-x-auto">
        {[
          { id: 'search', label: 'Knowledge Base Search', icon: Search },
          { id: 'global-intel', label: `Global Domains (${m2GlobalKnowledgeRegistry.listDomains().length}+)`, icon: Globe },
          { id: 'ingest', label: 'Ingestion & Upload Hub', icon: Plus },
          { id: 'research', label: 'Deep Research Coordinator', icon: Sparkles },
          { id: 'graph', label: 'Knowledge Graph', icon: Share2 },
          { id: 'contradictions', label: 'Contradiction & Freshness', icon: AlertTriangle },
          { id: 'versioning', label: 'Version Vault & Rollback', icon: History },
          { id: 'provenance', label: 'Provenance & Audit Ledger', icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 2B. GLOBAL KNOWLEDGE DOMAINS (40+), 7 PROFILES & LIVE OFFICIAL CONNECTORS */}
      {activeSubTab === 'global-intel' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-cyan-400" />
                  <span>M2 Global Knowledge Domains, Profiles &amp; Official Connectors</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    v1.0.0 • {m2GlobalKnowledgeRegistry.listDomains().length} Domains • 7 Profiles
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Unified global domain rules, approved official sources, multilingual coverage ({m2GlobalKnowledgeRegistry.listLanguages().length} languages), and direct Partition E citation ingestion.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubTab('research')}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launch Universal Research</span>
              </button>
            </div>

            {/* 7 Domain Intelligence Profiles Filter Bar */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setGlobalDomainsFilterProfile('ALL')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono border cursor-pointer transition ${
                  globalDomainsFilterProfile === 'ALL'
                    ? 'bg-cyan-600/30 border-cyan-400 text-cyan-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                All Profiles ({m2GlobalKnowledgeRegistry.listDomains().length})
              </button>
              {(Object.keys(GLOBAL_DOMAIN_PROFILES) as GlobalDomainProfileId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setGlobalDomainsFilterProfile(pid)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono border cursor-pointer transition ${
                    globalDomainsFilterProfile === pid
                      ? 'bg-cyan-600/30 border-cyan-400 text-cyan-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {GLOBAL_DOMAIN_PROFILES[pid].title.replace(' Intelligence Profile', '')}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={globalDomainsSearch}
                onChange={(e) => setGlobalDomainsSearch(e.target.value)}
                placeholder="Filter 40+ Global Domains by name, keyword, or source (e.g. Medicine, Sharia, Law, WHO, Cybersecurity, Economics)..."
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Domains Grid + Domain Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-2 max-h-[560px] overflow-y-auto pr-1">
              {m2GlobalKnowledgeRegistry
                .listDomains()
                .filter((d) => globalDomainsFilterProfile === 'ALL' || d.profileId === globalDomainsFilterProfile)
                .filter((d) => {
                  const q = globalDomainsSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    d.name.toLowerCase().includes(q) ||
                    d.domainId.toLowerCase().includes(q) ||
                    d.keywords.some((k) => k.toLowerCase().includes(q)) ||
                    d.approvedSources.some((s) => s.toLowerCase().includes(q))
                  );
                })
                .map((dom) => {
                  const isSelected = selectedGlobalDomain?.domainId === dom.domainId;
                  return (
                    <div
                      key={dom.domainId}
                      onClick={() => setSelectedGlobalDomain(dom)}
                      className={`p-3 rounded-xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-400 shadow-md'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-cyan-400">
                          {String(dom.domainNumber).padStart(2, '0')} • {dom.domainId}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          {dom.profileId}
                        </span>
                      </div>
                      <h3 className="text-xs font-bold text-slate-100 mt-1">{dom.name}</h3>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{dom.specializedInstructions}</p>
                    </div>
                  );
                })}
            </div>

            <div className="lg:col-span-7 space-y-4">
              {selectedGlobalDomain && (
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] font-mono text-cyan-400 font-bold">
                        DOMAIN #{String(selectedGlobalDomain.domainNumber).padStart(2, '0')} • {selectedGlobalDomain.domainId}
                      </span>
                      <h3 className="text-base font-black text-white mt-0.5">{selectedGlobalDomain.name}</h3>
                      <span className="text-[11px] font-mono text-indigo-300">
                        {GLOBAL_DOMAIN_PROFILES[selectedGlobalDomain.profileId].title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setUniversalDomainId(selectedGlobalDomain.domainId);
                          setResearchQuery(`Evidence-based overview and key verification standards for ${selectedGlobalDomain.name}`);
                          setActiveSubTab('research');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold cursor-pointer flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Investigate Domain</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenSearchInM2Browser(`${selectedGlobalDomain.name} official guidelines`)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold cursor-pointer flex items-center gap-1.5"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Search in M2 Browser</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Specialized Instructions</span>
                      <p className="text-slate-200 leading-relaxed">{selectedGlobalDomain.specializedInstructions}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Approved Sources &amp; Connectors</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {selectedGlobalDomain.approvedSources.map((src) => (
                          <span key={src} className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px]">
                            {src}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1.5">
                    <span className="text-[10px] text-indigo-300 uppercase font-bold block">Verification &amp; Formatting Rules</span>
                    <ul className="list-disc pl-5 text-slate-300 space-y-1">
                      {selectedGlobalDomain.verificationRules.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                      {GLOBAL_DOMAIN_PROFILES[selectedGlobalDomain.profileId].keyRules.map((r, i) => (
                        <li key={`prof-${i}`}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
                    <strong>Safety Policy:</strong> {selectedGlobalDomain.safetyPolicy.disclaimerText}
                    {selectedGlobalDomain.safetyPolicy.jurisdictionSensitive && (
                      <span className="block text-[11px] text-amber-300 mt-1">
                        Jurisdiction-sensitive domain: verify country, local rules, and effective date.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Live Official Connectors Query & Partition E Ingestion */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <span>Official Source Connectors ({m2GlobalKnowledgeRegistry.listConnectors().filter((c) => c.enabled).length} Active)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400">
                    {m2GlobalKnowledgeRegistry.listLanguages().length} World Languages Ready
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={connectorQuery}
                    onChange={(e) => setConnectorQuery(e.target.value)}
                    placeholder="Query live official connectors (PubMed, Crossref, OpenAlex, World Bank, Wikipedia, AlQuran Cloud)..."
                    className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    disabled={connectorQueryLoading}
                    onClick={() => handleQueryGlobalConnectors()}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-mono font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    {connectorQueryLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                    <span>Query Official Sources</span>
                  </button>
                </div>

                {connectorQueryNotice && (
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-cyan-500/30 text-[11px] font-mono text-cyan-200">
                    {connectorQueryNotice}
                  </div>
                )}

                {connectorLiveCitations.length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {connectorLiveCitations.map((cit) => (
                      <div key={cit.citationId} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-cyan-300 font-mono">{cit.connectorName}</span>
                          <span className="text-[10px] font-mono text-emerald-300">{cit.evidenceCategory}</span>
                        </div>
                        <p className="font-semibold text-slate-100">{cit.title}</p>
                        <p className="text-[11px] text-slate-400">{cit.excerpt}</p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                  void navigator.clipboard.writeText(cit.url);
                                }
                              } catch {}
                              setConnectorQueryNotice?.(`Copied citation URL: ${cit.url}`);
                            }}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[10px] font-mono cursor-pointer flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open in M2 Browser</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleIngestCitationToPartitionE(cit)}
                            className="px-2.5 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono cursor-pointer"
                          >
                            Save to Partition E Vault
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB 1: KNOWLEDGE SEARCH */}
      {activeSubTab === 'search' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            {/* Search Input & Filters */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search knowledge entries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1 uppercase">Filter Topic</label>
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-[11px] font-mono focus:outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">ALL TOPICS</option>
                    {topicsList.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 block mb-1 uppercase">Trust Status</label>
                  <select
                    value={selectedTrustFilter}
                    onChange={(e) => setSelectedTrustFilter(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-[11px] font-mono focus:outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">ALL TRUST TIERS</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="SOURCE-SUPPORTED">SOURCE-SUPPORTED</option>
                    <option value="M2-DOCUMENTED">M2-DOCUMENTED</option>
                    <option value="USER-PROVIDED">USER-PROVIDED</option>
                    <option value="INFERRED">INFERRED (AI)</option>
                    <option value="UNVERIFIED">UNVERIFIED</option>
                    <option value="OUTDATED">OUTDATED</option>
                    <option value="CONFLICTING">CONFLICTING</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Results List */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {searchResults.length === 0 ? (
                <div className="p-8 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-xl">
                  No knowledge entries found matching criteria.
                </div>
              ) : (
                searchResults.map((entry) => {
                  const isSelected = selectedEntry?.id === entry.id;
                  const isRedacted = entry.metadata?.secretsRedacted;
                  return (
                    <div
                      key={entry.id}
                      onClick={() => setSelectedEntry(entry)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-950/60 border-indigo-500 shadow-md'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-indigo-400">{entry.id}</span>
                        {renderTrustBadge(entry.verificationStatus)}
                      </div>
                      <h3 className="text-xs font-bold text-slate-200 mt-1 line-clamp-1">{entry.title}</h3>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{entry.abstract}</p>
                      
                      <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-slate-800/60">
                        <div className="flex items-center gap-1 flex-wrap">
                          {entry.topics.slice(0, 2).map((t) => (
                            <span key={t} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                              {t}
                            </span>
                          ))}
                        </div>
                        {isRedacted && (
                          <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">
                            SANITIZED
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Entry Viewer & Certification Controls */}
          <div className="lg:col-span-2 space-y-4">
            {selectedEntry ? (
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-indigo-400 font-bold">{selectedEntry.id}</span>
                    </div>
                    <h2 className="text-lg font-black text-slate-100 mt-0.5">{selectedEntry.title}</h2>
                    <span className="text-[11px] font-mono text-slate-400">
                      Origin: {selectedEntry.provenance?.moduleOrigin || 'M2_INDEX'} | {selectedEntry.provenance?.sourceUri || 'N/A'}
                    </span>
                  </div>
                  <div className="flex flex-col sm:items-end gap-1">
                    {renderTrustBadge(selectedEntry.verificationStatus)}
                    <span className="text-[10px] font-mono text-slate-500">
                      Confidence: {((selectedEntry.provenance?.confidenceScore || 0.9) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Sanitization Sentinel Banner */}
                {selectedEntry.metadata?.secretsRedacted ? (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 text-xs font-mono">
                    <div className="flex items-center gap-2 text-amber-300">
                      <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>
                        <strong>Secret Sanitization Sentinel:</strong> {selectedEntry.metadata.redactedSecretCount || 1} sensitive token(s) neutralized. Zero API keys or private credentials stored.
                      </span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40 shrink-0">
                      REDACTED & SAFE
                    </span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center gap-2 text-[11px] font-mono text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Secret Sanitization Sentinel: Clean. Zero unredacted credentials detected.</span>
                  </div>
                )}

                {/* Action Feedback Banner */}
                {verificationFeedback && (
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-xs font-mono flex items-center justify-between">
                    <span>{verificationFeedback}</span>
                    <button
                      onClick={() => setVerificationFeedback(null)}
                      className="text-indigo-400 hover:text-indigo-200 ml-2"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-2">Verified Abstract & Content</h4>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs leading-relaxed font-mono whitespace-pre-wrap">
                    {selectedEntry.abstract}
                  </div>
                </div>

                {/* Technical Meta & Provenance Checksum */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Cryptographic Checksum</span>
                    <p className="text-[11px] font-mono text-slate-300 break-all">{selectedEntry.provenance?.contentChecksum || 'SHA256-VERIFIED'}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Assigned Topics</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedEntry.topics.map((t) => (
                        <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* AUTHORITATIVE TRUST CERTIFICATION ACTIONS */}
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-indigo-400" />
                      Verification & Certification Actions
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">Authorized Operator Role: SUPER_ADMIN</span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={handleRunVerificationGate}
                      disabled={actionLoading}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      Run Verification Gate
                    </button>

                    <button
                      onClick={() => handlePromoteItem('VERIFIED')}
                      disabled={actionLoading || normalizeTrustStatus(selectedEntry.verificationStatus) === 'INFERRED'}
                      title={
                        normalizeTrustStatus(selectedEntry.verificationStatus) === 'INFERRED'
                          ? 'AI-generated content is strictly quarantined from VERIFIED status'
                          : 'Promote to VERIFIED'
                      }
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Promote to VERIFIED
                    </button>

                    <button
                      onClick={() => handlePromoteItem('SOURCE-SUPPORTED')}
                      disabled={actionLoading}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600/80 hover:bg-cyan-500 disabled:opacity-50 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Certify SOURCE-SUPPORTED
                    </button>

                    <button
                      onClick={handleDisputeItem}
                      disabled={actionLoading}
                      className="px-3 py-1.5 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-700/50 font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Flag CONFLICTING
                    </button>

                    <button
                      onClick={handleMarkOutdated}
                      disabled={actionLoading}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-orange-300 border border-orange-500/30 font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Mark OUTDATED
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-2xl">
                Select an entry from the list to view verified details and certification controls.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. TAB 2: INGESTION & UPLOAD HUB */}
      {activeSubTab === 'ingest' && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Quick Integration Sources Strip */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono text-slate-300">
                Connected M2 Integration Endpoints: M2 Browser & M2 Note Service
              </span>
            </div>
            <button
              onClick={handleIngestActiveBrowserTab}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              Ingest Active Browser Tab
            </button>
          </div>

          {/* Feedback Banner */}
          {uploadStatus && (
            <div
              className={`p-3 rounded-xl text-xs font-mono flex items-center justify-between gap-2 ${
                uploadStatus.isError
                  ? 'bg-rose-500/10 border border-rose-500/40 text-rose-300'
                  : 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {uploadStatus.isError ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{uploadStatus.message}</span>
              </div>
              <button onClick={() => setUploadStatus(null)} className="text-slate-400 hover:text-slate-200">
                Dismiss
              </button>
            </div>
          )}

          {/* FILE UPLOAD ZONE (DRAG-AND-DROP + CLICK) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            className={`p-8 rounded-2xl border-2 border-dashed transition-all text-center space-y-3 ${
              isDragging
                ? 'border-indigo-400 bg-indigo-950/30'
                : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Drag & Drop Knowledge File Here</h3>
              <p className="text-xs text-slate-400 mt-1">
                Supports .txt, .md, .json, .ts, .py, or structured reports. Automatic secret sanitization scan on ingestion.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".txt,.md,.json,.ts,.js,.py,.csv"
                onChange={handleFileInputChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-mono font-bold transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <FileCode className="w-4 h-4" />
                Select File from Machine
              </button>
            </div>
          </div>

          {/* MANUAL INGESTION FORM */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div>
              <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" />
                Manual Document & Specification Ingestion
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Inputs are verified, sanitized for secrets, fact-extracted, and assigned an authoritative trust status.
              </p>
            </div>

            {ingestStatus && (
              <div className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 ${
                ingestStatus.startsWith('Error') || ingestStatus.startsWith('Ingestion rejected')
                  ? 'bg-red-500/10 border border-red-500/40 text-red-300'
                  : 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-300'
              }`}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{ingestStatus}</span>
              </div>
            )}

            <form onSubmit={handleIngest} className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Document Title</label>
                <input
                  type="text"
                  value={ingestTitle}
                  onChange={(e) => setIngestTitle(e.target.value)}
                  placeholder="e.g. M2 Cryptographic Secret Vault Invariant Rules"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-1">Source URI / Reference</label>
                  <input
                    type="text"
                    value={ingestSourceUri}
                    onChange={(e) => setIngestSourceUri(e.target.value)}
                    placeholder="e.g. m2://architecture/secret-vault"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-300 block mb-1">Topics (comma-separated)</label>
                  <input
                    type="text"
                    value={ingestTopics}
                    onChange={(e) => setIngestTopics(e.target.value)}
                    placeholder="e.g. SECURITY_POLICY, ARCHITECTURE, CRYPTO"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">Content / Document Body</label>
                <textarea
                  rows={6}
                  value={ingestContent}
                  onChange={(e) => setIngestContent(e.target.value)}
                  placeholder="Paste the factual knowledge or architectural specification here. Any sensitive API keys or passwords will be automatically neutralized..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Scan, Sanitize & Ingest into Knowledge Vault
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. TAB 3: DEEP RESEARCH & UNIVERSAL GLOBAL INTELLIGENCE COORDINATOR */}
      {activeSubTab === 'research' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                Automated Deep Research &amp; Global Intelligence Coordinator
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                15-Step Pipeline • 9-Tier Evidence • Partition B Isolated
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Coordinates multi-step investigative research across the local M2 Knowledge Vault and {m2GlobalKnowledgeRegistry.listDomains().length}+ Global Knowledge Domains with live official HTTPS connectors.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs font-mono">
              <select
                value={universalDomainId}
                onChange={(e) => setUniversalDomainId(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
              >
                <option value="AUTO">Auto-Detect Domain</option>
                {m2GlobalKnowledgeRegistry.listDomains().map((d) => (
                  <option key={d.domainId} value={d.domainId}>
                    {String(d.domainNumber).padStart(2, '0')}. {d.name}
                  </option>
                ))}
              </select>
              <select
                value={universalMode}
                onChange={(e) => setUniversalMode(e.target.value as UniversalResearchMode)}
                className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
              >
                {['QUICK', 'DEEP', 'COMPARATIVE', 'HISTORICAL', 'SCIENTIFIC', 'LEGAL', 'INVESTIGATIVE', 'TECHNICAL', 'MULTIDISCIPLINARY'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select
                value={universalLevel}
                onChange={(e) => setUniversalLevel(e.target.value as ExplanationLevel)}
                className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
              >
                <option value="BEGINNER">BEGINNER</option>
                <option value="INTERMEDIATE">INTERMEDIATE</option>
                <option value="ADVANCED">ADVANCED</option>
                <option value="EXPERT">EXPERT</option>
              </select>
              <input
                type="text"
                value={universalCountry}
                onChange={(e) => setUniversalCountry(e.target.value)}
                placeholder="Country / Jurisdiction"
                className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
              />
              <select
                value={universalLang}
                onChange={(e) => setUniversalLang(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
              >
                {m2GlobalKnowledgeRegistry.listLanguages().map((l) => (
                  <option key={l.code} value={l.code}>{l.name} ({l.code})</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={universalLiveConnectors}
                  onChange={(e) => setUniversalLiveConnectors(e.target.checked)}
                />
                <span>Include Live Official HTTPS Connectors (PubMed, Crossref, OpenAlex, World Bank, Wikipedia, AlQuran Cloud)</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={researchQuery}
                onChange={(e) => setResearchQuery(e.target.value)}
                placeholder="Enter research inquiry..."
                className="flex-1 min-w-[240px] px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleRunResearch}
                disabled={isResearching}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
              >
                {isResearching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Synthesizing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Execute Research
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleOpenSearchInM2Browser(researchQuery)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Globe className="w-4 h-4" />
                <span>Search in M2 Browser</span>
              </button>
            </div>
          </div>

          {globalIntelReport && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/40 space-y-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400">
                    GLOBAL INTEL REPORT: {globalIntelReport.reportId} • PARTITION: {globalIntelReport.memoryPartitionStored}
                  </span>
                  <h3 className="text-sm font-black text-slate-100 mt-0.5">
                    Domains: {globalIntelReport.detectedDomains.map((d) => d.name).join(' • ')}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {globalIntelReport.steps.length} Steps • {globalIntelReport.citations.length} Citations
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                <strong className="text-cyan-300 block mb-1">Direct Summary:</strong>
                {globalIntelReport.structuredAnswer.directSummary}
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                {globalIntelReport.structuredAnswer.detailedExplanation}
              </div>

              {globalIntelReport.citations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase">
                    Live External Citations ({globalIntelReport.citations.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {globalIntelReport.citations.slice(0, 6).map((c) => (
                      <div key={c.citationId} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] text-cyan-300 font-bold">{c.connectorName}</span>
                          <span className="font-mono text-[10px] text-emerald-300">{c.evidenceCategory}</span>
                        </div>
                        <p className="font-semibold text-slate-100 line-clamp-1">{c.title}</p>
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                void navigator.clipboard.writeText(c.url);
                              }
                            } catch {}
                            setConnectorQueryNotice?.(`Copied source URL: ${c.url}`);
                          }}
                          className="text-[11px] font-mono text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Open Source in M2 Browser</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
                {globalIntelReport.structuredAnswer.safetyDisclaimer}
              </div>
            </div>
          )}

          {activeReport && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/40 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-indigo-400">VAULT REPORT ID: {activeReport.id}</span>
                  <h3 className="text-base font-black text-slate-100">{activeReport.query}</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Confidence: {(activeReport.confidenceScore * 100).toFixed(0)}%
                </span>
              </div>

              <div>
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase mb-1">Vault Synthesis Summary</h4>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                  {activeReport.summary}
                </div>
              </div>

              {activeReport.facts && activeReport.facts.length > 0 && (
                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase mb-1">Extracted Key Facts ({activeReport.facts.length})</h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs font-mono text-slate-300">
                    {activeReport.facts.map((fact, i) => (
                      <li key={i}>{fact.claim}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 6. TAB 4: PROVENANCE VAULT & AUDIT LOG */}
      {activeSubTab === 'provenance' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Immutable Provenance Vault & Audit Ledger
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Every knowledge mutation, extraction, verification decision, and query is logged with cryptographic hashes.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">{auditLogs.length} Records</span>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300">
                      {log.action}
                    </span>
                    <span className="text-slate-300 font-bold">{log.details}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Item: {log.itemId} | Actor: {log.actor} | {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <span className="text-[10px] text-indigo-400 shrink-0 break-all max-w-[140px] truncate" title={log.newChecksum || log.previousChecksum || 'verified'}>
                  {log.newChecksum || log.previousChecksum || 'verified'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. TAB 5: KNOWLEDGE GRAPH & RELATIONSHIPS */}
      {activeSubTab === 'graph' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-indigo-400" />
                  Knowledge Relationship Graph
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Semantic entity topology and inter-module relationship graph with confidence scoring.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                  Nodes: <span className="text-indigo-400 font-bold">{graphData.totalNodes}</span>
                </span>
                <span className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                  Edges: <span className="text-emerald-400 font-bold">{graphData.totalEdges}</span>
                </span>
                <button
                  onClick={() => refreshData()}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh Graph
                </button>
              </div>
            </div>

            {/* Entity Linker Form */}
            <form onSubmit={handleCreateLink} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-2">
                <GitFork className="w-4 h-4 text-indigo-400" />
                Create Inter-Knowledge Relationship Link
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Source Entity</label>
                  <select
                    value={linkSourceId}
                    onChange={(e) => setLinkSourceId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                  >
                    <option value="">-- Select Source --</option>
                    {vaultItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} ({item.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Relationship Type</label>
                  <select
                    value={linkRelationType}
                    onChange={(e) => setLinkRelationType(e.target.value as KnowledgeRelationshipType)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-indigo-300 font-bold"
                  >
                    <option value="SUPPORTS">SUPPORTS</option>
                    <option value="REFERENCES">REFERENCES</option>
                    <option value="CONTRADICTS">CONTRADICTS</option>
                    <option value="DERIVED_FROM">DERIVED_FROM</option>
                    <option value="PART_OF">PART_OF</option>
                    <option value="REPLACES">REPLACES</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Target Entity</label>
                  <select
                    value={linkTargetId}
                    onChange={(e) => setLinkTargetId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                  >
                    <option value="">-- Select Target --</option>
                    {vaultItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} ({item.id})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Justification / Architectural Rationale</label>
                  <input
                    type="text"
                    value={linkJustification}
                    onChange={(e) => setLinkJustification(e.target.value)}
                    placeholder="e.g. Core kernel enforces invariant verified in zero-trust policy"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Confidence Score: {(linkConfidence * 100).toFixed(0)}%</label>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={linkConfidence}
                    onChange={(e) => setLinkConfidence(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 mt-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                {linkStatusMessage ? (
                  <span className={`text-xs font-mono ${linkStatusMessage.startsWith('Failed') || linkStatusMessage.startsWith('Select') || linkStatusMessage.startsWith('Source') ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {linkStatusMessage}
                  </span>
                ) : <span />}
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Link Knowledge Entities
                </button>
              </div>
            </form>

            {/* Existing Relationships List */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase">
                Active Relationship Edges ({graphData.edges.length})
              </h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {graphData.edges.map((edge, idx) => {
                  const srcNode = graphData.nodes.find((n) => n.id === edge.sourceId);
                  const tgtNode = graphData.nodes.find((n) => n.id === edge.targetId);
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-indigo-300">{srcNode?.title || edge.sourceId}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                          -- {edge.relationType} --&gt;
                        </span>
                        <span className="font-bold text-emerald-300">{tgtNode?.title || edge.targetId}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span>Confidence: <strong className="text-slate-200">{(edge.confidence * 100).toFixed(0)}%</strong></span>
                        {edge.justification && (
                          <span className="text-slate-500 italic max-w-[200px] truncate" title={edge.justification}>
                            &quot;{edge.justification}&quot;
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Graph Nodes Grid */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase">
                Indexed Graph Nodes ({graphData.nodes.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {graphData.nodes.map((node) => (
                  <div key={node.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-indigo-400 font-bold truncate max-w-[150px]">{node.id}</span>
                      {renderTrustBadge(node.trustStatus)}
                    </div>
                    <h4 className="text-xs font-bold text-slate-200 line-clamp-1">{node.title}</h4>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {node.topics.slice(0, 2).map((t, i) => (
                        <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. TAB 6: CONTRADICTION & FRESHNESS DETECTOR */}
      {activeSubTab === 'contradictions' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Contradiction & Freshness Detector
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Automated freshness monitoring, multi-source contradiction detection, and trust reconciliation.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">Max Age:</span>
                  <select
                    value={freshnessMaxAge}
                    onChange={(e) => {
                      const age = parseInt(e.target.value, 10);
                      setFreshnessMaxAge(age);
                      setFreshnessList(m2KnowledgeResearchEngine.checkFreshness(age));
                    }}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                  >
                    <option value={7}>7 Days</option>
                    <option value={30}>30 Days</option>
                    <option value={60}>60 Days</option>
                    <option value={90}>90 Days</option>
                    <option value={180}>180 Days</option>
                  </select>
                </div>
                <button
                  onClick={handleRunFreshnessScan}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Scan Freshness
                </button>
              </div>
            </div>

            {/* Freshness Findings */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                Knowledge Freshness Evaluation ({freshnessList.length} Items Evaluated)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1">
                {freshnessList.map((item) => (
                  <div
                    key={item.itemId}
                    className={`p-3 rounded-xl border text-xs font-mono space-y-2 ${
                      item.isOutdated
                        ? 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-100 truncate max-w-[200px]">{item.title}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.isOutdated
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}>
                        {item.isOutdated ? 'OUTDATED' : 'FRESH'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Age: {item.daysSinceVerified} day(s)</span>
                      <span>Action: <strong className="text-indigo-400">{item.recommendedAction}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-800">
                      <button
                        onClick={() => {
                          const caller = { moduleId: 'MOD-M2-KNOWLEDGE', role: 'SUPER_ADMIN' as const };
                          m2KnowledgeResearchEngine.markOutdated(item.itemId, 'Operator flagged outdated via freshness console', caller);
                          refreshData();
                        }}
                        className="px-2 py-1 bg-orange-950/60 border border-orange-500/40 text-orange-300 hover:bg-orange-900/60 text-[10px] rounded"
                      >
                        Mark Outdated
                      </button>
                      <button
                        onClick={() => {
                          const caller = { moduleId: 'MOD-M2-KNOWLEDGE', role: 'SUPER_ADMIN' as const };
                          m2KnowledgeResearchEngine.disputeItem(item.itemId, 'Operator flagged contradiction dispute', caller);
                          refreshData();
                        }}
                        className="px-2 py-1 bg-rose-950/60 border border-rose-500/40 text-rose-300 hover:bg-rose-900/60 text-[10px] rounded"
                      >
                        Dispute
                      </button>
                      <button
                        onClick={() => {
                          const caller = { moduleId: 'MOD-M2-KNOWLEDGE', role: 'SUPER_ADMIN' as const };
                          m2KnowledgeResearchEngine.promoteToVerified(item.itemId, 'Re-verified via freshness audit', caller);
                          refreshData();
                        }}
                        className="px-2 py-1 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 text-[10px] rounded ml-auto"
                      >
                        Re-Verify
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contradiction Scanner Panel */}
            <div className="pt-4 border-t border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    Contradiction Scanner Against Authoritative Invariants
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Select a knowledge entry to scan its claims against existing verified facts.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedContradictionCandidateId}
                    onChange={(e) => setSelectedContradictionCandidateId(e.target.value)}
                    className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                  >
                    <option value="">-- Select Candidate --</option>
                    {vaultItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleScanContradictions}
                    className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold rounded-xl flex items-center gap-1.5 transition"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Scan
                  </button>
                </div>
              </div>

              {contradictionStatusMessage && (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                  {contradictionStatusMessage}
                </div>
              )}

              {contradictionFindings.length > 0 && (
                <div className="space-y-2">
                  {contradictionFindings.map((finding, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/40 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-rose-300">
                          Contradiction with: {finding.existingTitle} ({finding.existingItemId})
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          SEVERITY: {finding.severity}
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px]">{finding.resolutionRecommendation}</p>
                      <div className="space-y-1 text-[11px]">
                        {finding.contradictoryClaims.map((claim, cIdx) => (
                          <div key={cIdx} className="p-2 rounded bg-slate-950/60 border border-slate-800">
                            <span className="text-amber-400 font-bold block">Dimension: {claim.dimension}</span>
                            <span className="text-slate-300 block">Candidate Claim: {claim.newClaim}</span>
                            <span className="text-slate-400 block">Existing Invariant: {claim.existingClaim}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 9. TAB 7: VERSION VAULT & ROLLBACK */}
      {activeSubTab === 'versioning' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-400" />
                  Version Vault & Recovery Rollback
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Immutable version chains, previous snapshot recovery, and zero-loss knowledge rollback.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedVersionItemId}
                  onChange={(e) => handleSelectVersionItem(e.target.value)}
                  className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200"
                >
                  <option value="">-- Select Knowledge Item --</option>
                  {vaultItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {rollbackFeedback && (
              <div className={`p-3 rounded-xl border text-xs font-mono ${rollbackFeedback.includes('failed') ? 'bg-rose-950/30 border-rose-500/40 text-rose-300' : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'}`}>
                {rollbackFeedback}
              </div>
            )}

            {selectedVersionItemId ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-bold text-slate-300 uppercase">
                    Version Chain History for Item: <span className="text-indigo-400">{selectedVersionItemId}</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTombstoneItem(selectedVersionItemId)}
                      className="px-3 py-1 bg-rose-950/60 border border-rose-500/40 text-rose-300 hover:bg-rose-900/60 text-xs font-mono rounded-lg transition"
                    >
                      Tombstone (Soft Delete)
                    </button>
                    <button
                      onClick={() => handleRestoreItem(selectedVersionItemId)}
                      className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60 text-xs font-mono rounded-lg transition"
                    >
                      Restore Item
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {versionHistoryList.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-950 text-xs font-mono text-slate-400">
                      Single version record active (Version 1).
                    </div>
                  ) : (
                    versionHistoryList.map((verItem) => (
                      <div
                        key={verItem.version}
                        className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                              Version {verItem.version}
                            </span>
                            <span className="font-bold text-slate-200">{verItem.title}</span>
                          </div>
                          {renderTrustBadge(verItem.verificationStatus)}
                        </div>
                        <p className="text-slate-400 text-[11px] line-clamp-2">{verItem.abstract}</p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/80">
                          <span>Updated: {new Date(verItem.updatedAt).toLocaleString()}</span>
                          <span className="text-indigo-400 truncate max-w-[150px]">
                            SHA: {verItem.provenance.contentChecksum}
                          </span>
                          <button
                            onClick={() => handleRollbackVersion(selectedVersionItemId, verItem.version)}
                            className="px-2.5 py-1 bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-900/80 rounded font-bold"
                          >
                            Rollback to v{verItem.version}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-slate-950 text-center text-xs font-mono text-slate-400">
                Select any knowledge item from the dropdown above to inspect its cryptographic version chain and execute instant rollback.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
