import fs from 'fs';
import path from 'path';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
  console.log(`✓ PASS: ${msg}`);
}

console.log('--- Running M2 Footer Red Theme & Ultra-Visible Pulsing Nodes Verification ---');

// 1. EnterpriseStatusBar (Footer)
const statusPath = path.resolve(process.cwd(), 'src/components/EnterpriseStatusBar.tsx');
const statusContent = fs.readFileSync(statusPath, 'utf-8');

assert(statusContent.includes('bg-gradient-to-r from-rose-950/95 via-red-950/90 to-rose-950/95'), 'Footer container red gradient');
assert(statusContent.includes('border-t-2 border-rose-500/80'), 'Footer border red');
assert(statusContent.includes('text-rose-100'), 'Footer text rose');
assert(statusContent.includes('shadow-[0_-4px_24px_rgba(244,63,94,0.35)]'), 'Footer red shadow');
assert(statusContent.includes('animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-95'), 'Kernel pulsing node visible');
assert(statusContent.includes('shadow-[0_0_14px_rgba(52,211,153,1)]'), 'Kernel pulsing glow');

// 2. M2GlobalModuleHeader
const navHeaderPath = path.resolve(process.cwd(), 'src/components/navigation/M2GlobalModuleHeader.tsx');
const navHeaderContent = fs.readFileSync(navHeaderPath, 'utf-8');
assert(navHeaderContent.includes('animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-95'), 'Module header pulsing node');
assert(navHeaderContent.includes('shadow-[0_0_14px_rgba(244,63,94,1)] ring-2 ring-rose-300/80'), 'Module header pulsing glow');

// 3. HeaderNavbar
const headerPath = path.resolve(process.cwd(), 'src/components/HeaderNavbar.tsx');
const headerContent = fs.readFileSync(headerPath, 'utf-8');
assert(headerContent.includes('animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-95'), 'HeaderNavbar pulsing node');

// 4. EnterpriseAccordionNav
const navPath = path.resolve(process.cwd(), 'src/components/EnterpriseAccordionNav.tsx');
const navContent = fs.readFileSync(navPath, 'utf-8');
assert(navContent.includes('animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-95'), 'Hover card pulsing node');

console.log('All Footer Red Theme & Pulsing Node tests passed successfully.');
