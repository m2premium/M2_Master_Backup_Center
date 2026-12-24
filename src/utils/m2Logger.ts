/**
 * M2-Master Standardized Diagnostic & Logging Engine (CMD-20)
 * 
 * Severity Levels:
 * - INFO / LOG: Normal operational messages (Cyan)
 * - DEBUG: Development diagnostics (Slate/Purple)
 * - WARNING: Recoverable / optional-service problems (Amber)
 * - ERROR: Genuine application failures (Red)
 * - CRITICAL: System-threatening failures (Bold Rose)
 * 
 * Features:
 * - Color-coded console formatting
 * - Controlled deduplication to prevent console spam
 * - Safe metadata serialization (never exposes sensitive tokens or private keys)
 */

export type M2LogLevel = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';

export interface M2LogEntry {
  id: string;
  level: M2LogLevel;
  module: string;
  message: string;
  timestamp: string;
  details?: unknown;
}

class M2LoggerService {
  private deduplicationCache = new Map<string, number>();
  private readonly deduplicationWindowMs = 15000; // 15 seconds debounce for identical messages

  private isDuplicate(key: string): boolean {
    const now = Date.now();
    const lastSeen = this.deduplicationCache.get(key);
    if (lastSeen && now - lastSeen < this.deduplicationWindowMs) {
      return true;
    }
    this.deduplicationCache.set(key, now);
    return false;
  }

  private formatStyles(level: M2LogLevel): [string, string] {
    switch (level) {
      case 'DEBUG':
        return [
          'background: #334155; color: #94a3b8; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
          'color: #94a3b8;',
        ];
      case 'INFO':
        return [
          'background: #0891b2; color: #ffffff; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
          'color: #06b6d4;',
        ];
      case 'WARNING':
        return [
          'background: #d97706; color: #ffffff; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
          'color: #f59e0b;',
        ];
      case 'ERROR':
        return [
          'background: #dc2626; color: #ffffff; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
          'color: #ef4444;',
        ];
      case 'CRITICAL':
        return [
          'background: #991b1b; color: #ffffff; font-weight: 900; padding: 2px 8px; border-radius: 4px; border: 1px solid #f87171;',
          'color: #f87171; font-weight: bold;',
        ];
      default:
        return [
          'background: #475569; color: #ffffff; padding: 2px 6px; border-radius: 4px;',
          'color: inherit;',
        ];
    }
  }

  private sanitize(data: unknown): unknown {
    if (!data || typeof data !== 'object') return data;
    try {
      const clone = JSON.parse(JSON.stringify(data));
      const sensitiveKeys = ['privateKey', 'secret', 'token', 'sessionToken', 'password', 'key'];
      const redact = (obj: Record<string, any>) => {
        for (const k in obj) {
          if (sensitiveKeys.some((s) => k.toLowerCase().includes(s))) {
            obj[k] = '[REDACTED]';
          } else if (typeof obj[k] === 'object' && obj[k] !== null) {
            redact(obj[k]);
          }
        }
      };
      redact(clone);
      return clone;
    } catch {
      return '[Unserializable Data]';
    }
  }

  public log(level: M2LogLevel, module: string, message: string, details?: unknown, force = false): void {
    const dedupeKey = `${level}:${module}:${message}`;
    if (!force && this.isDuplicate(dedupeKey)) {
      return;
    }

    const timestamp = new Date().toLocaleTimeString();
    const [badgeStyle, textStyle] = this.formatStyles(level);
    const prefix = `%c[M2 ${level}] [${module}]%c ${timestamp} - ${message}`;

    if (level === 'ERROR' || level === 'CRITICAL') {
      if (details) {
        console.error(prefix, badgeStyle, textStyle, this.sanitize(details));
      } else {
        console.error(prefix, badgeStyle, textStyle);
      }
    } else if (level === 'WARNING') {
      if (details) {
        console.warn(prefix, badgeStyle, textStyle, this.sanitize(details));
      } else {
        console.warn(prefix, badgeStyle, textStyle);
      }
    } else if (level === 'DEBUG') {
      if (details) {
        console.debug(prefix, badgeStyle, textStyle, this.sanitize(details));
      } else {
        console.debug(prefix, badgeStyle, textStyle);
      }
    } else {
      if (details) {
        console.info(prefix, badgeStyle, textStyle, this.sanitize(details));
      } else {
        console.info(prefix, badgeStyle, textStyle);
      }
    }
  }

  public info(module: string, message: string, details?: unknown, force = false): void {
    this.log('INFO', module, message, details, force);
  }

  public debug(module: string, message: string, details?: unknown, force = false): void {
    this.log('DEBUG', module, message, details, force);
  }

  public warn(module: string, message: string, details?: unknown, force = false): void {
    this.log('WARNING', module, message, details, force);
  }

  public error(module: string, message: string, details?: unknown, force = false): void {
    this.log('ERROR', module, message, details, force);
  }

  public critical(module: string, message: string, details?: unknown, force = false): void {
    this.log('CRITICAL', module, message, details, force);
  }
}

export const m2Logger = new M2LoggerService();
