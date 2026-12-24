// src/services/m2ExternalAppService.ts
// Authoritative M2 External Application Integration Service
// Safely handles external YouTube and VidMate app launching, deep-linking,
// offline detection, and web fallback without corrupting internal M2 playback state.

export interface ExternalAppLaunchResult {
  success: boolean;
  mode: 'APP_INTENT' | 'WEB_FALLBACK' | 'OFFLINE_BLOCKED' | 'ERROR';
  message: string;
  targetUrl?: string;
}

/**
 * Generates a clean, privacy-enhanced YouTube embed URL from any YouTube watch or short URL.
 * Strictly respects autoplay preferences (default false) and supports exact resume position via start timestamp.
 */
export function getYouTubeEmbedUrl(
  url?: string,
  explicitEmbed?: string,
  autoPlay = false,
  startTime = 0
): string {
  const target = explicitEmbed || url || '';
  if (!target) return '';

  const match = target.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (match && match[1]) {
    const videoId = match[1];
    let embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=${autoPlay ? '1' : '0'}&enablejsapi=1`;
    if (startTime > 0) {
      embedUrl += `&start=${Math.floor(startTime)}`;
    }
    return embedUrl;
  }

  if (target.includes('youtube.com/embed/')) {
    try {
      const parsed = new URL(target);
      parsed.searchParams.set('autoplay', autoPlay ? '1' : '0');
      parsed.searchParams.set('enablejsapi', '1');
      if (startTime > 0 && !parsed.searchParams.has('start')) {
        parsed.searchParams.set('start', Math.floor(startTime).toString());
      }
      return parsed.toString();
    } catch {
      return target;
    }
  }

  return target;
}

class M2ExternalAppService {
  /**
   * Checks if network is currently connected.
   */
  public isNetworkConnected(): boolean {
    if (typeof navigator !== 'undefined') {
      return navigator.onLine;
    }
    return true;
  }

  /**
   * Extracts YouTube Video ID if present in the given string.
   */
  public extractYouTubeVideoId(urlOrId?: string): string | null {
    if (!urlOrId) return null;
    if (/^[\w-]{11}$/.test(urlOrId.trim())) {
      return urlOrId.trim();
    }
    const match = urlOrId.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match && match[1] ? match[1] : null;
  }

  /**
   * Launch YouTube safely:
   * 1. If offline: strictly abort and inform user with clear offline notice (no fake playback).
   * 2. If online: attempt Android/web intent for official YouTube app, falling back to official web destination.
   * 3. Keeps external navigation isolated from M2 player state and queue.
   */
  public launchYouTube(queryOrUrl?: string): ExternalAppLaunchResult {
    if (!this.isNetworkConnected()) {
      return {
        success: false,
        mode: 'OFFLINE_BLOCKED',
        message: 'No internet connection detected. YouTube requires an active internet connection. Please connect to the internet or switch to Offline Mode to play your local library.',
      };
    }

    const videoId = this.extractYouTubeVideoId(queryOrUrl);
    let webUrl = 'https://www.youtube.com/';
    let appIntentUrl = 'vnd.youtube:';

    if (videoId) {
      webUrl = `https://www.youtube.com/watch?v=${videoId}`;
      appIntentUrl = `vnd.youtube:${videoId}`;
    } else if (queryOrUrl && queryOrUrl.trim()) {
      const q = encodeURIComponent(queryOrUrl.trim());
      webUrl = `https://www.youtube.com/results?search_query=${q}`;
      appIntentUrl = `vnd.youtube://results?search_query=${q}`;
    }

    try {
      const isAndroid = typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
      
      if (isAndroid && videoId) {
        // Attempt Android intent deep link
        const androidIntent = `intent://www.youtube.com/watch?v=${videoId}#Intent;package=com.google.android.youtube;scheme=https;end`;
        window.location.href = androidIntent;
        return {
          success: true,
          mode: 'APP_INTENT',
          message: 'Opening official YouTube application...',
          targetUrl: androidIntent,
        };
      }

      // Web / desktop / general fallback
      window.open(webUrl, '_blank', 'noopener,noreferrer');
      return {
        success: true,
        mode: 'WEB_FALLBACK',
        message: 'Opening YouTube in browser...',
        targetUrl: webUrl,
      };
    } catch (err: any) {
      return {
        success: false,
        mode: 'ERROR',
        message: `Could not launch YouTube: ${err.message || 'Navigation error'}`,
      };
    }
  }

  /**
   * Launch VidMate safely:
   * 1. If offline: abort and inform user with clear offline notice.
   * 2. If online: attempt supported external intent / deep link if available on device.
   * 3. If app is not installed or unavailable, fallback cleanly without crashing or silent failure.
   * 4. Does NOT download, install, or bypass platform security controls for third-party APKs.
   * 5. Keeps external action isolated from M2 player state and queue.
   */
  public launchVidMate(queryOrUrl?: string): ExternalAppLaunchResult {
    if (!this.isNetworkConnected()) {
      return {
        success: false,
        mode: 'OFFLINE_BLOCKED',
        message: 'No internet connection detected. VidMate online hub requires an active internet connection. Switch to Offline Mode to play your local library.',
      };
    }

    const cleanQuery = queryOrUrl ? queryOrUrl.trim() : '';
    const isAndroid = typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
    
    // Official / safe web fallback destination
    const webFallbackUrl = cleanQuery
      ? `https://www.google.com/search?q=${encodeURIComponent(cleanQuery + ' video')}`
      : 'https://www.vidmate.org/';

    try {
      if (isAndroid) {
        // Attempt VidMate custom app intent if installed
        const vidmateIntent = cleanQuery
          ? `intent://${encodeURIComponent(cleanQuery)}#Intent;package=com.nemo.vidmate;scheme=vidmate;end`
          : 'intent://#Intent;package=com.nemo.vidmate;scheme=vidmate;end';

        // Set up a fallback timer if app is not installed
        const start = Date.now();
        window.location.href = vidmateIntent;

        setTimeout(() => {
          // If window is still active after 1200ms, VidMate app was likely not installed
          if (Date.now() - start < 2000) {
            window.open(webFallbackUrl, '_blank', 'noopener,noreferrer');
          }
        }, 1200);

        return {
          success: true,
          mode: 'APP_INTENT',
          message: 'Attempting to launch VidMate application on your device...',
          targetUrl: vidmateIntent,
        };
      }

      // Non-Android / Desktop environment fallback
      window.open(webFallbackUrl, '_blank', 'noopener,noreferrer');
      return {
        success: true,
        mode: 'WEB_FALLBACK',
        message: 'VidMate native app is supported on Android devices. Opening web destination...',
        targetUrl: webFallbackUrl,
      };
    } catch (err: any) {
      // Safe non-crashing fallback
      window.open(webFallbackUrl, '_blank', 'noopener,noreferrer');
      return {
        success: true,
        mode: 'WEB_FALLBACK',
        message: 'Opened online media destination.',
        targetUrl: webFallbackUrl,
      };
    }
  }
}

export const m2ExternalAppService = new M2ExternalAppService();
