import React from 'react';
import { cn } from '../../lib/cn';

const TONES = {
    primary: 'bg-primary-soft text-primary-soft-foreground ring-primary/20',
    accent: 'bg-accent-soft text-accent-soft-foreground ring-accent/20',
    success: 'bg-success-soft text-success-soft-foreground ring-success/20',
    warning: 'bg-warning-soft text-warning-soft-foreground ring-warning/20',
    danger: 'bg-danger-soft text-danger-soft-foreground ring-danger/20',
    info: 'bg-info-soft text-info-soft-foreground ring-info/20',
    neutral: 'bg-surface-muted text-muted-foreground ring-border-strong/50',

    /* Market category tones */
    wet: 'bg-cat-wet-soft text-cat-wet-soft-foreground ring-cat-wet/25',
    vegetables: 'bg-cat-vegetables-soft text-cat-vegetables-soft-foreground ring-cat-vegetables/25',
    meat: 'bg-cat-meat-soft text-cat-meat-soft-foreground ring-cat-meat/25',
    dry: 'bg-cat-dry-soft text-cat-dry-soft-foreground ring-cat-dry/25',

    /* Legacy tone aliases */
    emerald: 'bg-success-soft text-success-soft-foreground ring-success/20',
    blue: 'bg-info-soft text-info-soft-foreground ring-info/20',
    amber: 'bg-warning-soft text-warning-soft-foreground ring-warning/20',
    rose: 'bg-danger-soft text-danger-soft-foreground ring-danger/20',
    violet: 'bg-accent-soft text-accent-soft-foreground ring-accent/25',
    slate: 'bg-surface-muted text-muted-foreground ring-border-strong/50',
    white: 'bg-white/15 text-white ring-white/25',
};

const DOT_TONES = {
    primary: 'bg-primary',
    accent: 'bg-accent',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info',
    neutral: 'bg-muted-foreground',
    wet: 'bg-cat-wet',
    vegetables: 'bg-cat-vegetables',
    meat: 'bg-cat-meat',
    dry: 'bg-cat-dry',
    emerald: 'bg-success',
    blue: 'bg-info',
    amber: 'bg-warning',
    rose: 'bg-danger',
    violet: 'bg-accent',
    slate: 'bg-muted-foreground',
    white: 'bg-white',
};

const SIZES = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-caption',
    lg: 'px-3 py-1 text-body-sm',
};

export function Badge({ tone = 'neutral', size = 'md', dot = false, className, children, ...props }) {
    const dotClass = typeof dot === 'string' ? dot : dot ? (DOT_TONES[tone] ?? DOT_TONES.neutral) : null;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset whitespace-nowrap',
                TONES[tone] ?? TONES.neutral,
                SIZES[size] ?? SIZES.md,
                className,
            )}
            {...props}>
            {dotClass && <span className={cn('size-1.5 shrink-0 rounded-full', dotClass)} aria-hidden="true" />}
            {children}
        </span>
    );
}
