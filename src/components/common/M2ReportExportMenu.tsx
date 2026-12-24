import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileCode, FileSpreadsheet, Printer } from 'lucide-react';
import { useM2Language } from '../../hooks/useM2Language';
import { BACK_PRIORITY, useM2BackLayer } from '../../hooks/useM2BackHandler';
import { M2ExportReportPayload, m2ReportExportService } from '../../services/m2ReportExportService';
import { m2UiSoundService } from '../../services/m2UiSoundService';

interface M2ReportExportMenuProps {
  getPayload: () => M2ExportReportPayload;
  filenameBase?: string;
  onExported?: (message: string) => void;
  buttonClassName?: string;
  menuClassName?: string;
}

export const M2ReportExportMenu: React.FC<M2ReportExportMenuProps> = ({
  getPayload,
  filenameBase = 'm2-report',
  onExported,
  buttonClassName,
  menuClassName,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useM2Language();

  useM2BackLayer(isOpen, {
    id: `report-export-menu-${filenameBase}`,
    priority: BACK_PRIORITY.DRAWER,
    label: t('export.button'),
    handler: () => {
      setIsOpen(false);
      return true;
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const handleAction = (kind: 'csv' | 'json' | 'pdf') => {
    m2UiSoundService.playClick(true);
    const payload = getPayload();
    setIsOpen(false);
    if (kind === 'csv') {
      m2ReportExportService.exportCsv(payload, filenameBase);
      onExported?.(t('export.doneCsv'));
    } else if (kind === 'json') {
      m2ReportExportService.exportJson(payload, filenameBase);
      onExported?.(t('export.doneJson'));
    } else {
      m2ReportExportService.exportPrintablePdf(payload);
      onExported?.(t('export.donePdf'));
    }
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        data-testid={`btn-export-report-${filenameBase}`}
        onClick={() => {
          m2UiSoundService.playClick(true);
          setIsOpen((prev) => !prev);
        }}
        className={
          buttonClassName ||
          'px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95'
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{t('export.button')}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          className={
            menuClassName ||
            'absolute right-0 mt-1.5 w-52 rounded-xl border border-amber-500/35 bg-[#120c06]/95 backdrop-blur-xl p-1.5 shadow-2xl z-50 space-y-1 text-xs font-mono text-amber-100'
          }
        >
          <button
            type="button"
            onClick={() => handleAction('csv')}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{t('export.csv')}</span>
          </button>
          <button
            type="button"
            onClick={() => handleAction('json')}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <FileCode className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t('export.json')}</span>
          </button>
          <button
            type="button"
            onClick={() => handleAction('pdf')}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{t('export.pdf')}</span>
          </button>
        </div>
      )}
    </div>
  );
};
