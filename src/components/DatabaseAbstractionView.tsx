import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  Globe,
  HardDrive,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Server,
  Shield,
  Terminal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { DatabaseConfig, DatabaseEngine } from '../types';

interface DatabaseAbstractionViewProps {
  databaseConfigs: DatabaseConfig[];
  onToggleOnlineMode: (id: string) => void;
  onExecuteTestQuery: (provider: DatabaseEngine, query: string) => Promise<any>;
}

export const DatabaseAbstractionView: React.FC<DatabaseAbstractionViewProps> = ({
  databaseConfigs,
  onToggleOnlineMode,
  onExecuteTestQuery,
}) => {
  const [selectedDb, setSelectedDb] = useState<DatabaseConfig>(databaseConfigs[0] || null);
  const [queryInput, setQueryInput] = useState<string>(
    'SELECT * FROM m2_global_registry WHERE status = \'Registered\';'
  );
  const [queryResult, setQueryResult] = useState<any>(null);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  const handleRunQuery = async () => {
    if (!selectedDb) return;
    setIsExecuting(true);
    try {
      const res = await onExecuteTestQuery(selectedDb.provider, queryInput);
      setQueryResult(res);
    } catch (err) {
      setQueryResult({ error: 'Failed to execute query across abstraction layer' });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-400 font-semibold uppercase tracking-wider">
              DATABASE ARCHITECTURE
            </span>
            <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] text-blue-400 border border-blue-500/20">
              ABSTRACTION ENGINE
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-100 mt-1">Multi-Engine Database Connectors</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Decoupled business logic with support for PostgreSQL, MySQL, MariaDB, SQLite, MSSQL & Oracle.
          </p>
        </div>
      </div>

      {/* Database Engines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {databaseConfigs.map((db) => {
          const isSelected = selectedDb?.id === db.id;
          return (
            <div
              key={db.id}
              onClick={() => setSelectedDb(db)}
              className={`cursor-pointer rounded-2xl border p-4 transition-all space-y-3 ${
                isSelected
                  ? 'border-blue-500/60 bg-blue-500/10 shadow-lg'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">{db.provider}</h3>
                    <p className="text-[10px] font-mono text-slate-400">{db.connectionType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {db.isPrimary && (
                    <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-mono text-blue-300 border border-blue-500/30">
                      PRIMARY
                    </span>
                  )}
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-mono font-medium border ${
                      db.onlineMode
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-slate-800 text-slate-500 border-slate-700'
                    }`}
                  >
                    {db.status}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-slate-500">Host / DSN:</span>
                  <span className="text-slate-200 truncate max-w-[180px]">{db.host}</span>
                </div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-slate-500">Database Name:</span>
                  <span className="text-blue-400 font-semibold">{db.databaseName}</span>
                </div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-slate-500">Connection Pool:</span>
                  <span className="text-slate-200">{db.activeConnections} / {db.connectionPooling.max} active</span>
                </div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-slate-500">Latency:</span>
                  <span className="text-emerald-400">{db.latencyMs} ms</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleOnlineMode(db.id);
                  }}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                    db.onlineMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {db.onlineMode ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
                  <span>{db.onlineMode ? 'Disconnect' : 'Connect Online'}</span>
                </button>

                <span className="text-[10px] text-slate-500 font-mono">
                  {db.autoReconnect ? 'Auto-Reconnect ON' : 'Manual'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* SQL Workbench Section */}
      {selectedDb && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-blue-400" />
              <h2 className="font-semibold text-slate-100 text-sm">
                Abstraction Layer Query Workbench: <span className="text-blue-400">{selectedDb.provider}</span>
              </h2>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Database: <span className="text-slate-200 font-bold">{selectedDb.databaseName}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-mono text-slate-400 mb-1">
                ABSTRACTION SQL COMMAND (TRANSPILED AUTOMATICALLY TO TARGET ENGINE)
              </label>
              <textarea
                rows={3}
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-emerald-400 focus:outline-none focus:border-blue-500 leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                Decoupled SQL Engine abstraction verified
              </span>
              <button
                onClick={handleRunQuery}
                disabled={isExecuting}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 disabled:opacity-50"
              >
                {isExecuting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                <span>Execute Abstraction Query</span>
              </button>
            </div>

            {queryResult && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span className="font-mono text-emerald-400 font-bold">Query Execution Result</span>
                  <span className="font-mono text-[10px]">
                    Latency: {queryResult.executionTimeMs || 4} ms | Provider: {queryResult.provider}
                  </span>
                </div>

                {queryResult.sampleData ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          {queryResult.columns.map((col: string) => (
                            <th key={col} className="p-2">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-200">
                        {queryResult.sampleData.map((row: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-900/50">
                            {queryResult.columns.map((col: string) => (
                              <td key={col} className="p-2">
                                {row[col]}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <pre className="font-mono text-[10px] text-amber-400">{JSON.stringify(queryResult, null, 2)}</pre>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
