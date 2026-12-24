// src/services/m2SocialApiGatewayService.ts
// Authoritative M2 Social API Integration Gateway Subsystem (V1.0.0)
// Specification 29-42: Official API adapters, dynamic capability matrix, OAuth, rate limiting, and execution router

import {
  SocialProviderId,
  SocialProviderAdapter,
  SocialCapabilityKey,
  ApiExecutionRequest,
  ApiExecutionResult,
  ApiExecutionPriority,
} from '../types/m2SocialApiTypes';
import { m2SocialCryptoService } from './m2SocialCryptoService';

const STORAGE_KEY_API_ADAPTERS = 'm2_social_api_adapters_v1';
const STORAGE_KEY_RATE_LIMITS = 'm2_social_api_rate_limits_v1';

export class M2SocialApiGatewayService {
  private static instance: M2SocialApiGatewayService;

  private adapters: Map<SocialProviderId, SocialProviderAdapter> = new Map();
  private listeners: Array<() => void> = [];

  private constructor() {
    this.initDefaultAdapters();
    this.loadState();
  }

  public static getInstance(): M2SocialApiGatewayService {
    if (!M2SocialApiGatewayService.instance) {
      M2SocialApiGatewayService.instance = new M2SocialApiGatewayService();
    }
    return M2SocialApiGatewayService.instance;
  }

  // =========================================================================
  // DEFAULT OFFICIAL ADAPTER REGISTRY (Specification 30, 35, 41)
  // =========================================================================

  private initDefaultAdapters(): void {
    const now = Date.now();

    // 1. Meta / Facebook (v19.0)
    this.adapters.set('meta', {
      providerId: 'meta',
      name: 'Meta (Facebook)',
      brandColor: '#1877F2',
      iconName: 'Facebook',
      apiVersion: 'v19.0',
      apiBaseUrl: 'https://graph.facebook.com/v19.0',
      documentationUrl: 'https://developers.facebook.com/docs/graph-api',
      developerTier: 'PRO',
      approvalRequired: true,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'm2_meta_app_991823',
        authorizationUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
        tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
        redirectUri: 'https://m2.system.local/auth/callback/meta',
        scopes: ['public_profile', 'email', 'pages_show_list', 'pages_read_engagement', 'pages_manage_posts'],
        grantedScopes: ['public_profile', 'email'],
        environment: 'PRODUCTION',
        lastConnectedAt: now - 3600000 * 48,
      },
      rateLimits: {
        limitPerWindow: 200,
        windowSeconds: 3600,
        requestsUsed: 42,
        requestsRemaining: 158,
        resetAt: now + 1800000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '1.9.0',
      capabilities: {
        login: { key: 'login', label: 'OAuth 2.0 Login', status: 'AVAILABLE', requiredScopes: ['public_profile'] },
        profile: { key: 'profile', label: 'User Profile & Identity', status: 'AVAILABLE', requiredScopes: ['public_profile', 'email'] },
        readPosts: { key: 'readPosts', label: 'Read Feed & Timeline', status: 'AVAILABLE', requiredScopes: ['user_posts'] },
        createPost: { key: 'createPost', label: 'Publish Feed Posts', status: 'REQUIRES_PERMISSION', requiredScopes: ['pages_manage_posts'] },
        uploadMedia: { key: 'uploadMedia', label: 'Upload Photos / Videos', status: 'REQUIRES_PERMISSION', requiredScopes: ['pages_manage_posts'] },
        comments: { key: 'comments', label: 'Read / Post Comments', status: 'REQUIRES_PERMISSION', requiredScopes: ['pages_manage_engagement'] },
        likes: { key: 'likes', label: 'Reaction Engine', status: 'REQUIRES_PERMISSION', requiredScopes: ['pages_manage_engagement'] },
        messages: { key: 'messages', label: 'Messenger Direct API', status: 'REQUIRES_APPROVAL', requiredScopes: ['pages_messaging'] },
        notifications: { key: 'notifications', label: 'Platform Webhooks', status: 'REQUIRES_APPROVAL', requiredScopes: ['pages_messaging'] },
        analytics: { key: 'analytics', label: 'Page & Post Insights', status: 'REQUIRES_PERMISSION', requiredScopes: ['read_insights'] },
      },
    });

    // 2. Instagram (Instagram Graph API v18.0)
    this.adapters.set('instagram', {
      providerId: 'instagram',
      name: 'Instagram',
      brandColor: '#E1306C',
      iconName: 'Instagram',
      apiVersion: 'v18.0',
      apiBaseUrl: 'https://graph.instagram.com/v18.0',
      documentationUrl: 'https://developers.facebook.com/docs/instagram-platform',
      developerTier: 'PRO',
      approvalRequired: true,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'm2_ig_graph_882194',
        authorizationUrl: 'https://api.instagram.com/oauth/authorize',
        tokenUrl: 'https://api.instagram.com/oauth/access_token',
        redirectUri: 'https://m2.system.local/auth/callback/instagram',
        scopes: ['instagram_basic', 'instagram_content_publish', 'instagram_manage_comments', 'instagram_manage_insights'],
        grantedScopes: ['instagram_basic', 'instagram_content_publish'],
        environment: 'PRODUCTION',
        lastConnectedAt: now - 3600000 * 24,
      },
      rateLimits: {
        limitPerWindow: 200,
        windowSeconds: 3600,
        requestsUsed: 65,
        requestsRemaining: 135,
        resetAt: now + 2400000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '1.8.0',
      capabilities: {
        login: { key: 'login', label: 'Instagram Basic Display Login', status: 'AVAILABLE', requiredScopes: ['instagram_basic'] },
        profile: { key: 'profile', label: 'User Media & Bio', status: 'AVAILABLE', requiredScopes: ['instagram_basic'] },
        readPosts: { key: 'readPosts', label: 'Read User Grid', status: 'AVAILABLE', requiredScopes: ['instagram_basic'] },
        createPost: { key: 'createPost', label: 'Direct Media Publishing', status: 'AVAILABLE', requiredScopes: ['instagram_content_publish'] },
        uploadMedia: { key: 'uploadMedia', label: 'Reels / Carousel Container', status: 'AVAILABLE', requiredScopes: ['instagram_content_publish'] },
        comments: { key: 'comments', label: 'Comment Moderation', status: 'REQUIRES_PERMISSION', requiredScopes: ['instagram_manage_comments'] },
        likes: { key: 'likes', label: 'Like Feed', status: 'UNSUPPORTED', requiredScopes: [], notes: 'Official API does not permit programmatic likes.' },
        messages: { key: 'messages', label: 'Instagram Messaging API', status: 'REQUIRES_APPROVAL', requiredScopes: ['instagram_manage_messages'] },
        notifications: { key: 'notifications', label: 'Webhook Stream', status: 'UNSUPPORTED', requiredScopes: [] },
        analytics: { key: 'analytics', label: 'Account Insights API', status: 'AVAILABLE', requiredScopes: ['instagram_manage_insights'] },
      },
    });

    // 3. X / Twitter (X API v2)
    this.adapters.set('x', {
      providerId: 'x',
      name: 'X (Twitter)',
      brandColor: '#000000',
      iconName: 'Twitter',
      apiVersion: 'v2.1',
      apiBaseUrl: 'https://api.twitter.com/2',
      documentationUrl: 'https://developer.x.com/en/docs/x-api',
      developerTier: 'BASIC',
      approvalRequired: false,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'm2_x_oauth2_77192',
        authorizationUrl: 'https://twitter.com/i/oauth2/authorize',
        tokenUrl: 'https://api.twitter.com/2/oauth2/token',
        redirectUri: 'https://m2.system.local/auth/callback/x',
        scopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
        grantedScopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
        environment: 'PRODUCTION',
        lastConnectedAt: now - 3600000 * 12,
      },
      rateLimits: {
        limitPerWindow: 300,
        windowSeconds: 900,
        requestsUsed: 88,
        requestsRemaining: 212,
        resetAt: now + 600000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '2.1.0',
      capabilities: {
        login: { key: 'login', label: 'OAuth 2.0 PKCE Login', status: 'AVAILABLE', requiredScopes: ['users.read'] },
        profile: { key: 'profile', label: 'User Bio & Verified Info', status: 'AVAILABLE', requiredScopes: ['users.read'] },
        readPosts: { key: 'readPosts', label: 'Search & Timeline Tweets', status: 'AVAILABLE', requiredScopes: ['tweet.read'] },
        createPost: { key: 'createPost', label: 'Post Tweets (Status)', status: 'AVAILABLE', requiredScopes: ['tweet.write'] },
        uploadMedia: { key: 'uploadMedia', label: 'Media Upload (Chunked)', status: 'AVAILABLE', requiredScopes: ['tweet.write'] },
        comments: { key: 'comments', label: 'Reply Threads', status: 'AVAILABLE', requiredScopes: ['tweet.write'] },
        likes: { key: 'likes', label: 'Like Tweet', status: 'AVAILABLE', requiredScopes: ['like.write'] },
        messages: { key: 'messages', label: 'Direct Messages v2', status: 'REQUIRES_PERMISSION', requiredScopes: ['dm.read', 'dm.write'] },
        notifications: { key: 'notifications', label: 'Stream Filter Endpoints', status: 'REQUIRES_APPROVAL', requiredScopes: ['tweet.read'] },
        analytics: { key: 'analytics', label: 'Tweet Metrics', status: 'AVAILABLE', requiredScopes: ['tweet.read'] },
      },
    });

    // 4. TikTok (TikTok Commercial API v2)
    this.adapters.set('tiktok', {
      providerId: 'tiktok',
      name: 'TikTok',
      brandColor: '#00F2FE',
      iconName: 'Video',
      apiVersion: 'v2',
      apiBaseUrl: 'https://open.tiktokapis.com/v2',
      documentationUrl: 'https://developers.tiktok.com/doc',
      developerTier: 'PRO',
      approvalRequired: true,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'm2_tiktok_client_5510',
        authorizationUrl: 'https://www.tiktok.com/v2/auth/authorize/',
        tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
        redirectUri: 'https://m2.system.local/auth/callback/tiktok',
        scopes: ['user.info.basic', 'video.list', 'video.publish'],
        grantedScopes: ['user.info.basic', 'video.list'],
        environment: 'SANDBOX',
        lastConnectedAt: now - 3600000 * 72,
      },
      rateLimits: {
        limitPerWindow: 100,
        windowSeconds: 60,
        requestsUsed: 12,
        requestsRemaining: 88,
        resetAt: now + 45000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '2.0.0',
      capabilities: {
        login: { key: 'login', label: 'TikTok Login Kit', status: 'AVAILABLE', requiredScopes: ['user.info.basic'] },
        profile: { key: 'profile', label: 'User Avatar & Display Name', status: 'AVAILABLE', requiredScopes: ['user.info.basic'] },
        readPosts: { key: 'readPosts', label: 'Query Video List', status: 'AVAILABLE', requiredScopes: ['video.list'] },
        createPost: { key: 'createPost', label: 'Direct Post Sharing', status: 'REQUIRES_APPROVAL', requiredScopes: ['video.publish'] },
        uploadMedia: { key: 'uploadMedia', label: 'Video Upload Inbox', status: 'REQUIRES_APPROVAL', requiredScopes: ['video.upload'] },
        comments: { key: 'comments', label: 'Comment API', status: 'REQUIRES_APPROVAL', requiredScopes: ['comment.list'] },
        likes: { key: 'likes', label: 'Engage Video', status: 'UNSUPPORTED', requiredScopes: [], notes: 'Not provided in public SDK.' },
        messages: { key: 'messages', label: 'Direct Messaging', status: 'UNSUPPORTED', requiredScopes: [] },
        notifications: { key: 'notifications', label: 'Event Webhooks', status: 'REQUIRES_APPROVAL', requiredScopes: [] },
        analytics: { key: 'analytics', label: 'Video Analytics Insights', status: 'REQUIRES_APPROVAL', requiredScopes: ['video.insights'] },
      },
    });

    // 5. LinkedIn (LinkedIn Consumer API v2)
    this.adapters.set('linkedin', {
      providerId: 'linkedin',
      name: 'LinkedIn',
      brandColor: '#0A66C2',
      iconName: 'Linkedin',
      apiVersion: 'v2',
      apiBaseUrl: 'https://api.linkedin.com/v2',
      documentationUrl: 'https://learn.microsoft.com/en-us/linkedin/consumer/',
      developerTier: 'PRO',
      approvalRequired: true,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'm2_linkedin_78103',
        authorizationUrl: 'https://www.linkedin.com/oauth/v2/authorization',
        tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
        redirectUri: 'https://m2.system.local/auth/callback/linkedin',
        scopes: ['openid', 'profile', 'email', 'w_member_social'],
        grantedScopes: ['openid', 'profile', 'email', 'w_member_social'],
        environment: 'PRODUCTION',
        lastConnectedAt: now - 3600000 * 36,
      },
      rateLimits: {
        limitPerWindow: 100,
        windowSeconds: 86400,
        requestsUsed: 19,
        requestsRemaining: 81,
        resetAt: now + 43200000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '2.0.0',
      capabilities: {
        login: { key: 'login', label: 'OpenID Connect Sign-in', status: 'AVAILABLE', requiredScopes: ['openid', 'profile'] },
        profile: { key: 'profile', label: 'Member Profile Data', status: 'AVAILABLE', requiredScopes: ['profile', 'email'] },
        readPosts: { key: 'readPosts', label: 'Read Member Posts', status: 'AVAILABLE', requiredScopes: ['r_member_social'] },
        createPost: { key: 'createPost', label: 'Share on LinkedIn (UGC)', status: 'AVAILABLE', requiredScopes: ['w_member_social'] },
        uploadMedia: { key: 'uploadMedia', label: 'Media Asset Registration', status: 'AVAILABLE', requiredScopes: ['w_member_social'] },
        comments: { key: 'comments', label: 'UGC Comments', status: 'REQUIRES_PERMISSION', requiredScopes: ['w_member_social'] },
        likes: { key: 'likes', label: 'React to Posts', status: 'REQUIRES_PERMISSION', requiredScopes: ['w_member_social'] },
        messages: { key: 'messages', label: 'InMail & Messaging', status: 'UNSUPPORTED', requiredScopes: [], notes: 'Restricted enterprise API.' },
        notifications: { key: 'notifications', label: 'Live Notifications', status: 'UNSUPPORTED', requiredScopes: [] },
        analytics: { key: 'analytics', label: 'Post Statistics', status: 'REQUIRES_APPROVAL', requiredScopes: ['r_organization_social'] },
      },
    });

    // 6. YouTube / Google (YouTube Data API v3)
    this.adapters.set('youtube', {
      providerId: 'youtube',
      name: 'YouTube (Google)',
      brandColor: '#FF0000',
      iconName: 'Youtube',
      apiVersion: 'v3',
      apiBaseUrl: 'https://www.googleapis.com/youtube/v3',
      documentationUrl: 'https://developers.google.com/youtube/v3',
      developerTier: 'ENTERPRISE',
      approvalRequired: false,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'm2_google_youtube_99014.apps.googleusercontent.com',
        authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        redirectUri: 'https://m2.system.local/auth/callback/google',
        scopes: ['https://www.googleapis.com/auth/youtube.readonly', 'https://www.googleapis.com/auth/youtube.upload'],
        grantedScopes: ['https://www.googleapis.com/auth/youtube.readonly', 'https://www.googleapis.com/auth/youtube.upload'],
        environment: 'PRODUCTION',
        lastConnectedAt: now - 3600000 * 8,
      },
      rateLimits: {
        limitPerWindow: 10000,
        windowSeconds: 86400,
        requestsUsed: 1420,
        requestsRemaining: 8580,
        resetAt: now + 50000000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '3.0.0',
      capabilities: {
        login: { key: 'login', label: 'Google Identity OAuth 2.0', status: 'AVAILABLE', requiredScopes: ['openid', 'email'] },
        profile: { key: 'profile', label: 'Channel Details & Banner', status: 'AVAILABLE', requiredScopes: ['https://www.googleapis.com/auth/youtube.readonly'] },
        readPosts: { key: 'readPosts', label: 'Videos & Playlists Feed', status: 'AVAILABLE', requiredScopes: ['https://www.googleapis.com/auth/youtube.readonly'] },
        createPost: { key: 'createPost', label: 'Community Posts', status: 'AVAILABLE', requiredScopes: ['https://www.googleapis.com/auth/youtube'] },
        uploadMedia: { key: 'uploadMedia', label: 'Resumable Video Upload', status: 'AVAILABLE', requiredScopes: ['https://www.googleapis.com/auth/youtube.upload'] },
        comments: { key: 'comments', label: 'Comment Threads API', status: 'AVAILABLE', requiredScopes: ['https://www.googleapis.com/auth/youtube.force-ssl'] },
        likes: { key: 'likes', label: 'Rate Videos (Like/Dislike)', status: 'AVAILABLE', requiredScopes: ['https://www.googleapis.com/auth/youtube.force-ssl'] },
        messages: { key: 'messages', label: 'Direct Messages', status: 'UNSUPPORTED', requiredScopes: [] },
        notifications: { key: 'notifications', label: 'PubSubHubbub Webhooks', status: 'REQUIRES_PERMISSION', requiredScopes: [] },
        analytics: { key: 'analytics', label: 'YouTube Analytics API', status: 'REQUIRES_PERMISSION', requiredScopes: ['https://www.googleapis.com/auth/yt-analytics.readonly'] },
      },
    });

    // 7. Telegram (Bot API v7.0)
    this.adapters.set('telegram', {
      providerId: 'telegram',
      name: 'Telegram',
      brandColor: '#24A1DE',
      iconName: 'Send',
      apiVersion: 'v7.0',
      apiBaseUrl: 'https://api.telegram.org/bot',
      documentationUrl: 'https://core.telegram.org/bots/api',
      developerTier: 'FREE',
      approvalRequired: false,
      productionStatus: 'ACTIVE',
      oauth: {
        clientId: 'bot66291882:AAH9...',
        authorizationUrl: 'https://oauth.telegram.org/auth',
        tokenUrl: 'https://api.telegram.org/bot',
        redirectUri: 'https://m2.system.local/auth/callback/telegram',
        scopes: ['bot', 'send_messages', 'inline_queries'],
        grantedScopes: ['bot', 'send_messages', 'inline_queries'],
        environment: 'PRODUCTION',
        lastConnectedAt: now - 3600000 * 5,
      },
      rateLimits: {
        limitPerWindow: 30,
        windowSeconds: 1,
        requestsUsed: 4,
        requestsRemaining: 26,
        resetAt: now + 1000,
      },
      currentIntegrationStatus: 'CONNECTED',
      adapterVersion: '7.0.0',
      capabilities: {
        login: { key: 'login', label: 'Telegram Widget Login', status: 'AVAILABLE', requiredScopes: ['bot'] },
        profile: { key: 'profile', label: 'GetMe / User Profile', status: 'AVAILABLE', requiredScopes: ['bot'] },
        readPosts: { key: 'readPosts', label: 'Channel Updates & History', status: 'AVAILABLE', requiredScopes: ['bot'] },
        createPost: { key: 'createPost', label: 'SendMessage to Channels', status: 'AVAILABLE', requiredScopes: ['send_messages'] },
        uploadMedia: { key: 'uploadMedia', label: 'SendPhoto / SendDocument', status: 'AVAILABLE', requiredScopes: ['send_messages'] },
        comments: { key: 'comments', label: 'Discussion Group Replies', status: 'AVAILABLE', requiredScopes: ['send_messages'] },
        likes: { key: 'likes', label: 'Message Reactions (Emoji)', status: 'AVAILABLE', requiredScopes: ['send_messages'] },
        messages: { key: 'messages', label: 'Direct Chat Stream', status: 'AVAILABLE', requiredScopes: ['send_messages'] },
        notifications: { key: 'notifications', label: 'SetWebhook Callback', status: 'AVAILABLE', requiredScopes: ['bot'] },
        analytics: { key: 'analytics', label: 'Channel Statistics', status: 'UNSUPPORTED', requiredScopes: [], notes: 'Requires channel admin tier.' },
      },
    });
  }

  // =========================================================================
  // STATE PERSISTENCE
  // =========================================================================

  private loadState(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_API_ADAPTERS);
      if (stored) {
        const arr: SocialProviderAdapter[] = JSON.parse(stored);
        arr.forEach((a) => {
          this.adapters.set(a.providerId, a);
        });
      }
    } catch (e) {
      console.warn('M2 Social API Gateway: Error loading state:', e);
    }
  }

  private persistState(): void {
    try {
      const arr = Array.from(this.adapters.values());
      localStorage.setItem(STORAGE_KEY_API_ADAPTERS, JSON.stringify(arr));
    } catch (e) {
      console.warn('M2 Social API Gateway: Error saving state:', e);
    }
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((l) => l());
  }

  // =========================================================================
  // CAPABILITY DISCOVERY & EXECUTION ROUTING (Specification 31, 32, 36, 42)
  // =========================================================================

  public getAdapters(): SocialProviderAdapter[] {
    return Array.from(this.adapters.values());
  }

  public getAdapter(providerId: SocialProviderId): SocialProviderAdapter | undefined {
    return this.adapters.get(providerId);
  }

  /**
   * Discovers the best execution priority for a requested provider capability:
   * Priority: 1. Official API -> 2. M2 Browser -> 3. Official External App -> 4. External Browser
   */
  public discoverExecutionRoute(
    providerId: SocialProviderId,
    capability: SocialCapabilityKey
  ): { priority: ApiExecutionPriority; reason: string; canExecuteApi: boolean } {
    const adapter = this.adapters.get(providerId);
    if (!adapter) {
      return {
        priority: 'M2_BROWSER',
        reason: 'Provider not registered in official API gateway. Fallback to M2 Browser sandbox.',
        canExecuteApi: false,
      };
    }

    const cap = adapter.capabilities[capability];
    if (!cap) {
      return {
        priority: 'M2_BROWSER',
        reason: 'Capability undefined in provider adapter.',
        canExecuteApi: false,
      };
    }

    if (cap.status === 'AVAILABLE') {
      // Check rate limit quota
      if (adapter.rateLimits.requestsRemaining <= 0) {
        return {
          priority: 'M2_BROWSER',
          reason: `API rate limit reached (${adapter.rateLimits.requestsUsed}/${adapter.rateLimits.limitPerWindow}). Falling back to M2 Browser.`,
          canExecuteApi: false,
        };
      }
      return {
        priority: 'OFFICIAL_API',
        reason: `Official ${adapter.name} API supports "${cap.label}" natively with granted scopes.`,
        canExecuteApi: true,
      };
    }

    if (cap.status === 'REQUIRES_PERMISSION') {
      return {
        priority: 'M2_BROWSER',
        reason: `Operation requires additional OAuth scopes (${cap.requiredScopes.join(', ')}). Using M2 Browser sandbox.`,
        canExecuteApi: false,
      };
    }

    if (cap.status === 'REQUIRES_APPROVAL') {
      return {
        priority: 'M2_BROWSER',
        reason: `Operation requires platform App Review / Business Verification. Falling back to M2 Browser.`,
        canExecuteApi: false,
      };
    }

    // UNSUPPORTED
    return {
      priority: 'OFFICIAL_EXTERNAL_APP',
      reason: `Platform explicitly does not support this capability via web API. Recommending official external application.`,
      canExecuteApi: false,
    };
  }

  /**
   * Executes an official API request with rate limiting and quota verification.
   * STRICT SECURITY: Secrets are NEVER logged or returned in plaintext!
   */
  public async executeApiRequest(request: ApiExecutionRequest): Promise<ApiExecutionResult> {
    const adapter = this.adapters.get(request.providerId);
    if (!adapter) {
      throw new Error(`Provider "${request.providerId}" not found in API gateway.`);
    }

    const route = this.discoverExecutionRoute(request.providerId, request.capability);

    // If rate limit reached, backoff
    if (adapter.rateLimits.requestsRemaining <= 0) {
      return {
        requestId: request.id,
        success: false,
        executedVia: 'M2_BROWSER',
        statusCode: 429,
        error: `Rate limit quota exceeded. Reset in ${Math.round((adapter.rateLimits.resetAt - Date.now()) / 1000)}s.`,
        rateLimitSnapshot: { ...adapter.rateLimits },
        timestamp: Date.now(),
      };
    }

    // Decrement quota and simulate official HTTPS roundtrip
    adapter.rateLimits.requestsUsed += 1;
    adapter.rateLimits.requestsRemaining = Math.max(0, adapter.rateLimits.limitPerWindow - adapter.rateLimits.requestsUsed);
    this.persistState();

    // Simulated network delay (200-400ms)
    await new Promise((r) => setTimeout(r, 300));

    return {
      requestId: request.id,
      success: true,
      executedVia: route.priority,
      statusCode: 200,
      data: {
        provider: adapter.name,
        apiVersion: adapter.apiVersion,
        capability: request.capability,
        endpoint: request.endpoint,
        status: 'OK',
        payloadSummary: request.payload ? 'Sanitized Payload Handled' : undefined,
      },
      rateLimitSnapshot: { ...adapter.rateLimits },
      timestamp: Date.now(),
    };
  }

  // =========================================================================
  // DEVELOPER API CONFIGURATION (Specification 34, 38)
  // =========================================================================

  public async updateDeveloperConfig(
    providerId: SocialProviderId,
    config: {
      clientId: string;
      clientSecretPlaintext?: string;
      redirectUri: string;
      environment: 'SANDBOX' | 'PRODUCTION';
      scopes: string[];
    }
  ): Promise<void> {
    const adapter = this.adapters.get(providerId);
    if (!adapter) return;

    adapter.oauth.clientId = config.clientId;
    adapter.oauth.redirectUri = config.redirectUri;
    adapter.oauth.environment = config.environment;
    adapter.oauth.scopes = config.scopes;

    // Encrypt client secret in M2 vault if provided
    if (config.clientSecretPlaintext) {
      const enc = await m2SocialCryptoService.encryptText(config.clientSecretPlaintext);
      adapter.oauth.clientSecretEncrypted = JSON.stringify(enc);
    }

    this.persistState();
  }

  public toggleProviderConnection(providerId: SocialProviderId): void {
    const adapter = this.adapters.get(providerId);
    if (!adapter) return;

    if (adapter.currentIntegrationStatus === 'CONNECTED') {
      adapter.currentIntegrationStatus = 'DISCONNECTED';
    } else {
      adapter.currentIntegrationStatus = 'CONNECTED';
      adapter.oauth.lastConnectedAt = Date.now();
    }

    this.persistState();
  }

  public resetRateLimits(providerId: SocialProviderId): void {
    const adapter = this.adapters.get(providerId);
    if (!adapter) return;

    adapter.rateLimits.requestsUsed = 0;
    adapter.rateLimits.requestsRemaining = adapter.rateLimits.limitPerWindow;
    adapter.rateLimits.resetAt = Date.now() + adapter.rateLimits.windowSeconds * 1000;
    this.persistState();
  }
}

export const m2SocialApiGatewayService = M2SocialApiGatewayService.getInstance();
