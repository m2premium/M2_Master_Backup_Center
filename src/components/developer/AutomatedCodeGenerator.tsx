// src/components/developer/AutomatedCodeGenerator.tsx
import React, { useState } from 'react';
import {
  Sparkles,
  Code2,
  Copy,
  Check,
  FilePlus,
  ArrowRight,
  Layers,
  Cpu,
  RefreshCw,
  Terminal,
  Shield,
  FileCode,
  Sliders,
  CheckCircle2,
  Download
} from 'lucide-react';
import {
  m2AlphaCodeAssistant,
  AlphaCodeGenRequest,
  AlphaCodeGenResult
} from '../../services/m2AlphaCodeAssistantService';
import { DevProjectFile } from '../../types';

interface AutomatedCodeGeneratorProps {
  onInsertCode: (codeSnippet: string) => void;
  onReplaceFile: (newContent: string) => void;
  onCreateNewFile: (fileName: string, content: string) => void;
  activeFileName?: string;
}

export const AutomatedCodeGenerator: React.FC<AutomatedCodeGeneratorProps> = ({
  onInsertCode,
  onReplaceFile,
  onCreateNewFile,
  activeFileName = 'App.tsx'
}) => {
  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState<'component' | 'api' | 'types' | 'test' | 'utility' | 'zero-trust'>('component');
  const [targetFramework, setTargetFramework] = useState<
    'React 19 + TypeScript' | 'Node.js Express' | 'Zod / Schema' | 'Vitest Unit Test'
  >('React 19 + TypeScript');
  const [language, setLanguage] = useState<'en-US' | 'ha-NG'>('en-US');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<AlphaCodeGenResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Quick prompt presets (English & Hausa)
  const PRESET_PROMPTS = [
    {
      title: 'React 19 Dashboard Card',
      prompt: 'Create a modern Glassmorphism React 19 analytics dashboard card with live metric updates, Lucide icons, and Tailwind v4.',
      cat: 'component' as const,
      framework: 'React 19 + TypeScript' as const
    },
    {
      title: 'Hausa: Gina Tsarin Kudi (Trading Widget)',
      prompt: 'Gina min sabon React component mai nuna farashin crypto da kudin kasuwa tare da maɓallan saye da sayarwa.',
      cat: 'component' as const,
      framework: 'React 19 + TypeScript' as const
    },
    {
      title: 'Zero-Trust Express Auth Route',
      prompt: 'Generate an Express router with Zero-Trust Bearer JWT token verification, role checking, and Zod input validation.',
      cat: 'api' as const,
      framework: 'Node.js Express' as const
    },
    {
      title: 'Zod Data Schema Contract',
      prompt: 'Create a comprehensive Zod validation schema for user registration with strong password rules and sanitize middleware.',
      cat: 'types' as const,
      framework: 'Zod / Schema' as const
    },
    {
      title: 'Vitest Automated Unit Test',
      prompt: 'Generate a Vitest test suite with mocking for async fetch API and state assertion.',
      cat: 'test' as const,
      framework: 'Vitest Unit Test' as const
    }
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setActionNotice(
      language === 'ha-NG'
        ? 'Alpha AI tana ƙira da gina sabbin lambobin code...'
        : 'Alpha AI is generating production code with architectural rigor...'
    );

    try {
      const request: AlphaCodeGenRequest = {
        prompt: prompt.trim(),
        category,
        targetFramework,
        language
      };

      const result = await m2AlphaCodeAssistant.generateCode(request);
      setGeneratedResult(result);
      setActionNotice(
        language === 'ha-NG'
          ? 'An kammala gina lambobin code cikin nasara!'
          : 'Code generation completed successfully!'
      );
      m2AlphaCodeAssistant.speak(
        language === 'ha-NG' ? result.explanationHausa : result.explanation,
        language
      );
    } catch (err: any) {
      setActionNotice(`Generation error: ${err.message}`);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleCopyCode = () => {
    if (!generatedResult) return;
    navigator.clipboard.writeText(generatedResult.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-slate-950 text-slate-100 p-6 space-y-6 overflow-y-auto">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              Automated Code Generator
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              ALPHA AI ENGINE (GEMINI POWERED)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Command Alpha AI in English or Hausa to generate complete production React 19 components, Express APIs, Zod contracts, and Zero-Trust utilities on demand.
          </p>
        </div>

        {/* Language selector */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage(language === 'en-US' ? 'ha-NG' : 'en-US')}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span>🌐</span>
            <span>{language === 'ha-NG' ? 'Hausa (ha-NG)' : 'English (en-US)'}</span>
          </button>
        </div>
      </div>

      {/* Preset Suggestions */}
      <div>
        <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 font-bold flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-cyan-400" /> Quick Generator Presets
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_PROMPTS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(preset.prompt);
                setCategory(preset.cat);
                setTargetFramework(preset.framework);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 text-xs font-mono transition-all text-left cursor-pointer hover:bg-slate-800/80"
            >
              <span className="text-cyan-400 font-bold mr-1.5">•</span>
              {preset.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Generator Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        {/* Controls Bar: Category & Framework */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">
              Code Architecture Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="component">React 19 UI Component</option>
              <option value="api">Backend Express API Route</option>
              <option value="types">TypeScript Interface & Zod Schema</option>
              <option value="test">Vitest Unit Test Suite</option>
              <option value="zero-trust">Zero-Trust Cryptographic Engine</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">
              Target Framework & Stack
            </label>
            <select
              value={targetFramework}
              onChange={(e) => setTargetFramework(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="React 19 + TypeScript">React 19 + TypeScript + Tailwind</option>
              <option value="Node.js Express">Node.js Express 5.0 (CJS/ESM)</option>
              <option value="Zod / Schema">Zod 3.23 + Type Contracts</option>
              <option value="Vitest Unit Test">Vitest / Testing Library</option>
            </select>
          </div>
        </div>

        {/* Prompt Textarea */}
        <div>
          <label className="text-xs font-bold text-slate-300 block mb-1.5 flex items-center justify-between">
            <span>Alpha AI Code Prompt (English or Hausa)</span>
            <span className="text-[10px] text-slate-500 font-mono">
              e.g. "Gina min React component na Dashboard mai kariya"
            </span>
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder={
              language === 'ha-NG'
                ? 'Misali: Sanya Alpha AI ta gina sabon React component mai nuna alkaluma da maɓallan sarrafawa...'
                : 'Describe what you want Alpha AI to generate (e.g., Create a responsive UserProfile modal with form validation and Zero-Trust hash verification)...'
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
          />
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-cyan-400 font-mono">
            {actionNotice || 'Ready for generation command'}
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-all cursor-pointer disabled:opacity-40"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating
              ? language === 'ha-NG'
                ? 'Ana gina code...'
                : 'Generating Code...'
              : language === 'ha-NG'
              ? 'Gina Lambobin Code'
              : 'Generate Code with Alpha AI'}
          </button>
        </div>
      </div>

      {/* Generated Code Preview Stage */}
      {generatedResult && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold text-white">
                Suggested File: {generatedResult.suggestedFileName}
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                ZERO-TRUST VERIFIED
              </span>
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <button
                onClick={() => {
                  onInsertCode(generatedResult.code);
                  setActionNotice(`Inserted into ${activeFileName}`);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="Append to active editor file"
              >
                Insert into {activeFileName}
              </button>

              <button
                onClick={() => {
                  onReplaceFile(generatedResult.code);
                  setActionNotice(`Replaced contents of ${activeFileName}`);
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-indigo-900/80"
                title="Replace active file with generated code"
              >
                Replace Active File
              </button>

              <button
                onClick={() => {
                  onCreateNewFile(generatedResult.suggestedFileName, generatedResult.code);
                  setActionNotice(`Created ${generatedResult.suggestedFileName}`);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <FilePlus className="w-3.5 h-3.5" /> Save as New File
              </button>
            </div>
          </div>

          {/* Explanation Banner */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-300 space-y-1">
            <div className="text-cyan-300 font-bold font-mono">
              Architectural Explanation:
            </div>
            <div>{language === 'ha-NG' ? generatedResult.explanationHausa : generatedResult.explanation}</div>
            {generatedResult.dependencies.length > 0 && (
              <div className="text-[10px] text-slate-500 font-mono pt-1">
                Dependencies: {generatedResult.dependencies.join(', ')}
              </div>
            )}
          </div>

          {/* Code Viewer */}
          <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed max-h-96">
              <code>{generatedResult.code}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
