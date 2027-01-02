import React from 'react';
import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    AlertTriangle,
    ArrowRight,
    Bell,
    FileCheck2,
    FileSpreadsheet,
    Printer,
    Receipt,
    Store,
    Wallet,
    Wrench,
} from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Alert, Badge, Button, Card, DataTable, StatCard } from '../../Components/ui';
import { fadeUp, staggerContainer } from '../../lib/motion';
import { peso } from '../../lib/status';

const BILLING_STATUS_META = {
    paid: { label: 'Paid', tone: 'success' },
    partially_paid: { label: 'Partially Paid', tone: 'info' },
    unpaid: { label: 'Unpaid', tone: 'warning' },
    overdue: { label: 'Overdue', tone: 'danger' },
};

const PAYMENT_STATUS_META = {
    verified: { label: 'Verified', tone: 'success' },
    pending_verification: { label: 'Pending Verification', tone: 'warning' },
    rejected: { label: 'Rejected', tone: 'danger' },
};

const APPLICATION_STATUS_META = {
    pending: { label: 'Pending Review', tone: 'warning' },
    under_review: { label: 'Under MEEDO Review', tone: 'info' },
    approved: { label: 'Approved', tone: 'success' },
    rejected: { label: 'Rejected', tone: 'danger' },
};

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function VendorDashboard({
    user,
    stalls = [],
    activeContracts = [],
    billings = [],
    totalBalance = 0,
    overdueCount = 0,
    recentPayments = [],
    notices = [],
    applications = [],
}) {
    const primaryContract = activeContracts[0] ?? null;
    const stallCodes = stalls.map((s) => `#${s.stall_number}`).join(', ');
    const balanceAmount = Number(totalBalance ?? 0);

    const billingColumns = [
        {
            key: 'bill_number',
            label: 'Statement #',
            render: (row) => <span className="font-mono text-caption font-bold text-foreground">{row.bill_number}</span>,
        },
        {
            key: 'billing_month',
            label: 'Billing Month',
            render: (row) => <span className="font-semibold text-foreground">{row.billing_month}</span>,
        },
        {
            key: 'stall',
            label: 'Stall #',
            render: (row) => (
                <span className="font-mono font-bold text-primary">#{row.stall?.stall_number ?? '—'}</span>
            ),
        },
        {
            key: 'due_date',
            label: 'Due Date',
            render: (row) => <span className="text-muted-foreground">{formatDate(row.due_date)}</span>,
        },
        {
            key: 'total_amount',
            label: 'Assessment',
            align: 'right',
            render: (row) => <span className="font-mono font-semibold text-foreground">{peso(row.total_amount)}</span>,
        },
        {
            key: 'balance',
            label: 'Balance Due',
            align: 'right',
            render: (row) => (
                <span className={`font-mono font-bold ${Number(row.balance) > 0 ? 'text-danger' : 'text-muted-foreground'}`}>
                    {peso(row.balance)}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            render: (row) => {
                const meta = BILLING_STATUS_META[row.status] ?? { label: row.status, tone: 'neutral' };
                return (
                    <Badge tone={meta.tone} size="sm" dot>
                        {meta.label}
                    </Badge>
                );
            },
        },
        {
            key: 'actions',
            label: 'Action',
            align: 'right',
            render: (row) => (
                <div className="flex items-center justify-end gap-1.5">
                    <Button href={`/vendor/billings/${row.id}/statement`} variant="outline" size="xs">
                        Statement
                    </Button>
                    {row.status !== 'paid' && (
                        <Button href={`/vendor/billings/${row.id}/pay`} variant="primary" size="xs">
                            Pay Online
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <PortalLayout
            title={`Welcome, ${user?.name ?? 'Stallholder'}`}
            description={`${user?.business_name || 'Registered Stallholder'} · Monitor your stall lease, monthly statements, and payment records.`}
            breadcrumbs={[{ label: 'Vendor Portal', href: '/vendor/dashboard' }, { label: 'Dashboard' }]}
            headerActions={
                <div className="flex flex-wrap gap-2">
                    <Button
                        href="/apply"
                        variant={stalls.length === 0 ? 'primary' : 'outline'}
                        size="sm"
                        leftIcon={<Store className="size-4" />}>
                        Apply for a Stall
                    </Button>
                    {stalls.length > 0 && (
                        <>
                            <Button
                                href="/vendor/maintenance"
                                variant="outline"
                                size="sm"
                                leftIcon={<Wrench className="size-4" />}>
                                Report Stall Issue
                            </Button>
                            <Button
                                href="/vendor/my-billings"
                                variant="primary"
                                size="sm"
                                leftIcon={<FileSpreadsheet className="size-4" />}>
                                View Monthly Invoices (SOA)
                            </Button>
                        </>
                    )}
                </div>
            }>
            {stalls.length === 0 && applications.length === 0 && (
                <Alert
                    tone="info"
                    title="Ready to Rent a Market Stall?"
                    actions={
                        <div className="flex flex-wrap gap-2">
                            <Button href="/stalls" variant="outline" size="sm">
                                Browse Available Stalls
                            </Button>
                            <Button href="/apply" variant="primary" size="sm">
                                Submit Application
                            </Button>
                        </div>
                    }>
                    Your vendor account is verified and active. Browse the Basista Public Market floor plan and submit
                    your stall rental application online.
                </Alert>
            )}

            {applications.length > 0 && (
                <Card padding="lg" className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                        <div className="flex items-center gap-2">
                            <FileCheck2 className="size-5 text-primary" aria-hidden="true" />
                            <h2 className="font-display text-h4 text-foreground">
                                My Stall Rental Applications
                            </h2>
                        </div>
                        <Button href="/apply" variant="outline" size="xs" leftIcon={<Store className="size-3.5" />}>
                            New Application
                        </Button>
                    </div>
                    <div className="space-y-2.5">
                        {applications.map((app) => {
                            const meta = APPLICATION_STATUS_META[app.status] ?? {
                                label: app.status,
                                tone: 'neutral',
                            };
                            return (
                                <div
                                    key={app.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface-muted/45 p-3.5">
                                    <div className="space-y-0.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-body-sm font-bold text-foreground">
                                                {app.reference_no}
                                            </span>
                                            <Badge tone={meta.tone} size="sm" dot>
                                                {meta.label}
                                            </Badge>
                                        </div>
                                        <p className="text-body-sm font-semibold text-foreground">
                                            {app.business_name} · {app.preferred_section?.name ?? 'Public Market'}
                                            {app.preferred_stall?.stall_number
                                                ? ` (Stall #${app.preferred_stall.stall_number})`
                                                : ''}
                                        </p>
                                        {app.remarks && (
                                            <p className="text-caption text-muted-foreground">
                                                Remarks: {app.remarks}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-caption text-muted-foreground">
                                            {formatDate(app.created_at)}
                                        </span>
                                        <Button
                                            href={`/track?query=${encodeURIComponent(app.reference_no)}`}
                                            variant="ghost"
                                            size="xs">
                                            Track
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            )}
            {balanceAmount > 0 ? (
                <Alert
                    tone={overdueCount > 0 ? 'danger' : 'warning'}
                    title="Outstanding Rental Balance Due"
                    actions={
                        <Button href="/vendor/my-billings" variant="primary" size="sm">
                            Pay Online / View Bills
                        </Button>
                    }>
                    You have an outstanding rental balance of{' '}
                    <strong className="font-mono font-bold">{peso(balanceAmount)}</strong> across active billing
                    statements
                    {overdueCount > 0 ? ` (${overdueCount} invoice currently overdue).` : '.'}
                </Alert>
            ) : (
                <Alert tone="success" title="Account in Good Standing">
                    Your stallholder account currently has zero overdue dues. Thank you for your prompt payments!
                </Alert>
            )}

            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Store className="size-5" />}
                        label="My Assigned Stalls"
                        value={stalls.length}
                        hint={stallCodes || 'No stalls assigned yet'}
                        tone="primary"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Wallet className="size-5" />}
                        label="Outstanding Balance"
                        value={balanceAmount}
                        prefix="₱"
                        decimals={2}
                        hint={overdueCount > 0 ? `${overdueCount} overdue statement(s)` : 'Current assessment dues'}
                        tone={balanceAmount > 0 ? 'warning' : 'success'}
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<FileCheck2 className="size-5" />}
                        label="Active Lease Contracts"
                        value={activeContracts.length}
                        hint={
                            primaryContract
                                ? `${primaryContract.contract_number} · Ends ${formatDate(primaryContract.end_date)}`
                                : 'No active contract'
                        }
                        tone="info"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Bell className="size-5" />}
                        label="Official Notices"
                        value={notices.length}
                        hint="Recent MEEDO communications"
                        tone="accent"
                    />
                </motion.div>
            </motion.div>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="font-display text-h3 text-foreground">
                        Recent Monthly Invoices &amp; Billing Statements
                    </h2>
                    <Link
                        href="/vendor/my-billings"
                        className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
                        View all statements
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                </div>

                <DataTable
                    caption="Recent monthly invoices and billing statements"
                    columns={billingColumns}
                    data={billings}
                    emptyTitle="No invoices generated yet"
                    emptyDescription="Monthly rental statements will appear here once issued by MEEDO."
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card padding="lg" className="flex flex-col justify-between">
                    <div>
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2">
                                <Bell className="size-5 text-accent" aria-hidden="true" />
                                <h2 className="font-display text-h4 text-foreground">
                                    Official Market Communications &amp; Notices
                                </h2>
                            </div>
                            <Link
                                href="/vendor/notices"
                                className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
                                View all
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        {notices.length > 0 ? (
                            <div className="space-y-3">
                                {notices.map((notice) => (
                                    <div
                                        key={notice.id}
                                        className="rounded-card border border-border bg-surface-muted/45 p-3.5">
                                        <div className="mb-1 flex items-center justify-between gap-2">
                                            <p className="font-semibold text-foreground">{notice.title}</p>
                                            <span className="text-caption text-muted-foreground">
                                                {formatDate(notice.created_at)}
                                            </span>
                                        </div>
                                        <p className="line-clamp-2 text-caption text-muted-foreground">
                                            {notice.message}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-10 text-center">
                                <Bell className="mx-auto mb-2 size-8 text-muted-foreground/60" aria-hidden="true" />
                                <p className="text-body-sm font-semibold text-foreground">No notices issued</p>
                                <p className="mt-0.5 text-caption text-muted-foreground">
                                    You have no pending notices on your stall account.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-5 border-t border-border pt-4">
                        <Button href="/vendor/notices" variant="outline" size="sm" className="w-full">
                            Open Notices Inbox
                        </Button>
                    </div>
                </Card>

                <Card padding="lg" className="flex flex-col justify-between">
                    <div>
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="size-5 text-primary" aria-hidden="true" />
                                <h2 className="font-display text-h4 text-foreground">
                                    Recent Payments &amp; Receipts
                                </h2>
                            </div>
                            <Link
                                href="/vendor/payments"
                                className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
                                All receipts
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        {recentPayments.length > 0 ? (
                            <div className="space-y-3">
                                {recentPayments.map((payment) => {
                                    const meta = PAYMENT_STATUS_META[payment.status] ?? {
                                        label: payment.status,
                                        tone: 'neutral',
                                    };
                                    return (
                                        <div
                                            key={payment.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface-muted/45 p-3.5">
                                            <div>
                                                <p className="font-mono text-body-sm font-bold text-foreground">
                                                    {payment.official_receipt_no || payment.payment_reference}
                                                </p>
                                                <p className="text-caption uppercase text-muted-foreground">
                                                    {payment.payment_method} · {formatDate(payment.payment_date)}
                                                </p>
                                                <Badge tone={meta.tone} size="sm" className="mt-1">
                                                    {meta.label}
                                                </Badge>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-mono text-body font-bold text-success">
                                                    {peso(payment.amount_paid)}
                                                </p>
                                                {payment.status === 'verified' && (
                                                    <Button
                                                        href={`/receipt/${payment.id}`}
                                                        variant="ghost"
                                                        size="xs"
                                                        leftIcon={<Printer className="size-3.5" />}
                                                        className="mt-1">
                                                        Official Receipt
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-10 text-center">
                                <Receipt className="mx-auto mb-2 size-8 text-muted-foreground/60" aria-hidden="true" />
                                <p className="text-body-sm font-semibold text-foreground">No payment records found</p>
                                <p className="mt-0.5 text-caption text-muted-foreground">
                                    Verified treasury payments and online receipts will appear here.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-5 border-t border-border pt-4">
                        <Button href="/vendor/payments" variant="outline" size="sm" className="w-full">
                            View Complete Payment Ledger
                        </Button>
                    </div>
                </Card>
            </div>
        </PortalLayout>
    );
}
