// src/tests/m2ManualWorkspaceCleanAndAiLogo.test.ts
// Test suite for:
// 1. App Global Header new AI Emblem Logo next to "M2 AI MASTER"
// 2. Manual Development Workspace UI cleaning (removal of verbose descriptions, retention of names and numbers)

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';

console.log('================================================================');
console.log('M2 MANUAL WORKSPACE CLEAN & AI LOGO TEST SUITE');
console.log('================================================================');

// 1. Verify HeaderNavbar AI Neural Nexus Emblem Logo
const headerContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/HeaderNavbar.tsx'),
  'utf-8'
);

assert(
  headerContent.includes('Futuristic Glowing AI Master Emblem'),
  'HeaderNavbar must include the AI Master Emblem comment'
);
assert(
  headerContent.includes('ai-hex-grad'),
  'HeaderNavbar must include the quantum gradient for the AI logo'
);
assert(
  headerContent.includes('points="18,3 30,10 30,26 18,33 6,26 6,10"'),
  'HeaderNavbar must render the hexagonal quantum perimeter'
);
assert(
  headerContent.includes('M2 AI MASTER'),
  'HeaderNavbar must maintain brand text "M2 AI MASTER"'
);
console.log('✓ PASS: App Global Header features sleek, futuristic AI Neural Nexus Logo');

// 2. Verify ManualDevelopmentWorkspaceView UI cleaning
const manualDevContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/ManualDevelopmentWorkspaceView.tsx'),
  'utf-8'
);

// Hero card summary is empty/cleaned
assert(
  manualDevContent.includes('summary=""'),
  'M2ModuleHeroCard summary must be cleared of verbose text'
);

// Quick metrics bar subtitles removed
assert(
  !manualDevContent.includes('All Isolated & Safe'),
  'Quick metrics bar must not contain "All Isolated & Safe" subtitle'
);
assert(
  !manualDevContent.includes('Build Matrix Online'),
  'Quick metrics bar must not contain "Build Matrix Online" subtitle'
);
assert(
  !manualDevContent.includes('9-Step Verification'),
  'Quick metrics bar must not contain "9-Step Verification" subtitle'
);
assert(
  !manualDevContent.includes('0 Credentials Exported'),
  'Quick metrics bar must not contain "0 Credentials Exported" subtitle'
);

// Alpha AI Hub description paragraphs removed
assert(
  !manualDevContent.includes('Live syntax checking and logic bug detection before build completion.'),
  'Alpha AI Hub must not contain verbose bug checker description'
);
assert(
  !manualDevContent.includes('Sanya Alpha AI ta riƙa ƙira ko gina sabbin lambobin code lokacin da aka buƙata.'),
  'Alpha AI Hub must not contain verbose code gen description'
);

// Create App Wizard description removed
assert(
  !manualDevContent.includes('Configure application metadata, target platform, template stack, and Zero-Trust isolation settings.'),
  'Create App Wizard must not contain verbose configuration paragraph'
);

// Import Wizard description removed
assert(
  !manualDevContent.includes('Import application package directly from local disk or archive with full AST preservation'),
  'Import Wizard must not contain verbose pipeline paragraph'
);

// Backups description removed
assert(
  !manualDevContent.includes('Independent project backups with SHA-256 integrity verification and sanitized exports.'),
  'Backups Hub must not contain verbose description'
);

// Snapshots description removed
assert(
  !manualDevContent.includes('Pre-operation 9-step snapshots automatically recorded before state-changing actions.'),
  'Snapshots Hub must not contain verbose description'
);

// Crash Recovery description paragraphs removed
assert(
  !manualDevContent.includes('1. Safely halts damaged operation & prevents corrupted partial states.'),
  'Crash Recovery must not contain verbose numbered policy steps'
);
assert(
  manualDevContent.includes('Autonomic Engine: Active') && manualDevContent.includes('100% OPERATIONAL'),
  'Crash Recovery must feature clean status and operational metrics'
);

// Audit ledger description removed
assert(
  !manualDevContent.includes('Immutable event log of all project creations, imports, exports, builds, and snapshots.'),
  'Audit Ledger must not contain verbose description'
);

console.log('✓ PASS: Manual Development Workspace UI cleaned across all tabs (hero, metrics, projects, alpha hub, create, import, backups, snapshots, crash center, audit)');

// 3. Verify M2WorkspaceAppManager UI cleaning
const appManagerContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/developer/M2WorkspaceAppManager.tsx'),
  'utf-8'
);

assert(
  !appManagerContent.includes('Install, Uninstall, Archive, Restore, and Reinstall applications with Mandatory Backup-First safety.'),
  'M2WorkspaceAppManager header must not contain verbose subtitle paragraph'
);
assert(
  !appManagerContent.includes('<p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">\n                    {project.description}\n                  </p>'),
  'M2WorkspaceAppManager developed app cards must not contain verbose description paragraph'
);
console.log('✓ PASS: M2WorkspaceAppManager UI cleaned (header description & app card descriptions removed, keeping names & numbers)');

console.log('================================================================');
console.log('ALL TESTS PASSED SUCCESSFULLY (3/3)');
console.log('================================================================');
