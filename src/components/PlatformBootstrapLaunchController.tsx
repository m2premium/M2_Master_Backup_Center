/**
 * AUTHORITATIVE M2 PLATFORM BOOTSTRAP & LAUNCH CONTROLLER (V2.0.0)
 * Re-export of the single authoritative Platform Bootstrap & Administration Shell
 *
 * Architecture Rule 19: SINGLE-CONTROLLER RULE
 * Exactly one authoritative startup controller exists in the system.
 */

import React from 'react';
import {
  EnterprisePlatformBootstrapView,
  EnterprisePlatformBootstrapViewProps,
} from './EnterprisePlatformBootstrapView';

export const PlatformBootstrapLaunchController: React.FC<EnterprisePlatformBootstrapViewProps> = (
  props
) => {
  return <EnterprisePlatformBootstrapView {...props} />;
};

export default PlatformBootstrapLaunchController;
