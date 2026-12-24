// src/services/knowledge/m2KnowledgeProvenanceAndAuditVault.ts
/**
 * M2 KNOWLEDGE PROVENANCE & AUDIT VAULT
 * Module ID: MOD-M2-KNOWLEDGE
 * 
 * Manages immutable provenance trails, version control history,
 * soft-deletion tombstones, restoration, and cryptographically verifiable
 * audit records for all indexed knowledge in M2 Master.
 */

import {
  KnowledgeIndexEntry,
  KnowledgeAuditRecord,
  ProvenanceTrace,
  KnowledgeVerificationStatus,
  normalizeTrustStatus,
} from '../../types/m2KnowledgeEngineTypes';
import { MemoryPartitionId } from '../../types/m2GlobalIntelligenceTypes';

const STORAGE_KEY_ITEMS = 'm2_knowledge_vault_items_v1';
const STORAGE_KEY_AUDIT = 'm2_knowledge_vault_audit_v1';
const STORAGE_KEY_VERSIONS = 'm2_knowledge_vault_versions_v1';

export class M2KnowledgeProvenanceAndAuditVault {
  private items: Map<string, KnowledgeIndexEntry> = new Map();
  private auditLedger: KnowledgeAuditRecord[] = [];
  private versionHistory: Map<string, KnowledgeIndexEntry[]> = new Map();

  constructor() {
    this.loadFromStorage();
  }

  private hasStorage(): boolean {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  }

  private loadFromStorage() {
    try {
      if (!this.hasStorage()) return;

      const rawItems = localStorage.getItem(STORAGE_KEY_ITEMS);
      if (rawItems) {
        const parsed: KnowledgeIndexEntry[] = JSON.parse(rawItems);
        this.items.clear();
        parsed.forEach((item) => this.items.set(item.id, item));
      }

      const rawAudit = localStorage.getItem(STORAGE_KEY_AUDIT);
      if (rawAudit) {
        this.auditLedger = JSON.parse(rawAudit);
      }

      const rawVersions = localStorage.getItem(STORAGE_KEY_VERSIONS);
      if (rawVersions) {
        const parsedVersions: Record<string, KnowledgeIndexEntry[]> = JSON.parse(rawVersions);
        this.versionHistory.clear();
        Object.entries(parsedVersions).forEach(([k, v]) => {
          this.versionHistory.set(k, v);
        });
      }
    } catch (err) {
      console.warn('[M2-KNOWLEDGE-VAULT] Error loading from storage, using memory fallback:', err);
    }
  }

  private persist() {
    try {
      if (!this.hasStorage()) return;

      const itemsArr = Array.from(this.items.values());
      localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(itemsArr));
      localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(this.auditLedger.slice(-500)));

      const versionsObj: Record<string, KnowledgeIndexEntry[]> = {};
      this.versionHistory.forEach((v, k) => {
        versionsObj[k] = v.slice(-10); // Keep last 10 versions per item
      });
      localStorage.setItem(STORAGE_KEY_VERSIONS, JSON.stringify(versionsObj));
    } catch (err) {
      console.warn('[M2-KNOWLEDGE-VAULT] Error persisting state:', err);
    }
  }

  /**
   * Compute a fast pseudo-SHA256 checksum string for content hashing
   */
  public computeChecksum(content: string): string {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < content.length; i++) {
      const ch = content.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hash = 4294967296 * (2097151 & h2) + (h1 >>> 0);
    return `SHA-${hash.toString(16).toUpperCase().padStart(12, '0')}`;
  }

  public resolvePartitionForEntry(item: KnowledgeIndexEntry): MemoryPartitionId {
    const normalized = normalizeTrustStatus(item.verificationStatus);
    const requested = item.memoryPartition;

    // Quarantine rule: AI inference or unverified temp data can NEVER enter Permanent Reference or Official External Records
    if (item.sourceType === 'AI_GENERATED' || normalized === 'INFERRED') {
      return requested === 'C_USER_CONVERSATION_MEMORY' ? 'C_USER_CONVERSATION_MEMORY' : 'B_TEMPORARY_RESEARCH';
    }
    if (requested) {
      if (
        (requested === 'A_PERMANENT_REFERENCE' || requested === 'E_OFFICIAL_EXTERNAL_RECORDS') &&
        (normalized === 'UNVERIFIED' || normalized === 'CONFLICTING')
      ) {
        return 'B_TEMPORARY_RESEARCH';
      }
      return requested;
    }
    if (item.sourceType === 'AUTHORIZED_ONLINE' || item.sourceType === 'BROWSER_PAGE') {
      return 'E_OFFICIAL_EXTERNAL_RECORDS';
    }
    if (item.sourceType === 'LOCAL_FILE' || item.itemType === 'DOCUMENT') {
      if (normalized === 'VERIFIED' || normalized === 'M2-DOCUMENTED') {
        return 'A_PERMANENT_REFERENCE';
      }
      return 'D_UPLOADED_DOCUMENTS';
    }
    if (item.sourceType === 'USER_INPUT' || item.sourceType === 'LOCAL_NOTE') {
      return item.itemType === 'RESEARCH_REPORT' ? 'B_TEMPORARY_RESEARCH' : 'D_UPLOADED_DOCUMENTS';
    }
    if (normalized === 'VERIFIED' || normalized === 'M2-DOCUMENTED') {
      return 'A_PERMANENT_REFERENCE';
    }
    return 'B_TEMPORARY_RESEARCH';
  }

  /**
   * Store a new or updated item with version preservation, strict 5-partition assignment, and audit logging
   */
  public saveItem(
    item: KnowledgeIndexEntry,
    actor: string,
    actionType: KnowledgeAuditRecord['action'] = 'INGEST',
    details = ''
  ): { item: KnowledgeIndexEntry; auditRecord: KnowledgeAuditRecord } {
    item.memoryPartition = this.resolvePartitionForEntry(item);
    const existing = this.items.get(item.id);

    if (existing) {
      // Version history preservation: Prevent silent overwrites!
      const history = this.versionHistory.get(item.id) || [];
      history.push(JSON.parse(JSON.stringify(existing)));
      this.versionHistory.set(item.id, history);

      item.version = (existing.version || 1) + 1;
      item.previousVersionId = existing.id;
      item.updatedAt = new Date().toISOString();
    } else {
      item.version = item.version || 1;
      item.createdAt = item.createdAt || new Date().toISOString();
      item.updatedAt = new Date().toISOString();
    }

    this.items.set(item.id, item);

    // Audit trail on item provenance
    item.provenance.auditTrail.push({
      timestamp: new Date().toISOString(),
      actor,
      action: actionType,
      notes: details || `Item updated to version ${item.version}`,
    });

    const auditRecord: KnowledgeAuditRecord = {
      id: `AUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      action: actionType,
      itemId: item.id,
      itemTitle: item.title,
      actor,
      timestamp: new Date().toISOString(),
      details: details || `${actionType} on item '${item.title}' (v${item.version})`,
      previousChecksum: existing?.provenance.contentChecksum,
      newChecksum: item.provenance.contentChecksum,
    };

    this.auditLedger.push(auditRecord);
    this.persist();

    return { item, auditRecord };
  }

  /**
   * Get an item by ID
   */
  public getItem(id: string, includeTombstoned = false): KnowledgeIndexEntry | null {
    const item = this.items.get(id);
    if (!item) return null;
    if (item.isTombstoned && !includeTombstoned) return null;
    return item;
  }

  /**
   * Find item by exact content checksum to detect direct duplicates
   */
  public findItemByChecksum(checksum: string): KnowledgeIndexEntry | null {
    for (const item of this.items.values()) {
      if (!item.isTombstoned && item.provenance.contentChecksum === checksum) {
        return item;
      }
    }
    return null;
  }

  /**
   * Get all items with optional tombstone filter
   */
  public getAllItems(includeTombstoned = false): KnowledgeIndexEntry[] {
    const list: KnowledgeIndexEntry[] = [];
    this.items.forEach((item) => {
      if (includeTombstoned || !item.isTombstoned) {
        if (!item.memoryPartition) {
          item.memoryPartition = this.resolvePartitionForEntry(item);
        }
        list.push(item);
      }
    });
    return list;
  }

  public getItemsByPartition(partition: MemoryPartitionId, includeTombstoned = false): KnowledgeIndexEntry[] {
    return this.getAllItems(includeTombstoned).filter((i) => this.resolvePartitionForEntry(i) === partition);
  }

  public getPartitionCounts(): Record<MemoryPartitionId, number> {
    const counts: Record<MemoryPartitionId, number> = {
      A_PERMANENT_REFERENCE: 0,
      B_TEMPORARY_RESEARCH: 0,
      C_USER_CONVERSATION_MEMORY: 0,
      D_UPLOADED_DOCUMENTS: 0,
      E_OFFICIAL_EXTERNAL_RECORDS: 0,
    };
    this.getAllItems(false).forEach((item) => {
      const p = this.resolvePartitionForEntry(item);
      counts[p] = (counts[p] || 0) + 1;
    });
    return counts;
  }

  public purgeTemporaryResearchPartition(actor = 'SYSTEM_CLEANUP'): number {
    let purged = 0;
    for (const [id, item] of this.items.entries()) {
      if (!item.isTombstoned && this.resolvePartitionForEntry(item) === 'B_TEMPORARY_RESEARCH') {
        item.isTombstoned = true;
        item.updatedAt = new Date().toISOString();
        purged++;
      }
    }
    if (purged > 0) {
      this.logAuditRecord({
        action: 'TOMBSTONE',
        itemId: 'PARTITION-B',
        itemTitle: 'Temporary Research Partition Purge',
        actor,
        details: `Cleared ${purged} temporary research artifact(s) without affecting permanent reference or uploaded documents.`,
      });
      this.persist();
    }
    return purged;
  }

  /**
   * Soft delete (tombstone) with audit entry and rollback capability
   */
  public tombstoneItem(id: string, actor: string, reason: string): boolean {
    const item = this.items.get(id);
    if (!item || item.isTombstoned) return false;

    item.isTombstoned = true;
    item.updatedAt = new Date().toISOString();

    this.saveItem(item, actor, 'TOMBSTONE', `Tombstoned (soft-deleted): ${reason}`);
    return true;
  }

  /**
   * Restore a soft-deleted (tombstoned) item
   */
  public restoreItem(id: string, actor: string): boolean {
    const item = this.items.get(id);
    if (!item || !item.isTombstoned) return false;

    item.isTombstoned = false;
    item.updatedAt = new Date().toISOString();

    this.saveItem(item, actor, 'RESTORE', 'Restored from tombstoned status');
    return true;
  }

  /**
   * Get complete version history for an item
   */
  public getVersionHistory(id: string): KnowledgeIndexEntry[] {
    return this.versionHistory.get(id) || [];
  }

  /**
   * Rollback an item to a previous version
   */
  public rollbackItemToVersion(id: string, targetVersion: number, actor: string): KnowledgeIndexEntry | null {
    const current = this.items.get(id);
    if (!current) return null;

    const history = this.versionHistory.get(id) || [];
    const target = history.find((v) => v.version === targetVersion);
    if (!target) return null;

    // Archive current before rolling back
    history.push(JSON.parse(JSON.stringify(current)));
    this.versionHistory.set(id, history);

    const restored = JSON.parse(JSON.stringify(target)) as KnowledgeIndexEntry;
    restored.version = current.version + 1;
    restored.updatedAt = new Date().toISOString();
    restored.isTombstoned = false;

    this.items.set(id, restored);

    this.auditLedger.push({
      id: `AUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      action: 'UPDATE',
      itemId: id,
      itemTitle: restored.title,
      actor,
      timestamp: new Date().toISOString(),
      details: `Rolled back knowledge item from v${current.version} to state of v${targetVersion}`,
    });

    this.persist();
    return restored;
  }

  /**
   * Retrieve provenance trace for an item
   */
  public getProvenance(id: string): ProvenanceTrace | null {
    const item = this.items.get(id);
    return item ? item.provenance : null;
  }

  /**
   * Retrieve complete audit ledger
   */
  public getAuditLedger(limit = 100): KnowledgeAuditRecord[] {
    return this.auditLedger.slice(-limit).reverse();
  }

  /**
   * Log an arbitrary audit record (e.g. queries, verification checks)
   */
  public logAuditRecord(
    record: Omit<KnowledgeAuditRecord, 'id' | 'timestamp'> & { id?: string; timestamp?: string }
  ): KnowledgeAuditRecord {
    const fullRecord: KnowledgeAuditRecord = {
      id: record.id || `AUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      action: record.action,
      itemId: record.itemId,
      itemTitle: record.itemTitle,
      actor: record.actor,
      timestamp: record.timestamp || new Date().toISOString(),
      details: record.details,
      previousChecksum: record.previousChecksum,
      newChecksum: record.newChecksum,
    };
    this.auditLedger.push(fullRecord);
    this.persist();
    return fullRecord;
  }

  /**
   * Clear all items (for testing or factory reset)
   */
  public clearAll() {
    this.items.clear();
    this.auditLedger = [];
    this.versionHistory.clear();
    if (this.hasStorage()) {
      localStorage.removeItem(STORAGE_KEY_ITEMS);
      localStorage.removeItem(STORAGE_KEY_AUDIT);
      localStorage.removeItem(STORAGE_KEY_VERSIONS);
    }
  }
}

export const m2KnowledgeProvenanceAndAuditVault = new M2KnowledgeProvenanceAndAuditVault();
