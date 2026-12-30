import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Banknote, Download, Printer, Smartphone, Wallet } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Badge, BasistaSeal, Button, Card, Input, StatCard } from '../../Components/ui';
import { peso } from '../../lib/status';

function formatFullDate(dateStr) {
    if (!dateStr) {
        return '—';
    }
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-PH', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function DailyJournal({
    payments = [],
    date = '',
    totalCash = 0,
    totalOnline = 0,
    grandTotal = 0,
}) {
    const [selectedDate, setSelectedDate] = useState(date);

    const handleFilter = (event) => {
        event.preventDefault();
        router.get('/collector/daily-journal', { date: selectedDate }, { preserveState: true, replace: true });
    };

    const csvHref = `/collector/daily-journal?date=${encodeURIComponent(date)}&export=csv`;

    return (
        <PortalLayout
            title="Daily Collection Journal"
            description="Municipal Treasury daily audit summary of verified market fee collections."
            breadcrumbs={[
                { label: 'Treasury', href: '/collector/dashboard' },
                { label: 'Daily Journal' },
            ]}
            headerActions={
                <div className="flex flex-wrap gap-2">
                    <a
                        href={csvHref}
                        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-3.5 text-sm font-semibold text-foreground transition hover:bg-surface-muted">
                        <Download className="size-4" aria-hidden="true" />
                        <span>Export CSV</span>
                    </a>
                    <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Printer className="size-4" />}
                        onClick={() => window.print()}>
                        Print Daily Journal
                    </Button>
                </div>
            }>
            <Card padding="md" className="print:hidden">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-3">
                        <Input
                            label="Audit Date"
                            type="date"
                            name="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            wrapperClassName="w-auto"
                        />
                        <Button type="submit" variant="primary">
                            Load Journal
                        </Button>
                    </form>
                    <p className="text-body-sm text-muted-foreground">
                        Journal Date: <strong className="text-foreground">{formatFullDate(date)}</strong>
                    </p>
                </div>
            </Card>

            <div className="grid gap-4 sm:grid-cols-3 print:hidden">
                <StatCard
                    icon={<Banknote className="size-5" />}
                    label="Total Cash Collections"
                    value={Number(totalCash)}
                    prefix="₱"
                    decimals={2}
                    hint="Over-the-counter window"
                    tone="success"
                />
                <StatCard
                    icon={<Smartphone className="size-5" />}
                    label="Total Digital Collections"
                    value={Number(totalOnline)}
                    prefix="₱"
                    decimals={2}
                    hint="GCash / Maya / Xendit verified"
                    tone="info"
                />
                <StatCard
                    icon={<Wallet className="size-5" />}
                    label="Total Day Revenue"
                    value={Number(grandTotal)}
                    prefix="₱"
                    decimals={2}
                    hint={`${payments.length} verified transaction(s)`}
                    tone="primary"
                />
            </div>

            <Card className="overflow-hidden print:border-none print:shadow-none">
                <div className="hidden border-b-2 border-foreground p-6 text-center print:block">
                    <BasistaSeal size="md" className="mx-auto mb-2" />
                    <p className="text-caption font-semibold uppercase">
                        Republic of the Philippines · Province of Pangasinan
                    </p>
                    <h2 className="font-display text-h3 uppercase text-foreground">
                        Municipality of Basista · Office of the Municipal Treasurer
                    </h2>
                    <p className="text-caption font-bold uppercase text-primary">
                        Daily Report of Collections and Deposits (RCD)
                    </p>
                    <p className="mt-1 text-caption">Date: {formatFullDate(date)}</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-body-sm">
                        <caption className="sr-only">
                            Daily collection journal for {formatFullDate(date)}
                        </caption>
                        <thead>
                            <tr className="border-b border-border bg-surface-muted/60 text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                <th scope="col" className="px-4 py-3">
                                    OR Number
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Payor (Stallholder)
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Stall Code
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Invoice #
                                </th>
                                <th scope="col" className="px-4 py-3 text-center">
                                    Channel
                                </th>
                                <th scope="col" className="px-4 py-3 text-right">
                                    Amount Collected
                                </th>
                                <th scope="col" className="px-4 py-3 text-center">
                                    Collector
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {payments.length > 0 ? (
                                payments.map((payment) => (
                                    <tr key={payment.id} className="transition hover:bg-surface-muted/35">
                                        <td className="px-4 py-3 font-mono font-bold text-foreground">
                                            {payment.official_receipt_no || payment.payment_reference}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-foreground">
                                            {payment.vendor?.name ?? 'N/A'}
                                        </td>
                                        <td className="px-4 py-3 font-mono font-bold text-primary">
                                            {payment.billing?.stall?.stall_number ?? 'N/A'}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-caption text-muted-foreground">
                                            {payment.billing?.bill_number ?? 'N/A'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <Badge tone="neutral" size="sm">
                                                {String(payment.payment_method ?? '').toUpperCase()}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-bold text-success">
                                            {peso(payment.amount_paid)}
                                        </td>
                                        <td className="px-4 py-3 text-center text-caption text-muted-foreground">
                                            {payment.collector?.name ?? 'Treasury'}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                                        No verified collections recorded for this date.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-border-strong bg-surface-muted/70 font-bold">
                                <td colSpan={5} className="px-4 py-3 text-right uppercase text-foreground">
                                    Total Day Remittance:
                                </td>
                                <td className="px-4 py-3 text-right font-mono text-body font-bold text-primary">
                                    {peso(grandTotal)}
                                </td>
                                <td />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </Card>
        </PortalLayout>
    );
}
