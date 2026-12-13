import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileSearch,
    FileText,
    XCircle,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, DataTable, StatCard } from '../../../Components/ui';
import { cn } from '../../../lib/cn';
import { fadeUp, staggerContainer } from '../../../lib/motion';
import { applicationStatus } from '../../../lib/status';

const STATUS_TABS = [
    { key: '', label: 'All applications', countKey: 'all' },
    { key: 'pending', label: 'Pending review', countKey: 'pending' },
    { key: 'under_review', label: 'Under review', countKey: 'under_review' },
    { key: 'approved', label: 'Approved leases', countKey: 'approved' },
    { key: 'rejected', label: 'Rejected', countKey: 'rejected' },
];

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ApplicationsIndex({ applications, status = '', counts = {} }) {
    const [loading, setLoading] = useState(false);

    const handleStatusFilter = (nextStatus) => {
        router.get(
            '/admin/applications',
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
            key: 'reference_no',
            label: 'Reference',
            sortable: true,
            render: (row) => (
                <span className="font-mono text-caption font-bold text-foreground">{row.reference_no}</span>
            ),
        },
        {
            key: 'applicant_name',
            label: 'Applicant',
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-semibold text-foreground">{row.applicant_name}</div>
                    <div className="text-caption text-muted-foreground">
                        {row.phone} · {row.email}
                    </div>
                </div>
            ),
        },
        {
            key: 'business_name',
            label: 'Proposed Business',
            sortable: true,
            render: (row) => (
                <div>
                    <div className="font-semibold text-foreground">{row.business_name}</div>
                    <div className="text-caption text-muted-foreground">{row.business_type}</div>
                </div>
            ),
        },
        {
            key: 'preferred_section',
            label: 'Preferred Stall / Section',
            render: (row) => (
                <div>
                    <div className="font-semibold text-primary">{row.preferred_section?.name ?? 'Any section'}</div>
                    <div className="font-mono text-caption text-muted-foreground">
                        {row.preferred_stall ? `Stall #${row.preferred_stall.stall_number}` : 'Any available stall'}
                    </div>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            sortable: true,
            render: (row) => {
                const meta = applicationStatus(row.status);
                return (
                    <Badge tone={meta.tone} dot={meta.dot}>
                        {meta.label}
                    </Badge>
                );
            },
        },
        {
            key: 'created_at',
            label: 'Date Filed',
            align: 'center',
            sortable: true,
            render: (row) => <span className="text-caption text-muted-foreground">{formatDate(row.created_at)}</span>,
        },
        {
            key: 'actions',
            label: 'Action',
            align: 'right',
            render: (row) => (
                <Button
                    href={`/admin/applications/${row.id}`}
                    variant="primary"
                    size="xs"
                    rightIcon={<ArrowRight className="size-3.5" />}>
                    Review
                </Button>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Rental Applications"
            description="Review applicant credentials, inspect uploaded documents, and approve or decline stall leases."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Rental Applications' }]}
            headerActions={
                <a
                    href="/apply"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 items-center gap-2 rounded-control border border-border-strong bg-surface px-3.5 text-sm font-semibold text-foreground transition hover:bg-surface-muted">
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Open Public Form
                </a>
            }>
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <motion.div variants={fadeUp}>
                    <StatCard icon={<FileText className="size-5" />} label="Total Applications" value={counts.all ?? 0} tone="primary" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<Clock className="size-5" />} label="Pending Review" value={counts.pending ?? 0} tone="warning" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<FileSearch className="size-5" />} label="Under Review" value={counts.under_review ?? 0} tone="info" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<CheckCircle2 className="size-5" />} label="Approved Leases" value={counts.approved ?? 0} tone="success" />
                </motion.div>
            </motion.div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter applications by status">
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
                caption="Market stall rental applications"
                columns={columns}
                data={applications?.data ?? []}
                loading={loading}
                skeletonRows={6}
                emptyTitle="No applications found"
                emptyDescription="There are no rental applications matching this status filter."
                emptyAction={
                    status ? (
                        <Button variant="outline" size="sm" onClick={() => handleStatusFilter('')}>
                            Show all applications
                        </Button>
                    ) : null
                }
            />

            {applications?.links && applications.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {applications.links.map((link, index) => (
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
