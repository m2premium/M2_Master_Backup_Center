// src/components/common/M2Button.tsx
// Authoritative M2 Master Global Button System
// Standardizes semantic variants, sizes, contrast, accessibility, and responsive behavior.

import React, { forwardRef, ReactNode, ComponentType } from 'react';
import { Loader2 } from 'lucide-react';

export type M2ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'ghost'
  | 'outline'
  | 'disabled';

export type M2ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface M2ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: M2ButtonVariant;
  size?: M2ButtonSize;
  icon?: ReactNode | ComponentType<{ className?: string }>;
  iconRight?: ReactNode | ComponentType<{ className?: string }>;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
}

export const M2Button = forwardRef<HTMLButtonElement, M2ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'sm',
      icon,
      iconRight,
      iconPosition = 'left',
      isLoading = false,
      fullWidth = false,
      disabled = false,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isActuallyDisabled = disabled || isLoading || variant === 'disabled';
    const effectiveVariant = isActuallyDisabled ? 'disabled' : variant;

    // Base structural classes
    const baseClasses =
      'inline-flex items-center justify-center font-medium transition-all duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-slate-950 active:scale-[0.98] leading-none';

    // Size mappings
    const sizeClasses: Record<M2ButtonSize, string> = {
      xs: 'h-7 min-h-[28px] px-2 py-1 text-[11px] rounded-md gap-1.5',
      sm: 'h-8 min-h-[32px] px-3 py-1.5 text-xs rounded-lg gap-2',
      md: 'h-9 min-h-[36px] px-4 py-2 text-xs sm:text-sm rounded-lg gap-2 font-semibold',
      lg: 'h-11 min-h-[44px] px-5 py-2.5 text-sm sm:text-base rounded-xl gap-2.5 font-bold',
    };

    // Semantic variant styles with guaranteed high contrast against dark UI
    const variantClasses: Record<M2ButtonVariant, string> = {
      primary:
        'bg-cyan-500 text-slate-950 font-bold border border-cyan-300 shadow-[0_0_14px_rgba(6,182,212,0.35)] hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.55)] hover:-translate-y-0.5 focus-visible:ring-cyan-400',
      secondary:
        'bg-slate-800 text-slate-100 font-semibold border border-slate-600/80 shadow-sm hover:bg-slate-700 hover:border-slate-500 hover:text-white hover:-translate-y-0.5 focus-visible:ring-slate-400',
      success:
        'bg-emerald-600 text-white font-semibold border border-emerald-400/80 shadow-[0_0_12px_rgba(16,185,129,0.3)] hover:bg-emerald-500 hover:shadow-[0_0_18px_rgba(16,185,129,0.5)] hover:-translate-y-0.5 focus-visible:ring-emerald-400',
      warning:
        'bg-amber-500 text-slate-950 font-bold border border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.35)] hover:bg-amber-400 hover:shadow-[0_0_18px_rgba(245,158,11,0.55)] hover:-translate-y-0.5 focus-visible:ring-amber-400',
      danger:
        'bg-rose-600 text-white font-semibold border border-rose-400/80 shadow-[0_0_12px_rgba(244,63,94,0.3)] hover:bg-rose-500 hover:shadow-[0_0_18px_rgba(244,63,94,0.5)] hover:-translate-y-0.5 focus-visible:ring-rose-400',
      info:
        'bg-sky-600 text-white font-semibold border border-sky-400/80 shadow-[0_0_12px_rgba(14,165,233,0.3)] hover:bg-sky-500 hover:shadow-[0_0_18px_rgba(14,165,233,0.5)] hover:-translate-y-0.5 focus-visible:ring-sky-400',
      ghost:
        'bg-transparent text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent hover:border-slate-700/60 focus-visible:ring-slate-400',
      outline:
        'bg-slate-900/70 text-slate-200 border border-slate-600/80 hover:bg-slate-800 hover:text-white hover:border-cyan-400/60 hover:shadow-[0_0_10px_rgba(6,182,212,0.2)] hover:-translate-y-0.5 focus-visible:ring-cyan-400',
      disabled:
        'bg-slate-900/50 text-slate-500 border border-slate-800/70 cursor-not-allowed pointer-events-none opacity-60 shadow-none',
    };

    // Width class
    const widthClass = fullWidth ? 'w-full' : '';

    // Icon size helper
    const iconSizeClasses: Record<M2ButtonSize, string> = {
      xs: 'w-3 h-3 shrink-0',
      sm: 'w-3.5 h-3.5 shrink-0',
      md: 'w-4 h-4 shrink-0',
      lg: 'w-4.5 h-4.5 shrink-0',
    };

    const renderIconElement = (
      iconInput: ReactNode | ComponentType<{ className?: string }>,
      defaultClass: string
    ) => {
      if (!iconInput) return null;

      // 1. If it's already an instantiated React element (e.g. <Globe className="..." />)
      if (React.isValidElement(iconInput)) {
        return React.cloneElement(iconInput as React.ReactElement<{ className?: string }>, {
          className: `${(iconInput.props as { className?: string })?.className || ''} ${defaultClass}`.trim(),
        });
      }

      // 2. If it's a React component (function component, class, or React.forwardRef / memo object from lucide-react)
      if (
        typeof iconInput === 'function' ||
        (typeof iconInput === 'object' &&
          iconInput !== null &&
          ('render' in iconInput || '$$typeof' in iconInput))
      ) {
        const IconComponent = iconInput as ComponentType<{ className?: string }>;
        return <IconComponent className={defaultClass} />;
      }

      // 3. Fallback for renderable primitives (strings, numbers)
      if (typeof iconInput === 'string' || typeof iconInput === 'number') {
        return <span className={defaultClass}>{iconInput}</span>;
      }

      return null;
    };

    const renderedLeftIcon = isLoading ? (
      <Loader2 className={`${iconSizeClasses[size]} animate-spin`} />
    ) : iconPosition === 'left' && icon ? (
      renderIconElement(icon, iconSizeClasses[size])
    ) : null;

    const renderedRightIcon = iconRight
      ? renderIconElement(iconRight, iconSizeClasses[size])
      : iconPosition === 'right' && icon
      ? renderIconElement(icon, iconSizeClasses[size])
      : null;

    const renderChildren = () => {
      if (children === null || children === undefined || children === false || children === true) {
        return null;
      }
      // If children is a primitive string or number
      if (typeof children === 'string' || typeof children === 'number') {
        return <span className="truncate">{children}</span>;
      }
      // If children is already a valid React element
      if (React.isValidElement(children)) {
        return <span className="truncate">{children}</span>;
      }
      // If children is a React component / forwardRef object (e.g. {$$typeof, render} from lucide-react)
      if (
        typeof children === 'function' ||
        (typeof children === 'object' &&
          children !== null &&
          ('render' in (children as any) || '$$typeof' in (children as any)))
      ) {
        const Comp = children as unknown as ComponentType<{ className?: string }>;
        return (
          <span className="truncate inline-flex items-center">
            <Comp className={iconSizeClasses[size]} />
          </span>
        );
      }
      // If children is an array
      if (Array.isArray(children)) {
        return (
          <span className="truncate">
            {children.map((child, idx) => {
              if (
                typeof child === 'object' &&
                child !== null &&
                !React.isValidElement(child) &&
                ('render' in child || '$$typeof' in child)
              ) {
                const ChildComp = child as unknown as ComponentType<{ className?: string }>;
                return <ChildComp key={idx} className={iconSizeClasses[size]} />;
              }
              return child;
            })}
          </span>
        );
      }
      return null;
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isActuallyDisabled}
        aria-disabled={isActuallyDisabled}
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[effectiveVariant]} ${widthClass} ${className}`}
        {...props}
      >
        {renderedLeftIcon}
        {renderChildren()}
        {renderedRightIcon}
      </button>
    );
  }
);

M2Button.displayName = 'M2Button';
