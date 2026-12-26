import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { AuthSharedFormProps } from '../../../types/authThemeTypes';
import { AlphaCoreThemeTokens } from './authDesignTokens';
import { M2AuthShell } from './M2AuthShell';
import { M2BrandHeader } from './M2BrandHeader';
import { M2AIAvatarDisplay } from './M2AIAvatarDisplay';
import { M2AlphaCoreBadge } from './M2AlphaCoreBadge';
import { M2AuthPanel } from './M2AuthPanel';
import { M2AuthTabs } from './M2AuthTabs';
import { M2UsernameInput } from './M2UsernameInput';
import { M2PasswordInput } from './M2PasswordInput';
import { M2RememberMe } from './M2RememberMe';
import { M2PrimarySignInButton } from './M2PrimarySignInButton';
import { M2AuthStyleSwitcher } from './M2AuthStyleSwitcher';
import { M2DigitalEarthVisual } from './M2DigitalEarthVisual';

interface M2AlphaCoreAuthViewProps extends AuthSharedFormProps {
  tokens: AlphaCoreThemeTokens;
}

/**
 * M2AlphaCoreAuthView
 * Single unified structural authentication view shared across all auth themes.
 * Theme switching swaps ONLY visual tokens (colors, gradients, borders, glows);
 * avatar placement, panel geometry, tabs, inputs, and CTA remain invariant.
 *
 * Explicitly excludes:
 * - Login footer shortcuts (AI Platform, App Builder, Data Hub, Solutions)
 * - + 2FA Code UI toggle
 */
export const M2AlphaCoreAuthView: React.FC<M2AlphaCoreAuthViewProps> = ({
  tokens,
  authMode,
  setAuthMode,
  username,
  setUsername,
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  resetIdentifier,
  setResetIdentifier,
  showPassword,
  setShowPassword,
  focusedField,
  setFocusedField,
  isSubmitting,
  errorMessage,
  successStatus,
  errorShakeKey,
  isSuccessExit,
  handleLoginSubmit,
  handleRegisterSubmit,
  handleResetSubmit,
  isUsernameValid,
  isEmailValid,
  shouldReduceMotion,
  rememberMe = false,
  setRememberMe,
  onRefreshApp,
  currentThemeId,
  onSelectTheme,
}) => {
  const isListening =
    focusedField === 'username' ||
    focusedField === 'email' ||
    focusedField === 'resetIdentifier';

  const headingCopy =
    authMode === 'REGISTER'
      ? {
          title: 'Create Account',
          subtitle: 'Provision your M2 Master Ecosystem Solutions access',
          cta: 'CREATE ACCOUNT',
          loading: 'PROVISIONING...',
        }
      : authMode === 'RESET_PASSWORD'
      ? {
          title: 'Reset Access',
          subtitle: 'Recover your M2 Master Ecosystem Solutions account',
          cta: 'SEND RESET LINK',
          loading: 'SENDING...',
        }
      : {
          title: 'Welcome Back',
          emoji: '👋',
          subtitle: 'Sign in to your M2 Master Ecosystem Solutions account',
          cta: 'SIGN IN',
          loading: 'SIGNING IN...',
        };

  const handleSubmit =
    authMode === 'REGISTER'
      ? handleRegisterSubmit
      : authMode === 'RESET_PASSWORD'
      ? handleResetSubmit
      : handleLoginSubmit;

  return (
    <M2AuthShell
      tokens={tokens}
      isSuccessExit={isSuccessExit}
      header={<M2BrandHeader tokens={tokens} />}
      styleSwitcher={
        <M2AuthStyleSwitcher
          tokens={tokens}
          currentThemeId={currentThemeId}
          onSelectTheme={onSelectTheme}
          disabled={isSubmitting}
        />
      }
      stage={
        tokens.id === 'THEME_BLUE_GALAXY' ? (
          <>
            <M2DigitalEarthVisual
              tokens={tokens}
              isThinking={isSubmitting}
              shouldReduceMotion={shouldReduceMotion}
            />
            <M2AlphaCoreBadge tokens={tokens} label="BLUE GALAXY" />
          </>
        ) : (
          <>
            <M2AIAvatarDisplay
              tokens={tokens}
              isListening={isListening}
              isThinking={isSubmitting}
              isSpeaking={Boolean(successStatus)}
              shouldReduceMotion={shouldReduceMotion}
            />
            <M2AlphaCoreBadge
              tokens={tokens}
              label={tokens.id === 'THEME_PURPLE_NEXUS' ? 'PURPLE NEXUS' : 'ALPHA CORE'}
            />
          </>
        )
      }
      panel={
        <M2AuthPanel
          tokens={tokens}
          shakeKey={errorShakeKey}
          shouldReduceMotion={shouldReduceMotion}
        >
          {/* Header row: greeting + segmented 3-tab selector */}
          <div className="flex flex-row items-center justify-between gap-2 mb-2.5 sm:mb-3">
            <div className="min-w-0">
              <h2
                className={`text-base sm:text-[1.25rem] font-extrabold tracking-tight leading-tight flex items-center gap-1 ${tokens.headingClass}`}
              >
                <span className="truncate">{headingCopy.title}</span>
                {headingCopy.emoji && (
                  <span aria-hidden="true" className="text-sm sm:text-lg leading-none">
                    {headingCopy.emoji}
                  </span>
                )}
              </h2>
              <p className={`mt-0.5 text-[10px] sm:text-[11px] font-medium leading-tight truncate ${tokens.subHeadingClass}`}>
                {headingCopy.subtitle}
              </p>
            </div>

            <M2AuthTabs
              tokens={tokens}
              activeMode={authMode}
              onChangeMode={setAuthMode}
              disabled={isSubmitting}
            />
          </div>

          {/* Real error / success feedback */}
          {errorMessage && (
            <div
              role="alert"
              data-testid="m2-auth-error"
              className={`mb-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium flex items-center gap-2 ${tokens.errorBannerClass}`}
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {successStatus && (
            <div
              role="status"
              data-testid="m2-auth-success"
              className={`mb-2 px-3 py-1.5 rounded-xl border text-[11px] font-medium flex items-center gap-2 ${tokens.successBannerClass}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="leading-snug">{successStatus}</span>
            </div>
          )}

          {/* Active Auth Form */}
          <form
            id="m2-auth-form-panel"
            role="tabpanel"
            aria-labelledby={`auth-tab-${authMode.toLowerCase()}`}
            onSubmit={handleSubmit}
            className="space-y-2 sm:space-y-2.5"
            noValidate
          >
            {authMode === 'SIGN_IN' && (
              <>
                <M2UsernameInput
                  tokens={tokens}
                  id="m2-auth-username"
                  label="USERNAME"
                  value={username}
                  onChange={setUsername}
                  placeholder="m2-master or email"
                  isValid={isUsernameValid}
                  isFocused={focusedField === 'username'}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="username"
                  disabled={isSubmitting}
                />

                <M2PasswordInput
                  tokens={tokens}
                  id="m2-auth-password"
                  label="PASSWORD"
                  value={password}
                  onChange={setPassword}
                  showPassword={showPassword}
                  onToggleShowPassword={() => setShowPassword(!showPassword)}
                  isFocused={focusedField === 'password'}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                />

                {/* Remember Me + Compact Full-App Refresh Button */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <M2RememberMe
                    tokens={tokens}
                    checked={rememberMe}
                    onChange={(next) => setRememberMe?.(next)}
                    disabled={isSubmitting}
                  />

                  <span
                    aria-hidden="true"
                    className={`h-5 w-[1px] shrink-0 ${tokens.actionDividerClass}`}
                  />
                  <button
                    type="button"
                    data-testid="m2-auth-refresh-button"
                    aria-label="Refresh App"
                    title="Refresh entire app"
                    disabled={isSubmitting}
                    onClick={() => {
                      if (onRefreshApp) {
                        onRefreshApp();
                      } else if (typeof window !== 'undefined') {
                        window.location.reload();
                      }
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 h-8 sm:h-9 rounded-full border text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-55 ${tokens.biometricButtonClass}`}
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${tokens.biometricIconClass}`}
                      aria-hidden="true"
                    />
                    <span>Refresh</span>
                  </button>
                </div>
              </>
            )}

            {authMode === 'REGISTER' && (
              <>
                <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
                  <M2UsernameInput
                    tokens={tokens}
                    id="m2-register-username"
                    label="USERNAME"
                    value={username}
                    onChange={setUsername}
                    placeholder="Username"
                    isValid={isUsernameValid}
                    isFocused={focusedField === 'username'}
                    onFocus={() => setFocusedField('username')}
                    onBlur={() => setFocusedField(null)}
                    autoComplete="username"
                    disabled={isSubmitting}
                  />

                  <M2UsernameInput
                    tokens={tokens}
                    id="m2-register-email"
                    label="EMAIL"
                    value={email}
                    onChange={setEmail}
                    placeholder="you@domain.com"
                    iconType="mail"
                    inputType="email"
                    isValid={isEmailValid}
                    isFocused={focusedField === 'email'}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    autoComplete="email"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2">
                  <M2PasswordInput
                    tokens={tokens}
                    id="m2-register-password"
                    label="PASSWORD"
                    value={password}
                    onChange={setPassword}
                    showPassword={showPassword}
                    onToggleShowPassword={() => setShowPassword(!showPassword)}
                    isFocused={focusedField === 'password'}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                  />

                  <M2PasswordInput
                    tokens={tokens}
                    id="m2-register-confirm-password"
                    label="CONFIRM"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    showPassword={showPassword}
                    onToggleShowPassword={() => setShowPassword(!showPassword)}
                    isFocused={focusedField === 'confirmPassword'}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField(null)}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                  />
                </div>
              </>
            )}

            {authMode === 'RESET_PASSWORD' && (
              <>
                <M2UsernameInput
                  tokens={tokens}
                  id="m2-reset-identifier"
                  label="USERNAME OR EMAIL"
                  value={resetIdentifier}
                  onChange={setResetIdentifier}
                  placeholder="Enter your username or email"
                  iconType="mail"
                  isValid={Boolean(resetIdentifier && resetIdentifier.trim().length >= 3)}
                  isFocused={focusedField === 'resetIdentifier'}
                  onFocus={() => setFocusedField('resetIdentifier')}
                  onBlur={() => setFocusedField(null)}
                  autoComplete="username"
                  disabled={isSubmitting}
                />
                <p className={`text-[10.5px] sm:text-[11px] px-1 leading-snug ${tokens.subHeadingClass}`}>
                  We will verify your account identity through the existing M2 Master Ecosystem Solutions recovery service.
                </p>
              </>
            )}

            <div className="pt-0.5">
              <M2PrimarySignInButton
                tokens={tokens}
                label={headingCopy.cta}
                loadingLabel={headingCopy.loading}
                isLoading={isSubmitting}
                disabled={isSubmitting}
              />
            </div>
          </form>
        </M2AuthPanel>
      }
    />
  );
};
