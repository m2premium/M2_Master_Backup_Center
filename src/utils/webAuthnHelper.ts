// src/utils/webAuthnHelper.ts
// Shared browser WebAuthn platform authenticator capability & verification helper.
// Extracted during CMD M2-PARENT-ARCHITECTURE-028 so Authentication & RBAC retain
// real WebAuthn support without depending on the removed M2 Health module.

export interface BiometricCapabilityStatus {
  hasPlatformBiometrics: boolean;
  status: 'AVAILABLE' | 'NOT_CONFIGURED' | 'UNAVAILABLE';
  details: string;
}

export async function checkPlatformBiometricCapability(): Promise<BiometricCapabilityStatus> {
  if (typeof window !== 'undefined' && typeof window.PublicKeyCredential !== 'undefined') {
    try {
      const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      return {
        hasPlatformBiometrics: available,
        status: available ? 'AVAILABLE' : 'NOT_CONFIGURED',
        details: available
          ? 'Platform Authenticator Available (Touch ID / Face ID / Windows Hello)'
          : 'No User-Verifying Platform Authenticator detected on this host',
      };
    } catch {
      return {
        hasPlatformBiometrics: false,
        status: 'UNAVAILABLE',
        details: 'Platform biometric query failed on this host',
      };
    }
  }

  return {
    hasPlatformBiometrics: false,
    status: 'UNAVAILABLE',
    details: 'WebAuthn PublicKeyCredential API is not supported in this browser',
  };
}

export async function runPlatformBiometricVerification(): Promise<boolean> {
  const cap = await checkPlatformBiometricCapability();
  if (!cap.hasPlatformBiometrics || typeof navigator === 'undefined' || !navigator.credentials?.get) {
    return false;
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    const credential = await navigator.credentials.get({
      publicKey: {
        challenge,
        timeout: 60000,
        userVerification: 'required',
        rpId: window.location.hostname || 'localhost',
      },
    });
    return Boolean(credential);
  } catch {
    return false;
  }
}
