// src/server/m2GlobalIntelligenceRouter.ts
/**
 * M2 GLOBAL KNOWLEDGE & INTELLIGENCE SERVER ROUTER
 * Exposes live SSRF-allowlisted external source connector execution,
 * dynamic domain/language registry management (RBAC protected),
 * TTL caching, rate-limiting, AbortController cancellation,
 * and server-side grounded Gemini synthesis.
 */

import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { m2GlobalKnowledgeRegistry } from '../data/m2GlobalKnowledgeRegistries.js';
import {
  ConnectorCitationRecord,
  ConnectorQueryResult,
  GlobalSourceConnector,
} from '../types/m2GlobalIntelligenceTypes.js';

const ALLOWED_CONNECTOR_HOSTNAMES = new Set<string>([
  'eutils.ncbi.nlm.nih.gov',
  'www.ebi.ac.uk',
  'api.crossref.org',
  'api.openalex.org',
  'export.arxiv.org',
  'api.semanticscholar.org',
  'api.worldbank.org',
  'api.alquran.cloud',
  'en.wikipedia.org',
  'www.wikidata.org',
]);

interface CacheEntry {
  expiresAt: number;
  result: ConnectorQueryResult;
}

const connectorCache = new Map<string, CacheEntry>();
const rateLimitBuckets = new Map<string, number[]>();
const inflightControllers = new Map<string, AbortController>();

function stripHtmlTags(raw: string): string {
  return (raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function assertAllowedUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error(`Blocked non-HTTPS protocol: ${parsed.protocol}`);
  }
  if (!ALLOWED_CONNECTOR_HOSTNAMES.has(parsed.hostname)) {
    throw new Error(`Blocked non-allowlisted connector host: ${parsed.hostname}`);
  }
  return parsed;
}

function checkRateLimit(connector: GlobalSourceConnector): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const timestamps = (rateLimitBuckets.get(connector.connectorId) || []).filter((t) => t > windowStart);
  if (timestamps.length >= connector.rateLimitPerMinute) {
    rateLimitBuckets.set(connector.connectorId, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitBuckets.set(connector.connectorId, timestamps);
  return true;
}

async function fetchWithRetryAndTimeout(
  url: string,
  timeoutMs: number,
  maxRetries: number,
  parentSignal?: AbortSignal
): Promise<Response> {
  assertAllowedUrl(url);

  let lastErr: any = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onParentAbort = () => controller.abort();
    if (parentSignal) {
      if (parentSignal.aborted) {
        clearTimeout(timer);
        throw new Error('Request cancelled by caller');
      }
      parentSignal.addEventListener('abort', onParentAbort, { once: true });
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json, application/xml, text/xml;q=0.9',
          'User-Agent': 'M2-AI-Master-Global-Intel/1.0 (+https://m2-ai-master.local)',
        },
        signal: controller.signal,
      });

      clearTimeout(timer);
      if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);

      if (response.status === 429 || response.status >= 500) {
        if (attempt < maxRetries) {
          const backoffMs = Math.min(1500, 250 * Math.pow(2, attempt));
          await new Promise((r) => setTimeout(r, backoffMs));
          continue;
        }
      }
      return response;
    } catch (err: any) {
      clearTimeout(timer);
      if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
      lastErr = err;
      if (err?.name === 'AbortError' || parentSignal?.aborted) {
        throw err;
      }
      if (attempt < maxRetries) {
        const backoffMs = Math.min(1500, 250 * Math.pow(2, attempt));
        await new Promise((r) => setTimeout(r, backoffMs));
        continue;
      }
    }
  }
  throw lastErr || new Error('Connector fetch failed');
}

function classifyFreshness(dateStr?: string): ConnectorCitationRecord['freshnessStatus'] {
  if (!dateStr) return 'DATE_UNKNOWN';
  const yearMatch = String(dateStr).match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
  if (!yearMatch) return 'DATE_UNKNOWN';
  const year = parseInt(yearMatch[1], 10);
  const currentYear = new Date().getUTCFullYear();
  if (year >= currentYear - 3) return 'CURRENT';
  if (year >= currentYear - 10) return 'HISTORICAL';
  return 'POTENTIALLY_OUTDATED';
}

function inferWorldBankParams(query: string, countryHint?: string): { iso3: string; indicator: string; label: string } {
  const q = `${query} ${countryHint || ''}`.toLowerCase();
  let iso3 = 'WLD';
  if (q.includes('nigeria') || q.includes('abuja') || q.includes('lagos')) iso3 = 'NGA';
  else if (q.includes('united states') || q.includes('usa') || q.includes('u.s.')) iso3 = 'USA';
  else if (q.includes('united kingdom') || q.includes('uk') || q.includes('britain')) iso3 = 'GBR';
  else if (q.includes('saudi')) iso3 = 'SAU';
  else if (q.includes('egypt')) iso3 = 'EGY';
  else if (q.includes('india')) iso3 = 'IND';
  else if (q.includes('china')) iso3 = 'CHN';
  else if (q.includes('germany')) iso3 = 'DEU';
  else if (q.includes('kenya')) iso3 = 'KEN';
  else if (q.includes('ghana')) iso3 = 'GHA';
  else if (q.includes('brazil')) iso3 = 'BRA';

  let indicator = 'NY.GDP.MKTP.CD';
  let label = 'GDP (current US$)';
  if (q.includes('inflation') || q.includes('cpi')) {
    indicator = 'FP.CPI.TOTL.ZG';
    label = 'Inflation, consumer prices (annual %)';
  } else if (q.includes('population')) {
    indicator = 'SP.POP.TOTL';
    label = 'Population, total';
  } else if (q.includes('life expectancy') || q.includes('health') || q.includes('mortality')) {
    indicator = 'SP.DYN.LE00.IN';
    label = 'Life expectancy at birth (years)';
  } else if (q.includes('education') || q.includes('literacy')) {
    indicator = 'SE.ADT.LITR.ZS';
    label = 'Literacy rate, adult total (%)';
  } else if (q.includes('energy') || q.includes('renewable') || q.includes('climate')) {
    indicator = 'EG.ELC.RNEW.ZS';
    label = 'Renewable electricity output (% of total electricity output)';
  }

  return { iso3, indicator, label };
}

async function runSingleConnector(
  connector: GlobalSourceConnector,
  query: string,
  countryHint?: string,
  parentSignal?: AbortSignal
): Promise<ConnectorQueryResult> {
  const startedAt = Date.now();
  const normalizedKey = `${connector.connectorId}::${query.trim().toLowerCase()}::${(countryHint || '').toLowerCase()}`;

  const cached = connectorCache.get(normalizedKey);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      ...cached.result,
      cached: true,
      latencyMs: Date.now() - startedAt,
    };
  }

  if (!connector.enabled || !connector.isLiveAdapterImplemented) {
    return {
      connectorId: connector.connectorId,
      connectorName: connector.name,
      category: connector.category,
      status: 'UNAVAILABLE',
      latencyMs: Date.now() - startedAt,
      cached: false,
      errorMessage: connector.enabled
        ? 'Cataloged connector does not have an active direct query adapter in this runtime.'
        : 'Connector disabled by operator policy.',
      citations: [],
    };
  }

  if (!checkRateLimit(connector)) {
    return {
      connectorId: connector.connectorId,
      connectorName: connector.name,
      category: connector.category,
      status: 'RATE_LIMITED',
      httpStatus: 429,
      latencyMs: Date.now() - startedAt,
      cached: false,
      errorMessage: `Rate limit reached (${connector.rateLimitPerMinute}/min) for ${connector.name}.`,
      citations: [],
    };
  }

  const nowIso = new Date().toISOString();
  const citations: ConnectorCitationRecord[] = [];
  const encodedQuery = encodeURIComponent(query.trim().slice(0, 220));

  try {
    let httpStatus = 200;

    if (connector.connectorId === 'pubmed') {
      const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodedQuery}&retmax=3&retmode=json`;
      const sRes = await fetchWithRetryAndTimeout(searchUrl, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = sRes.status;
      if (!sRes.ok) throw new Error(`HTTP ${sRes.status}`);
      const sJson: any = await sRes.json();
      const idList: string[] = sJson?.esearchresult?.idlist || [];
      if (idList.length > 0) {
        const sumUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${encodeURIComponent(idList.join(','))}&retmode=json`;
        const sumRes = await fetchWithRetryAndTimeout(sumUrl, connector.timeoutMs, connector.maxRetries, parentSignal);
        httpStatus = sumRes.status;
        if (sumRes.ok) {
          const sumJson: any = await sumRes.json();
          for (const pmid of idList.slice(0, 3)) {
            const rec = sumJson?.result?.[pmid];
            if (rec && rec.title) {
              const pubDate = rec.pubdate || rec.epubdate || undefined;
              citations.push({
                citationId: `PUBMED-${pmid}`,
                connectorId: 'pubmed',
                connectorName: connector.name,
                title: stripHtmlTags(rec.title),
                url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
                publishedDate: pubDate,
                authorsOrOrganization: Array.isArray(rec.authors) && rec.authors[0]?.name ? `${rec.authors[0].name} et al.` : rec.source,
                doiOrIdentifier: `PMID:${pmid}`,
                excerpt: `${rec.fulljournalname || rec.source || 'PubMed Indexed Journal'} (${pubDate || 'Date listed on PubMed'}).`,
                evidenceCategory: 'PEER_REVIEWED_RESEARCH',
                freshnessStatus: classifyFreshness(pubDate),
                retrievedAt: nowIso,
              });
            }
          }
        }
      }
    } else if (connector.connectorId === 'europe_pmc') {
      const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodedQuery}&format=json&pageSize=3&resultType=core`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const rows = json?.resultList?.result || [];
      for (const r of rows.slice(0, 3)) {
        const id = r.pmid || r.id || r.doi || String(citations.length + 1);
        const pubYear = r.pubYear ? String(r.pubYear) : undefined;
        citations.push({
          citationId: `EPMC-${id}`,
          connectorId: 'europe_pmc',
          connectorName: connector.name,
          title: stripHtmlTags(r.title || 'Europe PMC Record'),
          url: r.pmid
            ? `https://europepmc.org/article/MED/${r.pmid}`
            : r.doi
            ? `https://doi.org/${r.doi}`
            : `https://europepmc.org/search?query=${encodedQuery}`,
          publishedDate: pubYear,
          authorsOrOrganization: r.authorString || r.journalTitle,
          doiOrIdentifier: r.doi ? `DOI:${r.doi}` : r.pmid ? `PMID:${r.pmid}` : undefined,
          excerpt: stripHtmlTags(r.abstractText || `${r.journalTitle || 'Europe PMC'} (${pubYear || 'N/A'})`).slice(0, 360),
          evidenceCategory: 'PEER_REVIEWED_RESEARCH',
          freshnessStatus: classifyFreshness(pubYear),
          retrievedAt: nowIso,
        });
      }
    } else if (connector.connectorId === 'crossref') {
      const url = `https://api.crossref.org/works?query=${encodedQuery}&rows=3`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const items = json?.message?.items || [];
      for (const item of items.slice(0, 3)) {
        const title = Array.isArray(item.title) ? item.title[0] : item.title;
        if (!title) continue;
        const yearParts = item?.published?.['date-parts']?.[0] || item?.created?.['date-parts']?.[0];
        const pubDate = Array.isArray(yearParts) ? yearParts.join('-') : undefined;
        const doi = item.DOI;
        citations.push({
          citationId: `CROSSREF-${doi || citations.length + 1}`,
          connectorId: 'crossref',
          connectorName: connector.name,
          title: stripHtmlTags(title),
          url: doi ? `https://doi.org/${doi}` : item.URL || 'https://api.crossref.org',
          publishedDate: pubDate,
          authorsOrOrganization: item.publisher || (Array.isArray(item['container-title']) ? item['container-title'][0] : undefined),
          doiOrIdentifier: doi ? `DOI:${doi}` : undefined,
          excerpt: `${item['container-title']?.[0] || item.publisher || 'Crossref Registered Work'} (${pubDate || 'Date N/A'}).`,
          evidenceCategory: item.type === 'posted-content' ? 'SINGLE_SOURCE_INFORMATION' : 'PEER_REVIEWED_RESEARCH',
          freshnessStatus: classifyFreshness(pubDate),
          retrievedAt: nowIso,
        });
      }
    } else if (connector.connectorId === 'openalex') {
      const url = `https://api.openalex.org/works?search=${encodedQuery}&per-page=3&mailto=m2-intel@m2master.local`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const results = json?.results || [];
      for (const work of results.slice(0, 3)) {
        if (!work?.title) continue;
        const pubYear = work.publication_year ? String(work.publication_year) : work.publication_date;
        citations.push({
          citationId: `OPENALEX-${String(work.id || '').split('/').pop() || citations.length + 1}`,
          connectorId: 'openalex',
          connectorName: connector.name,
          title: stripHtmlTags(work.title),
          url: work.doi || work.id || 'https://openalex.org',
          publishedDate: pubYear,
          authorsOrOrganization: work?.primary_location?.source?.display_name || 'OpenAlex Indexed',
          doiOrIdentifier: work.doi || work.id,
          excerpt: `Cited by ${work.cited_by_count ?? 0} works; type: ${work.type || 'article'} (${pubYear || 'N/A'}).`,
          evidenceCategory: work.type === 'preprint' ? 'SINGLE_SOURCE_INFORMATION' : 'PEER_REVIEWED_RESEARCH',
          freshnessStatus: classifyFreshness(pubYear),
          retrievedAt: nowIso,
        });
      }
    } else if (connector.connectorId === 'arxiv') {
      const url = `https://export.arxiv.org/api/query?search_query=all:${encodedQuery}&start=0&max_results=3`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
      for (const entryXml of entries.slice(0, 3)) {
        const titleMatch = entryXml.match(/<title>([\s\S]*?)<\/title>/);
        const idMatch = entryXml.match(/<id>([\s\S]*?)<\/id>/);
        const pubMatch = entryXml.match(/<published>([\s\S]*?)<\/published>/);
        const sumMatch = entryXml.match(/<summary>([\s\S]*?)<\/summary>/);
        if (titleMatch && idMatch) {
          const pubDate = pubMatch ? pubMatch[1].slice(0, 10) : undefined;
          citations.push({
            citationId: `ARXIV-${citations.length + 1}`,
            connectorId: 'arxiv',
            connectorName: connector.name,
            title: stripHtmlTags(titleMatch[1]),
            url: idMatch[1].trim(),
            publishedDate: pubDate,
            authorsOrOrganization: 'arXiv Preprint Repository (Not yet peer-reviewed)',
            doiOrIdentifier: idMatch[1].trim().split('/').pop(),
            excerpt: stripHtmlTags(sumMatch ? sumMatch[1] : '').slice(0, 340),
            evidenceCategory: 'SINGLE_SOURCE_INFORMATION',
            freshnessStatus: classifyFreshness(pubDate),
            retrievedAt: nowIso,
          });
        }
      }
    } else if (connector.connectorId === 'semantic_scholar') {
      const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodedQuery}&limit=3&fields=title,year,authors,url,abstract,venue`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const data = json?.data || [];
      for (const p of data.slice(0, 3)) {
        if (!p?.title) continue;
        const pubYear = p.year ? String(p.year) : undefined;
        citations.push({
          citationId: `S2-${p.paperId || citations.length + 1}`,
          connectorId: 'semantic_scholar',
          connectorName: connector.name,
          title: stripHtmlTags(p.title),
          url: p.url || `https://www.semanticscholar.org/paper/${p.paperId || ''}`,
          publishedDate: pubYear,
          authorsOrOrganization: p.venue || (Array.isArray(p.authors) && p.authors[0]?.name) || 'Semantic Scholar',
          doiOrIdentifier: p.paperId,
          excerpt: stripHtmlTags(p.abstract || `${p.venue || 'Academic Paper'} (${pubYear || 'N/A'})`).slice(0, 340),
          evidenceCategory: 'PEER_REVIEWED_RESEARCH',
          freshnessStatus: classifyFreshness(pubYear),
          retrievedAt: nowIso,
        });
      }
    } else if (connector.connectorId === 'world_bank') {
      const { iso3, indicator, label } = inferWorldBankParams(query, countryHint);
      const url = `https://api.worldbank.org/v2/country/${encodeURIComponent(iso3)}/indicator/${encodeURIComponent(indicator)}?format=json&mrv=3`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
      const nonNull = rows.filter((r: any) => r && r.value !== null && r.value !== undefined);
      for (const r of nonNull.slice(0, 3)) {
        citations.push({
          citationId: `WB-${iso3}-${indicator}-${r.date}`,
          connectorId: 'world_bank',
          connectorName: connector.name,
          title: `${r.country?.value || iso3}: ${label} (${r.date})`,
          url: `https://data.worldbank.org/indicator/${indicator}?locations=${iso3}`,
          publishedDate: String(r.date),
          authorsOrOrganization: 'World Bank Open Data',
          doiOrIdentifier: `${iso3}:${indicator}:${r.date}`,
          excerpt: `Official indicator value for ${r.country?.value || iso3} in ${r.date}: ${typeof r.value === 'number' ? r.value.toLocaleString('en-US', { maximumFractionDigits: 2 }) : r.value}.`,
          evidenceCategory: 'VERIFIED_OFFICIAL_INFORMATION',
          freshnessStatus: classifyFreshness(String(r.date)),
          retrievedAt: nowIso,
        });
      }
    } else if (connector.connectorId === 'alquran_cloud') {
      const cleanTerm = query.replace(/[^\w\s:]/g, ' ').trim().split(/\s+/).slice(0, 3).join(' ') || 'mercy';
      const ayahRefMatch = query.match(/\b(\d{1,3}:\d{1,3})\b/);
      const url = ayahRefMatch
        ? `https://api.alquran.cloud/v1/ayah/${encodeURIComponent(ayahRefMatch[1])}/en.sahih`
        : `https://api.alquran.cloud/v1/search/${encodeURIComponent(cleanTerm)}/all/en.sahih`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (res.status === 404) {
        return {
          connectorId: connector.connectorId,
          connectorName: connector.name,
          category: connector.category,
          status: 'LIVE_VERIFIED',
          httpStatus: 404,
          latencyMs: Date.now() - startedAt,
          cached: false,
          citations: [],
        };
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      if (ayahRefMatch && json?.data) {
        const d = json.data;
        citations.push({
          citationId: `QURAN-${d.surah?.number}:${d.numberInSurah}`,
          connectorId: 'alquran_cloud',
          connectorName: connector.name,
          title: `Qur'an ${d.surah?.englishName || d.surah?.number}:${d.numberInSurah} (${d.edition?.englishName || 'Saheeh International'})`,
          url: `https://alquran.cloud/ayah/${d.surah?.number}:${d.numberInSurah}`,
          publishedDate: 'Primary Text',
          authorsOrOrganization: 'AlQuran Cloud Verified Text',
          doiOrIdentifier: `Surah ${d.surah?.number}:${d.numberInSurah}`,
          excerpt: stripHtmlTags(d.text || '').slice(0, 360),
          evidenceCategory: 'VERIFIED_OFFICIAL_INFORMATION',
          freshnessStatus: 'HISTORICAL',
          retrievedAt: nowIso,
        });
      } else if (Array.isArray(json?.data?.matches)) {
        for (const m of json.data.matches.slice(0, 3)) {
          citations.push({
            citationId: `QURAN-${m.surah?.number}:${m.numberInSurah}`,
            connectorId: 'alquran_cloud',
            connectorName: connector.name,
            title: `Qur'an ${m.surah?.englishName || m.surah?.number}:${m.numberInSurah}`,
            url: `https://alquran.cloud/ayah/${m.surah?.number}:${m.numberInSurah}`,
            publishedDate: 'Primary Text',
            authorsOrOrganization: 'AlQuran Cloud Verified Text',
            doiOrIdentifier: `Surah ${m.surah?.number}:${m.numberInSurah}`,
            excerpt: stripHtmlTags(m.text || '').slice(0, 320),
            evidenceCategory: 'VERIFIED_OFFICIAL_INFORMATION',
            freshnessStatus: 'HISTORICAL',
            retrievedAt: nowIso,
          });
        }
      }
    } else if (connector.connectorId === 'wikipedia') {
      const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodedQuery}&format=json&utf8=1&srlimit=3`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const hits = json?.query?.search || [];
      for (const h of hits.slice(0, 3)) {
        const slug = encodeURIComponent(String(h.title || '').replace(/\s+/g, '_'));
        citations.push({
          citationId: `WIKI-${h.pageid || citations.length + 1}`,
          connectorId: 'wikipedia',
          connectorName: connector.name,
          title: stripHtmlTags(h.title || 'Wikipedia Article'),
          url: `https://en.wikipedia.org/wiki/${slug}`,
          publishedDate: h.timestamp ? String(h.timestamp).slice(0, 10) : undefined,
          authorsOrOrganization: 'Wikipedia Contributors',
          doiOrIdentifier: `pageid:${h.pageid}`,
          excerpt: stripHtmlTags(h.snippet || '').slice(0, 340),
          evidenceCategory: 'MULTIPLE_SOURCE_CORROBORATION',
          freshnessStatus: classifyFreshness(h.timestamp),
          retrievedAt: nowIso,
        });
      }
    } else if (connector.connectorId === 'wikidata') {
      const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodedQuery}&language=en&format=json&limit=3`;
      const res = await fetchWithRetryAndTimeout(url, connector.timeoutMs, connector.maxRetries, parentSignal);
      httpStatus = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: any = await res.json();
      const hits = json?.search || [];
      for (const h of hits.slice(0, 3)) {
        citations.push({
          citationId: `WD-${h.id}`,
          connectorId: 'wikidata',
          connectorName: connector.name,
          title: `${h.label || h.id} (${h.id})`,
          url: h.concepturi ? String(h.concepturi).replace(/^http:/, 'https:') : `https://www.wikidata.org/wiki/${h.id}`,
          authorsOrOrganization: 'Wikidata Structured Knowledge Base',
          doiOrIdentifier: h.id,
          excerpt: stripHtmlTags(h.description || 'Structured entity identifier on Wikidata.'),
          evidenceCategory: 'MULTIPLE_SOURCE_CORROBORATION',
          freshnessStatus: 'DATE_UNKNOWN',
          retrievedAt: nowIso,
        });
      }
    }

    const result: ConnectorQueryResult = {
      connectorId: connector.connectorId,
      connectorName: connector.name,
      category: connector.category,
      status: 'LIVE_VERIFIED',
      httpStatus,
      latencyMs: Date.now() - startedAt,
      cached: false,
      citations,
    };

    if (connectorCache.size > 200) {
      const oldestKey = connectorCache.keys().next().value;
      if (oldestKey) connectorCache.delete(oldestKey);
    }
    connectorCache.set(normalizedKey, {
      expiresAt: Date.now() + 10 * 60_000,
      result,
    });

    return result;
  } catch (err: any) {
    const msg = err?.message || String(err);
    const isTimeout = err?.name === 'AbortError' || msg.toLowerCase().includes('abort');
    const isRateLimited = msg.includes('HTTP 429');
    return {
      connectorId: connector.connectorId,
      connectorName: connector.name,
      category: connector.category,
      status: isTimeout ? 'TIMEOUT' : isRateLimited ? 'RATE_LIMITED' : 'OFFLINE',
      httpStatus: isRateLimited ? 429 : undefined,
      latencyMs: Date.now() - startedAt,
      cached: false,
      errorMessage: isTimeout
        ? `Connector timed out after ${connector.timeoutMs}ms`
        : isRateLimited
        ? 'Upstream connector rate-limited (HTTP 429)'
        : `Live fetch unavailable: ${msg}`,
      citations: [],
    };
  }
}

export function createM2GlobalIntelligenceRouter(deps: {
  requireOwnerAuth: express.RequestHandler;
  getGeminiClient: () => GoogleGenAI | null;
  logAudit?: (action: string, actor: string, status: string, details: string) => void;
}) {
  const router = express.Router();

  // GET /api/v1/global-intel/domains — List all 40+ dynamic domains & 7 intelligence profiles
  router.get('/domains', (_req, res) => {
    const domains = m2GlobalKnowledgeRegistry.listDomains();
    res.json({
      success: true,
      count: domains.length,
      domains,
    });
  });

  // POST /api/v1/global-intel/domains/register — Admin RBAC-protected dynamic domain registration
  router.post('/domains/register', deps.requireOwnerAuth, (req, res) => {
    const { domainId, name, profileId, specializedInstructions, approvedSources, connectorIds, keywords } = req.body || {};
    if (!domainId || typeof domainId !== 'string' || !name || typeof name !== 'string') {
      return res.status(400).json({ success: false, error: 'domainId and name are required strings.' });
    }

    const registered = m2GlobalKnowledgeRegistry.registerDomain({
      domainId: domainId.trim().toUpperCase(),
      name: name.trim(),
      profileId: profileId || 'HUMAN_LIFE',
      specializedInstructions:
        typeof specializedInstructions === 'string' && specializedInstructions.trim()
          ? specializedInstructions.trim()
          : 'Synthesize verified evidence and state provenance limitations explicitly.',
      approvedSources: Array.isArray(approvedSources) ? approvedSources : ['Crossref', 'OpenAlex', 'Wikipedia'],
      connectorIds: Array.isArray(connectorIds) ? connectorIds : ['wikipedia', 'openalex'],
      verificationRules: ['Require cited evidence', 'Separate AI inference from verified records'],
      safetyPolicy: {
        requiresDisclaimer: true,
        disclaimerText: 'Informational domain guidance; verify authoritative sources.',
        prohibitedActions: ['Do not fabricate citations'],
        jurisdictionSensitive: false,
        requiresDateCheck: true,
      },
      answerFormattingRules: ['Direct Summary', 'Evidence', 'Citations & Limitations'],
      keywords: Array.isArray(keywords) ? keywords : [name.toLowerCase()],
    });

    deps.logAudit?.('GLOBAL_DOMAIN_REGISTERED', 'SUPER_ADMIN', 'SUCCESS', `Registered domain ${registered.domainId} (${registered.name})`);
    res.status(201).json({ success: true, domain: registered });
  });

  // GET /api/v1/global-intel/connectors — List all unified source connectors
  router.get('/connectors', (_req, res) => {
    const connectors = m2GlobalKnowledgeRegistry.listConnectors();
    res.json({
      success: true,
      count: connectors.length,
      allowlistedHostnames: Array.from(ALLOWED_CONNECTOR_HOSTNAMES),
      connectors,
    });
  });

  // POST /api/v1/global-intel/connectors/toggle — Admin RBAC-protected connector toggle
  router.post('/connectors/toggle', deps.requireOwnerAuth, (req, res) => {
    const { connectorId, enabled } = req.body || {};
    if (!connectorId || typeof enabled !== 'boolean') {
      return res.status(400).json({ success: false, error: 'connectorId and boolean enabled are required.' });
    }
    const updated = m2GlobalKnowledgeRegistry.setConnectorEnabled(String(connectorId), enabled);
    if (!updated) {
      return res.status(404).json({ success: false, error: `Unknown connectorId: ${connectorId}` });
    }
    deps.logAudit?.('CONNECTOR_TOGGLED', 'SUPER_ADMIN', 'SUCCESS', `${connectorId} enabled=${enabled}`);
    res.json({ success: true, connector: updated });
  });

  // POST /api/v1/global-intel/connectors/query — Execute parallel live external API searches
  router.post('/connectors/query', async (req, res) => {
    const { query, connectorIds, country, requestId } = req.body || {};
    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ success: false, error: 'Non-empty query string is required.' });
    }

    const reqId = typeof requestId === 'string' && requestId ? requestId : `GINTEL-${Date.now()}`;
    const controller = new AbortController();
    inflightControllers.set(reqId, controller);

    try {
      const requestedList: GlobalSourceConnector[] = Array.isArray(connectorIds) && connectorIds.length > 0
        ? connectorIds
            .map((id: string) => m2GlobalKnowledgeRegistry.getConnector(String(id)))
            .filter((c): c is GlobalSourceConnector => Boolean(c))
        : m2GlobalKnowledgeRegistry.resolveConnectorsForDomains(
            m2GlobalKnowledgeRegistry.detectDomainsForQuery(query)
          );

      const settled = await Promise.allSettled(
        requestedList.slice(0, 6).map((conn) =>
          runSingleConnector(conn, query.trim(), typeof country === 'string' ? country : undefined, controller.signal)
        )
      );

      const results: ConnectorQueryResult[] = settled.map((s, idx) =>
        s.status === 'fulfilled'
          ? s.value
          : {
              connectorId: requestedList[idx]?.connectorId || 'unknown',
              connectorName: requestedList[idx]?.name || 'Unknown Connector',
              category: requestedList[idx]?.category || 'GENERAL_KNOWLEDGE',
              status: 'OFFLINE',
              latencyMs: 0,
              cached: false,
              errorMessage: s.reason?.message || 'Connector promise rejected',
              citations: [],
            }
      );

      const allCitations = results.flatMap((r) => r.citations);
      res.json({
        success: true,
        requestId: reqId,
        query: query.trim(),
        connectorsQueried: results.length,
        liveVerifiedCount: results.filter((r) => r.status === 'LIVE_VERIFIED').length,
        totalCitations: allCitations.length,
        results,
        citations: allCitations,
      });
    } finally {
      inflightControllers.delete(reqId);
    }
  });

  // POST /api/v1/global-intel/cancel/:requestId — Cancel in-flight multi-connector query
  router.post('/cancel/:requestId', (req, res) => {
    const reqId = req.params.requestId;
    const ctrl = inflightControllers.get(reqId);
    if (!ctrl) {
      return res.json({ success: false, requestId: reqId, message: 'No active request found for cancellation.' });
    }
    ctrl.abort();
    inflightControllers.delete(reqId);
    res.json({ success: true, requestId: reqId, cancelled: true });
  });

  // GET /api/v1/global-intel/languages — List dynamic world language registry
  router.get('/languages', (_req, res) => {
    const languages = m2GlobalKnowledgeRegistry.listLanguages();
    res.json({ success: true, count: languages.length, languages });
  });

  // POST /api/v1/global-intel/languages/register — Admin RBAC-protected dynamic language registration
  router.post('/languages/register', deps.requireOwnerAuth, (req, res) => {
    const { code, name, nativeName, region, script, rtl, endangeredOrRegional, fluencyStatus } = req.body || {};
    if (!code || !name) {
      return res.status(400).json({ success: false, error: 'Language code and name are required.' });
    }
    const spec = m2GlobalKnowledgeRegistry.registerLanguage({
      code: String(code).trim(),
      name: String(name).trim(),
      nativeName: nativeName ? String(nativeName) : String(name),
      region: region ? String(region) : 'Regional',
      script: script || 'Latin',
      rtl: Boolean(rtl),
      endangeredOrRegional: Boolean(endangeredOrRegional),
      fluencyStatus: fluencyStatus || 'EXPERIMENTAL_CATALOGED',
      testedInM2: false,
      technicalTermPreservationNote: 'Custom registered language — technical terms preserved verbatim.',
    });
    res.status(201).json({ success: true, language: spec });
  });

  // POST /api/v1/global-intel/research/execute — Live Connectors + Grounded Gemini Synthesis (AI Output Labeled Strictly)
  router.post('/research/execute', async (req, res) => {
    const {
      query,
      domainIds,
      country,
      stateOrProvince,
      targetYearOrDate,
      languageCode = 'en',
      explanationLevel = 'INTERMEDIATE',
      includeLiveConnectors = true,
      localEvidenceSummaries = [],
    } = req.body || {};

    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ success: false, error: 'Research query is required.' });
    }

    const detectedDomains = m2GlobalKnowledgeRegistry.detectDomainsForQuery(query, Array.isArray(domainIds) ? domainIds : undefined);
    const connectors = includeLiveConnectors
      ? m2GlobalKnowledgeRegistry.resolveConnectorsForDomains(detectedDomains)
      : [];

    const settled = await Promise.allSettled(
      connectors.slice(0, 5).map((conn) =>
        runSingleConnector(conn, query.trim(), typeof country === 'string' ? country : undefined)
      )
    );

    const connectorResults: ConnectorQueryResult[] = settled.map((s, idx) =>
      s.status === 'fulfilled'
        ? s.value
        : {
            connectorId: connectors[idx]?.connectorId || 'unknown',
            connectorName: connectors[idx]?.name || 'Unknown',
            category: connectors[idx]?.category || 'GENERAL_KNOWLEDGE',
            status: 'OFFLINE',
            latencyMs: 0,
            cached: false,
            errorMessage: s.reason?.message || 'Connector rejected',
            citations: [],
          }
    );

    const citations = connectorResults.flatMap((r) => r.citations);

    // Optional server-side Gemini synthesis strictly grounded in retrieved evidence
    let aiSynthesisText: string | null = null;
    let aiSynthesisModel: string | undefined;
    let aiStatus: 'GENERATED' | 'NO_API_KEY' | 'ERROR' = 'NO_API_KEY';

    const ai = deps.getGeminiClient();
    if (ai) {
      try {
        const evidenceContext = citations
          .slice(0, 10)
          .map(
            (c, i) =>
              `[${i + 1}] (${c.evidenceCategory}) ${c.title} | ${c.connectorName} | Date: ${c.publishedDate || 'Unknown'} | URL: ${c.url}\nExcerpt: ${c.excerpt}`
          )
          .join('\n\n');

        const vaultContext = Array.isArray(localEvidenceSummaries) && localEvidenceSummaries.length > 0
          ? `\nLocal Vault Context:\n${localEvidenceSummaries.slice(0, 5).join('\n')}`
          : '';

        const systemInstruction = [
          'You are M2 Global Intelligence Research Synthesizer.',
          'STRICT HONESTY INVARIANTS:',
          '1. Base factual claims ONLY on the supplied Evidence Records or explicitly mark general reasoning as [AI_GENERATED_INFERENCE].',
          '2. Never invent citations, URLs, DOIs, PMIDs, Quran/Hadith numbers, or numerical confidence percentages.',
          `3. Target Explanation Level: ${explanationLevel}. Target Language Code: ${languageCode}. Preserve technical terms in parentheses.`,
          `4. Jurisdiction context: Country=${country || 'Unspecified'}, State=${stateOrProvince || 'Unspecified'}, Date=${targetYearOrDate || 'Current/Unspecified'}.`,
          '5. If evidence is empty, conflicting, or offline, state that transparently.',
        ].join('\n');

        const prompt = `Research Question: ${query.trim()}\nDomains: ${detectedDomains.map((d) => d.name).join(', ')}\n\nRetrieved Evidence:\n${evidenceContext || 'No external live records retrieved.'}${vaultContext}`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: { systemInstruction },
        });
        if (response?.text) {
          aiSynthesisText = response.text;
          aiSynthesisModel = 'gemini-4-hydrogen';
          aiStatus = 'GENERATED';
        }
      } catch (err: any) {
        aiStatus = 'ERROR';
        console.warn('[M2-GLOBAL-INTEL] Server Gemini synthesis unavailable:', err?.message || err);
      }
    }

    res.json({
      success: true,
      query: query.trim(),
      detectedDomains,
      connectorResults,
      citations,
      aiStatus,
      aiSynthesisModel,
      aiSynthesisText,
      aiSynthesisClassification: 'AI_GENERATED_INFERENCE',
    });
  });

  // POST /api/v1/global-intel/cache/clear — Admin RBAC-protected TTL cache purge
  router.post('/cache/clear', deps.requireOwnerAuth, (_req, res) => {
    const clearedEntries = connectorCache.size;
    connectorCache.clear();
    deps.logAudit?.('GLOBAL_INTEL_CACHE_CLEARED', 'SUPER_ADMIN', 'SUCCESS', `Cleared ${clearedEntries} cached connector entries`);
    res.json({ success: true, clearedEntries });
  });

  return router;
}
