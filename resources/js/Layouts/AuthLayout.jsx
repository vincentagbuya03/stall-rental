import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Moon, ShieldCheck, Store, Sun } from 'lucide-react';
import { Alert, Badge, BasistaSeal } from '../Components/ui';
import { pageTransition } from '../lib/motion';
import { useTheme } from '../lib/theme';

const HIGHLIGHTS = [
    'Official municipal lease rates & transparent billing',
    'Digital Statements of Account & GCash verification',
    'Direct access for MEEDO staff, collectors, and vendors',
];

export default function AuthLayout({ title = 'Sign in', subtitle, badge, maxWidthClass = 'max-w-md', children }) {
    const { flash } = usePage().props;
    const { resolvedTheme, setTheme } = useTheme();

    return (
        <div className="grid min-h-screen bg-background text-foreground antialiased lg:grid-cols-12">
            <Head title={`${title} - Basista Public Market`} />

            {/* Warm Municipal Branding Column (Desktop) */}
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary-900 p-10 text-primary-50 lg:col-span-5 lg:flex xl:p-14">
                <div
                    className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-accent-500/20 blur-3xl"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-primary-500/25 blur-3xl"
                    aria-hidden="true"
                />

                <div className="relative z-10">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80">
                        <BasistaSeal size="md" />
                        <div className="leading-tight">
                            <p className="font-display text-body font-bold text-white">Basista Public Market</p>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-palengke-yellow">
                                Municipality of Basista · Pangasinan
                            </p>
                        </div>
                    </Link>

                    <div className="mt-14 space-y-5">
                        <Badge tone="white" dot="bg-accent-400">
                            Official Municipal Portal
                        </Badge>
                        <h2 className="font-display text-h1 text-white">
                            Warm service for Basista&apos;s market community.
                        </h2>
                        <p className="max-w-md text-body text-primary-100/85">
                            Manage stall leases, verify monthly collections, and keep municipal market records accurate in one
                            trusted portal.
                        </p>
                    </div>

                    <ul className="mt-10 space-y-3 text-body-sm text-primary-100/90">
                        {HIGHLIGHTS.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-6 text-caption text-primary-200/80">
                    <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-4 text-accent-400" aria-hidden="true" />
                        LGU Basista, Pangasinan
                    </span>
                    <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-accent-300">
                        <ArrowLeft className="size-3.5" aria-hidden="true" />
                        Public portal
                    </Link>
                </div>
            </aside>

            {/* Form Column */}
            <div className="flex flex-col lg:col-span-7">
                <div className="flex items-center justify-between px-4 py-4 sm:px-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-control px-2.5 py-1.5 text-body-sm font-semibold text-muted-foreground transition hover:bg-surface-muted hover:text-foreground lg:invisible">
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Back to portal
                    </Link>

                    <button
                        type="button"
                        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                        aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                        className="grid size-10 place-items-center rounded-control border border-border bg-surface text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                        {resolvedTheme === 'dark' ? (
                            <Sun className="size-4" aria-hidden="true" />
                        ) : (
                            <Moon className="size-4" aria-hidden="true" />
                        )}
                    </button>
                </div>

                <main className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-8">
                    <motion.div
                        initial={pageTransition.initial}
                        animate={pageTransition.animate}
                        className={`w-full ${maxWidthClass} space-y-6`}>
                        <div className="space-y-2 text-center lg:text-left">
                            {badge && <div className="flex justify-center lg:justify-start">{badge}</div>}
                            <h1 className="font-display text-h2 text-foreground">{title}</h1>
                            {subtitle && <p className="text-body-sm text-muted-foreground">{subtitle}</p>}
                        </div>

                        {flash?.success && (
                            <Alert tone="success" title="Success">
                                {flash.success}
                            </Alert>
                        )}
                        {flash?.error && (
                            <Alert tone="error" title="Sign in failed">
                                {flash.error}
                            </Alert>
                        )}

                        {children}
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
