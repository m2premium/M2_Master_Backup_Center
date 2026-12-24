/**
 * ============================================================================
 * M2 MASTER — SEMANTIC VERSION COMPARATOR & VALIDATOR
 * Version: 2.4.0 Canonical
 * 
 * Provides strict Semantic Versioning (SemVer 2.0.0) parsing, validation,
 * upgrade verification, and dependency constraint resolution for the
 * Central Update Engine and Authoritative Module Registry.
 * ============================================================================
 */

export interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease?: string;
  build?: string;
  raw: string;
}

const SEMVER_REGEX = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;

/**
 * Validates and parses a semantic version string.
 * Supports standard formats: "2.4.0", "v2.4.0", "2.4.0-CANONICAL", "1.0.0-beta.1"
 */
export function parseSemver(version: unknown): ParsedSemver | null {
  if (typeof version !== 'string') return null;
  const trimmed = version.trim();
  const match = trimmed.match(SEMVER_REGEX);
  if (!match) return null;

  return {
    major: parseInt(match[1], 10),
    minor: parseInt(match[2], 10),
    patch: parseInt(match[3], 10),
    prerelease: match[4] || undefined,
    build: match[5] || undefined,
    raw: trimmed,
  };
}

export function isValidSemver(version: unknown): boolean {
  return parseSemver(version) !== null;
}

/**
 * Compares two semantic versions.
 * Returns:
 *   1 if v1 > v2
 *  -1 if v1 < v2
 *   0 if v1 === v2
 */
export function compareSemver(v1: string, v2: string): number {
  const p1 = parseSemver(v1);
  const p2 = parseSemver(v2);

  if (!p1 || !p2) {
    throw new Error(`Invalid semver comparison: '${v1}' vs '${v2}'. Both must be valid semver strings.`);
  }

  if (p1.major !== p2.major) return p1.major > p2.major ? 1 : -1;
  if (p1.minor !== p2.minor) return p1.minor > p2.minor ? 1 : -1;
  if (p1.patch !== p2.patch) return p1.patch > p2.patch ? 1 : -1;

  // Prerelease comparison: version without prerelease has higher precedence than with prerelease
  if (!p1.prerelease && p2.prerelease) return 1;
  if (p1.prerelease && !p2.prerelease) return -1;
  if (p1.prerelease && p2.prerelease) {
    if (p1.prerelease === p2.prerelease) return 0;
    return p1.prerelease.localeCompare(p2.prerelease);
  }

  return 0;
}

/**
 * Returns true if targetVersion is strictly greater than installedVersion.
 */
export function isUpgrade(installedVersion: string, targetVersion: string): boolean {
  return compareSemver(targetVersion, installedVersion) > 0;
}

/**
 * Checks if a version satisfies a basic constraint (e.g., ">=2.0.0", "^1.0.0", "*", "2.4.0")
 */
export function satisfiesConstraint(version: string, constraint: string): boolean {
  const parsed = parseSemver(version);
  if (!parsed) return false;

  const trimmed = (constraint || '').trim();
  if (!trimmed || trimmed === '*' || trimmed === 'latest') return true;

  // Handle caret: ^1.2.3 -> >=1.2.3 <2.0.0
  if (trimmed.startsWith('^')) {
    const base = parseSemver(trimmed.substring(1));
    if (!base) return false;
    if (parsed.major !== base.major) return false;
    return compareSemver(version, base.raw) >= 0;
  }

  // Handle tilde: ~1.2.3 -> >=1.2.3 <1.3.0
  if (trimmed.startsWith('~')) {
    const base = parseSemver(trimmed.substring(1));
    if (!base) return false;
    if (parsed.major !== base.major || parsed.minor !== base.minor) return false;
    return compareSemver(version, base.raw) >= 0;
  }

  // Handle >=
  if (trimmed.startsWith('>=')) {
    const minVer = trimmed.substring(2).trim();
    return compareSemver(version, minVer) >= 0;
  }

  // Handle <=
  if (trimmed.startsWith('<=')) {
    const maxVer = trimmed.substring(2).trim();
    return compareSemver(version, maxVer) <= 0;
  }

  // Handle >
  if (trimmed.startsWith('>')) {
    const minVer = trimmed.substring(1).trim();
    return compareSemver(version, minVer) > 0;
  }

  // Handle <
  if (trimmed.startsWith('<')) {
    const maxVer = trimmed.substring(1).trim();
    return compareSemver(version, maxVer) < 0;
  }

  // Exact version match
  const exact = parseSemver(trimmed);
  if (exact) {
    return compareSemver(version, trimmed) === 0;
  }

  return false;
}
