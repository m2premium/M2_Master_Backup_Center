import React from 'react';
import { AuthSharedFormProps } from '../../../types/authThemeTypes';
import { ALPHA_CORE_THEME_TOKENS } from '../alphaCore/authDesignTokens';
import { M2AlphaCoreAuthView } from '../alphaCore/M2AlphaCoreAuthView';

/**
 * BlueGalaxyAuthTheme (Style 02 — M2 Blue Galaxy)
 * Thin visual wrapper delegating all auth logic to unified M2AlphaCoreAuthView.
 */
export const BlueGalaxyAuthTheme: React.FC<AuthSharedFormProps> = (props) => {
  return <M2AlphaCoreAuthView {...props} tokens={ALPHA_CORE_THEME_TOKENS.THEME_BLUE_GALAXY} />;
};
