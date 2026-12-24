// src/services/m2ReportExportService.ts
// Smart Multi-Format Report Export Engine (Excel CSV, Structured JSON, Printable PDF)

export interface M2ExportReportPayload {
  title: string;
  generatedAt: string;
  summary: Record<string, string | number | boolean>;
  rows: Array<Record<string, string | number | boolean>>;
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const m2ReportExportService = {
  exportCsv(payload: M2ExportReportPayload, filenameBase = 'm2-report'): void {
    const lines: string[] = [];
    lines.push(`# ${escapeCsvCell(payload.title)}`);
    lines.push(`# Generated At,${escapeCsvCell(payload.generatedAt)}`);
    Object.entries(payload.summary).forEach(([k, v]) => {
      lines.push(`${escapeCsvCell(k)},${escapeCsvCell(v)}`);
    });
    lines.push('');

    if (payload.rows.length > 0) {
      const headers = Array.from(
        new Set(payload.rows.flatMap((row) => Object.keys(row)))
      );
      lines.push(headers.map(escapeCsvCell).join(','));
      payload.rows.forEach((row) => {
        lines.push(headers.map((h) => escapeCsvCell(row[h])).join(','));
      });
    }

    const csvContent = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, `${filenameBase}-${Date.now()}.csv`);
  },

  exportJson(payload: M2ExportReportPayload, filenameBase = 'm2-report'): void {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    triggerBlobDownload(blob, `${filenameBase}-${Date.now()}.json`);
  },

  exportPrintablePdf(payload: M2ExportReportPayload): void {
    if (typeof document === 'undefined') return;

    const headers =
      payload.rows.length > 0
        ? Array.from(new Set(payload.rows.flatMap((row) => Object.keys(row))))
        : [];

    const summaryHtml = Object.entries(payload.summary)
      .map(
        ([k, v]) =>
          `<div class="stat"><div class="stat-k">${escapeHtml(k)}</div><div class="stat-v">${escapeHtml(v)}</div></div>`
      )
      .join('');

    const tableHead = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
    const tableBody = payload.rows
      .map(
        (row) =>
          `<tr>${headers.map((h) => `<td>${escapeHtml(row[h])}</td>`).join('')}</tr>`
      )
      .join('');

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(payload.title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #111827; margin: 28px; }
    h1 { font-size: 20px; margin: 0 0 4px 0; color: #0f172a; }
    .meta { font-size: 12px; color: #475569; margin-bottom: 18px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 20px; }
    .stat { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; background: #f8fafc; }
    .stat-k { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; }
    .stat-v { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; text-align: left; }
    th { background: #0f172a; color: #f8fafc; font-weight: 700; }
    tr:nth-child(even) td { background: #f8fafc; }
    @media print { body { margin: 12px; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(payload.title)}</h1>
  <div class="meta">Generated: ${escapeHtml(payload.generatedAt)}</div>
  <div class="stats">${summaryHtml}</div>
  ${
    headers.length > 0
      ? `<table><thead><tr>${tableHead}</tr></thead><tbody>${tableBody}</tbody></table>`
      : ''
  }
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    iframe.srcdoc = html;

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {}
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    };

    document.body.appendChild(iframe);
  },
};
