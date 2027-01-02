import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronRight, Menu, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/cn';
import { ScrollProgressBar, useLenis } from '../../lib/lenis';
import { useTheme } from '../../lib/theme';

export function Topbar({
    title,
    breadcrumbs = [],
    onOpenMobileMenu,
    actions,
    user,
    showThemeToggle = true,
    className,
}) {
    const { resolvedTheme, setTheme } = useTheme();
    const [scrolled, setScrolled] = useState(false);

    useLenis(({ scroll }) => {
        const nextScrolled = scroll > 12;
        setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
    });

    const toggleTheme = () => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    };

    const initials = user?.name
        ? user.name
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()
        : null;

    return (
        <header
            className={cn(
                'sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 ease-out sm:px-6',
                scrolled
                    ? 'border-border bg-surface/94 shadow-[0_8px_28px_rgba(9,12,10,0.07)]'
                    : 'border-border/70 bg-surface/82 shadow-none',
                className,
            )}>
            <ScrollProgressBar />
            <div className="flex min-w-0 items-center gap-3">
                {onOpenMobileMenu && (
                    <button
                        type="button"
                        onClick={onOpenMobileMenu}
                        aria-label="Open navigation menu"
                        className="grid size-10 shrink-0 place-items-center rounded-control border border-border bg-surface text-foreground transition hover:bg-surface-muted lg:hidden">
                        <Menu className="size-5" aria-hidden="true" />
                    </button>
                )}

                <div className="min-w-0">
                    {breadcrumbs.length > 0 ? (
                        <nav aria-label="Breadcrumb">
                            <ol className="flex flex-wrap items-center gap-1.5 text-caption text-muted-foreground">
                                {breadcrumbs.map((crumb, index) => {
                                    const isLast = index === breadcrumbs.length - 1;
                                    return (
                                        <li key={crumb.label + index} className="inline-flex items-center gap-1.5">
                                            {index > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden="true" />}
                                            {crumb.href && !isLast ? (
                                                <Link href={crumb.href} className="transition hover:text-foreground">
                                                    {crumb.label}
                                                </Link>
                                            ) : (
                                                <span
                                                    aria-current={isLast ? 'page' : undefined}
                                                    className={cn(isLast && 'font-semibold text-foreground')}>
                                                    {crumb.label}
                                                </span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>
                    ) : (
                        title && <h1 className="truncate font-display text-h4 text-foreground">{title}</h1>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {actions}

                {showThemeToggle && (
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                        className="grid size-10 place-items-center rounded-control border border-border bg-surface text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                        {resolvedTheme === 'dark' ? (
                            <Sun className="size-4" aria-hidden="true" />
                        ) : (
                            <Moon className="size-4" aria-hidden="true" />
                        )}
                    </button>
                )}

                {user && (
                    <div className="flex items-center gap-2.5 rounded-control border border-border bg-surface-muted/60 py-1.5 pr-3 pl-1.5">
                        <span
                            className="grid size-7 place-items-center rounded-lg bg-primary text-caption font-bold text-primary-foreground"
                            aria-hidden="true">
                            {initials}
                        </span>
                        <div className="hidden text-left leading-tight sm:block">
                            <p className="text-caption font-semibold text-foreground">{user.name}</p>
                            {user.role && (
                                <p className="text-[11px] capitalize text-muted-foreground">{user.role}</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
