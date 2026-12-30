import React from 'react';
import { ArrowLeft, CreditCard, Printer } from 'lucide-react';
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

export default function BillingStatement({ billing }) {
    const payments = billing?.payments ?? [];

    return (
        <PortalLayout
            title={`Statement of Account ${billing?.bill_number ?? ''}`}
            description="Official Municipal Treasury Statement of Account (SOA)."
            breadcrumbs={[
                { label: 'Vendor Portal', href: '/vendor/dashboard' },
                { label: 'Billing Statements', href: '/vendor/my-billings' },
                { label: billing?.bill_number ?? 'Statement' },
            ]}
            headerActions={
                <div className="flex flex-wrap gap-2">
                    <Button
                        href="/vendor/my-billings"
                        variant="outline"
                        size="sm"
                        leftIcon={<ArrowLeft className="size-4" />}>
                        Back to Invoices
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Printer className="size-4" />}
                        onClick={() => window.print()}>
                        Print Statement (SOA)
                    </Button>
                    {billing?.status !== 'paid' && (
                        <Button
                            href={`/vendor/billings/${billing?.id}/pay`}
                            variant="primary"
                            size="sm"
                            leftIcon={<CreditCard className="size-4" />}>
                            Pay Online
                        </Button>
                    )}
                </div>
            }>
            <Card className="mx-auto max-w-3xl overflow-hidden print:border-none print:shadow-none">
                <div className="awning-stripe awning-green print:hidden" aria-hidden="true" />
                <div className="p-6 sm:p-10 print:p-0">
                    <div className="flex flex-col items-center border-b-2 border-foreground pb-6 text-center">
                        <BasistaSeal size="lg" className="mb-3" />
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Republic of the Philippines · Province of Pangasinan · Municipality of Basista
                        </p>
                        <h2 className="mt-1 font-display text-h3 uppercase text-foreground">
                            Office of the Municipal Treasurer
                        </h2>
                        <p className="text-caption font-bold uppercase tracking-[0.14em] text-primary">
                            Basista Public Market Administration · Statement of Account (SOA)
                        </p>
                    </div>

                    <div className="my-6 grid gap-6 text-body-sm sm:grid-cols-2">
                        <div className="space-y-1">
                            <p className="text-caption font-bold uppercase text-muted-foreground">
                                Stallholder (Tenant):
                            </p>
                            <p className="font-display text-body font-bold text-foreground">
                                {billing?.vendor?.name ?? 'Stallholder'}
                            </p>
                            {billing?.vendor?.business_name && (
                                <p className="font-semibold text-foreground/90">{billing.vendor.business_name}</p>
                            )}
                            {billing?.vendor?.address && (
                                <p className="text-caption text-muted-foreground">{billing.vendor.address}</p>
                            )}
                            {billing?.vendor?.phone && (
                                <p className="text-caption text-muted-foreground">{billing.vendor.phone}</p>
                            )}
                        </div>

                        <div className="space-y-1 sm:text-right">
                            <p className="text-caption font-bold uppercase text-muted-foreground">Statement Details:</p>
                            <p className="font-mono text-body font-bold text-foreground">
                                SOA #: {billing?.bill_number}
                            </p>
                            <p className="font-semibold text-primary">Billing Period: {billing?.billing_month}</p>
                            <p className="text-caption text-foreground">
                                Stall Assigned: <strong>{billing?.stall?.stall_number ?? '—'}</strong> (
                                {billing?.stall?.section?.name ?? 'Market'})
                            </p>
                            <p className="text-caption font-bold text-danger">
                                Due Date: {formatDate(billing?.due_date)}
                            </p>
                        </div>
                    </div>

                    <div className="my-6 overflow-hidden rounded-card border border-border">
                        <table className="w-full text-left text-body-sm">
                            <thead>
                                <tr className="border-b border-border bg-surface-muted/60 text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                    <th scope="col" className="px-4 py-3">
                                        Item Description
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-center">
                                        Unit / Basis
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-right">
                                        Amount (PHP)
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                <tr>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-foreground">
                                            Monthly Public Market Stall Rental
                                        </p>
                                        <p className="text-caption text-muted-foreground">
                                            Fixed rate per Lease Contract No.{' '}
                                            {billing?.contract?.contract_number ?? 'N/A'}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-center text-caption text-muted-foreground">
                                        1 Month
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono font-semibold text-foreground">
                                        {peso(billing?.rental_fee)}
                                    </td>
                                </tr>

                                {Number(billing?.electricity_fee ?? 0) > 0 && (
                                    <tr>
                                        <td className="px-4 py-3 text-foreground">
                                            Electricity &amp; Utility Submeter Charge
                                        </td>
                                        <td className="px-4 py-3 text-center text-caption text-muted-foreground">
                                            Submeter
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-foreground">
                                            {peso(billing.electricity_fee)}
                                        </td>
                                    </tr>
                                )}

                                {Number(billing?.water_fee ?? 0) > 0 && (
                                    <tr>
                                        <td className="px-4 py-3 text-foreground">
                                            Common Water / Wash Facility Fee
                                        </td>
                                        <td className="px-4 py-3 text-center text-caption text-muted-foreground">
                                            Monthly
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-semibold text-foreground">
                                            {peso(billing.water_fee)}
                                        </td>
                                    </tr>
                                )}

                                <tr>
                                    <td className="px-4 py-3 text-foreground">
                                        Sanitation, Solid Waste &amp; Maintenance Fee
                                    </td>
                                    <td className="px-4 py-3 text-center text-caption text-muted-foreground">
                                        Standard
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono font-semibold text-foreground">
                                        {peso(billing?.maintenance_fee)}
                                    </td>
                                </tr>

                                {Number(billing?.penalty_fee ?? 0) > 0 && (
                                    <tr className="bg-danger-soft/45">
                                        <td className="px-4 py-3">
                                            <p className="font-bold text-danger">Late Surcharge / Statutory Penalty</p>
                                            <p className="text-caption text-danger/80">
                                                Pursuant to Section 14, Municipal Market Ordinance
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-center text-caption font-bold text-danger">
                                            Late
                                        </td>
                                        <td className="px-4 py-3 text-right font-mono font-bold text-danger">
                                            {peso(billing.penalty_fee)}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                            <tfoot>
                                <tr className="border-t border-border bg-surface-muted/40 font-semibold">
                                    <td colSpan={2} className="px-4 py-2.5 text-right uppercase text-muted-foreground">
                                        Gross Assessment:
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-mono text-foreground">
                                        {peso(billing?.total_amount)}
                                    </td>
                                </tr>
                                <tr className="bg-surface-muted/40 font-semibold">
                                    <td colSpan={2} className="px-4 py-2 text-right uppercase text-success">
                                        Less: Payments Credited:
                                    </td>
                                    <td className="px-4 py-2 text-right font-mono text-success">
                                        - {peso(billing?.paid_amount)}
                                    </td>
                                </tr>
                                <tr className="border-t-2 border-border-strong bg-surface-muted/80 text-body font-bold">
                                    <td colSpan={2} className="px-4 py-3 text-right uppercase text-foreground">
                                        Total Net Balance Due:
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono text-danger">
                                        {peso(billing?.balance)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {payments.length > 0 && (
                        <div className="my-6">
                            <h3 className="mb-2 text-caption font-bold uppercase tracking-wider text-muted-foreground">
                                Payments Received:
                            </h3>
                            <div className="overflow-hidden rounded-control border border-border text-caption">
                                <table className="w-full text-left">
                                    <thead className="border-b border-border bg-surface-muted/60 font-semibold text-muted-foreground">
                                        <tr>
                                            <th scope="col" className="p-2.5">
                                                Official Receipt #
                                            </th>
                                            <th scope="col" className="p-2.5">
                                                Date Paid
                                            </th>
                                            <th scope="col" className="p-2.5 text-center">
                                                Method
                                            </th>
                                            <th scope="col" className="p-2.5 text-right">
                                                Amount
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {payments.map((pay) => (
                                            <tr key={pay.id}>
                                                <td className="p-2.5 font-mono font-bold text-foreground">
                                                    {pay.official_receipt_no || pay.payment_reference}
                                                </td>
                                                <td className="p-2.5 text-muted-foreground">
                                                    {formatDate(pay.payment_date)}
                                                </td>
                                                <td className="p-2.5 text-center uppercase text-foreground">
                                                    {pay.payment_method}
                                                </td>
                                                <td className="p-2.5 text-right font-mono font-bold text-success">
                                                    {peso(pay.amount_paid)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className="mt-12 grid grid-cols-2 gap-8 border-t border-border pt-6 text-caption">
                        <div>
                            <p className="text-muted-foreground">Assessed by:</p>
                            <div className="mt-10 border-t border-foreground pt-1.5 font-bold text-foreground">
                                MARKET REVENUE COLLECTOR
                                <div className="font-normal text-muted-foreground">Municipal Treasury Office</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-muted-foreground">Certified Correct:</p>
                            <div className="mt-10 border-t border-foreground pt-1.5 font-bold text-foreground">
                                MUNICIPAL TREASURER
                                <div className="font-normal text-muted-foreground">
                                    Municipality of Basista, Pangasinan
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </PortalLayout>
    );
}
