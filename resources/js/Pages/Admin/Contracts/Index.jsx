import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { CheckCircle2, FileCheck2, FileText, Wallet, XCircle } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, DataTable, StatCard } from '../../../Components/ui';
import { cn } from '../../../lib/cn';
import { fadeUp, staggerContainer } from '../../../lib/motion';
import { peso, sectionCategory } from '../../../lib/status';

const STATUS_TABS = [
    { key: '', label: 'All contracts', countKey: 'all' },
    { key: 'active', label: 'Active leases', countKey: 'active' },
    { key: 'expiring_soon', label: 'Expiring ≤ 60d', countKey: 'expiring_soon' },
    { key: 'renewal_requested', label: 'Renewal Requests', countKey: 'renewal_requested' },
    { key: 'terminated', label: 'Terminated', countKey: 'terminated' },
];

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ContractsIndex({ contracts, status = '', counts = {} }) {
    const [loading, setLoading] = useState(false);

    const handleStatusFilter = (nextStatus) => {
        router.get(
            '/admin/contracts',
            nextStatus ? { status: nextStatus } : {},
            {
                preserveState: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };
    const columns = [
        {
            key: 'contract_number',
            label: 'Contract #',
            sortable: true,
            render: (row) => <span className="font-mono text-caption font-bold text-foreground">{row.contract_number}</span>,
        },
        {
            key: 'vendor',
            label: 'Stallholder (Vendor)',
            render: (row) => (
                <div>
                    <div className="font-semibold text-foreground">{row.vendor?.name ?? '—'}</div>
                    <div className="text-caption text-muted-foreground">{row.vendor?.business_name}</div>
                </div>
            ),
        },
        {
            key: 'stall',
            label: 'Stall & Wing',
            render: (row) => {
                const cat = sectionCategory(row.stall?.section);
                return (
                    <div className="space-y-0.5">
                        <div className="font-mono text-caption font-bold text-primary">
                            Stall #{row.stall?.stall_number ?? '—'}
                        </div>
                        <Badge tone={cat.tone} size="sm">
                            {row.stall?.section?.name ?? 'Market'}
                        </Badge>
                    </div>
                );
            },
        },
        {
            key: 'start_date',
            label: 'Tenure Period',
            align: 'center',
            sortable: true,
            render: (row) => (
                <div className="text-caption text-muted-foreground">
                    <div className="font-semibold text-foreground">{formatDate(row.start_date)}</div>
                    <div>to {formatDate(row.end_date)}</div>
                </div>
            ),
        },
        {
            key: 'monthly_rental',
            label: 'Monthly Rent',
            align: 'right',
            sortable: true,
            render: (row) => <span className="font-bold tabular-nums text-primary">{peso(row.monthly_rental)}</span>,
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            sortable: true,
            render: (row) => (
                <div className="flex flex-col items-center gap-1">
                    <Badge tone={row.status === 'active' ? 'success' : 'danger'} dot>
                        {row.status === 'active' ? 'Active' : 'Terminated'}
                    </Badge>
                    {row.renewal_status === 'requested' && (
                        <Badge tone="warning" size="sm">
                            Renewal Requested
                        </Badge>
                    )}
                    {row.status === 'active' && row.is_expiring_soon && row.renewal_status !== 'requested' && (
                        <Badge tone="danger" size="sm">
                            Expiring Soon
                        </Badge>
                    )}
                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Agreement',
            align: 'right',
            render: (row) => (
                <Button href={`/admin/contracts/${row.id}`} variant="primary" size="xs" leftIcon={<FileText className="size-3.5" />}>
                    View Contract
                </Button>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Lease Contracts"
            description="Official municipal stall lease agreements executed between LGU Basista and market stallholders."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Lease Contracts' }]}>
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <motion.div variants={fadeUp}>
                    <StatCard icon={<FileCheck2 className="size-5" />} label="Total Contracts" value={counts.all ?? 0} tone="primary" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<CheckCircle2 className="size-5" />} label="Active Leases" value={counts.active ?? 0} tone="success" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<XCircle className="size-5" />} label="Terminated" value={counts.terminated ?? 0} tone="danger" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Wallet className="size-5" />}
                        label="Active Monthly Rent"
                        value={Number(counts.monthly_revenue ?? 0)}
                        prefix="₱"
                        decimals={2}
                        tone="accent"
                    />
                </motion.div>
            </motion.div>

            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter contracts by status">
                {STATUS_TABS.map((tab) => {
                    const active = (status ?? '') === tab.key;
                    return (
                        <button
                            key={tab.key || 'all'}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => handleStatusFilter(tab.key)}
                            className={cn(
                                'inline-flex items-center gap-2 rounded-control border px-3.5 py-2 text-caption font-semibold transition',
                                active
                                    ? 'border-primary-700 bg-primary-700 text-white shadow-soft'
                                    : 'border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground',
                            )}>
                            <span>{tab.label}</span>
                            <span
                                className={cn(
                                    'rounded-full px-2 py-0.5 text-[11px]',
                                    active ? 'bg-white/20 text-white' : 'bg-surface-muted text-foreground',
                                )}>
                                {counts[tab.countKey] ?? 0}
                            </span>
                        </button>
                    );
                })}
            </div>

            <DataTable
                caption="Market stall lease contracts"
                columns={columns}
                data={contracts?.data ?? []}
                loading={loading}
                skeletonRows={6}
                emptyTitle="No lease contracts on record"
                emptyDescription="Approved stall rental applications automatically generate official lease contracts here."
                emptyAction={
                    status ? (
                        <Button variant="outline" size="sm" onClick={() => handleStatusFilter('')}>
                            Show all contracts
                        </Button>
                    ) : null
                }
            />

            {contracts?.links && contracts.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {contracts.links.map((link, index) => (
                        <Link
                            key={index}
                            href={link.url || '#'}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            aria-current={link.active ? 'page' : undefined}
                            className={cn(
                                'rounded-control border px-3.5 py-2 text-body-sm font-semibold transition',
                                link.active
                                    ? 'border-primary-700 bg-primary-700 text-white shadow-soft'
                                    : !link.url
                                      ? 'pointer-events-none border-border opacity-40'
                                      : 'border-border bg-surface text-foreground hover:bg-surface-muted',
                            )}
                        />
                    ))}
                </nav>
            )}
        </AdminLayout>
    );
}
