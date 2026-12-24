// src/components/crashed-centre/CrashedDeviceRepairSentinelSection.tsx
// M2 Device Repair Heavy Module Isolation & Peripheral Transport Sentinel

import React, { useState } from 'react';
import {
  Cpu,
  Radio,
  Usb,
  ShieldCheck,
  RotateCcw,
  Zap,
  Activity,
  AlertTriangle,
  Layers,
  Server,
  LifeBuoy,
} from 'lucide-react';
import { m2CrashedCentreService } from '../../services/m2CrashedCentreService';

export const CrashedDeviceRepairSentinelSection: React.FC = () => {
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);
  const [usbIsolated, setUsbIsolated] = useState(true);
  const [btIsolated, setBtIsolated] = useState(true);
  const [firmwareSandboxed, setFirmwareSandboxed] = useState(true);

  const handleSimulateUsbFault = () => {
    setActiveSimulation('USB');
    m2CrashedCentreService.simulateFault({
      componentId: 'M2-DEVICE-REPAIR',
      componentName: 'M2 Device Repair - WebUSB Hardware Controller',
      componentType: 'MODULE',
      parentModule: 'M2 Device Repair',
      severity: 'HIGH',
      failureCategory: 'HEAVY_MODULE_CRASH',
      customMessage: 'Simulated USB Pipe Stall 0x1F during bulk binary transfer.',
    });
    setTimeout(() => setActiveSimulation(null), 1000);
  };

  const handleSimulateBtFault = () => {
    setActiveSimulation('BT');
    m2CrashedCentreService.simulateFault({
      componentId: 'M2-DEVICE-REPAIR-BT',
      componentName: 'M2 Device Repair - WebBluetooth GATT Broker',
      componentType: 'SERVICE',
      parentModule: 'M2 Device Repair',
      severity: 'MEDIUM',
      failureCategory: 'HARDWARE_DISCONNECT',
      customMessage: 'Simulated GATT disconnection 0x180A during firmware flashing.',
    });
    setTimeout(() => setActiveSimulation(null), 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-500/40 flex items-start gap-3.5 text-blue-200">
        <div className="p-2 rounded-lg bg-blue-500/20 text-blue-300 shrink-0">
          <Cpu className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-blue-100">
            Special Case: M2 Device Repair Heavy Module Protection
          </h3>
          <p className="text-xs text-blue-300/90 leading-relaxed">
            M2 Device Repair handles intensive hardware communications (WebUSB, WebBluetooth, Serial, ADB, Fastboot, firmware flashing).
            All low-level driver pipes are strictly virtualized and isolated. Hardware stalls and unexpected device disconnections
            <strong> never crash or freeze the M2 Core application thread</strong>.
          </p>
        </div>
      </div>

      {/* Subsystem Isolation Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* USB Peripheral Pipeline */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
              <Usb className="w-4 h-4 text-cyan-400" />
              <span>WebUSB Driver Pipe</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              ISOLATED
            </span>
          </div>
          <p className="text-slate-400 text-xs">
            Direct USB transfers run inside an abortable WebWorker pipe with 3000ms transfer watchdog.
          </p>
          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-500">Stall Protection:</span>
            <span className="font-semibold text-slate-200">ACTIVE</span>
          </div>
        </div>

        {/* WebBluetooth GATT Channel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
              <Radio className="w-4 h-4 text-blue-400" />
              <span>WebBluetooth GATT Broker</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              ISOLATED
            </span>
          </div>
          <p className="text-slate-400 text-xs">
            GATT notifications run through non-blocking event buffers to prevent UI thread lockup.
          </p>
          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-500">Auto-Fallback:</span>
            <span className="font-semibold text-slate-200">SIMULATED GATT</span>
          </div>
        </div>

        {/* Firmware Flasher Sandbox */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Firmware & Flashing Tools</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              SANDBOXED
            </span>
          </div>
          <p className="text-slate-400 text-xs">
            Binary chunking, sparse image unpacking, and checksum verification are memory-capped at 128MB.
          </p>
          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-500">Memory Cap:</span>
            <span className="font-semibold text-slate-200">128MB GUARD</span>
          </div>
        </div>
      </div>

      {/* Interactive Isolation Test Harness */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
        <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Test Heavy Module Containment
        </h4>
        <p className="text-xs text-slate-400">
          Trigger controlled hardware faults to verify that M2 Device Repair captures exceptions without crashing M2 Dashboard.
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleSimulateUsbFault}
            disabled={activeSimulation === 'USB'}
            className="px-4 py-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Usb className="w-4 h-4" />
            {activeSimulation === 'USB' ? 'Injecting USB Fault...' : 'Simulate USB Pipe Stall'}
          </button>

          <button
            onClick={handleSimulateBtFault}
            disabled={activeSimulation === 'BT'}
            className="px-4 py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Radio className="w-4 h-4" />
            {activeSimulation === 'BT' ? 'Injecting Bluetooth Fault...' : 'Simulate GATT Disconnect'}
          </button>
        </div>
      </div>
    </div>
  );
};
