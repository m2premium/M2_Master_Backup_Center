import React, { useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  FolderTree,
  GitFork,
  History,
  Layers,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ComponentLevel, ComponentStatus, HierarchyNode } from '../types';

interface HierarchyTreeViewProps {
  rootNode: HierarchyNode;
}

export const HierarchyTreeView: React.FC<HierarchyTreeViewProps> = ({ rootNode }) => {
  const [selectedNode, setSelectedNode] = useState<HierarchyNode>(rootNode);
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getLevelColor = (level: ComponentLevel) => {
    switch (level) {
      case 'Platform':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
      case 'Application':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'Module':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
      case 'Sub-Module':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'Feature':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Function':
        return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
      default:
        return 'text-slate-400 bg-slate-800 border-slate-700';
    }
  };

  const renderNodeTree = (node: HierarchyNode, depth: number = 0) => {
    const isCollapsed = collapsedNodes[node.id];
    const isSelected = selectedNode.id === node.id;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className="space-y-1">
        <div
          onClick={() => setSelectedNode(node)}
          style={{ paddingLeft: `${depth * 1.25 + 0.5}rem` }}
          className={`group flex items-center justify-between rounded-lg p-2.5 transition-all cursor-pointer border ${
            isSelected
              ? 'border-blue-500/60 bg-blue-500/15 shadow-md'
              : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {hasChildren ? (
              <button
                onClick={(e) => toggleCollapse(node.id, e)}
                className="rounded p-0.5 text-slate-400 hover:text-white"
              >
                {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            ) : (
              <span className="w-4 h-4 shrink-0" />
            )}

            <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${getLevelColor(node.level)}`}>
              {node.level}
            </span>

            <span className="font-semibold text-slate-100 text-xs truncate">{node.name}</span>
            <span className="font-mono text-[10px] text-blue-400 shrink-0">({node.id})</span>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono">
            <span className="text-slate-400">V{node.version}</span>
            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-emerald-400 border border-emerald-500/20">
              {node.status}
            </span>
          </div>
        </div>

        {hasChildren && !isCollapsed && (
          <div className="space-y-1">
            {node.children!.map((child) => renderNodeTree(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold uppercase tracking-wider">
              COMPONENT HIERARCHY ENGINE
            </span>
            <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] text-blue-400 border border-blue-500/20">
              6 STRICT LEVELS
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-100 mt-1">Global Component Hierarchy Visualizer</h1>
        </div>
      </div>

      {/* Main Grid: Tree View + Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Tree */}
        <div className="lg:col-span-2 space-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs">
            <span className="font-bold text-slate-300 uppercase tracking-wider">Hierarchy Tree Structure</span>
            <span className="font-mono text-slate-500">Click node to inspect metadata</span>
          </div>

          <div className="space-y-1 overflow-x-auto">{renderNodeTree(rootNode)}</div>
        </div>

        {/* Right 1 Col: Node Inspector Panel */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Node Inspector</span>
              <span className={`font-mono text-[10px] px-2 py-0.5 rounded border ${getLevelColor(selectedNode.level)}`}>
                {selectedNode.level}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] font-mono">PERMANENT ID & NAME</span>
                <div className="font-bold text-slate-100 text-sm mt-0.5">{selectedNode.name}</div>
                <div className="font-mono text-blue-400 text-xs mt-0.5">{selectedNode.id}</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-500 block text-[9px] font-mono">PARENT ID</span>
                  <span className="font-mono text-slate-200">{selectedNode.parentId || 'ROOT (NONE)'}</span>
                </div>
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-500 block text-[9px] font-mono">VERSION</span>
                  <span className="font-mono text-slate-200">V{selectedNode.version}</span>
                </div>
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-500 block text-[9px] font-mono">REGISTRY ENTRY</span>
                  <span className="font-mono text-blue-400">{selectedNode.registryEntry}</span>
                </div>
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-500 block text-[9px] font-mono">OWNER</span>
                  <span className="font-semibold text-slate-200">{selectedNode.owner}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] font-mono">UPDATE HISTORY</span>
                {selectedNode.updateHistory && selectedNode.updateHistory.length > 0 ? (
                  <div className="mt-1 space-y-1.5">
                    {selectedNode.updateHistory.map((h, i) => (
                      <div key={i} className="rounded bg-slate-950 p-2 border border-slate-800 text-[11px]">
                        <div className="flex justify-between font-mono text-[10px] text-blue-400">
                          <span>V{h.version}</span>
                          <span className="text-slate-500">{h.timestamp}</span>
                        </div>
                        <p className="text-slate-300 mt-0.5">{h.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-[11px] mt-1">No custom update history recorded</p>
                )}
              </div>

              <div>
                <span className="text-slate-500 text-[10px] font-mono">DEPENDENCY LIST</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selectedNode.dependencies && selectedNode.dependencies.length > 0 ? (
                    selectedNode.dependencies.map((dep) => (
                      <span key={dep} className="rounded bg-slate-950 px-2 py-1 font-mono text-[10px] text-slate-300 border border-slate-800">
                        {dep}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 text-[11px]">Zero external dependencies</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
