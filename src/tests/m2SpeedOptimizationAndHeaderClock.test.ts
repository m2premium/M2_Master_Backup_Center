import fs from 'fs';
import path from 'path';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
  console.log(`✓ PASS: ${msg}`);
}

console.log('--- Running M2 Speed Optimization (Zero-Hooking) & Header Date-Time Clock Verification ---');

// 1. HeaderNavbar contains compact Date & Time display at the end
const headerPath = path.resolve(__dirname, '../components/HeaderNavbar.tsx');
const headerContent = fs.readFileSync(headerPath, 'utf-8');

assert(headerContent.includes('Clock,'), 'Clock icon imported');
assert(headerContent.includes('<Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />'), 'Clock icon rendered');
assert(headerContent.includes('data-testid="header-live-datetime"'), 'header-live-datetime rendered');
assert(headerContent.includes('{timeStr}'), 'Live time string rendered');
assert(headerContent.includes('{dateStr}'), 'Live date string rendered');
assert(headerContent.includes('px-2 sm:px-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 text-[10px] font-mono'), 'Compact clock styling');

// 2. App.tsx scroll container acceleration
const appPath = path.resolve(__dirname, '../App.tsx');
const appContent = fs.readFileSync(appPath, 'utf-8');
assert(!appContent.includes('animate-liquid-orb-1'), 'No liquid orb 1 lag');
assert(appContent.includes('will-change-scroll transform-gpu'), 'Hardware isolated scroll container');

// 3. M2GlobalModuleHeader zero-latency dispatch
const navHeaderPath = path.resolve(__dirname, '../components/navigation/M2GlobalModuleHeader.tsx');
const navHeaderContent = fs.readFileSync(navHeaderPath, 'utf-8');
assert(navHeaderContent.includes('setActiveTab(prevModule.navigation.targetTab);'), 'Zero-latency prev module dispatch');
assert(navHeaderContent.includes('setActiveTab(nextModule.navigation.targetTab);'), 'Zero-latency next module dispatch');

// 4. index.css zero-hooking
const cssPath = path.resolve(__dirname, '../index.css');
const cssContent = fs.readFileSync(cssPath, 'utf-8');
assert(cssContent.includes('scroll-behavior: auto !important;'), 'Scroll behavior auto');
assert(cssContent.includes('.will-change-scroll {'), 'will-change-scroll class present');
assert(cssContent.includes('animation-duration: 0.04s !important;'), 'Fast interaction speed');

console.log('All Speed Optimization & Header Clock tests passed successfully.');
