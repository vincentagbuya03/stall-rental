import React from 'react';
import { usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Printer } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { BasistaSeal, Button, Card } from '../../Components/ui';
import { peso } from '../../lib/status';

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function Receipt({ payment, verifyCode = '', verifyUrl = '', qrUrl = '' }) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const backHref =
        role === 'vendor'
            ? '/vendor/payments'
            : role === 'admin'
              ? '/admin/billings'
              : '/collector/dashboard';

    const receiptNo = payment?.official_receipt_no || payment?.payment_reference || verifyCode;

    return (
        <PortalLayout
            title={`Official Receipt ${receiptNo}`}
            description="Accountable Form No. 51 · Official Municipal Treasury Payment Receipt."
            headerActions={
                <div className="flex flex-wrap gap-2">
                    <Button href={backHref} variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                        Back
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Printer className="size-4" />}
                        onClick={() => window.print()}>
                        Print Official Receipt
                    </Button>
                </div>
            }>
            <Card className="mx-auto max-w-xl overflow-hidden print:border-none print:shadow-none">
                <div className="awning-stripe awning-green print:hidden" aria-hidden="true" />
                <div className="p-6 sm:p-8 print:p-0">
                    <div className="space-y-4 border-2 border-foreground p-6">
                        <div className="flex items-start justify-between gap-4 border-b-2 border-foreground pb-4">
                            <div className="flex items-start gap-3">
                                <BasistaSeal size="md" className="shrink-0" />
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Accountable Form No. 51 · Revised January 1992
                                    </p>
                                    <h2 className="mt-0.5 font-display text-body font-bold uppercase text-foreground">
                                        Official Receipt
                                    </h2>
                                    <p className="text-caption font-bold uppercase text-primary">
                                        Republic of the Philippines
                                    </p>
                                    <p className="text-[11px] font-semibold uppercase text-muted-foreground">
                                        Municipality of Basista, Pangasinan
                                    </p>
                                </div>
                            </div>

                            <div className="text-right">
                                <span className="text-[10px] font-bold uppercase text-muted-foreground">No.</span>
                                <p className="font-mono text-body font-bold text-danger">{receiptNo}</p>
                                <p className="mt-1 text-caption text-muted-foreground">
                                    Date: <strong className="text-foreground">{formatDate(payment?.payment_date)}</strong>
                                </p>
                            </div>
                        </div>

                        <dl className="grid grid-cols-3 gap-2 border-b border-border py-2 text-caption">
                            <dt className="font-semibold uppercase text-muted-foreground">Agency / LGU:</dt>
                            <dd className="col-span-2 font-bold text-foreground">MUNICIPALITY OF BASISTA (MEEDO)</dd>

                            <dt className="font-semibold uppercase text-muted-foreground">Payor:</dt>
                            <dd className="col-span-2 font-bold uppercase text-foreground">
                                {payment?.vendor?.name ?? 'Market Vendor'}
                            </dd>

                            <dt className="font-semibold uppercase text-muted-foreground">Business Name:</dt>
                            <dd className="col-span-2 font-medium text-foreground">
                                {payment?.vendor?.business_name || 'Market Vendor'}
                            </dd>

                            <dt className="font-semibold uppercase text-muted-foreground">Stall Assigned:</dt>
                            <dd className="col-span-2 font-mono font-bold text-primary">
                                Stall #{payment?.billing?.stall?.stall_number ?? '—'} (
                                {payment?.billing?.stall?.section?.name ?? 'Market'})
                            </dd>
                        </dl>

                        <div className="overflow-hidden rounded-control border border-foreground text-caption">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-foreground bg-surface-muted font-bold uppercase">
                                        <th scope="col" className="border-r border-foreground p-2.5">
                                            Nature of Collection
                                        </th>
                                        <th scope="col" className="p-2.5 text-right">
                                            Amount (PHP)
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border-r border-foreground p-2.5">
                                            <p className="font-bold text-foreground">Public Market Stall Rental Fee</p>
                                            <p className="text-[11px] text-muted-foreground">
                                                Billing Period: {payment?.billing?.billing_month ?? '—'} (Invoice:{' '}
                                                {payment?.billing?.bill_number ?? '—'})
                                            </p>
                                            {payment?.notes && (
                                                <p className="mt-0.5 text-[11px] italic text-muted-foreground">
                                                    {payment.notes}
                                                </p>
                                            )}
                                        </td>
                                        <td className="p-2.5 text-right font-mono text-body-sm font-bold text-foreground">
                                            {peso(payment?.amount_paid)}
                                        </td>
                                    </tr>
                                </tbody>
                                <tfoot>
                                    <tr className="border-t border-foreground bg-surface-muted font-bold">
                                        <td className="border-r border-foreground p-2.5 text-right uppercase">
                                            Total Amount Received:
                                        </td>
                                        <td className="p-2.5 text-right font-mono text-body-sm font-bold text-primary">
                                            {peso(payment?.amount_paid)}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-surface-muted/60 px-3 py-2 text-caption">
                            <div>
                                Payment Method:{' '}
                                <strong className="uppercase text-foreground">
                                    {payment?.payment_method ?? 'CASH'}
                                </strong>
                                {payment?.transaction_reference && (
                                    <span className="ml-1 font-mono text-muted-foreground">
                                        ({payment.transaction_reference})
                                    </span>
                                )}
                            </div>
                            <span className="inline-flex items-center gap-1 font-bold text-success">
                                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                                VERIFIED &amp; CLEARED
                            </span>
                        </div>

                        <div className="grid grid-cols-1 items-end gap-4 pt-4 text-caption sm:grid-cols-2">
                            <div className="flex items-center gap-3">
                                {qrUrl && (
                                    <a
                                        href={verifyUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="shrink-0 rounded-control border border-border bg-white p-1">
                                        <img
                                            src={qrUrl}
                                            alt={`QR Code to verify Official Receipt ${verifyCode}`}
                                            width={76}
                                            height={76}
                                            className="block"
                                        />
                                    </a>
                                )}
                                <div className="leading-snug text-muted-foreground">
                                    <p className="font-bold uppercase text-foreground">Scan to Verify Receipt</p>
                                    <p className="mt-0.5 text-[11px]">
                                        Verify authenticity online at the Basista Public Market Portal.
                                    </p>
                                    <p className="mt-0.5 break-all font-mono text-[10px] font-semibold text-primary">
                                        {verifyCode}
                                    </p>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="border-b border-foreground pb-1 font-bold uppercase text-foreground">
                                    {payment?.collector?.name ?? 'Treasury Cashier'}
                                </div>
                                <p className="mt-1 text-[10px] font-semibold uppercase text-muted-foreground">
                                    Collecting Officer / Cashier
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                    Office of the Municipal Treasurer
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </PortalLayout>
    );
}
