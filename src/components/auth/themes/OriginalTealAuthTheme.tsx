import React from 'react';
import { AuthSharedFormProps } from '../../../types/authThemeTypes';
import { M2AlphaCoreAuthView } from '../alphaCore/M2AlphaCoreAuthView';
import { ALPHA_CORE_THEME_TOKENS } from '../alphaCore/authDesignTokens';

/**
 * OriginalTealAuthTheme
 * Approved default ALPHA CORE Cyan-Emerald skin.
 * Shares the exact same unified structural view as all other auth themes.
 */
export const OriginalTealAuthTheme: React.FC<AuthSharedFormProps> = (props) => {
  return (
    <M2AlphaCoreAuthView
      {...props}
      tokens={ALPHA_CORE_THEME_TOKENS.THEME_ORIGINAL_TEAL}
    />
  );
};
