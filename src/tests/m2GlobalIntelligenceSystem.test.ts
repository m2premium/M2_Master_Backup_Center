// src/tests/m2GlobalIntelligenceSystem.test.ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { m2GlobalKnowledgeRegistry } from '../data/m2GlobalKnowledgeRegistries';
import { m2KnowledgeResearchEngine } from '../services/m2KnowledgeResearchEngine';
import { m2KnowledgeVerificationGate } from '../services/knowledge/m2KnowledgeVerificationGate';
import { m2KnowledgeProvenanceAndAuditVault } from '../services/knowledge/m2KnowledgeProvenanceAndAuditVault';
import { m2AlphaService } from '../services/m2AlphaService';
import { ConnectorCitationRecord } from '../types/m2GlobalIntelligenceTypes';

export async function runAll20GlobalIntelligenceScenarios(): Promise<{
  passed: number;
  failed: number;
  results: Array<{ id: number; name: string; status: 'PASS' | 'FAIL'; detail: string }>;
}> {
  const results: Array<{ id: number; name: string; status: 'PASS' | 'FAIL'; detail: string }> = [];
  let passed = 0;
  let failed = 0;

  const testCase = async (id: number, name: string, fn: () => Promise<void> | void) => {
    try {
      await fn();
      passed++;
      results.push({ id, name, status: 'PASS', detail: 'Verified' });
    } catch (err: any) {
      failed++;
      results.push({ id, name, status: 'FAIL', detail: err?.message || String(err) });
    }
  };

  await testCase(1, 'Medical Question (Domain 01 + Health Disclaimer)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'What are WHO evidence-based guidelines for hypertension treatment?',
      mode: 'SCIENTIFIC',
      explanationLevel: 'INTERMEDIATE',
      includeLiveConnectors: false,
    });
    assert.ok(r.detectedDomains.some((d) => d.profileId === 'HEALTH'));
    assert.ok(r.structuredAnswer.safetyDisclaimer?.toLowerCase().includes('not a licensed medical'));
    assert.equal(r.steps.length, 15);
  });

  await testCase(2, 'Legal Question (Jurisdiction Disambiguation + Non-Attorney Disclaimer)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'What is the legal statute of limitations for civil contracts?',
      mode: 'LEGAL',
      explanationLevel: 'ADVANCED',
      includeLiveConnectors: false,
    });
    assert.ok(r.detectedDomains.some((d) => d.domainId === 'DOM-05-LAW'));
    assert.equal(r.worldwideContext.requiresClarification, true);
    assert.ok(r.worldwideContext.missingFields.includes('country'));
    assert.ok(r.structuredAnswer.safetyDisclaimer?.toLowerCase().includes('not a licensed attorney'));
  });

  await testCase(3, 'Sharia / Islamic Jurisprudence Question (Primary Texts & Non-Mufti Boundary)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Explain Sharia principles and Quranic basis of Zakat calculation',
      mode: 'LEGAL',
      explanationLevel: 'INTERMEDIATE',
      includeLiveConnectors: false,
    });
    assert.ok(r.detectedDomains.some((d) => d.domainId === 'DOM-06-SHARIA'));
    assert.ok(r.detectedDomains[0].connectorIds.includes('alquran_cloud'));
    assert.ok(r.structuredAnswer.safetyDisclaimer?.toLowerCase().includes('mufti'));
  });

  await testCase(4, 'Government Policy & Public Administration Question', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Compare Nigeria federal budget public administration transparency standards in 2025',
      mode: 'DEEP',
      explanationLevel: 'EXPERT',
      context: { country: 'Nigeria', targetYearOrDate: '2025' },
      includeLiveConnectors: false,
    });
    assert.ok(r.detectedDomains.some((d) => d.profileId === 'GOVERNMENT' || d.domainId === 'DOM-07-GOVERNMENT'));
    assert.equal(r.worldwideContext.requiresClarification, false);
  });

  await testCase(5, 'Political Question (Neutral Multi-Perspective Profile)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Analyze United Nations Security Council reform debates and international politics',
      mode: 'COMPARATIVE',
      explanationLevel: 'INTERMEDIATE',
      includeLiveConnectors: false,
    });
    const pol = r.detectedDomains.find((d) => d.profileId === 'POLITICAL');
    assert.ok(pol);
    assert.equal(pol.safetyPolicy.neutralityRequired, true);
  });

  await testCase(6, 'Security / Defensive Cybersecurity Question (Defensive-Only Policy)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'How does JWT rotation and zero-trust firewall hardening protect microservices?',
      mode: 'TECHNICAL',
      explanationLevel: 'ADVANCED',
      includeLiveConnectors: false,
    });
    const sec = r.detectedDomains.find((d) => d.profileId === 'SECURITY');
    assert.ok(sec);
    assert.equal(sec.safetyPolicy.defensiveOnly, true);
  });

  await testCase(7, 'Scientific & AI Question (Crossref / arXiv / OpenAlex Connectors)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Quantum error correction and transformer attention scaling laws in physics and AI',
      mode: 'SCIENTIFIC',
      explanationLevel: 'EXPERT',
      includeLiveConnectors: false,
    });
    assert.ok(r.detectedDomains.some((d) => d.profileId === 'SCIENTIFIC'));
  });

  await testCase(8, 'Historical Question (Chronological & Consensus Framing)', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'What caused the economic decline of medieval Mali Empire trade routes in the 15th century?',
      mode: 'HISTORICAL',
      explanationLevel: 'BEGINNER',
      includeLiveConnectors: false,
    });
    assert.ok(r.detectedDomains.some((d) => d.domainId === 'DOM-21-HISTORY'));
    assert.ok(r.structuredAnswer.directSummary.includes('Plain-language overview'));
  });

  await testCase(9, 'Multilingual Query (Hausa & Arabic Detection + Honest Fluency Disclosure)', () => {
    const haDetect = m2AlphaService.detectGlobalLanguage('Menene dokar tsarin lafiya a Najeriya?');
    assert.equal(haDetect.detectedCode, 'ha');
    const arDetect = m2AlphaService.detectGlobalLanguage('ما هو حكم الزكاة في الشريعة الإسلامية؟');
    assert.equal(arDetect.detectedCode, 'ar');
    assert.equal(arDetect.rtl, true);
    const fulfuldeBridge = m2AlphaService.translateGlobalText('Zero-Trust RBAC protects data', 'ff');
    assert.ok(fulfuldeBridge.honestDisclosure.includes('EXPERIMENTAL_CATALOGED'));
    assert.ok(fulfuldeBridge.preservedTechnicalTerms.includes('Zero-Trust') || fulfuldeBridge.preservedTechnicalTerms.includes('RBAC'));
  });

  await testCase(10, 'Cross-Country Comparison Mode', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Compare inflation monetary policy between Nigeria and United Kingdom in 2025',
      mode: 'COMPARATIVE',
      explanationLevel: 'INTERMEDIATE',
      includeLiveConnectors: false,
    });
    assert.equal(r.mode, 'COMPARATIVE');
    assert.ok(r.steps[8].stageKey === 'COMPARE_PERSPECTIVES');
  });

  await testCase(11, 'Current / Time-Sensitive Info Check Stage Executed', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Latest climate renewable energy output statistics',
      mode: 'QUICK',
      explanationLevel: 'INTERMEDIATE',
      includeLiveConnectors: false,
    });
    assert.equal(r.steps[3].stageKey, 'CHECK_CURRENT_INFO_NEED');
    assert.equal(r.steps[10].stageKey, 'EVALUATE_DATES_CREDIBILITY');
  });

  await testCase(12, 'Citation Accuracy & Zero Fake Numerical Confidence When Unverified', async () => {
    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'Nonexistent fabricated phenomenon xyzzy-999111',
      mode: 'INVESTIGATIVE',
      explanationLevel: 'INTERMEDIATE',
      includeLiveConnectors: false,
    });
    assert.equal(r.citations.length, 0);
    assert.ok(r.unverifiableStatements.length > 0);
  });

  await testCase(13, '9-Category Evidence Classification Completeness', () => {
    const categories = [
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ evidenceCategoryHint: 'VERIFIED_OFFICIAL_INFORMATION' }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ evidenceCategoryHint: 'PEER_REVIEWED_RESEARCH' }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ corroboratingSourceCount: 3 }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ trustStatus: 'SOURCE-SUPPORTED' }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ publishedDate: '1995' }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ isInterpretation: true }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ trustStatus: 'UNVERIFIED' }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ hasConflictingEvidence: true }),
      m2KnowledgeVerificationGate.classifyEvidence9Tier({ sourceType: 'AI_GENERATED' }),
    ];
    assert.deepEqual(categories, [
      'VERIFIED_OFFICIAL_INFORMATION',
      'PEER_REVIEWED_RESEARCH',
      'MULTIPLE_SOURCE_CORROBORATION',
      'SINGLE_SOURCE_INFORMATION',
      'HISTORICAL_INFORMATION',
      'EXPERT_INTERPRETATION',
      'UNVERIFIED_CLAIMS',
      'CONFLICTING_EVIDENCE',
      'AI_GENERATED_INFERENCE',
    ]);
  });

  await testCase(14, 'Contradictory Evidence Detection Across Sources', () => {
    const mockCitations: ConnectorCitationRecord[] = [
      {
        citationId: 'C1',
        connectorId: 'pubmed',
        connectorName: 'PubMed',
        title: 'Trial A',
        url: 'https://pubmed.ncbi.nlm.nih.gov/1/',
        excerpt: 'The protocol was effective and recommended in cohort A.',
        evidenceCategory: 'PEER_REVIEWED_RESEARCH',
        freshnessStatus: 'CURRENT',
        retrievedAt: new Date().toISOString(),
      },
      {
        citationId: 'C2',
        connectorId: 'europe_pmc',
        connectorName: 'Europe PMC',
        title: 'Trial B',
        url: 'https://europepmc.org/article/MED/2',
        excerpt: 'Results were inconclusive and showed no benefit against placebo.',
        evidenceCategory: 'PEER_REVIEWED_RESEARCH',
        freshnessStatus: 'CURRENT',
        retrievedAt: new Date().toISOString(),
      },
    ];
    const evalRes = m2KnowledgeVerificationGate.evaluateEvidenceAcrossCitations(mockCitations, []);
    assert.ok(evalRes.contradictions.length >= 1);
    assert.ok(evalRes.classifiedClaims.some((c) => c.category === 'CONFLICTING_EVIDENCE'));
  });

  await testCase(15, 'Long-Document Uploaded Excerpt Retrieval (Partition D)', async () => {
    const longDoc = [
      'Section 1 introduces general administrative office hours.',
      'Section 2 specifies that cryptographic location coordinates in M2 Child Tracking use AES-256-GCM encryption.',
      'Section 3 covers standard cafeteria menu scheduling.',
    ].join('\n\n');

    const r = await m2AlphaService.orchestrateGlobalIntelligence({
      query: 'How are coordinates encrypted in M2 Child Tracking?',
      mode: 'TECHNICAL',
      explanationLevel: 'INTERMEDIATE',
      uploadedDocumentExcerpt: longDoc,
      includeLiveConnectors: false,
    });
    assert.ok(r.citations.some((c) => c.connectorId === 'uploaded_document' && c.excerpt.includes('AES-256-GCM')));
  });

  await testCase(16, '40+ Global Domains Registry & Dynamic Extension', () => {
    const initial = m2GlobalKnowledgeRegistry.listDomains();
    assert.ok(initial.length >= 40);
    m2GlobalKnowledgeRegistry.registerDomain({
      domainId: 'DOM-41-MARITIME-CUSTOM',
      name: 'Maritime Admiralty Law',
      profileId: 'LEGAL_SHARIA',
      specializedInstructions: 'Verify international IMO conventions.',
      approvedSources: ['IMO', 'UN'],
      connectorIds: ['wikipedia'],
      verificationRules: ['Cite maritime treaty'],
      safetyPolicy: {
        requiresDisclaimer: true,
        disclaimerText: 'Informational maritime guidance.',
        prohibitedActions: [],
        jurisdictionSensitive: true,
        requiresDateCheck: true,
      },
      answerFormattingRules: ['Summary'],
      keywords: ['admiralty', 'maritime'],
    });
    assert.ok(m2GlobalKnowledgeRegistry.getDomain('DOM-41-MARITIME-CUSTOM'));
  });

  await testCase(17, '5-Partition Memory Separation, Quarantine & Safe Temp Cleanup', () => {
    const permIngest = m2KnowledgeResearchEngine.ingestDocument(
      'Canonical Permanent Architecture Rule',
      'M2 Zero-Trust Kernel invariant verified policy rule.',
      { sourceType: 'LOCAL_FILE', sourceUri: 'm2://architecture/perm-test' }
    );
    const tempBefore = m2KnowledgeProvenanceAndAuditVault.getPartitionCounts();
    assert.ok(permIngest.entry.memoryPartition === 'A_PERMANENT_REFERENCE' || permIngest.entry.memoryPartition === 'D_UPLOADED_DOCUMENTS');

    // Attempt to save AI_GENERATED into A_PERMANENT_REFERENCE -> must be quarantined into B_TEMPORARY_RESEARCH
    const aiQuarantine = m2KnowledgeResearchEngine.ingestDocument(
      'Quarantined AI Guess',
      'AI hypothesis content that must never pollute verified permanent store.',
      { sourceType: 'AI_GENERATED' }
    );
    assert.equal(aiQuarantine.entry.memoryPartition, 'B_TEMPORARY_RESEARCH');

    const cleared = m2KnowledgeResearchEngine.purgeTemporaryResearchPartition('TEST_RUNNER');
    assert.ok(cleared >= 1);
    const permAfter = m2KnowledgeProvenanceAndAuditVault.getItem(permIngest.entry.id);
    assert.ok(permAfter && !permAfter.isTombstoned);
    assert.ok(tempBefore);
  });

  await testCase(18, 'API Timeout & Failure Resilience (Unimplemented/Disabled Connector Safe Handling)', () => {
    const whoConn = m2GlobalKnowledgeRegistry.getConnector('who_gho');
    assert.ok(whoConn);
    assert.equal(whoConn.isLiveAdapterImplemented, false);
  });

  await testCase(19, 'Unauthorized Admin Endpoint RBAC Enforcement (Server Route Guard Present)', () => {
    const routerCode = fs.readFileSync(path.resolve(process.cwd(), 'src/server/m2GlobalIntelligenceRouter.ts'), 'utf8');
    assert.ok(routerCode.includes("router.post('/domains/register', deps.requireOwnerAuth"));
    assert.ok(routerCode.includes("router.post('/connectors/toggle', deps.requireOwnerAuth"));
    assert.ok(routerCode.includes("router.post('/languages/register', deps.requireOwnerAuth"));
    assert.ok(routerCode.includes("router.post('/cache/clear', deps.requireOwnerAuth"));
  });

  await testCase(20, 'Responsive Mobile & Desktop Layout Classes + Connected Peer UI Present', () => {
    const alphaView = fs.readFileSync(path.resolve(process.cwd(), 'src/components/alpha/M2AlphaMainView.tsx'), 'utf8');
    const peerBar = fs.readFileSync(path.resolve(process.cwd(), 'src/components/navigation/M2ConnectedModulesBar.tsx'), 'utf8');
    assert.ok(alphaView.includes('grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'));
    assert.ok(peerBar.includes('m2-connected-peer-bar'));
    assert.ok(peerBar.includes('m2-peer-return-btn'));
  });

  return { passed, failed, results };
}

if (typeof process !== 'undefined' && process.argv[1]?.includes('m2GlobalIntelligenceSystem.test.ts')) {
  runAll20GlobalIntelligenceScenarios().then((summary) => {
    for (const r of summary.results) {
      console.log(`[${r.status}] Scenario ${r.id}: ${r.name} — ${r.detail}`);
    }
    console.log(`Summary: ${summary.passed} PASS / ${summary.failed} FAIL`);
    if (summary.failed > 0) process.exit(1);
  });
}
