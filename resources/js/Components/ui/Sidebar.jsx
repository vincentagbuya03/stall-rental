import React, { useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Store, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useLenisLock } from '../../lib/lenis';
import { DURATION, EASE_OUT } from '../../lib/motion';
import { BasistaSeal } from './BasistaSeal';

function SidebarContent({
    brand,
    sections,
    collapsed,
    onToggleCollapse,
    onNavigate,
    footer,
    isMobile = false,
}) {
    const BrandIcon = brand?.icon ?? Store;

    return (
        <div className="flex h-full flex-col bg-surface text-foreground">
            <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
                <Link
                    href={brand?.href ?? '/'}
                    onClick={onNavigate}
                    className={cn(
                        'flex min-w-0 items-center gap-3 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        collapsed && !isMobile && 'mx-auto',
                    )}>
                    <BasistaSeal size="sm" />
                    {(!collapsed || isMobile) && (
                        <div className="min-w-0">
                            <p className="truncate font-display text-body-sm font-bold text-foreground">
                                {brand?.title ?? 'Basista Market'}
                            </p>
                            {brand?.subtitle && (
                                <p className="truncate text-[11px] font-medium text-muted-foreground">
                                    {brand.subtitle}
                                </p>
                            )}
                        </div>
                    )}
                </Link>

                {isMobile ? (
                    <button
                        type="button"
                        onClick={onNavigate}
                        aria-label="Close navigation"
                        className="grid size-9 shrink-0 place-items-center rounded-control text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                        <X className="size-4" aria-hidden="true" />
                    </button>
                ) : (
                    onToggleCollapse && (
                        <button
                            type="button"
                            onClick={onToggleCollapse}
                            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                            className="hidden size-8 shrink-0 place-items-center rounded-control text-muted-foreground transition hover:bg-surface-muted hover:text-foreground lg:grid">
                            {collapsed ? (
                                <ChevronRight className="size-4" aria-hidden="true" />
                            ) : (
                                <ChevronLeft className="size-4" aria-hidden="true" />
                            )}
                        </button>
                    )
                )}
            </div>

            <nav aria-label="Sidebar navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
                {sections.map((section, sectionIdx) => (
                    <div key={section.label ?? sectionIdx} className="space-y-1">
                        {section.label && (!collapsed || isMobile) && (
                            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                                {section.label}
                            </p>
                        )}
                        <ul className="space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <li key={item.href + item.label}>
                                        <Link
                                            href={item.href}
                                            onClick={onNavigate}
                                            title={collapsed && !isMobile ? item.label : undefined}
                                            aria-current={item.active ? 'page' : undefined}
                                            className={cn(
                                                'group relative flex items-center gap-3 rounded-control px-3 py-2.5 text-body-sm font-medium transition duration-150 ease-smooth',
                                                collapsed && !isMobile && 'justify-center px-0',
                                                item.active
                                                    ? 'bg-primary-soft font-semibold text-primary-soft-foreground'
                                                    : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                                            )}>
                                            {item.active && (
                                                <span
                                                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {Icon && (
                                                <Icon
                                                    className={cn(
                                                        'size-4 shrink-0',
                                                        item.active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {(!collapsed || isMobile) && (
                                                <>
                                                    <span className="truncate">{item.label}</span>
                                                    {item.badge !== undefined && (
                                                        <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-soft-foreground">
                                                            {item.badge}
                                                        </span>
                                                    )}
                                                </>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {footer && (
                <div className="shrink-0 border-t border-border p-3">
                    {footer}
                </div>
            )}
        </div>
    );
}

export function Sidebar({
    brand,
    sections = [],
    collapsed = false,
    onToggleCollapse,
    mobileOpen = false,
    onCloseMobile,
    footer,
    className,
}) {
    useLenisLock(Boolean(mobileOpen));

    useEffect(() => {
        if (!mobileOpen) {
            return undefined;
        }
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                onCloseMobile?.();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen, onCloseMobile]);

    return (
        <>
            {/* Desktop collapsible rail */}
            <motion.aside
                animate={{ width: collapsed ? 72 : 256 }}
                transition={{ duration: DURATION.base, ease: EASE_OUT }}
                className={cn(
                    'hidden shrink-0 border-r border-border bg-surface lg:block',
                    className,
                )}>
                <div className="sticky top-0 h-dvh">
                    <SidebarContent
                        brand={brand}
                        sections={sections}
                        collapsed={collapsed}
                        onToggleCollapse={onToggleCollapse}
                        footer={footer}
                    />
                </div>
            </motion.aside>

            {/* Mobile overlay drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                            exit={{ opacity: 0, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                            onClick={onCloseMobile}
                            aria-hidden="true"
                            className="fixed inset-0 bg-foreground/45 backdrop-blur-xs"
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
                            exit={{ x: '-100%', transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-surface shadow-overlay">
                            <SidebarContent
                                brand={brand}
                                sections={sections}
                                collapsed={false}
                                onNavigate={onCloseMobile}
                                footer={footer}
                                isMobile
                            />
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
