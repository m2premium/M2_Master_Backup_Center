import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Cpu,
  Filter,
  Radio,
  RefreshCw,
  Search,
  Signal,
  Sliders,
  Sparkles,
  Zap,
  Layers,
} from 'lucide-react';
import { FrequencyChannel } from '../../types/setlite';

interface SetliteFrequencyViewProps {
  frequencies: FrequencyChannel[];
  onRefreshFrequencies?: () => void;
}

export const SetliteFrequencyView: React.FC<SetliteFrequencyViewProps> = ({
  frequencies,
  onRefreshFrequencies,
}) => {
  const [selectedFreq, setSelectedFreq] = useState<FrequencyChannel>(frequencies[0]);
  const [filterConstellation, setFilterConstellation] = useState<string>('ALL');
  const [waterfallBars, setWaterfallBars] = useState<number[]>([]);

  // Simulate dynamic RF spectrum fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setWaterfallBars(
        Array.from({ length: 32 }, () => Math.floor(20 + Math.random() * 40))
      );
    }, 800);
    return () => clearInterval(interval);
  }, []);

  const constellations = ['ALL', 'GPS', 'Galileo', 'GLONASS', 'BeiDou', 'Starlink'];

  const filteredList = frequencies.filter((f) => {
    if (filterConstellation === 'ALL') return true;
    return f.constellation.toLowerCase().includes(filterConstellation.toLowerCase());
  });

  return (
    <div id="setlite-frequency-view" className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-100">RF Satellite Frequency Spectrum & Telemetry</h3>
              <span className="px-2 py-0.5 rounded text-xs font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                1176.45 MHz – 14.5 GHz
              </span>
            </div>
            <p className="text-xs text-slate-400">Carrier-to-noise ratio, Doppler shift tracking & multi-band demodulator</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Constellation Filter Pills */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            {constellations.map((c) => (
              <button
                key={c}
                onClick={() => setFilterConstellation(c)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  filterConstellation === c
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {onRefreshFrequencies && (
            <button
              onClick={onRefreshFrequencies}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
              title="Rescan Frequency Bands"
            >
              <RefreshCw className="w-4 h-4 text-cyan-400" />
            </button>
          )}
        </div>
      </div>

      {/* Live Waterfall & Spectrum Analyzer Canvas Simulation */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800/80">
          <span className="flex items-center gap-1.5 font-medium text-slate-300">
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            Real-Time RF Waterfall Spectrogram (L1 / L2 / L5 / Ku-Band)
          </span>
          <span className="font-mono text-[11px] text-emerald-400">8 Channels Synced • 0.00% BER</span>
        </div>

        {/* Dynamic Spectrum Waveform Bars */}
        <div className="h-28 flex items-end justify-between gap-1 px-2 pt-4 bg-gradient-to-b from-slate-900/30 to-slate-950/80 rounded-lg border border-slate-800/50">
          {waterfallBars.map((val, idx) => {
            const isPeak = idx === 6 || idx === 14 || idx === 22 || idx === 28;
            const barHeight = isPeak ? Math.max(val + 35, 85) : val;
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div
                  className={`w-full rounded-t transition-all duration-300 ${
                    isPeak
                      ? 'bg-gradient-to-t from-cyan-500 via-indigo-400 to-emerald-300 shadow-lg shadow-cyan-500/20'
                      : 'bg-slate-800 group-hover:bg-slate-700'
                  }`}
                  style={{ height: `${barHeight}%` }}
                />
                {idx % 4 === 0 && (
                  <span className="text-[9px] font-mono text-slate-500">
                    {idx === 0 ? '1176M' : idx === 8 ? '1227M' : idx === 16 ? '1575M' : '12.4G'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Frequency Channel Matrix & Detailed Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Frequency List */}
        <div className="lg:col-span-2 space-y-2">
          <div className="text-xs font-semibold text-slate-300">Monitored Carrier Frequencies</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredList.map((freq) => (
              <div
                key={freq.id}
                onClick={() => setSelectedFreq(freq)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedFreq.id === freq.id
                    ? 'bg-indigo-500/10 border-indigo-500/40 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-200">{freq.bandName}</span>
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {freq.lockStatus}
                  </span>
                </div>

                <div className="text-sm font-mono font-bold text-cyan-300">
                  {freq.centerFrequencyMhz >= 10000
                    ? `${(freq.centerFrequencyMhz / 1000).toFixed(3)} GHz`
                    : `${freq.centerFrequencyMhz.toFixed(2)} MHz`}
                </div>

                <div className="mt-2 text-xs flex items-center justify-between text-slate-400">
                  <span>SNR: <strong className="text-emerald-400 font-mono">{freq.snrDbHz} dB-Hz</strong></span>
                  <span>Doppler: <strong className="text-slate-300 font-mono">{freq.dopplerShiftHz > 0 ? '+' : ''}{freq.dopplerShiftHz} Hz</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Frequency Inspector Detail */}
        <div className="bg-slate-950/80 border border-indigo-500/30 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-semibold text-slate-200 text-xs">Carrier Diagnostics</span>
            <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 rounded bg-indigo-500/20">
              {selectedFreq.id}
            </span>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-100">{selectedFreq.bandName}</h4>
            <p className="text-xs text-slate-400 mt-1">{selectedFreq.description}</p>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500">Center Frequency:</span>
              <span className="text-cyan-300 font-bold">{selectedFreq.centerFrequencyMhz} MHz</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500">Bandwidth:</span>
              <span className="text-slate-300">{selectedFreq.bandwidthMhz} MHz</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500">Modulation:</span>
              <span className="text-slate-300">{selectedFreq.modulation}</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500">Carrier / Noise (C/N0):</span>
              <span className="text-emerald-400 font-bold">{selectedFreq.carrierToNoiseRatio} dB-Hz</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-500">Received Power:</span>
              <span className="text-amber-300">{selectedFreq.powerLevelDbm} dBm</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
