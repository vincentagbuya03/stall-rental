import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Alert, Button, Container } from '../Components/ui';

const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/stalls', label: 'Stalls & Map' },
    { href: '/apply', label: 'Apply for Stall' },
    { href: '/track', label: 'Track Application' },
];

export default function PublicLayout({ children }) {
    const page = usePage();
    const { auth, flash } = page.props;
    const url = page.url;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isActive = (href) => (href === '/' ? url === '/' : url.startsWith(href));

    const dashboardHref =
        auth?.user?.role === 'admin'
            ? '/admin/dashboard'
            : auth?.user?.role === 'collector'
              ? '/collector/dashboard'
              : '/vendor/dashboard';

    return (
        <div className="flex min-h-screen flex-col bg-canvas text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg">
                Skip to content
            </a>

            <div className="border-b border-slate-800 bg-slate-950 px-4 py-2 text-xs text-slate-400">
                <Container className="flex flex-col items-center justify-between gap-1 sm:flex-row">
                    <p className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-emerald-400" aria-hidden="true" />
                        <span className="font-semibold text-slate-200">Republic of the Philippines</span>
                        <span className="text-slate-600" aria-hidden="true">|</span>
                        <span>Municipality of Basista, Pangasinan</span>
                    </p>
                    <p className="hidden text-[11px] sm:block">
                        Municipal Economic Enterprise Development Office (MEEDO) &middot; Market operations 4:00 AM – 7:00 PM
                    </p>
                </Container>
            </div>

            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
                <Container>
                    <div className="flex h-16 items-center justify-between gap-4">
                        <Link href="/" className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">
                            <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-500 text-white shadow-md shadow-emerald-700/20">
                                <i className="fa-solid fa-store text-lg" aria-hidden="true"></i>
                            </span>
                            <span className="leading-tight">
                                <span className="block text-base font-bold tracking-tight text-slate-900">Basista Public Market</span>
                                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                                    Stall Rental &amp; Monitoring
                                </span>
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={isActive(link.href) ? 'page' : undefined}
                                    className={
                                        isActive(link.href)
                                            ? 'rounded-xl bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700'
                                            : 'rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900'
                                    }>
                                    {link.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="hidden items-center gap-3 md:flex">
                            {auth?.user ? (
                                <Button href={dashboardHref} size="sm">
                                    <i className="fa-solid fa-gauge-high" aria-hidden="true"></i>
                                    Dashboard
                                </Button>
                            ) : (
                                <Button href="/login" size="sm" variant="dark">
                                    <i className="fa-solid fa-arrow-right-to-bracket text-emerald-400" aria-hidden="true"></i>
                                    Sign in
                                </Button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            aria-label="Toggle navigation menu"
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-nav"
                            className="grid size-11 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 md:hidden">
                            <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-lg`} aria-hidden="true"></i>
                        </button>
                    </div>

                    {mobileMenuOpen && (
                        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-slate-100 pb-4 pt-2 md:hidden">
                            <ul className="space-y-1">
                                {navLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            onClick={() => setMobileMenuOpen(false)}
                                            aria-current={isActive(link.href) ? 'page' : undefined}
                                            className={
                                                isActive(link.href)
                                                    ? 'block rounded-xl bg-emerald-50 px-3.5 py-3 text-sm font-semibold text-emerald-700'
                                                    : 'block rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100'
                                            }>
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-3 border-t border-slate-100 pt-3">
                                <Button href={auth?.user ? dashboardHref : '/login'} className="w-full" size="md">
                                    <i className={`fa-solid ${auth?.user ? 'fa-gauge-high' : 'fa-arrow-right-to-bracket'}`} aria-hidden="true"></i>
                                    {auth?.user ? 'Open dashboard' : 'Sign in to portal'}
                                </Button>
                            </div>
                        </nav>
                    )}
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

            <main id="main-content" tabIndex={-1} className="flex-1">
                {children}
            </main>

            <footer className="mt-16 border-t border-slate-800 bg-slate-950 text-slate-400">
                <Container className="py-12">
                    <div className="grid gap-8 md:grid-cols-4">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-bold text-white">
                                <span className="grid size-7 place-items-center rounded-lg bg-emerald-600 text-xs text-white">
                                    <i className="fa-solid fa-store" aria-hidden="true"></i>
                                </span>
                                Basista Public Market
                            </div>
                            <p className="text-sm leading-relaxed">
                                Municipal Economic Enterprise Development Office (MEEDO), Local Government Unit of Basista,
                                Pangasinan.
                            </p>
                        </div>

                        <div>
                            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200">Portal services</h2>
                            <ul className="space-y-2 text-sm">
                                <li><Link href="/stalls" className="transition hover:text-emerald-400">Market stall directory</Link></li>
                                <li><Link href="/apply" className="transition hover:text-emerald-400">Stall rental application</Link></li>
                                <li><Link href="/track" className="transition hover:text-emerald-400">Application tracker</Link></li>
                                <li><Link href="/login" className="transition hover:text-emerald-400">Tenant &amp; collector portal</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200">Market sections</h2>
                            <ul className="space-y-2 text-sm">
                                <li><span className="text-slate-300">Wet market:</span> fish, pork, beef &amp; poultry</li>
                                <li><span className="text-slate-300">Dry goods:</span> apparel, footwear, household</li>
                                <li><span className="text-slate-300">Produce:</span> fresh vegetables &amp; fruits</li>
                                <li><span className="text-slate-300">Commercial:</span> food court &amp; groceries</li>
                            </ul>
                        </div>

                        <div>
                            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-200">Municipal support</h2>
                            <ul className="space-y-2 text-sm text-slate-300">
                                <li><i className="fa-solid fa-location-dot mr-1.5 text-emerald-500" aria-hidden="true"></i>Poblacion, Basista, Pangasinan</li>
                                <li><i className="fa-solid fa-phone mr-1.5 text-emerald-500" aria-hidden="true"></i>(075) 522-0000</li>
                                <li><i className="fa-solid fa-clock mr-1.5 text-emerald-500" aria-hidden="true"></i>Daily, 4:00 AM – 7:00 PM</li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-[11px] text-slate-500 sm:flex-row">
                        <p>&copy; {new Date().getFullYear()} Municipal Government of Basista, Pangasinan. All rights reserved.</p>
                        <p className="flex flex-wrap items-center gap-3">
                            <span>Republic Act 7160</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>Basista Municipal Revenue Code</span>
                        </p>
                    </div>
                </Container>
            </footer>
        </div>
    );
}
