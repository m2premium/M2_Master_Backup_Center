import fs from 'fs';
import path from 'path';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
  console.log(`✓ PASS: ${msg}`);
}

console.log('--- Running M2 Global Module Header Red Theme & Glassmorphic Hover Verification ---');

// 1. M2GlobalModuleHeader
const headerPath = path.resolve(process.cwd(), 'src/components/navigation/M2GlobalModuleHeader.tsx');
const headerContent = fs.readFileSync(headerPath, 'utf-8');

assert(headerContent.includes('border-2 border-rose-500/80'), 'Module header border red');
assert(headerContent.includes('from-rose-950/95 via-red-950/90 to-rose-950/95'), 'Module header red gradient');
assert(headerContent.includes('bg-rose-600 text-white shadow-[0_0_14px_rgba(244,63,94,0.8)]'), 'Home button active red');
assert(headerContent.includes('animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-95'), 'Active module red pulsing dot');
assert(headerContent.includes('ChevronLeft className="h-4 w-4 shrink-0 text-rose-300"'), 'Back button red');
assert(headerContent.includes('ChevronRight className="h-4 w-4 shrink-0 text-rose-300"'), 'Next button red');

// 2. EnterpriseAccordionNav hover card
const navPath = path.resolve(process.cwd(), 'src/components/EnterpriseAccordionNav.tsx');
const navContent = fs.readFileSync(navPath, 'utf-8');

assert(navContent.includes('if (isActive) return;'), 'Suppresses popup when active');
assert(navContent.includes('if (!hasSummary) return;'), 'Requires summary to trigger popup');
assert(navContent.includes('bg-gradient-to-br from-white/20 via-cyan-950/45 to-blue-950/50'), 'Glassmorphism gradient');
assert(navContent.includes('backdrop-blur-3xl'), 'Glassmorphism backdrop-blur');
assert(navContent.includes('border border-white/40'), 'Glassmorphism border');

// 3. DashboardView Alpha AI sidebar
const dashPath = path.resolve(process.cwd(), 'src/components/DashboardView.tsx');
const dashContent = fs.readFileSync(dashPath, 'utf-8');

assert(dashContent.includes("localStorage.getItem('m2_dashboard_alpha_sidebar_width')"), 'Alpha width persisted in localStorage');
assert(dashContent.includes('data-testid="m2-alpha-resize-handle"'), 'Drag resize handle present');
assert(dashContent.includes('overflow-hidden'), 'Alpha container overflow-hidden');
assert(dashContent.includes('style={{ width: `${alphaSidebarWidth}px` }}'), 'Alpha container width style applied');

console.log('All Global Module Header Red Theme & Glassmorphic Hover tests passed successfully.');
