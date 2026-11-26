import React from 'react';
import { Link } from '@inertiajs/react';
import clsx from 'clsx';

export function Container({ className, children }) {
    return <div className={clsx('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>;
}

const buttonVariants = {
    primary: 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700',
    dark: 'bg-slate-900 text-white shadow-sm hover:bg-slate-800',
    outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    ghost: 'text-slate-700 hover:bg-slate-100',
    soft: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
};

const buttonSizes = {
    sm: 'min-h-10 px-4 text-sm',
    md: 'min-h-11 px-5 text-sm',
    lg: 'min-h-12 px-6 text-base',
};

export function Button({ href, variant = 'primary', size = 'md', className, children, type, ...props }) {
    const classes = clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60',
        buttonVariants[variant] ?? buttonVariants.primary,
        buttonSizes[size] ?? buttonSizes.md,
        className,
    );

    if (href) {
        return (
            <Link href={href} className={classes} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button type={type ?? 'button'} className={classes} {...props}>
            {children}
        </button>
    );
}

const badgeTones = {
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    rose: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    white: 'bg-white/10 text-white ring-white/20',
};

export function Badge({ tone = 'slate', dot, className, children }) {
    return (
        <span
            className={clsx(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
                badgeTones[tone] ?? badgeTones.slate,
                className,
            )}>
            {dot && <span className={clsx('size-1.5 rounded-full', dot)} aria-hidden="true" />}
            {children}
        </span>
    );
}

export function Card({ as: Tag = 'article', className, children, ...props }) {
    return (
        <Tag className={clsx('rounded-card border border-slate-200/80 bg-white shadow-card', className)} {...props}>
            {children}
        </Tag>
    );
}

const statTones = {
    emerald: 'bg-emerald-50 text-emerald-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    slate: 'bg-slate-100 text-slate-700',
};

export function StatCard({ icon, label, value, hint, tone = 'emerald' }) {
    return (
        <Card className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
                    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
                </div>
                <span className={clsx('grid size-11 place-items-center rounded-xl text-base', statTones[tone])} aria-hidden="true">
                    <i className={icon}></i>
                </span>
            </div>
        </Card>
    );
}

export function SectionHeading({ eyebrow, title, description, action, className }) {
    return (
        <div className={clsx('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
            <div className="max-w-2xl">
                {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">{eyebrow}</p>}
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">{title}</h2>
                {description && <p className="mt-2 text-sm leading-relaxed text-slate-600 text-pretty">{description}</p>}
            </div>
            {action}
        </div>
    );
}

export function Field({ label, htmlFor, hint, error, required, children }) {
    return (
        <div>
            <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700">
                {label}
                {required && (
                    <span className="ml-0.5 text-rose-600" aria-hidden="true">
                        *
                    </span>
                )}
            </label>
            <div className="mt-1.5">{children}</div>
            {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
            {error && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

const alertTones = {
    info: { wrap: 'border-blue-200 bg-blue-50 text-blue-900', icon: 'fa-circle-info text-blue-600', role: 'status' },
    success: { wrap: 'border-emerald-200 bg-emerald-50 text-emerald-900', icon: 'fa-circle-check text-emerald-600', role: 'status' },
    warning: { wrap: 'border-amber-200 bg-amber-50 text-amber-900', icon: 'fa-triangle-exclamation text-amber-600', role: 'status' },
    error: { wrap: 'border-rose-200 bg-rose-50 text-rose-900', icon: 'fa-circle-exclamation text-rose-600', role: 'alert' },
};

export function Alert({ tone = 'info', title, children }) {
    const current = alertTones[tone] ?? alertTones.info;

    return (
        <div className={clsx('flex items-start gap-3 rounded-2xl border p-4 text-sm', current.wrap)} role={current.role}>
            <i className={clsx('fa-solid mt-0.5', current.icon)} aria-hidden="true"></i>
            <div className="space-y-1">
                {title && <p className="font-semibold">{title}</p>}
                <div className="leading-relaxed">{children}</div>
            </div>
        </div>
    );
}

export const inputClass =
    'block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 aria-[invalid=true]:border-rose-400';
