import React from 'react';
import { Link } from '@inertiajs/react';
import { FileSpreadsheet, Printer } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Badge, Button, DataTable } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { peso } from '../../lib/status';

const PAYMENT_STATUS_META = {
    verified: { label: 'Verified', tone: 'success' },
    pending_verification: { label: 'Pending Verification', tone: 'warning' },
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

export default function VendorPayments({ payments }) {
    const columns = [
        {
            key: 'receipt_no',
            label: 'Official Receipt / Ref',
            render: (row) => (
                <span className="font-mono text-caption font-bold text-foreground">
                    {row.official_receipt_no || row.payment_reference}
                </span>
            ),
        },
        {
            key: 'payment_date',
            label: 'Payment Date',
            render: (row) => <span className="text-muted-foreground">{formatDate(row.payment_date)}</span>,
        },
        {
            key: 'billing_month',
            label: 'Invoice Period',
            render: (row) => <span className="font-semibold text-foreground">{row.billing?.billing_month ?? '—'}</span>,
        },
        {
            key: 'stall',
            label: 'Stall Code',
            render: (row) => (
                <span className="font-mono font-bold text-primary">
                    Stall #{row.billing?.stall?.stall_number ?? '—'}
                </span>
            ),
        },
        {
            key: 'payment_method',
            label: 'Channel',
            align: 'center',
            render: (row) => (
                <Badge tone="neutral" size="sm">
                    {String(row.payment_method ?? '').toUpperCase()}
                </Badge>
            ),
        },
        {
            key: 'amount_paid',
            label: 'Amount Paid',
            align: 'right',
            render: (row) => <span className="font-mono font-bold text-success">{peso(row.amount_paid)}</span>,
        },
        {
            key: 'status',
            label: 'Status',
            align: 'center',
            render: (row) => {
                const meta = PAYMENT_STATUS_META[row.status] ?? { label: row.status, tone: 'neutral' };
                return (
                    <Badge tone={meta.tone} size="sm" dot>
                        {meta.label}
                    </Badge>
                );
            },
        },
        {
            key: 'receipt',
            label: 'Official Receipt',
            align: 'right',
            render: (row) =>
                row.status === 'verified' ? (
                    <Button
                        href={`/receipt/${row.id}`}
                        variant="outline"
                        size="xs"
                        leftIcon={<Printer className="size-3.5" />}>
                        View OR
                    </Button>
                ) : (
                    <span className="text-caption italic text-muted-foreground">Pending Clearing</span>
                ),
        },
    ];

    return (
        <PortalLayout
            title="Payment History & Official Receipts"
            description="Record of all rental fees and utility payments remitted to the Municipal Treasury."
            breadcrumbs={[
                { label: 'Vendor Portal', href: '/vendor/dashboard' },
                { label: 'Payments & Receipts' },
            ]}
            headerActions={
                <Button
                    href="/vendor/my-billings"
                    variant="primary"
                    size="sm"
                    leftIcon={<FileSpreadsheet className="size-4" />}>
                    View Current Billings
                </Button>
            }>
            <DataTable
                caption="Payment history and official receipts"
                columns={columns}
                data={payments?.data ?? []}
                emptyTitle="No payment logs found"
                emptyDescription="Verified payments and Official Receipts will appear here once recorded."
            />

            {payments?.links && payments.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {payments.links.map((link, index) => (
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
        </PortalLayout>
    );
}
