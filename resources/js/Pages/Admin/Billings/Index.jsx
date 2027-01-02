import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    AlertTriangle,
    Clock,
    FileSpreadsheet,
    FileText,
    Mail,
    Sparkles,
    Wallet,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, Card, DataTable, Modal, Select, StatCard } from '../../../Components/ui';
import { cn } from '../../../lib/cn';
import { fadeUp, staggerContainer } from '../../../lib/motion';
import { peso } from '../../../lib/status';

const BILLING_STATUS_META = {
    paid: { label: 'Paid', tone: 'success', dot: 'bg-success' },
    partially_paid: { label: 'Partially paid', tone: 'info', dot: 'bg-info' },
    unpaid: { label: 'Unpaid', tone: 'warning', dot: 'bg-warning' },
    overdue: { label: 'Overdue', tone: 'danger', dot: 'bg-danger' },
};

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BillingsIndex({ billings, status = '', month = '', billingMonths = [], summary = {} }) {
    const [filters, setFilters] = useState({
        month: month || '',
        status: status || '',
    });
    const [generateModalOpen, setGenerateModalOpen] = useState(false);
    const [overdueModalOpen, setOverdueModalOpen] = useState(false);
    const [applyOverduePenalty, setApplyOverduePenalty] = useState(false);
    const [penaltyTarget, setPenaltyTarget] = useState(null);
    const [remindingId, setRemindingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(false);

    const sendReminder = (row) => {
        setRemindingId(row.id);
        router.post(
            `/admin/billings/${row.id}/remind`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setRemindingId(null),
            },
        );
    };

    const confirmProcessOverdue = () => {
        setSubmitting(true);
        router.post(
            '/admin/billings/process-overdue',
            { apply_penalty: applyOverduePenalty, penalty: 200 },
            {
                onFinish: () => {
                    setSubmitting(false);
                    setOverdueModalOpen(false);
                },
            },
        );
    };

    const handleFilter = (event) => {
        event.preventDefault();
        router.get('/admin/billings', filters, {
            preserveState: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const handleReset = () => {
        setFilters({ month: '', status: '' });
        router.get('/admin/billings', {}, {
            preserveState: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const confirmGenerate = () => {
        setSubmitting(true);
        router.post(
            '/admin/billings/generate',
            {},
            {
                onFinish: () => {
                    setSubmitting(false);
                    setGenerateModalOpen(false);
                },
            },
        );
    };

    const confirmPenalty = () => {
        if (!penaltyTarget) {
            return;
        }
        setSubmitting(true);
        router.post(
            `/admin/billings/${penaltyTarget.id}/penalty`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setSubmitting(false);
                    setPenaltyTarget(null);
                },
            },
        );
    };

    const columns = [
        {
            key: 'bill_number',
            label: 'Invoice #',
            sortable: true,
            render: (row) => <span className="font-mono text-caption font-bold text-foreground">{row.bill_number}</span>,
        },
        {
            key: 'billing_month',
            label: 'Period',
            sortable: true,
            render: (row) => <span className="font-semibold text-foreground">{row.billing_month}</span>,
        },
        {
            key: 'vendor',
            label: 'Stallholder',
            render: (row) => (
                <div>
                    <div className="font-semibold text-foreground">{row.vendor?.name ?? '—'}</div>
                    <div className="text-caption text-muted-foreground">{row.vendor?.business_name}</div>
                </div>
            ),
        },
        {
            key: 'stall',
            label: 'Stall',
            render: (row) => (
                <span className="font-mono text-caption font-bold text-primary">{row.stall?.stall_number ?? '—'}</span>
            ),
        },
        {
            key: 'due_date',
            label: 'Due Date',
            align: 'center',
            sortable: true,
            render: (row) => <span className="text-caption text-muted-foreground">{formatDate(row.due_date)}</span>,
        },
        {
            key: 'total_amount',
            label: 'Total Billed',
            align: 'right',
            sortable: true,
            render: (row) => <span className="font-semibold tabular-nums">{peso(row.total_amount)}</span>,
        },
        {
            key: 'balance',
            label: 'Balance Due',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span
                    className={cn(
                        'font-bold tabular-nums',
                        Number(row.balance) > 0 ? 'text-danger' : 'text-muted-foreground',
                    )}>
                    {peso(row.balance)}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            sortable: true,
            render: (row) => {
                const meta = BILLING_STATUS_META[row.status] ?? {
                    label: row.status,
                    tone: 'neutral',
                    dot: 'bg-muted-foreground',
                };
                return (
                    <Badge tone={meta.tone} dot={meta.dot}>
                        {meta.label}
                    </Badge>
                );
            },
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (row) => (
                <div className="inline-flex items-center gap-1.5">
                    <Button href={`/admin/billings/${row.id}`} variant="outline" size="xs" leftIcon={<FileText className="size-3.5" />}>
                        SOA
                    </Button>
                    {row.status !== 'paid' && Number(row.balance) > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            loading={remindingId === row.id}
                            onClick={() => sendReminder(row)}
                            className="text-primary hover:bg-primary/10"
                            title="Send payment reminder email to vendor">
                            <Mail className="size-3.5" aria-hidden="true" />
                            Remind
                        </Button>
                    )}
                    {(row.status === 'unpaid' || row.status === 'overdue') && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() => setPenaltyTarget(row)}
                            className="text-danger hover:bg-danger-soft"
                            title="Apply ₱200 late surcharge">
                            <AlertTriangle className="size-3.5" aria-hidden="true" />
                            +₱200
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Billing & Rent Monitoring"
            description="Track monthly vendor rental statements, late surcharges, and outstanding account balances."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Billing & Monitoring' }]}
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Clock className="size-4" />}
                        onClick={() => setOverdueModalOpen(true)}>
                        Check Overdue
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Sparkles className="size-4" />}
                        onClick={() => setGenerateModalOpen(true)}>
                        Batch Generate Billings
                    </Button>
                </div>
            }>
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <motion.div variants={fadeUp}>
                    <StatCard icon={<FileSpreadsheet className="size-5" />} label="Total Invoices" value={summary.total_count ?? 0} tone="primary" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<Clock className="size-5" />} label="Unpaid / Partial" value={summary.unpaid_count ?? 0} tone="warning" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard icon={<AlertTriangle className="size-5" />} label="Overdue Accounts" value={summary.overdue_count ?? 0} tone="danger" />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Wallet className="size-5" />}
                        label="Outstanding Balance"
                        value={Number(summary.outstanding_balance ?? 0)}
                        prefix="₱"
                        decimals={2}
                        tone="accent"
                    />
                </motion.div>
            </motion.div>

            <Card padding="md">
                <form onSubmit={handleFilter} className="grid items-end gap-4 sm:grid-cols-3">
                    <Select
                        label="Billing Month"
                        value={filters.month}
                        onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                        placeholder="All billing periods"
                        options={billingMonths.map((m) => ({ value: m, label: m }))}
                    />
                    <Select
                        label="Payment Status"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        placeholder="All statuses"
                        options={[
                            { value: 'paid', label: 'Paid' },
                            { value: 'partially_paid', label: 'Partially Paid' },
                            { value: 'unpaid', label: 'Unpaid' },
                            { value: 'overdue', label: 'Overdue' },
                        ]}
                    />
                    <div className="flex gap-2">
                        <Button type="submit" variant="primary" className="flex-1">
                            Filter Invoices
                        </Button>
                        <Button type="button" variant="outline" onClick={handleReset}>
                            Reset
                        </Button>
                    </div>
                </form>
            </Card>

            <DataTable
                caption="Monthly stall rental billings"
                columns={columns}
                data={billings?.data ?? []}
                loading={loading}
                skeletonRows={6}
                emptyTitle="No billing statements found"
                emptyDescription="Try clearing the month or status filter, or run Batch Generate Billings for active leases."
                emptyAction={
                    <Button variant="outline" size="sm" onClick={handleReset}>
                        Reset filters
                    </Button>
                }
            />

            {billings?.links && billings.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {billings.links.map((link, index) => (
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

            <Modal
                open={overdueModalOpen}
                onClose={() => setOverdueModalOpen(false)}
                title="Check & Mark Overdue Billings"
                description="Scans all unpaid and partially-paid statements past their due date and marks them Overdue."
                footer={
                    <>
                        <Button variant="outline" onClick={() => setOverdueModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" loading={submitting} onClick={confirmProcessOverdue}>
                            Run Overdue Check
                        </Button>
                    </>
                }>
                <div className="space-y-4 text-body-sm text-muted-foreground">
                    <p>This runs the automated daily overdue processor immediately.</p>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-control border border-border bg-surface-muted p-3 text-foreground">
                        <input
                            type="checkbox"
                            checked={applyOverduePenalty}
                            onChange={(e) => setApplyOverduePenalty(e.target.checked)}
                            className="size-4 rounded border-border-strong accent-primary"
                        />
                        <span className="font-medium">Also apply ₱200.00 late surcharge to newly overdue bills</span>
                    </label>
                </div>
            </Modal>

            <Modal
                open={generateModalOpen}
                onClose={() => setGenerateModalOpen(false)}
                title="Generate Monthly Billings"
                description="Creates new Statements of Account for all active lease contracts that have not been billed for the current month."
                footer={
                    <>
                        <Button variant="outline" onClick={() => setGenerateModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" loading={submitting} onClick={confirmGenerate}>
                            Generate Now
                        </Button>
                    </>
                }>
                <p className="text-body-sm text-muted-foreground">
                    Existing bills for the current billing period will be skipped automatically so no stallholder is double-billed.
                </p>
            </Modal>

            <Modal
                open={Boolean(penaltyTarget)}
                onClose={() => setPenaltyTarget(null)}
                title="Apply Late Surcharge Penalty"
                description={penaltyTarget ? `Bill ${penaltyTarget.bill_number} · ${penaltyTarget.vendor?.name}` : ''}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setPenaltyTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" loading={submitting} onClick={confirmPenalty}>
                            Apply ₱200.00 Surcharge
                        </Button>
                    </>
                }>
                <p className="text-body-sm text-muted-foreground">
                    This will add a <strong className="text-foreground">₱200.00</strong> statutory late surcharge and mark the
                    billing statement as <strong className="text-danger">Overdue</strong>.
                </p>
            </Modal>
        </AdminLayout>
    );
}
