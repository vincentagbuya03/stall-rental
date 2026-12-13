import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
    ArrowUp,
    Clock,
    LayoutDashboard,
    LogIn,
    MapPin,
    Menu,
    Moon,
    Phone,
    Sun,
    X,
} from 'lucide-react';
import { Alert, BasistaSeal, Button, Container } from '../Components/ui';
import { cn } from '../lib/cn';
import { DURATION, EASE_OUT, pageTransition, useReducedMotion } from '../lib/motion';
import { useTheme } from '../lib/theme';

const NAV_LINKS = [
    { href: '/', label: 'Home' },
    { href: '/stalls', label: 'Stalls & Map' },
    { href: '/apply', label: 'Apply for Stall' },
    { href: '/track', label: 'Track Application' },
];

const FOOTER_SECTIONS = [
    { label: 'Wet market', desc: 'fish, pork, beef & poultry', dot: 'bg-cat-wet' },
    { label: 'Vegetables', desc: 'fresh produce & fruits', dot: 'bg-cat-vegetables' },
    { label: 'Meat', desc: 'butcher & dressed poultry', dot: 'bg-cat-meat' },
    { label: 'Dry goods', desc: 'apparel, rice & household', dot: 'bg-cat-dry' },
];

export default function PublicLayout({ children }) {
    const page = usePage();
    const { auth, flash } = page.props;
    const url = page.url;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [showBackToTop, setShowBackToTop] = useState(false);
    const { resolvedTheme, setTheme } = useTheme();
    const prefersReducedMotion = useReducedMotion();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY;
            setScrolled(y > 12);
            setShowBackToTop(y > 380);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const isActive = (href) => (href === '/' ? url === '/' : url.startsWith(href));

    const dashboardHref =
        auth?.user?.role === 'admin'
            ? '/admin/dashboard'
            : auth?.user?.role === 'collector'
              ? '/collector/dashboard'
              : '/vendor/dashboard';

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [url]);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return undefined;
        }
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileMenuOpen]);

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground antialiased">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-foreground focus:shadow-raised">
                Skip to content
            </a>

            {/* Municipal Utility Strip */}
            <div className="border-b border-primary-800/70 bg-primary-900 px-4 py-2 text-caption text-primary-100/90">
                <Container className="flex flex-col items-center justify-between gap-1 sm:flex-row">
                    <p className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-accent-400" aria-hidden="true" />
                        <span className="font-semibold text-white">Republic of the Philippines</span>
                        <span className="text-primary-300/60" aria-hidden="true">|</span>
                        <span>Municipality of Basista, Pangasinan</span>
                    </p>
                    <p className="hidden text-[11px] text-primary-200/90 sm:block">
                        Municipal Economic Enterprise Development Office (MEEDO) &middot; Open Daily 4:00 AM – 7:00 PM
                    </p>
                </Container>
            </div>

            {/* Sticky Navigation Bar with scrolled glass & shadow transition */}
            <header
                className={cn(
                    'sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-300 ease-out',
                    scrolled
                        ? 'border-border bg-surface/98 shadow-[0_4px_18px_rgba(28,26,22,0.08)]'
                        : 'border-border/80 bg-surface/90 shadow-none',
                )}>
                {!prefersReducedMotion && (
                    <motion.div
                        style={{ scaleX }}
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2.5px] origin-left bg-gradient-to-r from-primary-700 via-palengke-yellow to-palengke-terracotta"
                    />
                )}
                <Container>
                    <div className="flex h-[4.5rem] items-center justify-between gap-4">
                        <Link
                            href="/"
                            className="group flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
                            <BasistaSeal size="md" className="transition-transform duration-300 ease-out group-hover:scale-105" />
                            <span className="font-display text-body-lg font-bold tracking-tight text-foreground">
                                Basista Public Market
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
                            {NAV_LINKS.map((link) => {
                                const active = isActive(link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'relative rounded-control px-3.5 py-2 text-body-sm font-semibold transition-colors duration-250 ease-out',
                                            'after:absolute after:bottom-0.5 after:left-1/2 after:h-[3px] after:-translate-x-1/2 after:rounded-full after:bg-palengke-terracotta after:transition-[width] after:duration-250 after:ease-out after:content-[""]',
                                            active
                                                ? 'bg-primary-soft text-primary-soft-foreground after:w-7'
                                                : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground after:w-0 hover:after:w-7',
                                        )}>
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="hidden items-center gap-2.5 md:flex">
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

                            {auth?.user ? (
                                <Button href={dashboardHref} size="sm" leftIcon={<LayoutDashboard className="size-4" />}>
                                    Dashboard
                                </Button>
                            ) : (
                                <Button href="/login" size="sm" variant="primary" leftIcon={<LogIn className="size-4" />}>
                                    Sign in
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 md:hidden">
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

                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((open) => !open)}
                                aria-label="Toggle navigation menu"
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-nav"
                                className="grid size-10 place-items-center rounded-control border border-border bg-surface text-foreground transition hover:bg-surface-muted">
                                {mobileMenuOpen ? (
                                    <X className="size-5" aria-hidden="true" />
                                ) : (
                                    <Menu className="size-5" aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence initial={false}>
                        {mobileMenuOpen && (
                            <motion.nav
                                id="mobile-nav"
                                aria-label="Mobile"
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                                exit={{ opacity: 0, y: -6, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                                className="border-t border-border pb-4 pt-2 md:hidden">
                                <ul className="space-y-1">
                                    {NAV_LINKS.map((link) => {
                                        const active = isActive(link.href);
                                        return (
                                            <li key={link.href}>
                                                <Link
                                                    href={link.href}
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    aria-current={active ? 'page' : undefined}
                                                    className={cn(
                                                        'block rounded-control px-3.5 py-2.5 text-body-sm font-semibold transition',
                                                        active
                                                            ? 'border-l-2 border-primary bg-primary-soft text-primary-soft-foreground'
                                                            : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                                                    )}>
                                                    {link.label}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <div className="mt-3 border-t border-border pt-3">
                                    <Button
                                        href={auth?.user ? dashboardHref : '/login'}
                                        className="w-full"
                                        size="md"
                                        leftIcon={auth?.user ? <LayoutDashboard className="size-4" /> : <LogIn className="size-4" />}>
                                        {auth?.user ? 'Open dashboard' : 'Sign in to portal'}
                                    </Button>
                                </div>
                            </motion.nav>
                        )}
                    </AnimatePresence>
                </Container>
            </header>

            {flash?.success && (
                <Container className="pt-4">
                    <Alert tone="success" title="Success">
                        {flash.success}
                    </Alert>
                </Container>
            )}
            {flash?.error && (
                <Container className="pt-4">
                    <Alert tone="error" title="Something went wrong">
                        {flash.error}
                    </Alert>
                </Container>
            )}

            <motion.main
                id="main-content"
                tabIndex={-1}
                key={url}
                initial={pageTransition.initial}
                animate={pageTransition.animate}
                className="flex-1">
                {children}
            </motion.main>

            {/* Warm Heritage Municipal Footer */}
            <footer className="mt-16 border-t border-primary-800 bg-primary-950 text-primary-100/80">
                <Container className="py-12">
                    <div className="grid gap-8 md:grid-cols-4">
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 font-display text-body font-bold text-white">
                                <BasistaSeal size="sm" />
                                <div className="leading-tight">
                                    <div>Basista Public Market</div>
                                    <div className="text-[11px] font-medium text-palengke-yellow">
                                        Province of Pangasinan
                                    </div>
                                </div>
                            </div>
                            <p className="text-body-sm leading-relaxed text-primary-100/75">
                                Municipal Economic Enterprise Development Office (MEEDO), Local Government Unit of Basista,
                                Pangasinan.
                            </p>
                        </div>

                        <div>
                            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-200">
                                Portal services
                            </h2>
                            <ul className="space-y-2 text-body-sm">
                                <li>
                                    <Link href="/stalls" className="transition hover:text-accent-300">
                                        Market stall directory
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/apply" className="transition hover:text-accent-300">
                                        Stall rental application
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/track" className="transition hover:text-accent-300">
                                        Application tracker
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/login" className="transition hover:text-accent-300">
                                        Tenant &amp; collector portal
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-200">
                                Market sections
                            </h2>
                            <ul className="space-y-2 text-body-sm">
                                {FOOTER_SECTIONS.map((sec) => (
                                    <li key={sec.label} className="flex items-center gap-2">
                                        <span className={cn('size-2 shrink-0 rounded-full', sec.dot)} aria-hidden="true" />
                                        <span>
                                            <span className="font-medium text-white">{sec.label}:</span> {sec.desc}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-200">
                                Municipal support
                            </h2>
                            <ul className="space-y-2.5 text-body-sm text-primary-100/90">
                                <li className="flex items-start gap-2">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                                    <span>Poblacion, Basista, Pangasinan</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <Phone className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                                    <span>(075) 522-0000</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <Clock className="mt-0.5 size-4 shrink-0 text-accent-400" aria-hidden="true" />
                                    <span>Daily, 4:00 AM – 7:00 PM</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-primary-800/80 pt-6 text-caption text-primary-200/70 sm:flex-row">
                        <p>&copy; {new Date().getFullYear()} Municipal Government of Basista, Pangasinan. All rights reserved.</p>
                        <p className="flex flex-wrap items-center gap-3">
                            <span>Republic Act 7160</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>Basista Municipal Revenue Code</span>
                        </p>
                    </div>
                </Container>
            </footer>

            {/* Floating Scroll-to-Top Button */}
            <AnimatePresence>
                {showBackToTop && (
                    <motion.button
                        type="button"
                        initial={{ opacity: 0, scale: 0.85, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                        exit={{ opacity: 0, scale: 0.85, y: 12, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                        onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })}
                        aria-label="Scroll back to top"
                        className="fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full bg-palengke-terracotta text-white shadow-[0_8px_24px_rgba(200,75,40,0.4)] transition duration-300 ease-out hover:-translate-y-1 hover:bg-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                        <ArrowUp className="size-5" aria-hidden="true" />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
}
