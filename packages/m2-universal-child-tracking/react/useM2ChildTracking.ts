// packages/m2-universal-child-tracking/react/useM2ChildTracking.ts
// Optional React Integration Adapter for M2-UCTC v1.0.0

import { useState, useCallback, useRef } from 'react';
import { M2UniversalChildTrackingClient } from '../core/M2UniversalChildTrackingClient';
import { initializeM2Tracking } from '../core/index';
import {
  M2UctcInitOptions,
  M2UctcLocationInput,
  M2UctcPermissionRequest,
  M2UctcRegisterInput,
  M2UctcState,
  M2UctcValidationResult,
} from '../types/index';

export function useM2ChildTracking(options: M2UctcInitOptions) {
  const clientRef = useRef<M2UniversalChildTrackingClient | null>(null);
  if (!clientRef.current) {
    const init = initializeM2Tracking({
      ...options,
      allowReinitialize: options.allowReinitialize ?? true,
    });
    clientRef.current = init.client;
  }

  const [state, setState] = useState<M2UctcState>(() => clientRef.current!.getState());
  const [lastValidation, setLastValidation] = useState<M2UctcValidationResult | null>(null);
  const [busy, setBusy] = useState(false);

  const importConfiguration = useCallback(
    (
      input:
        | string
        | Record<string, unknown>
        | { apiUrl: string; apiIdentifier?: string; apiVersion?: string; appRegistrationId?: string }
    ) => {
      const res = clientRef.current!.importConfiguration(input);
      setState(res.state);
      return res;
    },
    []
  );

  const registerApp = useCallback(async (input?: M2UctcRegisterInput) => {
    setBusy(true);
    try {
      const res = await clientRef.current!.registerChildApp(input);
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const connect = useCallback(async () => {
    setBusy(true);
    try {
      const res = await clientRef.current!.connectToM2Master();
      setLastValidation(res);
      setState(clientRef.current!.getState());
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const disconnect = useCallback(async (reason?: string) => {
    setBusy(true);
    try {
      const res = await clientRef.current!.disconnectFromM2Master(reason);
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const requestPermission = useCallback(async (request: M2UctcPermissionRequest) => {
    setBusy(true);
    try {
      const res = await clientRef.current!.requestTrackingPermission(request);
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const startTracking = useCallback(async () => {
    setBusy(true);
    try {
      const res = await clientRef.current!.startAuthorizedTracking();
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const stop = useCallback(async (reason?: string) => {
    setBusy(true);
    try {
      const res = await clientRef.current!.stopTracking(reason);
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const synchronize = useCallback(async (point?: M2UctcLocationInput) => {
    setBusy(true);
    try {
      const res = await clientRef.current!.synchronizeTrackingData(point);
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  const revoke = useCallback(async (reason?: string) => {
    setBusy(true);
    try {
      const res = await clientRef.current!.revokeM2Authorization(reason);
      setState(res.state);
      return res;
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    client: clientRef.current,
    state,
    lastValidation,
    busy,
    importConfiguration,
    registerApp,
    connect,
    disconnect,
    requestPermission,
    startTracking,
    stopTracking: stop,
    synchronize,
    revoke,
  };
}
