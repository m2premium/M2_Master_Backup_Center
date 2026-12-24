// src/services/knowledge/m2KnowledgeExtractionService.ts
/**
 * M2 KNOWLEDGE EXTRACTION & METADATA INGESTION SERVICE
 * Module ID: MOD-M2-KNOWLEDGE
 * 
 * Ingests documents, notes, project files, and browser pages into standardized
 * KnowledgeIndexEntries without duplicating original files.
 * Extracts entities, facts, timeline events, and cross-source relationships.
 */

import {
  KnowledgeIndexEntry,
  KnowledgeSourceType,
  KnowledgeItemType,
  KnowledgeVerificationStatus,
  ExtractedEntity,
  ExtractedFact,
  TimelineEvent,
  KnowledgeRelationship,
  ProvenanceTrace,
  KnowledgeAccessLevel,
  normalizeTrustStatus,
} from '../../types/m2KnowledgeEngineTypes';
import { m2TokenizationEngine } from '../neural/m2TokenizationEngine';
import { m2KnowledgeProvenanceAndAuditVault } from './m2KnowledgeProvenanceAndAuditVault';

export interface IngestionOptions {
  title?: string;
  sourceUri?: string;
  moduleOrigin?: string;
  accessLevel?: KnowledgeAccessLevel;
  initialVerificationStatus?: KnowledgeVerificationStatus;
  actor?: string;
  topics?: string[];
  relationships?: KnowledgeRelationship[];
  metadata?: Record<string, any>;
}

export class M2KnowledgeExtractionService {
  /**
   * Scans and redacts credentials, passwords, and sensitive keys from ingested knowledge.
   * Mandate: Never store API keys, passwords or private credentials as ordinary knowledge.
   */
  public sanitizeCredentialsAndSecrets(rawText: string): {
    sanitizedText: string;
    hasRedactedSecrets: boolean;
    redactedCount: number;
    detectedTypes: string[];
  } {
    let sanitized = rawText || '';
    let count = 0;
    const detectedTypes: string[] = [];

    // 1. Google / Gemini / AI API keys
    const geminiPattern = /AIza[0-9A-Za-z-_]{35}/g;
    if (geminiPattern.test(sanitized)) {
      sanitized = sanitized.replace(geminiPattern, () => {
        count++;
        if (!detectedTypes.includes('GEMINI_API_KEY')) detectedTypes.push('GEMINI_API_KEY');
        return '[PROTECTED_CREDENTIAL_REDACTED:GEMINI_API_KEY]';
      });
    }

    // 2. OpenAI / Stripe / Third-party secret keys
    const skPattern = /\b(sk-[a-zA-Z0-9]{20,}|sk_live_[a-zA-Z0-9]{24,}|sk_test_[a-zA-Z0-9]{24,})\b/g;
    if (skPattern.test(sanitized)) {
      sanitized = sanitized.replace(skPattern, () => {
        count++;
        if (!detectedTypes.includes('SECRET_KEY')) detectedTypes.push('SECRET_KEY');
        return '[PROTECTED_CREDENTIAL_REDACTED:SECRET_KEY]';
      });
    }

    // 3. GitHub Personal Access Tokens
    const ghpPattern = /\bghp_[0-9a-zA-Z]{36}\b/g;
    if (ghpPattern.test(sanitized)) {
      sanitized = sanitized.replace(ghpPattern, () => {
        count++;
        if (!detectedTypes.includes('GITHUB_PAT')) detectedTypes.push('GITHUB_PAT');
        return '[PROTECTED_CREDENTIAL_REDACTED:GITHUB_PAT]';
      });
    }

    // 4. Bearer / Authorization Headers
    const bearerPattern = /Bearer\s+([a-zA-Z0-9_\-\.]{25,})/gi;
    if (bearerPattern.test(sanitized)) {
      sanitized = sanitized.replace(bearerPattern, () => {
        count++;
        if (!detectedTypes.includes('BEARER_TOKEN')) detectedTypes.push('BEARER_TOKEN');
        return 'Bearer [PROTECTED_CREDENTIAL_REDACTED:BEARER_TOKEN]';
      });
    }

    // 5. Explicit password assignments
    const passwordPattern = /(password|passwd|secret|api_key)\s*[:=]\s*(['"][^'"]{4,}['"]|\S{4,})/gi;
    if (passwordPattern.test(sanitized)) {
      sanitized = sanitized.replace(passwordPattern, (match, p1) => {
        count++;
        if (!detectedTypes.includes('PASSWORD_ASSIGNMENT')) detectedTypes.push('PASSWORD_ASSIGNMENT');
        return `${p1}: "[PROTECTED_CREDENTIAL_REDACTED]"`;
      });
    }

    // 6. Private Key Headers
    const privateKeyPattern = /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g;
    if (privateKeyPattern.test(sanitized)) {
      sanitized = sanitized.replace(privateKeyPattern, () => {
        count++;
        if (!detectedTypes.includes('ASYMMETRIC_PRIVATE_KEY')) detectedTypes.push('ASYMMETRIC_PRIVATE_KEY');
        return '[PROTECTED_CREDENTIAL_REDACTED:ASYMMETRIC_PRIVATE_KEY]';
      });
    }

    return {
      sanitizedText: sanitized,
      hasRedactedSecrets: count > 0,
      redactedCount: count,
      detectedTypes,
    };
  }

  /**
   * Ingest raw text/document content into an indexed knowledge entry
   */
  public extractFromText(
    content: string,
    sourceType: KnowledgeSourceType,
    itemType: KnowledgeItemType = 'DOCUMENT',
    options: IngestionOptions = {}
  ): {
    entry: KnowledgeIndexEntry;
    facts: ExtractedFact[];
    timeline: TimelineEvent[];
  } {
    // 1. Sanitize any secrets/credentials before processing or indexing
    const sanitization = this.sanitizeCredentialsAndSecrets(content || '');
    const rawText = sanitization.sanitizedText;

    const checksum = m2KnowledgeProvenanceAndAuditVault.computeChecksum(rawText);
    const id = `KNOW-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const nowIso = new Date().toISOString();

    const title = options.title || this.deriveTitle(rawText, sourceType);
    const abstract = this.deriveAbstract(rawText);
    const tokens = m2TokenizationEngine.tokenize(rawText);
    const keywords = this.extractKeywords(rawText);
    const topics = options.topics && options.topics.length > 0 ? options.topics : this.extractTopics(rawText);
    const entities = this.extractEntities(rawText);

    // 2. Classify into canonical SERIAL 004 Trust Model
    // (VERIFIED, SOURCE-SUPPORTED, M2-DOCUMENTED, USER-PROVIDED, INFERRED, UNVERIFIED, OUTDATED, CONFLICTING)
    // AI inference is NEVER presented as verified knowledge.
    let verificationStatus: KnowledgeVerificationStatus = 'UNVERIFIED';
    if (options.initialVerificationStatus) {
      verificationStatus = normalizeTrustStatus(options.initialVerificationStatus);
    } else if (sourceType === 'AI_GENERATED') {
      verificationStatus = 'INFERRED'; // Quarantined: strictly non-verified
    } else if (sourceType === 'USER_INPUT') {
      verificationStatus = 'USER-PROVIDED';
    } else if (
      options.moduleOrigin?.startsWith('KM-') ||
      options.moduleOrigin?.startsWith('MOD-') ||
      options.sourceUri?.startsWith('m2://architecture') ||
      options.sourceUri?.startsWith('m2://policy')
    ) {
      verificationStatus = 'M2-DOCUMENTED';
    } else if (sourceType === 'BROWSER_PAGE' || sourceType === 'AUTHORIZED_ONLINE') {
      verificationStatus = 'SOURCE-SUPPORTED';
    } else {
      verificationStatus = 'UNVERIFIED';
    }

    const provenance: ProvenanceTrace = {
      sourceId: id,
      sourceType,
      sourceUri: options.sourceUri || `local://${sourceType.toLowerCase()}/${id}`,
      sourceTitle: title,
      moduleOrigin: options.moduleOrigin || 'MOD-M2-KNOWLEDGE',
      ingestedAt: nowIso,
      contentChecksum: checksum,
      extractedBy: options.actor || 'M2KnowledgeExtractionService',
      confidenceScore:
        sourceType === 'USER_INPUT'
          ? 1.0
          : sourceType === 'AI_GENERATED'
          ? 0.7
          : verificationStatus === 'M2-DOCUMENTED'
          ? 0.98
          : 0.88,
      evidencePointers: this.buildEvidencePointers(rawText),
      auditTrail: [
        {
          timestamp: nowIso,
          actor: options.actor || 'SYSTEM_INGEST',
          action: 'INGEST',
          notes: `Ingested ${itemType} from ${sourceType}. Trust classification: ${verificationStatus}.${
            sanitization.hasRedactedSecrets
              ? ` Security Note: ${sanitization.redactedCount} sensitive credential(s) safely sanitized (${sanitization.detectedTypes.join(
                  ', '
                )}).`
              : ''
          }`,
        },
      ],
    };

    const entry: KnowledgeIndexEntry = {
      id,
      title,
      abstract,
      itemType,
      sourceType,
      keywords,
      topics,
      entities,
      tokensCount: tokens.tokenIds.length,
      relationships: options.relationships || [],
      provenance,
      accessLevel: options.accessLevel || 'INTERNAL',
      verificationStatus,
      version: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      isTombstoned: false,
      metadata: {
        rawContent: rawText,
        hasSanitizedSecrets: sanitization.hasRedactedSecrets,
        sanitizedSecretCount: sanitization.redactedCount,
        sanitizedSecretTypes: sanitization.detectedTypes,
        trustClassification: verificationStatus,
        ...(options.metadata || {}),
      },
    };

    const facts = this.extractFacts(rawText, entry);
    const timeline = this.extractTimelineEvents(rawText, id);

    return { entry, facts, timeline };
  }

  /**
   * Derive a concise human title from content
   */
  private deriveTitle(text: string, sourceType: KnowledgeSourceType): string {
    const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    if (lines.length > 0) {
      const firstLine = lines[0].replace(/^#+\s*/, '').trim();
      if (firstLine.length > 3 && firstLine.length < 80) {
        return firstLine;
      }
    }
    return `Indexed ${sourceType} ${new Date().toLocaleDateString()}`;
  }

  /**
   * Derive a 1-3 sentence abstract summary
   */
  private deriveAbstract(text: string): string {
    const clean = text.replace(/[`*#_[\]]/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean.length <= 220) return clean;
    return clean.substring(0, 217) + '...';
  }

  /**
   * Extract keywords based on frequency and domain importance
   */
  public extractKeywords(text: string): string[] {
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3);

    const stopwords = new Set([
      'this', 'that', 'with', 'from', 'have', 'were', 'been', 'which', 'about',
      'there', 'these', 'would', 'could', 'should', 'their', 'where', 'after',
      'before', 'under', 'while', 'using', 'every', 'other', 'being', 'having',
    ]);

    const freqMap = new Map<string, number>();
    for (const w of words) {
      if (!stopwords.has(w)) {
        freqMap.set(w, (freqMap.get(w) || 0) + 1);
      }
    }

    return Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([word]) => word);
  }

  /**
   * Categorize into knowledge topics
   */
  public extractTopics(text: string): string[] {
    const lower = text.toLowerCase();
    const topics: string[] = [];

    const topicSignatures: Record<string, string[]> = {
      'SYSTEM_ARCHITECTURE': ['kernel', 'engine', 'architecture', 'module', 'infrastructure', 'pipeline'],
      'SECURITY_POLICY': ['security', 'permission', 'zero-trust', 'rbac', 'vulnerability', 'token', 'auth'],
      'NEURAL_AI': ['transformer', 'neural', 'attention', 'embedding', 'model', 'inference', 'learning'],
      'WORKFLOW_AUTOMATION': ['workflow', 'step', 'retry', 'rollback', 'pause', 'resume', 'orchestration'],
      'DATABASE_STORAGE': ['indexeddb', 'sqlite', 'firestore', 'storage', 'backup', 'vault', 'persistence'],
      'CYBER_DEFENSE': ['firewall', 'threat', 'exploit', 'ddos', 'malware', 'sentinel', 'quarantine'],
      'TRADING_FINANCE': ['candle', 'orderbook', 'rsi', 'macd', 'portfolio', 'liquidity', 'arbitrage'],
      'PROJECT_DEV': ['typescript', 'react', 'git', 'terminal', 'compile', 'build', 'lint', 'component'],
    };

    Object.entries(topicSignatures).forEach(([topic, keywords]) => {
      const matchCount = keywords.filter((kw) => lower.includes(kw)).length;
      if (matchCount >= 2) {
        topics.push(topic);
      }
    });

    if (topics.length === 0) {
      topics.push('GENERAL_KNOWLEDGE');
    }
    return topics;
  }

  /**
   * Extract identifiable entities (technologies, concepts, modules)
   */
  public extractEntities(text: string): ExtractedEntity[] {
    const entities: ExtractedEntity[] = [];
    const seen = new Set<string>();

    const knownModules = [
      'MOD-M2-ALPHA', 'MOD-M2-NIE', 'MOD-M2-WORKFLOW', 'MOD-M2-KNOWLEDGE',
      'MOD-BROWSER', 'MOD-M2-NOTE', 'MOD-CRASHED-CENTRE', 'MODULE-001',
      'M2-CYBERSECURITY', 'M2-TRADING', 'M2-MEDIA',
    ];

    for (const mod of knownModules) {
      if (text.includes(mod) && !seen.has(mod)) {
        seen.add(mod);
        entities.push({ name: mod, type: 'MODULE', salience: 0.95 });
      }
    }

    const techKeywords = [
      'TypeScript', 'React', 'IndexedDB', 'LocalStorage', 'Transformer',
      'NeuralNetwork', 'AdamOptimizer', 'Vite', 'Express', 'Tailwind',
    ];

    for (const tech of techKeywords) {
      const regex = new RegExp(`\\b${tech}\\b`, 'i');
      if (regex.test(text) && !seen.has(tech)) {
        seen.add(tech);
        entities.push({ name: tech, type: 'TECHNOLOGY', salience: 0.85 });
      }
    }

    return entities.slice(0, 10);
  }

  /**
   * Extract verifiable factual claims with citation anchors
   */
  public extractFacts(text: string, entry: KnowledgeIndexEntry): ExtractedFact[] {
    const sentences = text
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20 && s.length < 240);

    const facts: ExtractedFact[] = [];
    const sampleSentences = sentences.slice(0, 6);

    sampleSentences.forEach((sentence, idx) => {
      const factId = `FACT-${entry.id}-${idx + 1}`;
      const relevantEntities = entry.entities
        .filter((e) => sentence.toLowerCase().includes(e.name.toLowerCase()))
        .map((e) => e.name);

      facts.push({
        id: factId,
        claim: sentence,
        entities: relevantEntities,
        confidence: entry.provenance.confidenceScore,
        verificationStatus: entry.verificationStatus,
        sourceTrace: {
          ...entry.provenance,
          evidencePointers: [{ excerpt: sentence, lineNumber: idx + 1 }],
        },
        contradictionRisk: 0.05,
        createdAt: new Date().toISOString(),
      });
    });

    return facts;
  }

  /**
   * Extract timeline events if chronological timestamps or dates exist
   */
  public extractTimelineEvents(text: string, sourceId: string): TimelineEvent[] {
    const events: TimelineEvent[] = [];
    const lines = text.split('\n');

    const isoRegex = /\b(\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}Z?)?)\b/;
    const dateRegex = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2},? \d{4}\b/i;

    lines.forEach((line, idx) => {
      const isoMatch = line.match(isoRegex);
      const dateMatch = line.match(dateRegex);

      if (isoMatch || dateMatch) {
        const dateStr = (isoMatch ? isoMatch[1] : dateMatch ? dateMatch[0] : new Date().toISOString());
        events.push({
          id: `TIME-${sourceId}-${idx + 1}`,
          timestampIso: dateStr,
          eventLabel: line.substring(0, 60).trim(),
          description: line.trim(),
          sourceId,
          entities: [],
          relativeOrder: idx,
        });
      }
    });

    return events;
  }

  /**
   * Split document into evidence excerpts
   */
  private buildEvidencePointers(text: string): ProvenanceTrace['evidencePointers'] {
    const lines = text.split('\n');
    const pointers: ProvenanceTrace['evidencePointers'] = [];

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.length > 25 && pointers.length < 5) {
        pointers.push({
          excerpt: trimmed.substring(0, 180),
          lineNumber: idx + 1,
        });
      }
    });

    return pointers;
  }
}

export const m2KnowledgeExtractionService = new M2KnowledgeExtractionService();
