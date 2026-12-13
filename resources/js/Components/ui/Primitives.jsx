import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../lib/cn';
import { inputBaseClass } from './Input';

export function Container({ className, children, ...props }) {
    return (
        <div className={cn('mx-auto w-full max-w-7xl px-page', className)} {...props}>
            {children}
        </div>
    );
}

export function SectionHeading({ eyebrow, title, description, action, className }) {
    return (
        <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
            <div className="max-w-2xl">
                {eyebrow && (
                    <p className="text-caption font-bold uppercase tracking-[0.14em] text-primary">
                        {eyebrow}
                    </p>
                )}
                <h2 className="mt-1.5 font-display text-h2 text-foreground">{title}</h2>
                {description && <p className="mt-2 text-body-sm text-muted-foreground">{description}</p>}
            </div>
            {action}
        </div>
    );
}

export function Field({ label, htmlFor, hint, error, required, children }) {
    return (
        <div>
            <label htmlFor={htmlFor} className="block text-body-sm font-semibold text-foreground">
                {label}
                {required && (
                    <span className="ml-0.5 text-danger" aria-hidden="true">
                        *
                    </span>
                )}
            </label>
            <div className="mt-1.5">{children}</div>
            {hint && !error && <p className="mt-1.5 text-caption text-muted-foreground">{hint}</p>}
            {error && (
                <p className="mt-1.5 text-caption font-medium text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

const ALERT_TONES = {
    info: {
        wrap: 'border-info/25 bg-info-soft text-info-soft-foreground',
        Icon: Info,
        role: 'status',
    },
    success: {
        wrap: 'border-success/25 bg-success-soft text-success-soft-foreground',
        Icon: CheckCircle2,
        role: 'status',
    },
    warning: {
        wrap: 'border-warning/25 bg-warning-soft text-warning-soft-foreground',
        Icon: AlertTriangle,
        role: 'status',
    },
    error: {
        wrap: 'border-danger/25 bg-danger-soft text-danger-soft-foreground',
        Icon: AlertCircle,
        role: 'alert',
    },
};

export function Alert({ tone = 'info', title, className, children }) {
    const current = ALERT_TONES[tone] ?? ALERT_TONES.info;
    const Icon = current.Icon;

    return (
        <div
            className={cn('flex items-start gap-3 rounded-card border p-4 text-body-sm', current.wrap, className)}
            role={current.role}>
            <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
                {title && <p className="font-semibold">{title}</p>}
                <div className="leading-relaxed">{children}</div>
            </div>
        </div>
    );
}

export const inputClass = inputBaseClass;
