import React, { useEffect, useState } from 'react';
import { animate } from 'motion/react';
import { cn } from '../../lib/cn';
import { EASE_OUT, useReducedMotion } from '../../lib/motion';
import { Card } from './Card';

const ICON_TONES = {
    primary: 'bg-primary-soft text-primary-soft-foreground',
    accent: 'bg-accent-soft text-accent-soft-foreground',
    success: 'bg-success-soft text-success-soft-foreground',
    warning: 'bg-warning-soft text-warning-soft-foreground',
    danger: 'bg-danger-soft text-danger-soft-foreground',
    info: 'bg-info-soft text-info-soft-foreground',
    neutral: 'bg-surface-muted text-muted-foreground',

    /* Legacy tone aliases */
    emerald: 'bg-primary-soft text-primary-soft-foreground',
    blue: 'bg-info-soft text-info-soft-foreground',
    amber: 'bg-accent-soft text-accent-soft-foreground',
    slate: 'bg-surface-muted text-muted-foreground',
};

const TREND_TONES = {
    positive: 'bg-success-soft text-success-soft-foreground',
    negative: 'bg-danger-soft text-danger-soft-foreground',
    neutral: 'bg-surface-muted text-muted-foreground',
};

function AnimatedCounter({ value, prefix = '', suffix = '', decimals = 0, formatValue }) {
    const prefersReducedMotion = useReducedMotion();
    const [display, setDisplay] = useState(prefersReducedMotion ? value : 0);

    useEffect(() => {
        if (prefersReducedMotion) {
            setDisplay(value);
            return undefined;
        }

        const controls = animate(0, value, {
            duration: 0.6,
            ease: EASE_OUT,
            onUpdate: (latest) => setDisplay(latest),
        });

        return () => controls.stop();
    }, [value, prefersReducedMotion]);

    if (formatValue) {
        return formatValue(display);
    }

    const formatted = Number(display).toLocaleString('en-PH', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

    return `${prefix}${formatted}${suffix}`;
}

export function StatCard({
    icon,
    label,
    value,
    hint,
    tone = 'primary',
    trend,
    trendTone = 'neutral',
    prefix = '',
    suffix = '',
    decimals = 0,
    formatValue,
    interactive = true,
    className,
}) {
    const isNumeric = typeof value === 'number' && Number.isFinite(value);

    return (
        <Card
            interactive={interactive}
            padding="md"
            className={cn(
                'group relative overflow-hidden transition-all duration-300 ease-out',
                interactive && 'hover:-translate-y-1 hover:shadow-card-hover',
                className,
            )}>
            {interactive && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-palengke-terracotta transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
            )}
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-body-sm font-medium text-muted-foreground">{label}</p>
                    <p className="mt-2 font-display text-h2 tabular-nums text-foreground">
                        {isNumeric ? (
                            <AnimatedCounter
                                value={value}
                                prefix={prefix}
                                suffix={suffix}
                                decimals={decimals}
                                formatValue={formatValue}
                            />
                        ) : (
                            value
                        )}
                    </p>
                    {(hint || trend) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            {trend && (
                                <span
                                    className={cn(
                                        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold',
                                        TREND_TONES[trendTone] ?? TREND_TONES.neutral,
                                    )}>
                                    {trend}
                                </span>
                            )}
                            {hint && <p className="text-caption text-muted-foreground">{hint}</p>}
                        </div>
                    )}
                </div>

                {icon && (
                    <span
                        className={cn(
                            'grid size-11 shrink-0 place-items-center rounded-control text-base',
                            ICON_TONES[tone] ?? ICON_TONES.primary,
                        )}
                        aria-hidden="true">
                        {typeof icon === 'string' ? <i className={icon} /> : icon}
                    </span>
                )}
            </div>
        </Card>
    );
}
