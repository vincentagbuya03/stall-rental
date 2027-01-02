import React, { useEffect, useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    Activity,
    BarChart3,
    Bell,
    ExternalLink,
    FileCheck2,
    FileSpreadsheet,
    FileText,
    Layers,
    LayoutDashboard,
    LogOut,
    Scale,
    Store,
    UserCog,
    Wrench,
} from 'lucide-react';
import { Alert, Sidebar, Topbar } from '../Components/ui';
import { BackToTopButton } from '../lib/lenis';
import { pageTransition } from '../lib/motion';

const SIDEBAR_STORAGE_KEY = 'basista-admin-sidebar-collapsed';

function readCollapsedState() {
    if (typeof window === 'undefined') {
        return false;
    }
    try {
        return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
}

export default function AdminLayout({
    title,
    description,
    breadcrumbs = [],
    topbarActions,
    headerActions,
    children,
}) {
    const page = usePage();
    const { auth, flash } = page.props;
    const url = page.url;

    const [collapsed, setCollapsed] = useState(readCollapsedState);
    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleCollapse = () => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
            } catch {
                // Ignore storage errors.
            }
            return next;
        });
    };

    useEffect(() => {
        setMobileOpen(false);
    }, [url]);

    const sections = useMemo(() => {
        const isCurrent = (prefix) => url === prefix || url.startsWith(`${prefix}/`) || url.startsWith(`${prefix}?`);

        return [
            {
                label: 'Administration',
                items: [
                    {
                        label: 'Executive Dashboard',
                        href: '/admin/dashboard',
                        icon: LayoutDashboard,
                        active: isCurrent('/admin/dashboard'),
                    },
                    {
                        label: 'Stall Inventory & Map',
                        href: '/admin/stalls',
                        icon: Store,
                        active: isCurrent('/admin/stalls'),
                    },
                    {
                        label: 'Market Sections',
                        href: '/admin/sections',
                        icon: Layers,
                        active: isCurrent('/admin/sections'),
                    },
                    {
                        label: 'Rental Applications',
                        href: '/admin/applications',
                        icon: FileText,
                        active: isCurrent('/admin/applications'),
                    },
                    {
                        label: 'Lease Contracts',
                        href: '/admin/contracts',
                        icon: FileCheck2,
                        active: isCurrent('/admin/contracts'),
                    },
                ],
            },
            {
                label: 'Finance & Operations',
                items: [
                    {
                        label: 'Billing & Monitoring',
                        href: '/admin/billings',
                        icon: FileSpreadsheet,
                        active: isCurrent('/admin/billings'),
                    },
                    {
                        label: 'Notices & Violations',
                        href: '/admin/notices',
                        icon: Bell,
                        active: isCurrent('/admin/notices'),
                    },
                    {
                        label: 'Stall Maintenance',
                        href: '/admin/maintenance',
                        icon: Wrench,
                        active: isCurrent('/admin/maintenance'),
                    },
                    {
                        label: 'Financial Reports',
                        href: '/admin/reports',
                        icon: BarChart3,
                        active: isCurrent('/admin/reports'),
                    },
                    {
                        label: 'Audit Logs',
                        href: '/admin/activity-logs',
                        icon: Activity,
                        active: isCurrent('/admin/activity-logs'),
                    },
                ],
            },
        ];
    }, [url]);

    const sidebarFooter = (
        <div className="space-y-1.5">
            <Link
                href="/profile"
                title={collapsed ? 'Profile Settings' : undefined}
                className="flex items-center gap-2.5 rounded-control px-3 py-2 text-caption font-medium text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                <UserCog className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Profile Settings</span>}
            </Link>
            <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                title={collapsed ? 'Terms & Conditions' : undefined}
                className="flex items-center gap-2.5 rounded-control px-3 py-2 text-caption font-medium text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                <Scale className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Terms &amp; Conditions</span>}
            </a>
            <a
                href="/"
                target="_blank"
                rel="noreferrer"
                title={collapsed ? 'Public Market Site' : undefined}
                className="flex items-center gap-2.5 rounded-control px-3 py-2 text-caption font-medium text-muted-foreground transition hover:bg-surface-muted hover:text-foreground">
                <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Public Market Site</span>}
            </a>
            <Link
                href="/logout"
                method="post"
                as="button"
                title={collapsed ? 'Sign out' : undefined}
                className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-caption font-semibold text-danger transition hover:bg-danger-soft">
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Sign out</span>}
            </Link>
        </div>
    );

    const resolvedBreadcrumbs =
        breadcrumbs.length > 0
            ? breadcrumbs
            : [{ label: 'Admin', href: '/admin/dashboard' }, ...(title ? [{ label: title }] : [])];

    return (
        <div className="flex min-h-screen bg-background text-foreground antialiased">
            {title && <Head title={`${title} · MEEDO Admin`} />}

            <a
                href="#admin-main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-body-sm focus:font-semibold focus:text-foreground focus:shadow-raised">
                Skip to content
            </a>

            <Sidebar
                brand={{
                    title: 'Basista Market',
                    subtitle: 'Pangasinan · MEEDO',
                    href: '/admin/dashboard',
                    icon: Store,
                }}
                sections={sections}
                collapsed={collapsed}
                onToggleCollapse={toggleCollapse}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                footer={sidebarFooter}
                className="print:hidden"
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <Topbar
                    title={title}
                    breadcrumbs={resolvedBreadcrumbs}
                    onOpenMobileMenu={() => setMobileOpen(true)}
                    actions={topbarActions}
                    user={auth?.user}
                    className="print:hidden"
                />

                <main id="admin-main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
                    <motion.div
                        key={url}
                        initial={pageTransition.initial}
                        animate={pageTransition.animate}
                        className="mx-auto w-full max-w-7xl space-y-6">
                        {(title || headerActions) && (
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between print:hidden">
                                <div>
                                    {title && <h1 className="font-display text-h2 text-foreground">{title}</h1>}
                                    {description && (
                                        <p className="mt-1 text-body-sm text-muted-foreground">{description}</p>
                                    )}
                                </div>
                                {headerActions && (
                                    <div className="flex flex-wrap items-center gap-2.5">{headerActions}</div>
                                )}
                            </div>
                        )}

                        {flash?.success && (
                            <div className="print:hidden">
                                <Alert tone="success" title="Success">
                                    {flash.success}
                                </Alert>
                            </div>
                        )}
                        {flash?.info && (
                            <div className="print:hidden">
                                <Alert tone="info" title="Updated">
                                    {flash.info}
                                </Alert>
                            </div>
                        )}
                        {flash?.error && (
                            <div className="print:hidden">
                                <Alert tone="error" title="Action failed">
                                    {flash.error}
                                </Alert>
                            </div>
                        )}

                        {children}
                    </motion.div>
                </main>
            </div>

            <BackToTopButton />
        </div>
    );
}
