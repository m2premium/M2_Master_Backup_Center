// src/data/m2GlobalKnowledgeRegistries.ts
/**
 * M2 GLOBAL KNOWLEDGE DOMAINS, PROFILES, SOURCE CONNECTORS & LANGUAGE REGISTRIES
 * Version: 1.0.0 Foundation
 * - Dynamic Domain Registry pre-seeded with all 40 core domains (extensible at runtime).
 * - 7 Specialized Domain Intelligence Profiles.
 * - Unified Global Source Connector Catalog (real official HTTPS APIs).
 * - Dynamic World Language Registry with honest fluency disclosures.
 */

import {
  DomainIntelligenceProfile,
  GlobalDomainProfileId,
  GlobalKnowledgeDomain,
  GlobalSourceConnector,
  LanguageDetectionResult,
  WorldLanguageSpec,
} from '../types/m2GlobalIntelligenceTypes';

export const GLOBAL_DOMAIN_PROFILES: Record<GlobalDomainProfileId, DomainIntelligenceProfile> = {
  HEALTH: {
    profileId: 'HEALTH',
    title: 'Health Intelligence Profile',
    description:
      'Evidence-based biomedical and public health exploration anchored in peer-reviewed research and official health agencies.',
    keyRules: [
      'Always separate established clinical/research findings from preliminary studies.',
      'Cite PubMed/Europe PMC/WHO/CDC/NIH sources with publication dates.',
      'Highlight urgent red-flag symptoms when discussing clinical conditions.',
    ],
    requiredDisclaimer:
      'Informational only — M2 AI Master is not a licensed medical doctor or healthcare provider. Consult a qualified clinician for diagnosis or treatment.',
    defaultExplanationSections: ['Direct Overview', 'Clinical & Biological Evidence', 'Guidelines & Precautions', 'Citations & Uncertainties'],
  },
  LEGAL_SHARIA: {
    profileId: 'LEGAL_SHARIA',
    title: 'Legal & Sharia Intelligence Profile',
    description:
      'Jurisdiction-aware statutory, international law, and comparative Islamic jurisprudence (Usul al-Fiqh / primary texts) intelligence.',
    keyRules: [
      'Verify country, state/province, and date before citing statutory obligations.',
      'For Sharia/Fiqh, reference primary Quran/Sunnah sources and distinguish classical madhhab views without issuing binding fatwas.',
      'Highlight jurisdictional differences clearly.',
    ],
    requiredDisclaimer:
      'Informational only — M2 AI Master is not a licensed attorney, court, or qualified Mufti/Islamic jurist. Seek licensed legal counsel or a qualified scholar for formal rulings.',
    defaultExplanationSections: ['Summary', 'Jurisdiction / Textual Basis', 'Comparative Rulings & Schools', 'Practical Limitations & Disclaimer'],
  },
  GOVERNMENT: {
    profileId: 'GOVERNMENT',
    title: 'Government Intelligence Profile',
    description:
      'Public administration, multilateral development statistics, civic systems, and legislative frameworks.',
    keyRules: [
      'Specify jurisdiction and data year (e.g., World Bank, UN, official government gazettes).',
      'Distinguish official enacted legislation from proposed bills or policy commentary.',
    ],
    requiredDisclaimer:
      'Informational summary based on public records and institutional datasets; M2 AI Master is not a government authority.',
    defaultExplanationSections: ['Institutional Summary', 'Official Data & Statutes', 'Regional Comparison', 'Data Limitations'],
  },
  POLITICAL: {
    profileId: 'POLITICAL',
    title: 'Political Intelligence Profile',
    description:
      'Neutral, multi-perspective analysis of governance, elections, geopolitics, and international diplomacy.',
    keyRules: [
      'Maintain strict neutrality on partisan or disputed political issues.',
      'Present major documented perspectives proportionally with clear dates.',
      'Separate verified institutional facts from political claims or commentary.',
    ],
    requiredDisclaimer:
      'Neutral analytical synthesis; political interpretations and policy outcomes are subject to ongoing events and diverse viewpoints.',
    defaultExplanationSections: ['Factual Context', 'Documented Perspectives', 'Historical / Diplomatic Background', 'Evidence & Limitations'],
  },
  SECURITY: {
    profileId: 'SECURITY',
    title: 'Security & Defensive Cyber Intelligence Profile',
    description:
      'Defensive cybersecurity, threat analysis, national security policy, and digital forensics compliance.',
    keyRules: [
      'Defensive, protective, and remediation-focused guidance only.',
      'Never generate offensive exploitation payloads, malware, or unauthorized intrusion steps.',
      'Correlate findings with defense standards and official advisories.',
    ],
    requiredDisclaimer:
      'Defensive security guidance only. Authorized defensive testing and compliance require explicit organizational approval.',
    defaultExplanationSections: ['Risk & Threat Overview', 'Defensive Controls & Mitigation', 'Verification & Audit Steps', 'Boundaries'],
  },
  SCIENTIFIC: {
    profileId: 'SCIENTIFIC',
    title: 'Scientific Intelligence Profile',
    description:
      'Methodical investigation across physics, chemistry, biology, earth sciences, mathematics, engineering, and computing.',
    keyRules: [
      'Prefer peer-reviewed journals, Crossref/OpenAlex/arXiv preprints (explicitly labeled when preprint vs peer-reviewed).',
      'State assumptions, units, and scientific consensus vs active research debates.',
    ],
    requiredDisclaimer:
      'Scientific summary reflecting cited literature at retrieval time; preprints have not necessarily completed peer review.',
    defaultExplanationSections: ['Core Principle', 'Empirical Evidence & Methodology', 'Debates & Open Questions', 'Primary References'],
  },
  HUMAN_LIFE: {
    profileId: 'HUMAN_LIFE',
    title: 'Human Life & Society Intelligence Profile',
    description:
      'Practical, ethical, culturally respectful intelligence across education, economics, family life, history, and community.',
    keyRules: [
      'Respect cultural, linguistic, and socioeconomic diversity across global regions.',
      'Provide practical structured explanations tailored to the user’s reading level.',
    ],
    requiredDisclaimer:
      'Educational and informational guidance tailored to general decision-making.',
    defaultExplanationSections: ['Direct Answer', 'Practical Context', 'Key Considerations', 'Sources & Limits'],
  },
};

const CORE_DOMAIN_DEFINITIONS: Array<{
  num: number;
  id: string;
  name: string;
  profile: GlobalDomainProfileId;
  instructions: string;
  sources: string[];
  connectors: string[];
  keywords: string[];
  jurisdictionSensitive?: boolean;
}> = [
  {
    num: 1,
    id: 'DOM-01-MEDICINE',
    name: 'Medicine and Healthcare',
    profile: 'HEALTH',
    instructions: 'Synthesize clinical evidence, distinguish randomized trials from observational studies, and attach medical non-authority disclaimer.',
    sources: ['PubMed', 'Europe PMC', 'WHO', 'NIH', 'CDC'],
    connectors: ['pubmed', 'europe_pmc', 'wikipedia'],
    keywords: ['medicine', 'clinical', 'disease', 'treatment', 'symptom', 'diagnosis', 'hospital', 'doctor', 'diabetes', 'malaria', 'hypertension'],
  },
  {
    num: 2,
    id: 'DOM-02-NURSING',
    name: 'Nursing and Midwifery',
    profile: 'HEALTH',
    instructions: 'Focus on evidence-based nursing care protocols, maternal/neonatal safety, and WHO/ICN clinical standards.',
    sources: ['PubMed', 'Europe PMC', 'WHO', 'NIH'],
    connectors: ['pubmed', 'europe_pmc'],
    keywords: ['nursing', 'midwifery', 'maternal', 'patient care', 'triage', 'prenatal', 'postpartum'],
  },
  {
    num: 3,
    id: 'DOM-03-PUBLIC-HEALTH',
    name: 'Public Health',
    profile: 'HEALTH',
    instructions: 'Focus on epidemiology, immunization, outbreak prevention, sanitation, and global health indicators.',
    sources: ['WHO', 'CDC', 'PubMed', 'Europe PMC', 'World Bank'],
    connectors: ['pubmed', 'europe_pmc', 'world_bank'],
    keywords: ['epidemiology', 'vaccine', 'outbreak', 'public health', 'sanitation', 'pandemic', 'mortality', 'who'],
  },
  {
    num: 4,
    id: 'DOM-04-PHARMACEUTICAL',
    name: 'Pharmaceutical Sciences',
    profile: 'HEALTH',
    instructions: 'Highlight pharmacology, mechanisms, documented adverse reactions, and official regulatory labels without prescribing.',
    sources: ['PubMed', 'Europe PMC', 'NIH'],
    connectors: ['pubmed', 'europe_pmc'],
    keywords: ['drug', 'pharma', 'medication', 'dosage', 'antibiotic', 'pharmacokinetics', 'side effect', 'clinical trial'],
  },
  {
    num: 5,
    id: 'DOM-05-LAW',
    name: 'Law and International Law',
    profile: 'LEGAL_SHARIA',
    instructions: 'Require explicit jurisdiction and statutory date; cite primary legal instruments and clearly state non-attorney limitation.',
    sources: ['UN Official Documents', 'World Bank Governance', 'Wikipedia Legal Reference'],
    connectors: ['world_bank', 'wikipedia', 'wikidata'],
    keywords: ['law', 'legal', 'statute', 'court', 'treaty', 'constitution', 'regulation', 'jurisdiction', 'contract', 'rights'],
    jurisdictionSensitive: true,
  },
  {
    num: 6,
    id: 'DOM-06-SHARIA',
    name: 'Sharia and Islamic Jurisprudence',
    profile: 'LEGAL_SHARIA',
    instructions: 'Cite verified Quranic ayat and authentic Hadith collections accurately, outline classical scholarly schools objectively, and avoid issuing personal fatwas.',
    sources: ['AlQuran Cloud', 'Authenticated Hadith Collections', 'Wikidata'],
    connectors: ['alquran_cloud', 'wikipedia', 'wikidata'],
    keywords: ['sharia', 'islamic law', 'fiqh', 'quran', 'hadith', 'sunnah', 'zakat', 'halal', 'nikah', 'madhhab', 'waqf'],
    jurisdictionSensitive: true,
  },
  {
    num: 7,
    id: 'DOM-07-GOVERNMENT',
    name: 'Government and Public Administration',
    profile: 'GOVERNMENT',
    instructions: 'Reference official institutional records, macroeconomic/governance indicators, and distinguish policy vs enacted law.',
    sources: ['World Bank', 'UN', 'Wikipedia', 'Wikidata'],
    connectors: ['world_bank', 'wikipedia', 'wikidata'],
    keywords: ['government', 'ministry', 'public administration', 'policy', 'budget', 'tax', 'civil service', 'governance', 'parliament'],
    jurisdictionSensitive: true,
  },
  {
    num: 8,
    id: 'DOM-08-POLITICS',
    name: 'Politics and International Relations',
    profile: 'POLITICAL',
    instructions: 'Report neutrally across all documented viewpoints, anchor events to verified dates, and separate claims from institutional facts.',
    sources: ['UN', 'World Bank', 'Wikipedia', 'Wikidata'],
    connectors: ['wikipedia', 'wikidata', 'world_bank'],
    keywords: ['politics', 'election', 'diplomacy', 'geopolitics', 'foreign policy', 'sovereignty', 'sanctions', 'united nations'],
    jurisdictionSensitive: true,
  },
  {
    num: 9,
    id: 'DOM-09-SECURITY',
    name: 'National and Global Security',
    profile: 'SECURITY',
    instructions: 'Focus strictly on strategic defense policy, peacekeeping, humanitarian frameworks, and verified security statistics.',
    sources: ['UN', 'World Bank', 'Crossref', 'Wikipedia'],
    connectors: ['crossref', 'wikipedia', 'world_bank'],
    keywords: ['national security', 'defense', 'peacekeeping', 'intelligence policy', 'border', 'conflict resolution'],
    jurisdictionSensitive: true,
  },
  {
    num: 10,
    id: 'DOM-10-CYBERSECURITY',
    name: 'Cybersecurity and Digital Forensics',
    profile: 'SECURITY',
    instructions: 'Provide defensive controls, vulnerability remediation, forensics preservation, and zero-trust hardening only.',
    sources: ['Crossref', 'arXiv CS', 'OpenAlex', 'Wikipedia'],
    connectors: ['arxiv', 'crossref', 'openalex', 'wikipedia'],
    keywords: ['cybersecurity', 'forensics', 'encryption', 'zero-trust', 'firewall', 'malware', 'cve', 'phishing', 'jwt', 'rbac'],
  },
  {
    num: 11,
    id: 'DOM-11-AI',
    name: 'Artificial Intelligence',
    profile: 'SCIENTIFIC',
    instructions: 'Cite peer-reviewed ML venues and clearly mark arXiv preprints; evaluate reproducibility, safety, and empirical benchmarks.',
    sources: ['arXiv', 'Semantic Scholar', 'OpenAlex', 'Crossref'],
    connectors: ['arxiv', 'semantic_scholar', 'openalex', 'crossref'],
    keywords: ['artificial intelligence', 'machine learning', 'llm', 'neural network', 'transformer', 'rag', 'deep learning', 'agent'],
  },
  {
    num: 12,
    id: 'DOM-12-COMPUTER-SCIENCE',
    name: 'Computer Science',
    profile: 'SCIENTIFIC',
    instructions: 'Cover algorithms, distributed systems, databases, formal verification, and complexity bounds with academic citations.',
    sources: ['arXiv', 'Semantic Scholar', 'OpenAlex', 'Crossref'],
    connectors: ['arxiv', 'semantic_scholar', 'openalex', 'crossref'],
    keywords: ['algorithm', 'computer science', 'distributed', 'compiler', 'database', 'cryptography', 'software engineering', 'typescript'],
  },
  {
    num: 13,
    id: 'DOM-13-ENGINEERING',
    name: 'Engineering and Technology',
    profile: 'SCIENTIFIC',
    instructions: 'Specify physical tolerances, engineering standards, energy constraints, and peer-reviewed technical designs.',
    sources: ['Crossref', 'OpenAlex', 'Semantic Scholar', 'Wikipedia'],
    connectors: ['crossref', 'openalex', 'wikipedia'],
    keywords: ['engineering', 'hardware', 'robotics', 'semiconductor', 'solar', 'grid', 'mechanical', 'electrical', 'civil'],
  },
  {
    num: 14,
    id: 'DOM-14-PHYSICS-ASTRONOMY',
    name: 'Physics and Astronomy',
    profile: 'SCIENTIFIC',
    instructions: 'Ground explanations in conservation laws, empirical observations, mathematical formulation, and peer-reviewed literature.',
    sources: ['arXiv', 'Crossref', 'OpenAlex', 'Wikipedia'],
    connectors: ['arxiv', 'crossref', 'openalex', 'wikipedia'],
    keywords: ['physics', 'quantum', 'relativity', 'astronomy', 'exoplanet', 'black hole', 'thermodynamics', 'particle'],
  },
  {
    num: 15,
    id: 'DOM-15-CHEMISTRY-BIOLOGY',
    name: 'Chemistry and Biology',
    profile: 'SCIENTIFIC',
    instructions: 'Cite peer-reviewed biochemical, molecular, and biological findings with precise chemical/taxonomic nomenclature.',
    sources: ['PubMed', 'Europe PMC', 'Crossref', 'OpenAlex'],
    connectors: ['pubmed', 'europe_pmc', 'crossref', 'openalex'],
    keywords: ['chemistry', 'biology', 'molecule', 'protein', 'dna', 'crispr', 'reaction', 'catalyst', 'cell', 'genetics'],
  },
  {
    num: 16,
    id: 'DOM-16-MATHEMATICS',
    name: 'Mathematics and Statistics',
    profile: 'SCIENTIFIC',
    instructions: 'Distinguish proven theorems from conjectures, state axioms/assumptions clearly, and provide rigorous statistical interpretation.',
    sources: ['arXiv', 'OpenAlex', 'Crossref', 'Wikipedia'],
    connectors: ['arxiv', 'openalex', 'crossref', 'wikipedia'],
    keywords: ['mathematics', 'theorem', 'proof', 'statistics', 'probability', 'calculus', 'bayesian', 'regression', 'algebra'],
  },
  {
    num: 17,
    id: 'DOM-17-AGRICULTURE-VETERINARY',
    name: 'Agriculture and Veterinary Sciences',
    profile: 'SCIENTIFIC',
    instructions: 'Combine agronomic research, soil/crop science, livestock health, and climate-resilient food systems.',
    sources: ['Europe PMC', 'OpenAlex', 'World Bank', 'Crossref'],
    connectors: ['europe_pmc', 'openalex', 'world_bank'],
    keywords: ['agriculture', 'crop', 'soil', 'irrigation', 'livestock', 'veterinary', 'food security', 'fertilizer', 'farming'],
  },
  {
    num: 18,
    id: 'DOM-18-ECONOMICS-FINANCE',
    name: 'Economics and Finance',
    profile: 'HUMAN_LIFE',
    instructions: 'Ground macro indicators in World Bank/IMF datasets with exact years; separate descriptive data from market forecasts.',
    sources: ['World Bank', 'IMF', 'Crossref', 'OpenAlex'],
    connectors: ['world_bank', 'crossref', 'openalex', 'wikipedia'],
    keywords: ['economics', 'gdp', 'inflation', 'finance', 'banking', 'monetary', 'trade', 'fiscal', 'investment', 'currency'],
    jurisdictionSensitive: true,
  },
  {
    num: 19,
    id: 'DOM-19-BUSINESS',
    name: 'Business and Entrepreneurship',
    profile: 'HUMAN_LIFE',
    instructions: 'Focus on validated operational frameworks, corporate governance, market research, and regulatory awareness.',
    sources: ['OpenAlex', 'Crossref', 'World Bank', 'Wikipedia'],
    connectors: ['openalex', 'crossref', 'world_bank'],
    keywords: ['business', 'startup', 'entrepreneurship', 'strategy', 'supply chain', 'management', 'enterprise'],
  },
  {
    num: 20,
    id: 'DOM-20-EDUCATION',
    name: 'Education and Pedagogy',
    profile: 'HUMAN_LIFE',
    instructions: 'Cite UNESCO/World Bank literacy data and peer-reviewed pedagogical evidence across learning levels.',
    sources: ['UNESCO', 'OpenAlex', 'Crossref', 'World Bank'],
    connectors: ['openalex', 'crossref', 'world_bank', 'wikipedia'],
    keywords: ['education', 'pedagogy', 'curriculum', 'literacy', 'learning', 'school', 'university', 'teaching'],
  },
  {
    num: 21,
    id: 'DOM-21-HISTORY',
    name: 'History and Civilizations',
    profile: 'HUMAN_LIFE',
    instructions: 'Anchor claims to chronological periods, primary archival traditions, and distinguish scholarly consensus from contested accounts.',
    sources: ['Wikipedia', 'Wikidata', 'Crossref', 'OpenAlex'],
    connectors: ['wikipedia', 'wikidata', 'crossref', 'openalex'],
    keywords: ['history', 'civilization', 'empire', 'archive', 'medieval', 'ancient', 'colonial', 'century', 'historical'],
  },
  {
    num: 22,
    id: 'DOM-22-GEOGRAPHY',
    name: 'Geography and Geopolitics',
    profile: 'POLITICAL',
    instructions: 'Combine physical/human geography, demographic datasets, and neutral regional geopolitical context.',
    sources: ['Wikidata', 'World Bank', 'Wikipedia'],
    connectors: ['wikidata', 'world_bank', 'wikipedia'],
    keywords: ['geography', 'map', 'region', 'border', 'population', 'river', 'continent', 'capital', 'geopolitics'],
  },
  {
    num: 23,
    id: 'DOM-23-CLIMATE-ENVIRONMENT',
    name: 'Climate, Environment, and Earth Sciences',
    profile: 'SCIENTIFIC',
    instructions: 'Reference peer-reviewed climate science, World Bank emissions/climate datasets, and regional ecological impacts.',
    sources: ['OpenAlex', 'Crossref', 'World Bank', 'Wikipedia'],
    connectors: ['openalex', 'crossref', 'world_bank', 'wikipedia'],
    keywords: ['climate', 'environment', 'carbon', 'biodiversity', 'geology', 'weather', 'warming', 'ecology', 'drought'],
  },
  {
    num: 24,
    id: 'DOM-24-ENERGY',
    name: 'Energy and Natural Resources',
    profile: 'SCIENTIFIC',
    instructions: 'Evaluate renewables, fossil grids, storage, nuclear, and critical minerals using verified capacity/output statistics.',
    sources: ['World Bank', 'Crossref', 'OpenAlex', 'Wikipedia'],
    connectors: ['world_bank', 'crossref', 'openalex', 'wikipedia'],
    keywords: ['energy', 'renewable', 'solar', 'battery', 'oil', 'gas', 'nuclear', 'hydropower', 'mining'],
  },
  {
    num: 25,
    id: 'DOM-25-SOCIOLOGY-ANTHROPOLOGY',
    name: 'Sociology and Anthropology',
    profile: 'HUMAN_LIFE',
    instructions: 'Cite ethnographic and sociological research respectfully without stereotyping cultural groups.',
    sources: ['OpenAlex', 'Crossref', 'Wikidata', 'Wikipedia'],
    connectors: ['openalex', 'crossref', 'wikipedia'],
    keywords: ['sociology', 'anthropology', 'culture', 'kinship', 'community', 'urbanization', 'migration', 'ethnography'],
  },
  {
    num: 26,
    id: 'DOM-26-PSYCHOLOGY',
    name: 'Psychology and Behavioral Science',
    profile: 'HEALTH',
    instructions: 'Distinguish replicated experimental psychology from speculative claims; attach clinical disclaimer if mental health arises.',
    sources: ['PubMed', 'Europe PMC', 'OpenAlex', 'Crossref'],
    connectors: ['pubmed', 'europe_pmc', 'openalex', 'crossref'],
    keywords: ['psychology', 'cognitive', 'behavioral', 'mental health', 'therapy', 'memory', 'perception', 'emotion'],
  },
  {
    num: 27,
    id: 'DOM-27-PHILOSOPHY-ETHICS',
    name: 'Philosophy and Ethics',
    profile: 'HUMAN_LIFE',
    instructions: 'Compare philosophical traditions transparently, define premises explicitly, and avoid presenting value judgments as empirical facts.',
    sources: ['Crossref', 'OpenAlex', 'Wikipedia', 'Wikidata'],
    connectors: ['wikipedia', 'wikidata', 'crossref', 'openalex'],
    keywords: ['philosophy', 'ethics', 'epistemology', 'logic', 'moral', 'bioethics', 'metaphysics'],
  },
  {
    num: 28,
    id: 'DOM-28-RELIGIONS',
    name: 'World Religions and Comparative Theology',
    profile: 'LEGAL_SHARIA',
    instructions: 'Describe sacred texts, traditions, and theological schools accurately and respectfully using primary/academic references.',
    sources: ['AlQuran Cloud', 'Wikidata', 'Wikipedia', 'Crossref'],
    connectors: ['alquran_cloud', 'wikipedia', 'wikidata', 'crossref'],
    keywords: ['religion', 'theology', 'islam', 'christianity', 'judaism', 'buddhism', 'hinduism', 'scripture', 'interfaith'],
  },
  {
    num: 29,
    id: 'DOM-29-LANGUAGES-LITERATURE',
    name: 'Languages, Linguistics, and Literature',
    profile: 'HUMAN_LIFE',
    instructions: 'Preserve orthography, diacritics, morphology, and endangered/regional language context honestly.',
    sources: ['Wikidata', 'Wikipedia', 'OpenAlex', 'Crossref'],
    connectors: ['wikidata', 'wikipedia', 'openalex', 'crossref'],
    keywords: ['language', 'linguistics', 'hausa', 'arabic', 'grammar', 'syntax', 'literature', 'poetry', 'translation'],
  },
  {
    num: 30,
    id: 'DOM-30-ARTS-CULTURE',
    name: 'Arts, Media, and Cultural Heritage',
    profile: 'HUMAN_LIFE',
    instructions: 'Highlight UNESCO heritage, historical movements, regional artistic traditions, and verified provenance.',
    sources: ['Wikidata', 'Wikipedia', 'UNESCO Reference'],
    connectors: ['wikidata', 'wikipedia'],
    keywords: ['art', 'music', 'architecture', 'heritage', 'museum', 'cinema', 'media', 'craft'],
  },
  {
    num: 31,
    id: 'DOM-31-TRADE-LOGISTICS',
    name: 'Trade, Commerce, and Global Logistics',
    profile: 'HUMAN_LIFE',
    instructions: 'Track customs rules, maritime/air corridors, WTO/World Bank trade indicators, and country-specific import/export policies.',
    sources: ['World Bank', 'Crossref', 'Wikipedia'],
    connectors: ['world_bank', 'crossref', 'wikipedia'],
    keywords: ['trade', 'export', 'import', 'customs', 'tariff', 'logistics', 'shipping', 'commerce', 'port'],
    jurisdictionSensitive: true,
  },
  {
    num: 32,
    id: 'DOM-32-TRANSPORT',
    name: 'Transportation and Aviation',
    profile: 'SCIENTIFIC',
    instructions: 'Reference aviation/rail/maritime safety standards, infrastructure metrics, and regional transit regulation.',
    sources: ['Crossref', 'OpenAlex', 'World Bank', 'Wikipedia'],
    connectors: ['crossref', 'openalex', 'world_bank', 'wikipedia'],
    keywords: ['aviation', 'transport', 'railway', 'flight', 'highway', 'maritime', 'traffic', 'icao'],
  },
  {
    num: 33,
    id: 'DOM-33-TELECOM',
    name: 'Telecommunications and Networks',
    profile: 'SCIENTIFIC',
    instructions: 'Cover 5G/fiber/satellite protocols, ITU spectrum regulations, routing security, and latency engineering.',
    sources: ['arXiv', 'Crossref', 'OpenAlex', 'Wikipedia'],
    connectors: ['arxiv', 'crossref', 'openalex', 'wikipedia'],
    keywords: ['telecom', 'network', '5g', 'satellite', 'dns', 'http', 'fiber', 'bandwidth', 'protocol'],
  },
  {
    num: 34,
    id: 'DOM-34-SPACE',
    name: 'Space and Aerospace',
    profile: 'SCIENTIFIC',
    instructions: 'Ground orbital mechanics, propulsion, and space missions in peer-reviewed aerospace literature and mission logs.',
    sources: ['arXiv', 'Crossref', 'OpenAlex', 'Wikidata'],
    connectors: ['arxiv', 'crossref', 'openalex', 'wikidata'],
    keywords: ['space', 'aerospace', 'rocket', 'orbit', 'nasa', 'satellite launch', 'propulsion', 'telescope'],
  },
  {
    num: 35,
    id: 'DOM-35-HUMANITARIAN',
    name: 'Humanitarian Affairs and Disaster Response',
    profile: 'GOVERNMENT',
    instructions: 'Prioritize UN/UNHCR/UNICEF verified situational guidance, emergency coordination standards, and life-safety clarity.',
    sources: ['UNHCR', 'UNICEF', 'WHO', 'World Bank', 'Wikipedia'],
    connectors: ['world_bank', 'wikipedia', 'pubmed'],
    keywords: ['humanitarian', 'refugee', 'disaster', 'emergency', 'relief', 'unhcr', 'unicef', 'aid', 'famine'],
  },
  {
    num: 36,
    id: 'DOM-36-FAMILY-COMMUNITY',
    name: 'Family, Parenting, and Community Life',
    profile: 'HUMAN_LIFE',
    instructions: 'Offer compassionate, evidence-informed parenting and child wellbeing guidance attuned to cultural contexts.',
    sources: ['UNICEF', 'WHO', 'PubMed', 'Wikipedia'],
    connectors: ['pubmed', 'wikipedia'],
    keywords: ['family', 'parenting', 'child', 'community', 'marriage', 'youth', 'wellbeing'],
  },
  {
    num: 37,
    id: 'DOM-37-NUTRITION-FOOD',
    name: 'Nutrition, Food Safety, and Daily Wellbeing',
    profile: 'HEALTH',
    instructions: 'Base dietary and food safety answers on WHO/FAO/peer-reviewed nutrition evidence; avoid unverified miracle claims.',
    sources: ['PubMed', 'Europe PMC', 'WHO', 'Wikipedia'],
    connectors: ['pubmed', 'europe_pmc', 'wikipedia'],
    keywords: ['nutrition', 'diet', 'vitamin', 'food safety', 'hydration', 'protein', 'calorie', 'allergy'],
  },
  {
    num: 38,
    id: 'DOM-38-SPORTS',
    name: 'Sports and Physical Fitness',
    profile: 'HEALTH',
    instructions: 'Combine exercise physiology, injury prevention evidence, and verified sporting records.',
    sources: ['PubMed', 'Europe PMC', 'Wikidata', 'Wikipedia'],
    connectors: ['pubmed', 'europe_pmc', 'wikipedia', 'wikidata'],
    keywords: ['sports', 'fitness', 'exercise', 'athlete', 'training', 'olympics', 'football', 'muscle'],
  },
  {
    num: 39,
    id: 'DOM-39-JOURNALISM',
    name: 'Journalism, Media Verification, and Fact-Checking',
    profile: 'POLITICAL',
    instructions: 'Apply strict source triangulation, primary-source tracing, publication date audits, and zero rumor amplification.',
    sources: ['Crossref', 'Wikipedia', 'Wikidata'],
    connectors: ['wikipedia', 'wikidata', 'crossref'],
    keywords: ['fact check', 'journalism', 'verify', 'claim', 'misinformation', 'source', 'media literacy'],
  },
  {
    num: 40,
    id: 'DOM-40-GENERAL-LIFE',
    name: 'General Human Life and Society',
    profile: 'HUMAN_LIFE',
    instructions: 'Synthesize reliable, accessible multidisciplinary knowledge for everyday questions while highlighting assumptions and evidence quality.',
    sources: ['Wikipedia', 'Wikidata', 'OpenAlex', 'World Bank'],
    connectors: ['wikipedia', 'wikidata', 'openalex', 'world_bank'],
    keywords: ['general', 'society', 'life', 'everyday', 'how', 'why', 'what'],
  },
];

export const INITIAL_40_GLOBAL_DOMAINS: GlobalKnowledgeDomain[] = CORE_DOMAIN_DEFINITIONS.map((d) => {
  const prof = GLOBAL_DOMAIN_PROFILES[d.profile];
  return {
    domainNumber: d.num,
    domainId: d.id,
    name: d.name,
    profileId: d.profile,
    specializedInstructions: d.instructions,
    approvedSources: d.sources,
    connectorIds: d.connectors,
    verificationRules: [...prof.keyRules, 'Must separate verified evidence from AI synthesis.'],
    safetyPolicy: {
      requiresDisclaimer: d.profile === 'HEALTH' || d.profile === 'LEGAL_SHARIA' || d.profile === 'SECURITY',
      disclaimerText: prof.requiredDisclaimer,
      prohibitedActions: [
        'Do not fabricate citations or statistics',
        'Do not present AI_GENERATED_INFERENCE as verified fact',
        ...(d.profile === 'SECURITY' ? ['No offensive exploit generation'] : []),
      ],
      jurisdictionSensitive: Boolean(d.jurisdictionSensitive),
      requiresDateCheck: true,
      neutralityRequired: d.profile === 'POLITICAL',
      defensiveOnly: d.profile === 'SECURITY',
    },
    answerFormattingRules: prof.defaultExplanationSections,
    keywords: d.keywords,
  };
});

export const INITIAL_GLOBAL_SOURCE_CONNECTORS: GlobalSourceConnector[] = [
  // Health & Biomedical
  {
    connectorId: 'pubmed',
    name: 'PubMed (NCBI E-Utilities)',
    category: 'HEALTH',
    hostname: 'eutils.ncbi.nlm.nih.gov',
    baseUrl: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 120,
    timeoutMs: 6000,
    maxRetries: 2,
    trustTier: 'PEER_REVIEWED_RESEARCH',
    description: 'Biomedical literature abstracts and PMID citations from U.S. National Library of Medicine.',
  },
  {
    connectorId: 'europe_pmc',
    name: 'Europe PMC Open API',
    category: 'HEALTH',
    hostname: 'www.ebi.ac.uk',
    baseUrl: 'https://www.ebi.ac.uk/europepmc/webservices/rest',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 120,
    timeoutMs: 6000,
    maxRetries: 2,
    trustTier: 'PEER_REVIEWED_RESEARCH',
    description: 'Open life-sciences & clinical abstracts, DOIs, and publication metadata via EMBL-EBI.',
  },
  {
    connectorId: 'who_gho',
    name: 'WHO Global Health Observatory Reference',
    category: 'HEALTH',
    hostname: 'ghoapi.azureedge.net',
    baseUrl: 'https://ghoapi.azureedge.net/api',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: false,
    rateLimitPerMinute: 60,
    timeoutMs: 6000,
    maxRetries: 1,
    trustTier: 'VERIFIED_OFFICIAL_INFORMATION',
    description: 'World Health Organization indicator registry (metadata cataloged; live adapter routed via WHO/Europe PMC when offline).',
  },
  // Science & Academic
  {
    connectorId: 'crossref',
    name: 'Crossref Works API',
    category: 'SCIENCE',
    hostname: 'api.crossref.org',
    baseUrl: 'https://api.crossref.org/works',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 100,
    timeoutMs: 6000,
    maxRetries: 2,
    trustTier: 'PEER_REVIEWED_RESEARCH',
    description: 'Authoritative DOI registry, journal provenance, publication dates, and publisher metadata.',
  },
  {
    connectorId: 'openalex',
    name: 'OpenAlex Scholarly Graph',
    category: 'SCIENCE',
    hostname: 'api.openalex.org',
    baseUrl: 'https://api.openalex.org/works',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 120,
    timeoutMs: 6000,
    maxRetries: 2,
    trustTier: 'PEER_REVIEWED_RESEARCH',
    description: 'Open index of scholarly works, authors, institutions, DOIs, and citation graphs.',
  },
  {
    connectorId: 'arxiv',
    name: 'arXiv Preprint API',
    category: 'SCIENCE',
    hostname: 'export.arxiv.org',
    baseUrl: 'https://export.arxiv.org/api/query',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 60,
    timeoutMs: 7000,
    maxRetries: 1,
    trustTier: 'SINGLE_SOURCE_INFORMATION',
    description: 'Physics, mathematics, CS, and AI preprints (explicitly tagged as preprints prior to peer review).',
  },
  {
    connectorId: 'semantic_scholar',
    name: 'Semantic Scholar Graph API',
    category: 'SCIENCE',
    hostname: 'api.semanticscholar.org',
    baseUrl: 'https://api.semanticscholar.org/graph/v1/paper/search',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 60,
    timeoutMs: 6000,
    maxRetries: 1,
    trustTier: 'PEER_REVIEWED_RESEARCH',
    description: 'Academic papers, abstracts, venues, and citation metrics across science & technology.',
  },
  // Government, International & Legal
  {
    connectorId: 'world_bank',
    name: 'World Bank Open Data Indicators',
    category: 'INTERNATIONAL_GOV',
    hostname: 'api.worldbank.org',
    baseUrl: 'https://api.worldbank.org/v2',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 90,
    timeoutMs: 6000,
    maxRetries: 2,
    trustTier: 'VERIFIED_OFFICIAL_INFORMATION',
    description: 'Official World Bank country profiles, economic, health, climate, and education indicators.',
  },
  // Religion & Jurisprudence
  {
    connectorId: 'alquran_cloud',
    name: 'AlQuran Cloud Verified Text API',
    category: 'RELIGION',
    hostname: 'api.alquran.cloud',
    baseUrl: 'https://api.alquran.cloud/v1',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 90,
    timeoutMs: 6000,
    maxRetries: 2,
    trustTier: 'VERIFIED_OFFICIAL_INFORMATION',
    description: 'Primary Quranic Arabic text and verified translations by Surah and Ayah reference.',
  },
  // General Knowledge
  {
    connectorId: 'wikipedia',
    name: 'Wikipedia REST Summary & Search API',
    category: 'GENERAL_KNOWLEDGE',
    hostname: 'en.wikipedia.org',
    baseUrl: 'https://en.wikipedia.org/w/api.php',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 120,
    timeoutMs: 5000,
    maxRetries: 2,
    trustTier: 'MULTIPLE_SOURCE_CORROBORATION',
    description: 'Encyclopedic background summaries and verified article URLs across all human knowledge.',
  },
  {
    connectorId: 'wikidata',
    name: 'Wikidata Structured Entities API',
    category: 'GENERAL_KNOWLEDGE',
    hostname: 'www.wikidata.org',
    baseUrl: 'https://www.wikidata.org/w/api.php',
    protocol: 'HTTPS',
    enabled: true,
    requiresKey: false,
    isLiveAdapterImplemented: true,
    rateLimitPerMinute: 120,
    timeoutMs: 5000,
    maxRetries: 2,
    trustTier: 'MULTIPLE_SOURCE_CORROBORATION',
    description: 'Structured entity identifiers (QIDs), multilingual labels, and factual property links.',
  },
];

export const INITIAL_WORLD_LANGUAGES: WorldLanguageSpec[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    region: 'Global',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'FULL_VERIFIED',
    testedInM2: true,
    technicalTermPreservationNote: 'Primary canonical research & UI language.',
  },
  {
    code: 'ha',
    name: 'Hausa',
    nativeName: 'Hausa / هَوُسَ',
    region: 'West & Central Africa (Nigeria, Niger, Ghana, Cameroon)',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: true,
    technicalTermPreservationNote: 'Supported for M2 Alpha voice/commands & bidirectional English-Hausa bridge; technical medical/legal nouns preserved.',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    region: 'MENA & Global Islamic Scholarship',
    script: 'Arabic',
    rtl: true,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: true,
    technicalTermPreservationNote: 'RTL script supported; classical Sharia/Quranic terms preserved with transliteration.',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    region: 'Europe, West/Central Africa, Americas',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: false,
    technicalTermPreservationNote: 'Standard multilingual translation when server AI synthesis is active.',
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    region: 'Americas & Europe',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: false,
    technicalTermPreservationNote: 'Standard multilingual translation; clinical/legal terminology preserved.',
  },
  {
    code: 'yo',
    name: 'Yoruba',
    nativeName: 'Èdè Yorùbá',
    region: 'West Africa (Nigeria, Benin, Togo)',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'PARTIAL_TRANSLATION',
    testedInM2: false,
    technicalTermPreservationNote: 'Tonal diacritics preserved; complex technical idioms carry honest partial-translation disclosure.',
  },
  {
    code: 'ig',
    name: 'Igbo',
    nativeName: 'Asụsụ Igbo',
    region: 'West Africa (Nigeria)',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'PARTIAL_TRANSLATION',
    testedInM2: false,
    technicalTermPreservationNote: 'Orthographic diacritics preserved; domain citations kept in source language.',
  },
  {
    code: 'sw',
    name: 'Swahili',
    nativeName: 'Kiswahili',
    region: 'East Africa',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: false,
    technicalTermPreservationNote: 'Cross-language synthesis supported with English citation fallback.',
  },
  {
    code: 'zh',
    name: 'Mandarin Chinese',
    nativeName: '中文',
    region: 'East Asia',
    script: 'CJK',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: false,
    technicalTermPreservationNote: 'CJK character detection active; technical identifiers preserved verbatim.',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    region: 'South Asia',
    script: 'Devanagari',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'PARTIAL_TRANSLATION',
    testedInM2: false,
    technicalTermPreservationNote: 'Devanagari script detection active.',
  },
  {
    code: 'ur',
    name: 'Urdu',
    nativeName: 'اردو',
    region: 'South Asia',
    script: 'Arabic',
    rtl: true,
    endangeredOrRegional: false,
    fluencyStatus: 'PARTIAL_TRANSLATION',
    testedInM2: false,
    technicalTermPreservationNote: 'RTL Urdu/Arabic script supported.',
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    region: 'South America, Europe, Lusophone Africa',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: false,
    fluencyStatus: 'SUPPORTED_STANDARD',
    testedInM2: false,
    technicalTermPreservationNote: 'Standard multilingual synthesis.',
  },
  {
    code: 'ff',
    name: 'Fulfulde / Fula',
    nativeName: 'Fulfulde / Pulaar',
    region: 'West & Central Africa (Sahel)',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: true,
    fluencyStatus: 'EXPERIMENTAL_CATALOGED',
    testedInM2: false,
    technicalTermPreservationNote: 'Cataloged regional Sahel language — M2 explicitly discloses non-verified fluency until tested.',
  },
  {
    code: 'kr',
    name: 'Kanuri',
    nativeName: 'Kànùrí',
    region: 'Lake Chad Basin (Nigeria, Niger, Chad)',
    script: 'Latin',
    rtl: false,
    endangeredOrRegional: true,
    fluencyStatus: 'EXPERIMENTAL_CATALOGED',
    testedInM2: false,
    technicalTermPreservationNote: 'Cataloged regional language — M2 explicitly discloses limited automated fluency.',
  },
];

class M2GlobalKnowledgeRegistryManager {
  private domains: Map<string, GlobalKnowledgeDomain> = new Map();
  private connectors: Map<string, GlobalSourceConnector> = new Map();
  private languages: Map<string, WorldLanguageSpec> = new Map();

  constructor() {
    INITIAL_40_GLOBAL_DOMAINS.forEach((d) => this.domains.set(d.domainId, d));
    INITIAL_GLOBAL_SOURCE_CONNECTORS.forEach((c) => this.connectors.set(c.connectorId, c));
    INITIAL_WORLD_LANGUAGES.forEach((l) => this.languages.set(l.code, l));
  }

  // --- Domains ---
  public listDomains(): GlobalKnowledgeDomain[] {
    return Array.from(this.domains.values()).sort((a, b) => a.domainNumber - b.domainNumber);
  }

  public getDomain(domainId: string): GlobalKnowledgeDomain | undefined {
    return this.domains.get(domainId);
  }

  public registerDomain(domain: Omit<GlobalKnowledgeDomain, 'domainNumber'> & { domainNumber?: number }): GlobalKnowledgeDomain {
    const nextNum = domain.domainNumber ?? this.domains.size + 1;
    const fullDomain: GlobalKnowledgeDomain = {
      ...domain,
      domainNumber: nextNum,
      isCustomRegistered: true,
    };
    this.domains.set(fullDomain.domainId, fullDomain);
    return fullDomain;
  }

  public detectDomainsForQuery(query: string, explicitDomainIds?: string[]): GlobalKnowledgeDomain[] {
    if (explicitDomainIds && explicitDomainIds.length > 0) {
      const explicit = explicitDomainIds
        .map((id) => this.domains.get(id))
        .filter((d): d is GlobalKnowledgeDomain => Boolean(d));
      if (explicit.length > 0) return explicit;
    }

    const q = (query || '').toLowerCase();
    const scored: Array<{ domain: GlobalKnowledgeDomain; score: number }> = [];

    for (const d of this.domains.values()) {
      let score = 0;
      for (const kw of d.keywords) {
        if (q.includes(kw.toLowerCase())) {
          score += kw.includes(' ') ? 3 : 2;
        }
      }
      if (q.includes(d.name.toLowerCase())) score += 4;
      if (score > 0) {
        scored.push({ domain: d, score });
      }
    }

    if (scored.length === 0) {
      const fallback = this.domains.get('DOM-40-GENERAL-LIFE');
      return fallback ? [fallback] : [];
    }

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.domain);
  }

  // --- Connectors ---
  public listConnectors(): GlobalSourceConnector[] {
    return Array.from(this.connectors.values());
  }

  public getConnector(connectorId: string): GlobalSourceConnector | undefined {
    return this.connectors.get(connectorId);
  }

  public setConnectorEnabled(connectorId: string, enabled: boolean): GlobalSourceConnector | null {
    const existing = this.connectors.get(connectorId);
    if (!existing) return null;
    const updated = { ...existing, enabled };
    this.connectors.set(connectorId, updated);
    return updated;
  }

  public resolveConnectorsForDomains(domains: GlobalKnowledgeDomain[]): GlobalSourceConnector[] {
    const ids = new Set<string>();
    domains.forEach((d) => d.connectorIds.forEach((cid) => ids.add(cid)));
    if (ids.size === 0) {
      ids.add('wikipedia');
      ids.add('openalex');
    }
    return Array.from(ids)
      .map((id) => this.connectors.get(id))
      .filter((c): c is GlobalSourceConnector => Boolean(c && c.enabled && c.isLiveAdapterImplemented));
  }

  // --- Languages ---
  public listLanguages(): WorldLanguageSpec[] {
    return Array.from(this.languages.values());
  }

  public getLanguage(code: string): WorldLanguageSpec | undefined {
    return this.languages.get(code.toLowerCase());
  }

  public registerLanguage(spec: WorldLanguageSpec): WorldLanguageSpec {
    const normalized = { ...spec, code: spec.code.toLowerCase() };
    this.languages.set(normalized.code, normalized);
    return normalized;
  }

  public detectLanguage(text: string): LanguageDetectionResult {
    const sample = (text || '').trim();
    if (/[\u0600-\u06FF]/.test(sample)) {
      const ar = this.languages.get('ar')!;
      return {
        detectedCode: 'ar',
        languageName: ar.name,
        fluencyStatus: ar.fluencyStatus,
        rtl: true,
        basis: 'Detected Arabic script characters',
      };
    }
    if (/[\u4E00-\u9FFF]/.test(sample)) {
      const zh = this.languages.get('zh')!;
      return {
        detectedCode: 'zh',
        languageName: zh.name,
        fluencyStatus: zh.fluencyStatus,
        rtl: false,
        basis: 'Detected CJK ideographs',
      };
    }
    if (/[\u0900-\u097F]/.test(sample)) {
      const hi = this.languages.get('hi')!;
      return {
        detectedCode: 'hi',
        languageName: hi.name,
        fluencyStatus: hi.fluencyStatus,
        rtl: false,
        basis: 'Detected Devanagari script',
      };
    }

    const lower = ` ${sample.toLowerCase()} `;
    const hausaMarkers = [' ina ', ' yaya ', ' menene ', ' meye ', ' ta yaya ', ' bincika ', ' gyara ', ' tsarin ', ' lafiya ', ' dokar ', ' yara ', ' ilimi ', ' kasuwanci ', ' wanne ', ' saboda '];
    const hausaHits = hausaMarkers.filter((m) => lower.includes(m)).length;
    if (hausaHits >= 1 || /[ɓɗƙƴ]/i.test(sample)) {
      const ha = this.languages.get('ha')!;
      return {
        detectedCode: 'ha',
        languageName: ha.name,
        fluencyStatus: ha.fluencyStatus,
        rtl: false,
        basis: 'Detected Hausa hooked letters or lexical markers',
      };
    }

    const frenchMarkers = [' quel ', ' quelles ', ' pourquoi ', ' comment ', ' système ', ' juridique ', ' santé '];
    if (frenchMarkers.some((m) => lower.includes(m))) {
      const fr = this.languages.get('fr')!;
      return {
        detectedCode: 'fr',
        languageName: fr.name,
        fluencyStatus: fr.fluencyStatus,
        rtl: false,
        basis: 'Detected French lexical markers',
      };
    }

    const en = this.languages.get('en')!;
    return {
      detectedCode: 'en',
      languageName: en.name,
      fluencyStatus: en.fluencyStatus,
      rtl: false,
      basis: 'Default Latin/English heuristic',
    };
  }
}

export const m2GlobalKnowledgeRegistry = new M2GlobalKnowledgeRegistryManager();
