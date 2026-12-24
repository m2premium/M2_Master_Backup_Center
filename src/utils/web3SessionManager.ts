/**
 * M2-Master Web3 / MetaMask Optional Integration & Session Restoration Engine
 * 
 * Rules Enforced (CMD-20):
 * - RULE 2: MetaMask is STRICTLY OPTIONAL. Never assume window.ethereum exists.
 * - RULE 3: Session restoration safely recovers local state and checks optional Web3 state without throwing.
 * - RULE 4: Eliminates Unhandled Rejections via comprehensive try/catch & safe state returns.
 * - RULE 8: Single controlled diagnostic event; prevents duplicate error logging.
 */

import { m2Logger } from './m2Logger';

export type WalletConnectionStatus =
  | 'NOT_AVAILABLE'
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'REJECTED'
  | 'ERROR';

export interface WalletSessionState {
  status: WalletConnectionStatus;
  isAvailable: boolean;
  address: string | null;
  chainId: string | null;
  networkName: string | null;
  lastCheckedAt: string;
  diagnosticMessage: string;
}

export interface ConnectWalletResult {
  success: boolean;
  status: WalletConnectionStatus;
  address: string | null;
  chainId: string | null;
  error?: string;
}

const INITIAL_WALLET_STATE: WalletSessionState = {
  status: 'NOT_AVAILABLE',
  isAvailable: false,
  address: null,
  chainId: null,
  networkName: null,
  lastCheckedAt: new Date().toISOString(),
  diagnosticMessage: 'Wallet provider status uninitialized.',
};

class Web3SessionService {
  private currentState: WalletSessionState = { ...INITIAL_WALLET_STATE };
  private listenersAttached = false;
  private hasEmittedInitialStatus = false;

  /**
   * Safely returns the Ethereum provider (EIP-1193) if present on the window object.
   * Returns null safely if window or window.ethereum is not present.
   */
  public getEthereumProvider(): any | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const win = window as any;
    if (typeof win.ethereum !== 'undefined' && win.ethereum !== null) {
      return win.ethereum;
    }
    return null;
  }

  /**
   * Checks whether MetaMask / Web3 provider is present in the browser without throwing errors.
   */
  public isMetaMaskAvailable(): boolean {
    const provider = this.getEthereumProvider();
    if (!provider) return false;
    return Boolean(provider.isMetaMask || provider.request);
  }

  /**
   * Safe Session Restoration (RULE 3):
   * Restores user session without failing if MetaMask is unavailable.
   */
  public async restoreWalletSession(): Promise<WalletSessionState> {
    const isAvailable = this.isMetaMaskAvailable();

    if (!isAvailable) {
      this.currentState = {
        status: 'NOT_AVAILABLE',
        isAvailable: false,
        address: null,
        chainId: null,
        networkName: null,
        lastCheckedAt: new Date().toISOString(),
        diagnosticMessage: 'Optional Web3 wallet integration not detected — continuing standard M2 platform startup.',
      };

      if (!this.hasEmittedInitialStatus) {
        m2Logger.info(
          'Web3-Session',
          'Optional Web3 / MetaMask provider not detected in runtime environment. Continuing standard platform session restoration without Web3 wallet.'
        );
        this.hasEmittedInitialStatus = true;
      }

      return this.currentState;
    }

    // Provider is available: probe authorized accounts non-intrusively
    const provider = this.getEthereumProvider();
    try {
      // eth_accounts returns array of accounts already permitted without showing modal
      const accounts: string[] = await provider.request({ method: 'eth_accounts' });
      let chainId: string | null = null;
      try {
        chainId = await provider.request({ method: 'eth_chainId' });
      } catch {
        // Safe fallback for chainId query
      }

      if (accounts && Array.isArray(accounts) && accounts.length > 0) {
        const address = accounts[0];
        this.currentState = {
          status: 'CONNECTED',
          isAvailable: true,
          address,
          chainId,
          networkName: this.resolveNetworkName(chainId),
          lastCheckedAt: new Date().toISOString(),
          diagnosticMessage: `MetaMask active session restored for authorized address ${address.slice(0, 6)}...${address.slice(-4)}.`,
        };

        if (!this.hasEmittedInitialStatus) {
          m2Logger.info(
            'Web3-Session',
            `MetaMask session active for ${address.slice(0, 6)}...${address.slice(-4)} (Chain: ${chainId || 'Unknown'})`
          );
          this.hasEmittedInitialStatus = true;
        }

        this.attachProviderEventListeners(provider);
      } else {
        this.currentState = {
          status: 'DISCONNECTED',
          isAvailable: true,
          address: null,
          chainId,
          networkName: this.resolveNetworkName(chainId),
          lastCheckedAt: new Date().toISOString(),
          diagnosticMessage: 'MetaMask detected (Ready for optional connection).',
        };

        if (!this.hasEmittedInitialStatus) {
          m2Logger.info('Web3-Session', 'MetaMask provider available. Optional Web3 wallet is currently disconnected.');
          this.hasEmittedInitialStatus = true;
        }

        this.attachProviderEventListeners(provider);
      }
    } catch (err: any) {
      // Handle non-fatal provider errors cleanly without throwing
      this.currentState = {
        status: 'DISCONNECTED',
        isAvailable: true,
        address: null,
        chainId: null,
        networkName: null,
        lastCheckedAt: new Date().toISOString(),
        diagnosticMessage: 'MetaMask provider query returned recoverable status.',
      };

      m2Logger.warn(
        'Web3-Session',
        'MetaMask provider query handled gracefully during session check. Continuing without active wallet.'
      );
    }

    return this.currentState;
  }

  /**
   * User-triggered MetaMask connection request (RULE 4: Protected against unhandled rejections)
   */
  public async connectMetaMask(): Promise<ConnectWalletResult> {
    const isAvailable = this.isMetaMaskAvailable();
    if (!isAvailable) {
      m2Logger.warn('Web3-Session', 'Connect requested but MetaMask is not installed or available in this browser.');
      return {
        success: false,
        status: 'NOT_AVAILABLE',
        address: null,
        chainId: null,
        error: 'MetaMask extension was not detected in this browser.',
      };
    }

    const provider = this.getEthereumProvider();
    try {
      this.currentState.status = 'CONNECTING';
      const accounts: string[] = await provider.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        this.currentState.status = 'DISCONNECTED';
        return {
          success: false,
          status: 'DISCONNECTED',
          address: null,
          chainId: null,
          error: 'No accounts selected.',
        };
      }

      let chainId: string | null = null;
      try {
        chainId = await provider.request({ method: 'eth_chainId' });
      } catch {
        // Fallback
      }

      const address = accounts[0];
      this.currentState = {
        status: 'CONNECTED',
        isAvailable: true,
        address,
        chainId,
        networkName: this.resolveNetworkName(chainId),
        lastCheckedAt: new Date().toISOString(),
        diagnosticMessage: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
      };

      m2Logger.info('Web3-Session', `Successfully connected to MetaMask (${address.slice(0, 6)}...${address.slice(-4)})`);
      this.attachProviderEventListeners(provider);

      return {
        success: true,
        status: 'CONNECTED',
        address,
        chainId,
      };
    } catch (err: any) {
      const isUserRejected = err?.code === 4001 || err?.message?.toLowerCase().includes('user rejected');
      const errorMsg = isUserRejected
        ? 'User cancelled the MetaMask connection request.'
        : err?.message || 'Failed to connect to MetaMask.';

      this.currentState = {
        status: isUserRejected ? 'REJECTED' : 'ERROR',
        isAvailable: true,
        address: null,
        chainId: null,
        networkName: null,
        lastCheckedAt: new Date().toISOString(),
        diagnosticMessage: errorMsg,
      };

      if (isUserRejected) {
        m2Logger.info('Web3-Session', 'Wallet connection request declined by user.');
      } else {
        m2Logger.warn('Web3-Session', `Wallet connection attempt did not complete: ${errorMsg}`);
      }

      return {
        success: false,
        status: isUserRejected ? 'REJECTED' : 'ERROR',
        address: null,
        chainId: null,
        error: errorMsg,
      };
    }
  }

  /**
   * Disconnects the active wallet session in application state.
   */
  public disconnectWallet(): WalletSessionState {
    const isAvailable = this.isMetaMaskAvailable();
    this.currentState = {
      status: isAvailable ? 'DISCONNECTED' : 'NOT_AVAILABLE',
      isAvailable,
      address: null,
      chainId: null,
      networkName: null,
      lastCheckedAt: new Date().toISOString(),
      diagnosticMessage: 'Wallet session disconnected.',
    };

    m2Logger.info('Web3-Session', 'Wallet session cleared.');
    return this.currentState;
  }

  /**
   * Returns current cached wallet session state.
   */
  public getState(): WalletSessionState {
    return { ...this.currentState };
  }

  private attachProviderEventListeners(provider: any): void {
    if (this.listenersAttached || !provider || typeof provider.on !== 'function') return;

    try {
      provider.on('accountsChanged', (accounts: string[]) => {
        if (!accounts || accounts.length === 0) {
          this.disconnectWallet();
        } else {
          this.currentState.address = accounts[0];
          this.currentState.status = 'CONNECTED';
          m2Logger.info('Web3-Session', `Active account changed to ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`);
        }
      });

      provider.on('chainChanged', (chainId: string) => {
        this.currentState.chainId = chainId;
        this.currentState.networkName = this.resolveNetworkName(chainId);
        m2Logger.info('Web3-Session', `Network changed: ${this.currentState.networkName} (${chainId})`);
      });

      provider.on('disconnect', () => {
        this.disconnectWallet();
      });

      this.listenersAttached = true;
    } catch {
      // Graceful handler if event listener setup fails
    }
  }

  private resolveNetworkName(chainId: string | null): string {
    if (!chainId) return 'Unknown Network';
    const hex = chainId.toLowerCase();
    switch (hex) {
      case '0x1':
        return 'Ethereum Mainnet';
      case '0x5':
        return 'Goerli Testnet';
      case '0xaa36a7':
        return 'Sepolia Testnet';
      case '0x89':
        return 'Polygon Mainnet';
      case '0xa4b1':
        return 'Arbitrum One';
      case '0xa':
        return 'Optimism';
      case '0x2105':
        return 'Base';
      default:
        return `EVM Chain (${chainId})`;
    }
  }
}

export const web3SessionManager = new Web3SessionService();

/**
 * Global Safety Handler for Unhandled Rejections and Window Errors (RULE 4 & RULE 5)
 * Traps and sanitizes optional third-party/extension unhandled rejections.
 */
export function installGlobalRejectionSafety(): void {
  if (typeof window === 'undefined') return;

  // Intercept Unhandled Promise Rejections (e.g. from browser extensions or failed websocket handshakes)
  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const message = (
      typeof reason === 'string'
        ? reason
        : reason?.message || reason?.toString?.() || ''
    ).toLowerCase();

    // Check if rejection is related to MetaMask, Web3, or WebSocket connection closures
    const isWalletRejection =
      message.includes('metamask') ||
      message.includes('ethereum') ||
      message.includes('user rejected') ||
      message.includes('failed to connect to metamask');

    const isWsRejection =
      message.includes('websocket') ||
      message.includes('failed to connect to websocket') ||
      message.includes('websocket closed without opened');

    if (isWalletRejection) {
      // Prevent browser default unhandled rejection output
      event.preventDefault();
      m2Logger.info(
        'Safety-Interception',
        'Intercepted optional MetaMask/Web3 rejection. Handled safely without affecting core application lifecycle.'
      );
      return;
    }

    if (isWsRejection) {
      event.preventDefault();
      m2Logger.debug(
        'Safety-Interception',
        'Vite HMR WebSocket connection event handled safely in sandboxed runtime.'
      );
      return;
    }
  });

  // Intercept Window Error Events
  window.addEventListener('error', (event: ErrorEvent) => {
    const message = (event.message || '').toLowerCase();
    if (
      message.includes('metamask') ||
      message.includes('websocket closed without opened') ||
      message.includes('failed to connect to websocket')
    ) {
      event.preventDefault();
      m2Logger.debug('Safety-Interception', `Handled benign runtime notification: ${event.message}`);
    }
  });
}
