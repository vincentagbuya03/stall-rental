import React from 'react';
import { Link } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

const VARIANTS = {
    primary: 'btn-primary bg-primary-700 text-white shadow-soft hover:bg-primary-800',
    accent: 'btn-accent bg-palengke-terracotta text-white shadow-soft hover:bg-accent-800',
    sun: 'bg-palengke-yellow text-[#1c1a16] shadow-soft hover:brightness-95',
    secondary: 'bg-surface-muted text-foreground border border-border hover:bg-surface-sunken',
    outline: 'border border-border-strong bg-surface text-foreground hover:bg-surface-muted',
    ghost: 'text-foreground hover:bg-surface-muted',
    soft: 'bg-primary-soft text-primary-soft-foreground hover:opacity-90',
    danger: 'bg-danger text-white shadow-soft hover:opacity-90',
    dark: 'bg-foreground text-background shadow-soft hover:opacity-90',
};

const SIZES = {
    xs: 'min-h-8 px-3 text-xs rounded-lg',
    sm: 'min-h-9 px-3.5 text-sm rounded-control',
    md: 'min-h-11 px-5 text-sm rounded-control',
    lg: 'min-h-12 px-6 text-base rounded-control',
    icon: 'size-10 p-0 rounded-control',
};

export const Button = React.forwardRef(function Button(
    {
        href,
        variant = 'primary',
        size = 'md',
        loading = false,
        disabled = false,
        leftIcon,
        rightIcon,
        className,
        children,
        type = 'button',
        ...props
    },
    ref,
) {
    const isDisabled = disabled || loading;

    const classes = cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition duration-150 ease-smooth select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'active:scale-[0.99] disabled:pointer-events-none disabled:opacity-55',
        VARIANTS[variant] ?? VARIANTS.primary,
        SIZES[size] ?? SIZES.md,
        className,
    );

    const content = (
        <>
            {loading ? (
                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
                leftIcon && <span className="inline-flex shrink-0 items-center" aria-hidden="true">{leftIcon}</span>
            )}
            {children}
            {!loading && rightIcon && (
                <span className="inline-flex shrink-0 items-center" aria-hidden="true">{rightIcon}</span>
            )}
        </>
    );

    if (href && !isDisabled) {
        return (
            <Link ref={ref} href={href} className={classes} {...props}>
                {content}
            </Link>
        );
    }

    return (
        <button
            ref={ref}
            type={type}
            disabled={isDisabled}
            aria-busy={loading || undefined}
            className={classes}
            {...props}>
            {content}
        </button>
    );
});
