import React from 'react';
import { AuthSharedFormProps } from '../../../types/authThemeTypes';
import { M2AlphaCoreAuthView } from '../alphaCore/M2AlphaCoreAuthView';
import { ALPHA_CORE_THEME_TOKENS } from '../alphaCore/authDesignTokens';

/**
 * ModernOrangeAuthTheme
 * Solar Amber skin for the unified ALPHA CORE layout.
 * Changes visual theme tokens only — layout and AI avatar remain strictly invariant.
 */
export const ModernOrangeAuthTheme: React.FC<AuthSharedFormProps> = (props) => {
  return (
    <M2AlphaCoreAuthView
      {...props}
      tokens={ALPHA_CORE_THEME_TOKENS.THEME_MODERN_ORANGE}
    />
  );
};
