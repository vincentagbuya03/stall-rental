import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { ArrowLeft, Mail, Printer } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { BasistaSeal, Button, Card } from '../../../Components/ui';
import { peso } from '../../../lib/status';

function formatDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function BillingsShow({ billing }) {
    const [reminding, setReminding] = useState(false);
    const canRemind = billing.status !== 'paid' && Number(billing.balance) > 0;

    const handleSendReminder = () => {
        setReminding(true);
        router.post(
            `/admin/billings/${billing.id}/remind`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setReminding(false),
            },
        );
    };

    return (
        <AdminLayout
            title={`Statement ${billing.bill_number}`}
            description="Official Statement of Account (SOA) for Basista Public Market stall rental."
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'Billing & Monitoring', href: '/admin/billings' },
                { label: billing.bill_number },
            ]}
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <Button href="/admin/billings" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                        Back to Billings
                    </Button>
                    {canRemind && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            loading={reminding}
                            leftIcon={<Mail className="size-4" />}
                            onClick={handleSendReminder}>
                            Send Reminder Email
                        </Button>
                    )}
                    <Button variant="primary" size="sm" leftIcon={<Printer className="size-4" />} onClick={() => window.print()}>
                        Print Statement of Account
                    </Button>
                </div>
            }>
            <Card className="mx-auto max-w-3xl overflow-hidden print:border-none print:shadow-none">
                <div className="awning-stripe awning-green print:hidden" aria-hidden="true" />
                <div className="p-6 sm:p-10 print:p-0">
                    {/* Official LGU Header */}
                    <div className="flex flex-col items-center border-b-2 border-foreground pb-6 text-center">
                        <BasistaSeal size="lg" className="mb-3" />
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Republic of the Philippines
                        </p>
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Province of Pangasinan · Municipality of Basista
                        </p>
                        <h2 className="mt-1 font-display text-h3 uppercase text-foreground">
                            Office of the Municipal Treasurer
                        </h2>
                        <p className="text-caption font-bold uppercase tracking-[0.16em] text-primary">
                            Basista Public Market Administration
                        </p>
                        <p className="mt-0.5 text-caption text-muted-foreground">
                            Statement of Account (SOA) — Market Stall Rental
                        </p>
                    </div>

                    {/* Meta Grid */}
                    <div className="my-6 grid gap-6 text-body-sm sm:grid-cols-2">
                        <div className="space-y-1">
                            <p className="text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                Stallholder (Tenant)
                            </p>
                            <p className="font-display text-body font-bold text-foreground">{billing.vendor?.name}</p>
                            <p className="font-semibold text-foreground/85">{billing.vendor?.business_name}</p>
                            <p className="text-caption text-muted-foreground">{billing.vendor?.address}</p>
                            <p className="text-caption text-muted-foreground">{billing.vendor?.phone}</p>
                        </div>

                        <div className="space-y-1 sm:text-right">
                            <p className="text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                Statement Details
                            </p>
                            <p className="font-mono text-body font-bold text-foreground">SOA #: {billing.bill_number}</p>
                            <p className="font-bold text-primary">Billing Period: {billing.billing_month}</p>
                            <p className="text-foreground">
                                Stall Assigned: <strong>{billing.stall?.stall_number}</strong> ({billing.stall?.section?.name})
                            </p>
                            <p className="font-bold text-danger">Due Date: {formatDate(billing.due_date)}</p>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="my-6 overflow-hidden rounded-card border border-border">
                        <table className="w-full text-left text-body-sm">
                            <thead className="border-b border-border bg-surface-muted text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Item Description</th>
                                    <th className="px-4 py-3 text-center">Basis</th>
                                    <th className="px-4 py-3 text-right">Amount (PHP)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                <tr>
                                    <td className="px-4 py-3">
                                        <div className="font-semibold text-foreground">Monthly Public Market Stall Rental</div>
                                        <div className="text-caption text-muted-foreground">
                                            Fixed rate per Lease Contract No. {billing.contract?.contract_number ?? 'N/A'}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center text-muted-foreground">1 Month</td>
                                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{peso(billing.rental_fee)}</td>
                                </tr>
                                {Number(billing.electricity_fee) > 0 && (
                                    <tr>
                                        <td className="px-4 py-3">Electricity &amp; Utility Submeter Charge</td>
                                        <td className="px-4 py-3 text-center text-muted-foreground">Submeter</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{peso(billing.electricity_fee)}</td>
                                    </tr>
                                )}
                                {Number(billing.water_fee) > 0 && (
                                    <tr>
                                        <td className="px-4 py-3">Common Water / Wash Facility Fee</td>
                                        <td className="px-4 py-3 text-center text-muted-foreground">Monthly</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{peso(billing.water_fee)}</td>
                                    </tr>
                                )}
                                <tr>
                                    <td className="px-4 py-3">Sanitation, Solid Waste &amp; Maintenance Fee</td>
                                    <td className="px-4 py-3 text-center text-muted-foreground">Standard</td>
                                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{peso(billing.maintenance_fee)}</td>
                                </tr>
                                {Number(billing.penalty_fee) > 0 && (
                                    <tr className="bg-danger-soft/50 text-danger-soft-foreground">
                                        <td className="px-4 py-3 font-semibold">
                                            <div>Late Surcharge / Statutory Penalty</div>
                                            <div className="text-caption font-normal">Pursuant to Section 14, Municipal Market Ordinance</div>
                                        </td>
                                        <td className="px-4 py-3 text-center font-semibold">Late</td>
                                        <td className="px-4 py-3 text-right font-bold tabular-nums">{peso(billing.penalty_fee)}</td>
                                    </tr>
                                )}
                            </tbody>
                            <tfoot className="border-t border-border bg-surface-muted/70 font-semibold">
                                <tr>
                                    <td colSpan={2} className="px-4 py-2.5 text-right uppercase text-muted-foreground">
                                        Gross Assessment:
                                    </td>
                                    <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                                        {peso(billing.total_amount)}
                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan={2} className="px-4 py-2 text-right uppercase text-primary">
                                        Less: Payments Credited:
                                    </td>
                                    <td className="px-4 py-2 text-right tabular-nums text-primary">
                                        - {peso(billing.paid_amount)}
                                    </td>
                                </tr>
                                <tr className="border-t-2 border-border-strong bg-surface-muted text-body font-bold">
                                    <td colSpan={2} className="px-4 py-3 text-right uppercase text-foreground">
                                        Total Net Balance Due:
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums text-danger">
                                        {peso(billing.balance)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Payments Credited */}
                    {billing.payments && billing.payments.length > 0 && (
                        <div className="my-6">
                            <h3 className="mb-2 text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                Payments Received for this Statement
                            </h3>
                            <div className="overflow-hidden rounded-control border border-border text-body-sm">
                                <table className="w-full text-left">
                                    <thead className="border-b border-border bg-surface-muted text-caption font-semibold text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2">Official Receipt #</th>
                                            <th className="px-3 py-2">Date Paid</th>
                                            <th className="px-3 py-2 text-center">Method</th>
                                            <th className="px-3 py-2 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {billing.payments.map((pay) => (
                                            <tr key={pay.id}>
                                                <td className="px-3 py-2 font-mono font-bold">
                                                    {pay.official_receipt_no ?? pay.payment_reference}
                                                </td>
                                                <td className="px-3 py-2 text-muted-foreground">{formatDate(pay.payment_date)}</td>
                                                <td className="px-3 py-2 text-center uppercase">{pay.payment_method}</td>
                                                <td className="px-3 py-2 text-right font-bold tabular-nums text-primary">
                                                    {peso(pay.amount_paid)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Official Signatures */}
                    <div className="mt-12 grid grid-cols-2 gap-8 border-t border-border pt-6 text-caption">
                        <div>
                            <span className="text-muted-foreground">Assessed by:</span>
                            <div className="mt-10 border-t border-foreground pt-1.5 font-bold text-foreground">
                                MARKET REVENUE COLLECTOR
                                <div className="font-normal text-muted-foreground">Municipal Treasury Office</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-muted-foreground">Certified Correct:</span>
                            <div className="mt-10 border-t border-foreground pt-1.5 font-bold text-foreground">
                                MUNICIPAL TREASURER
                                <div className="font-normal text-muted-foreground">Municipality of Basista, Pangasinan</div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </AdminLayout>
    );
}
