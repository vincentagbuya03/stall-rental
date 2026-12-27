import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { AlertTriangle, Download, Printer, Receipt, Wallet } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Badge, Button, Card, DataTable, Input, StatCard } from '../../../Components/ui';
import { fadeUp, staggerContainer } from '../../../lib/motion';
import { peso, sectionCategory } from '../../../lib/status';

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ReportsIndex({
    month = '',
    totalCollections = 0,
    paymentsByMethod = [],
    sectionsRevenue = [],
    delinquentVendors = [],
    allPayments = [],
}) {
    const [selectedMonth, setSelectedMonth] = useState(month);

    const handleMonthChange = (event) => {
        const nextMonth = event.target.value;
        setSelectedMonth(nextMonth);
        router.get('/admin/reports', { month: nextMonth }, { preserveState: true, replace: true });
    };

    const sectionColumns = [
        {
            key: 'name',
            label: 'Market Section',
            sortable: true,
            render: (row) => {
                const cat = sectionCategory(row);
                return (
                    <div className="flex items-center gap-2">
                        <Badge tone={cat.tone} dot>{row.code}</Badge>
                        <span className="font-semibold text-foreground">{row.name}</span>
                    </div>
                );
            },
        },
        { key: 'stalls_count', label: 'Stalls', align: 'center', sortable: true },
        { key: 'billed', label: 'Total Billed', align: 'right', sortable: true, render: (row) => peso(row.billed) },
        { key: 'paid', label: 'Collected', align: 'right', sortable: true, render: (row) => <span className="font-bold text-primary">{peso(row.paid)}</span> },
        { key: 'balance', label: 'Uncollected', align: 'right', sortable: true, render: (row) => <span className="font-semibold text-danger">{peso(row.balance)}</span> },
    ];

    const paymentColumns = [
        {
            key: 'official_receipt_no',
            label: 'OR / Ref #',
            render: (row) => <span className="font-mono text-caption font-bold">{row.official_receipt_no ?? row.payment_reference}</span>,
        },
        { key: 'payment_date', label: 'Date', render: (row) => formatDate(row.payment_date) },
        { key: 'vendor', label: 'Vendor', render: (row) => row.vendor?.name ?? '—' },
        { key: 'stall', label: 'Stall', render: (row) => <span className="font-mono font-bold text-primary">{row.billing?.stall?.stall_number ?? '—'}</span> },
        { key: 'payment_method', label: 'Method', align: 'center', render: (row) => <Badge tone="info" size="sm">{row.payment_method?.toUpperCase()}</Badge> },
        { key: 'amount_paid', label: 'Amount', align: 'right', render: (row) => <span className="font-bold tabular-nums text-primary">{peso(row.amount_paid)}</span> },
    ];

    return (
        <AdminLayout
            title="Financial Reports"
            description="Monthly municipal treasury collections, section revenue breakdown, and delinquent account summary."
            breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Financial Reports' }]}
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <Input
                        type="month"
                        aria-label="Report month"
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        wrapperClassName="w-44"
                    />
                    <a
                        href={`/admin/reports?month=${encodeURIComponent(selectedMonth)}&export=csv`}
                        className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-control px-4 text-sm font-semibold shadow-soft">
                        <Download className="size-4" aria-hidden="true" />
                        Collections CSV
                    </a>
                    <a
                        href={`/admin/reports?month=${encodeURIComponent(selectedMonth)}&export=delinquent_csv`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-semibold text-foreground transition hover:bg-surface-muted">
                        <Download className="size-4" aria-hidden="true" />
                        Delinquent CSV
                    </a>
                    <a
                        href={`/admin/reports?month=${encodeURIComponent(selectedMonth)}&export=sections_csv`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-surface px-3.5 text-sm font-semibold text-foreground transition hover:bg-surface-muted">
                        <Download className="size-4" aria-hidden="true" />
                        Sections CSV
                    </a>
                    <Button variant="outline" size="md" leftIcon={<Printer className="size-4" />} onClick={() => window.print()}>
                        Print / PDF
                    </Button>
                </div>
            }>
            <motion.div
                variants={staggerContainer(0.06)}
                initial="hidden"
                animate="visible"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Wallet className="size-5" />}
                        label="Verified Collections"
                        value={Number(totalCollections)}
                        prefix="₱"
                        decimals={2}
                        hint={`Month: ${selectedMonth}`}
                        tone="primary"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Receipt className="size-5" />}
                        label="Official Receipts"
                        value={allPayments.length}
                        hint="Verified transactions"
                        tone="success"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<AlertTriangle className="size-5" />}
                        label="Overdue Accounts"
                        value={delinquentVendors.length}
                        hint="Requires follow-up"
                        tone="danger"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <Card padding="md" className="h-full">
                        <p className="text-body-sm font-medium text-muted-foreground">By Payment Method</p>
                        <div className="mt-2.5 space-y-1.5 text-caption">
                            {paymentsByMethod.length > 0 ? (
                                paymentsByMethod.map((pm) => (
                                    <div key={pm.payment_method} className="flex items-center justify-between">
                                        <span className="font-semibold uppercase text-foreground">{pm.payment_method}</span>
                                        <span className="font-bold tabular-nums text-primary">{peso(pm.total)} ({pm.count})</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground">No verified payments yet.</p>
                            )}
                        </div>
                    </Card>
                </motion.div>
            </motion.div>

            <section className="space-y-3">
                <h2 className="font-display text-h3 text-foreground">Revenue by Market Section</h2>
                <DataTable
                    caption="Revenue breakdown by market section"
                    keyField="code"
                    columns={sectionColumns}
                    data={sectionsRevenue}
                />
            </section>

            <section className="space-y-3">
                <h2 className="font-display text-h3 text-foreground">Verified Collection Ledger</h2>
                <DataTable
                    caption="Verified payments for selected month"
                    columns={paymentColumns}
                    data={allPayments}
                    emptyTitle="No verified payments for this month"
                    emptyDescription="Select another billing month or record collections via the Treasury Cashier terminal."
                />
            </section>
        </AdminLayout>
    );
}
