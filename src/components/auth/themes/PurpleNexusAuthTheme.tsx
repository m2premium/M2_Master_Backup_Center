import React from 'react';
import { AuthSharedFormProps } from '../../../types/authThemeTypes';
import { ALPHA_CORE_THEME_TOKENS } from '../alphaCore/authDesignTokens';
import { M2AlphaCoreAuthView } from '../alphaCore/M2AlphaCoreAuthView';

/**
 * PurpleNexusAuthTheme (Style 01 — M2 Purple Nexus)
 * Thin visual wrapper delegating all auth logic to unified M2AlphaCoreAuthView.
 */
export const PurpleNexusAuthTheme: React.FC<AuthSharedFormProps> = (props) => {
  return <M2AlphaCoreAuthView {...props} tokens={ALPHA_CORE_THEME_TOKENS.THEME_PURPLE_NEXUS} />;
};
