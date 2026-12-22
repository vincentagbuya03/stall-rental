import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'motion/react';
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
    const lenisRef = useRef(null);
    const progressRef = useRef(null);

    // Mount Lenis smooth inertial scrolling with lenis.dev exponential momentum curve
    useEffect(() => {
        if (prefersReducedMotion || typeof window === 'undefined') {
            return undefined;
        }

        const lenis = new Lenis({
            autoRaf: true,
            duration: 1.35,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.5,
        });
        lenisRef.current = lenis;

        return () => {
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [prefersReducedMotion]);

    // Reset scroll position on Inertia route changes
    useEffect(() => {
        setMobileMenuOpen(false);
        if (lenisRef.current) {
            lenisRef.current.scrollTo(0, { immediate: true });
        }
    }, [url]);

    // Header elevation, back-to-top visibility, and scroll-progress fallback for browsers without CSS scroll()
    useEffect(() => {
        const supportsCssScrollTimeline =
            typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline', 'scroll()');

        const onScroll = () => {
            const y = window.scrollY;
            setScrolled(y > 16);
            setShowBackToTop(y > 420);

            if (!supportsCssScrollTimeline && !prefersReducedMotion && progressRef.current) {
                const scrollable = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
                progressRef.current.style.transform = `scaleX(${ratio})`;
            }
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [prefersReducedMotion]);

    const isActive = (href) => (href === '/' ? url === '/' : url.startsWith(href));

    const dashboardHref =
        auth?.user?.role === 'admin'
            ? '/admin/dashboard'
            : auth?.user?.role === 'collector'
              ? '/collector/dashboard'
              : '/vendor/dashboard';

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

    const handleScrollToTop = () => {
        if (lenisRef.current && !prefersReducedMotion) {
            lenisRef.current.scrollTo(0, { duration: 1.1 });
            return;
        }
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    };

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground antialiased">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-foreground focus:shadow-raised">
                Skip to content
            </a>

            {/* Editorial Municipal Utility Bar */}
            <div className="border-b border-white/10 bg-[#090c0a] px-4 py-2 text-[11px] font-medium tracking-wide text-white/75">
                <Container className="flex flex-col items-center justify-between gap-1 sm:flex-row">
                    <p className="flex items-center gap-2 font-mono uppercase">
                        <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                        <span className="font-semibold text-white">Republic of the Philippines</span>
                        <span className="text-white/30" aria-hidden="true">/</span>
                        <span>Municipality of Basista, Pangasinan</span>
                    </p>
                    <p className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-white/60 sm:block">
                        MEEDO &middot; Open Daily 04:00 – 19:00
                    </p>
                </Container>
            </div>

            {/* Sticky Architectural Glass Navigation Bar */}
            <header
                className={cn(
                    'sticky top-0 z-40 border-b backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 ease-out',
                    scrolled
                        ? 'border-border bg-surface/92 shadow-[0_8px_30px_rgba(9,12,10,0.08)]'
                        : 'border-border/60 bg-surface/80 shadow-none',
                )}>
                {!prefersReducedMotion && (
                    <div
                        ref={progressRef}
                        aria-hidden="true"
                        className="editorial-scroll-progress pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-gradient-to-r from-emerald-500 via-palengke-yellow to-palengke-terracotta"
                    />
                )}
                <Container>
                    <div className="flex h-[4.5rem] items-center justify-between gap-4">
                        <Link
                            href="/"
                            className="group flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface">
                            <BasistaSeal size="md" className="transition-transform duration-300 ease-out group-hover:scale-105" />
                            <div className="leading-tight">
                                <span className="block font-display text-body font-extrabold tracking-tight text-foreground">
                                    Basista Market
                                </span>
                                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    Stall Rental Portal
                                </span>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-1 rounded-full border border-border/80 bg-surface-muted/60 p-1 md:flex" aria-label="Primary">
                            {NAV_LINKS.map((link) => {
                                const active = isActive(link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'rounded-full px-4 py-1.5 text-body-sm font-semibold transition-colors duration-200 ease-out',
                                            active
                                                ? 'bg-[#090c0a] text-white shadow-xs dark:bg-emerald-500 dark:text-[#090c0a]'
                                                : 'text-muted-foreground hover:text-foreground',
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
                                className="grid size-10 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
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
                                className="grid size-10 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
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
                                className="grid size-10 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:bg-surface-muted">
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

            {/* Editorial Obsidian Municipal Footer */}
            <footer className="border-t border-white/10 bg-[#090c0a] text-white/75">
                <Container className="py-14">
                    <div className="grid gap-10 md:grid-cols-4">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 font-display text-body font-bold text-white">
                                <BasistaSeal size="sm" />
                                <div className="leading-tight">
                                    <div>Basista Public Market</div>
                                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-palengke-yellow">
                                        Province of Pangasinan
                                    </div>
                                </div>
                            </div>
                            <p className="text-body-sm leading-relaxed text-white/60">
                                Municipal Economic Enterprise Development Office (MEEDO), Local Government Unit of Basista,
                                Pangasinan.
                            </p>
                        </div>

                        <div>
                            <h2 className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                                01 // Portal Services
                            </h2>
                            <ul className="space-y-2.5 text-body-sm">
                                <li>
                                    <Link href="/stalls" className="transition hover:text-white">
                                        Market stall directory
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/apply" className="transition hover:text-white">
                                        Stall rental application
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/track" className="transition hover:text-white">
                                        Application tracker
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/login" className="transition hover:text-white">
                                        Tenant &amp; collector portal
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/terms" className="transition hover:text-white">
                                        Terms &amp; conditions
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h2 className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                                02 // Trade Zones
                            </h2>
                            <ul className="space-y-2.5 text-body-sm">
                                {FOOTER_SECTIONS.map((sec) => (
                                    <li key={sec.label} className="flex items-center gap-2.5">
                                        <span className={cn('size-2 shrink-0 rounded-full', sec.dot)} aria-hidden="true" />
                                        <span>
                                            <span className="font-medium text-white">{sec.label}:</span> {sec.desc}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                                03 // Municipal Support
                            </h2>
                            <ul className="space-y-2.5 text-body-sm text-white/80">
                                <li className="flex items-start gap-2.5">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-palengke-yellow" aria-hidden="true" />
                                    <span>Poblacion, Basista, Pangasinan</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <Phone className="mt-0.5 size-4 shrink-0 text-palengke-yellow" aria-hidden="true" />
                                    <span>(075) 522-0000</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <Clock className="mt-0.5 size-4 shrink-0 text-palengke-yellow" aria-hidden="true" />
                                    <span>Daily, 4:00 AM – 7:00 PM</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-wider text-white/45 sm:flex-row">
                        <p>&copy; {new Date().getFullYear()} LGU Basista, Pangasinan. All rights reserved.</p>
                        <p className="flex flex-wrap items-center gap-3">
                            <Link href="/terms" className="text-white/70 transition hover:text-emerald-400">
                                Terms &amp; Conditions
                            </Link>
                            <span aria-hidden="true">/</span>
                            <span>RA 7160</span>
                            <span aria-hidden="true">/</span>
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
                        onClick={handleScrollToTop}
                        aria-label="Scroll back to top"
                        className="fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full border border-white/15 bg-[#090c0a] text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] transition duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                        <ArrowUp className="size-5" aria-hidden="true" />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
}
