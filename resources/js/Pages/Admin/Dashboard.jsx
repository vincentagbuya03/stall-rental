import React from 'react';
import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    AlertTriangle,
    ArrowRight,
    BarChart3,
    FileCheck2,
    FileSpreadsheet,
    FileText,
    Plus,
    Receipt,
    Store,
    Wallet,
} from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Badge, Button, Card, StatCard } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { EASE_OUT, fadeUp, staggerContainer } from '../../lib/motion';
import { peso, sectionCategory } from '../../lib/status';

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Dashboard({
    totalStalls = 0,
    occupiedStalls = 0,
    availableStalls = 0,
    underMaintenanceStalls = 0,
    occupancyRate = 0,
    totalCollectedThisMonth = 0,
    totalReceivables = 0,
    overdueCount = 0,
    pendingApplicationsCount = 0,
    activeContractsCount = 0,
    sections = [],
    recentPayments = [],
    delinquentBillings = [],
    currentMonthStr = '',
}) {
    return (
        <AdminLayout
            title="Executive Dashboard"
            description={`Live MEEDO overview for ${currentMonthStr} · Basista Public Market, Pangasinan.`}
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Dashboard' }]}
            headerActions={
                <div className="flex flex-wrap gap-2">
                    <Button href="/admin/stalls/create" variant="outline" size="sm" leftIcon={<Plus className="size-4" />}>
                        Add Stall
                    </Button>
                    <Button href="/admin/applications" variant="primary" size="sm" leftIcon={<FileText className="size-4" />}>
                        Applications ({pendingApplicationsCount})
                    </Button>
                </div>
            }>
            {/* Top KPI Cards */}
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Store className="size-5" />}
                        label="Market Occupancy"
                        value={Number(occupancyRate)}
                        suffix="%"
                        decimals={1}
                        hint={`${occupiedStalls} of ${totalStalls} occupied · ${availableStalls} vacant`}
                        tone="primary"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Wallet className="size-5" />}
                        label={`Collected (${currentMonthStr})`}
                        value={Number(totalCollectedThisMonth)}
                        prefix="₱"
                        decimals={2}
                        hint={`${activeContractsCount} active leases`}
                        tone="success"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<AlertTriangle className="size-5" />}
                        label="Outstanding Receivables"
                        value={Number(totalReceivables)}
                        prefix="₱"
                        decimals={2}
                        hint={`${overdueCount} overdue statements`}
                        tone="danger"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<FileText className="size-5" />}
                        label="Pending Applications"
                        value={Number(pendingApplicationsCount)}
                        hint={`${underMaintenanceStalls} stalls in maintenance`}
                        tone="accent"
                    />
                </motion.div>
            </motion.div>

            {/* Quick Navigation Shortcuts */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { href: '/admin/applications', label: 'Review Applications', icon: FileText, tone: 'bg-primary-soft text-primary-soft-foreground' },
                    { href: '/admin/billings', label: 'Billing & Monitoring', icon: FileSpreadsheet, tone: 'bg-accent-soft text-accent-soft-foreground' },
                    { href: '/admin/contracts', label: 'Lease Contracts', icon: FileCheck2, tone: 'bg-info-soft text-info-soft-foreground' },
                    { href: '/admin/reports', label: 'Financial Reports', icon: BarChart3, tone: 'bg-success-soft text-success-soft-foreground' },
                ].map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="group flex items-center justify-between rounded-card border border-border bg-surface p-4 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card">
                            <span className="flex items-center gap-3">
                                <span className={cn('grid size-9 place-items-center rounded-control', item.tone)} aria-hidden="true">
                                    <Icon className="size-4" />
                                </span>
                                <span className="text-body-sm font-semibold text-foreground">{item.label}</span>
                            </span>
                            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />
                        </Link>
                    );
                })}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Section Occupancy Breakdown */}
                <Card className="overflow-hidden lg:col-span-7">
                    <div className="awning-stripe awning-green" aria-hidden="true" />
                    <div className="p-6 pt-7">
                        <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                            <div>
                                <h2 className="font-display text-h4 text-foreground">Occupancy by Market Section</h2>
                                <p className="text-caption text-muted-foreground">Live stall distribution across Basista trade zones.</p>
                            </div>
                            <Button href="/admin/stalls" variant="outline" size="xs">
                                Manage Stalls
                            </Button>
                        </div>

                        <div className="mt-5 space-y-4">
                            {sections.map((section) => {
                                const total = Number(section.stalls_count ?? 0);
                                const occ = Number(section.occupied_count ?? 0);
                                const pct = total > 0 ? Math.round((occ / total) * 100) : 0;
                                const cat = sectionCategory(section);

                                return (
                                    <div key={section.id} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2 text-body-sm">
                                            <div className="flex items-center gap-2">
                                                <span className={cn('size-2.5 rounded-full', cat.dot)} aria-hidden="true" />
                                                <span className="font-semibold text-foreground">{section.name}</span>
                                                <Badge tone={cat.tone} size="sm">{section.code}</Badge>
                                            </div>
                                            <span className="text-caption font-semibold tabular-nums text-muted-foreground">
                                                {occ}/{total} occupied ({pct}%)
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-sunken">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${pct}%` }}
                                                transition={{ duration: 0.65, ease: EASE_OUT }}
                                                className={cn('h-full rounded-full', cat.bar)}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </Card>

                {/* Overdue / Delinquent Accounts */}
                <Card padding="md" className="lg:col-span-5">
                    <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                        <div>
                            <h2 className="font-display text-h4 text-foreground">Overdue Statements</h2>
                            <p className="text-caption text-muted-foreground">Accounts requiring notice or follow-up.</p>
                        </div>
                        <Button href="/admin/billings?status=overdue" variant="outline" size="xs">
                            View all
                        </Button>
                    </div>

                    <div className="mt-4 space-y-3">
                        {delinquentBillings.length > 0 ? (
                            delinquentBillings.map((bill) => (
                                <Link
                                    key={bill.id}
                                    href={`/admin/billings/${bill.id}`}
                                    className="flex items-center justify-between gap-3 rounded-control border border-danger/20 bg-danger-soft/45 p-3.5 transition hover:bg-danger-soft/75">
                                    <div className="min-w-0">
                                        <p className="truncate text-body-sm font-bold text-foreground">
                                            {bill.vendor?.name ?? 'Vendor'}
                                        </p>
                                        <p className="text-caption text-muted-foreground">
                                            Stall {bill.stall?.stall_number} · Due {formatDate(bill.due_date)}
                                        </p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <p className="font-display text-body-sm font-bold tabular-nums text-danger">
                                            {peso(bill.balance)}
                                        </p>
                                        <Badge tone="danger" size="sm">Overdue</Badge>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <p className="py-8 text-center text-body-sm text-muted-foreground">
                                No overdue statements right now.
                            </p>
                        )}
                    </div>
                </Card>
            </div>

            {/* Recent Verified Payments */}
            <Card padding="md">
                <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                    <div className="flex items-center gap-2">
                        <Receipt className="size-5 text-primary" aria-hidden="true" />
                        <h2 className="font-display text-h4 text-foreground">Recent Collections</h2>
                    </div>
                    <Button href="/admin/reports" variant="outline" size="xs">
                        Full Financial Report
                    </Button>
                </div>

                {recentPayments.length > 0 ? (
                    <div className="mt-4 divide-y divide-border">
                        {recentPayments.map((pay) => (
                            <div key={pay.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-body-sm">
                                <div>
                                    <p className="font-semibold text-foreground">{pay.vendor?.name ?? 'Vendor'}</p>
                                    <p className="text-caption text-muted-foreground">
                                        OR #{pay.official_receipt_no ?? pay.payment_reference} · Stall{' '}
                                        {pay.billing?.stall?.stall_number ?? '—'} · {formatDate(pay.payment_date)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Badge tone={pay.status === 'verified' ? 'success' : 'warning'} size="sm">
                                        {pay.payment_method?.toUpperCase()}
                                    </Badge>
                                    <span className="font-display font-bold tabular-nums text-primary">
                                        {peso(pay.amount_paid)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="py-8 text-center text-body-sm text-muted-foreground">No recent payments recorded.</p>
                )}
            </Card>
        </AdminLayout>
    );
}
