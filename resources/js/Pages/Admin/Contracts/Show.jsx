import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { ArrowLeft, Ban, Printer, RefreshCw } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Alert, Badge, BasistaSeal, Button, Card, Input, Modal } from '../../../Components/ui';
import { peso } from '../../../lib/status';

function formatLongDate(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
}

function formatOrdinalDate(value) {
    if (!value) {
        return '—';
    }
    const date = new Date(value);
    const day = date.getDate();
    const suffix =
        day % 10 === 1 && day !== 11
            ? 'st'
            : day % 10 === 2 && day !== 12
              ? 'nd'
              : day % 10 === 3 && day !== 13
                ? 'rd'
                : 'th';
    const month = date.toLocaleDateString('en-PH', { month: 'long' });
    return `${day}${suffix} day of ${month}, ${date.getFullYear()}`;
}

export default function ContractsShow({ contract }) {
    const [terminateOpen, setTerminateOpen] = useState(false);
    const [renewOpen, setRenewOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [renewMonths, setRenewMonths] = useState('12');
    const [renewRental, setRenewRental] = useState(String(contract.monthly_rental ?? ''));
    const [renewNotes, setRenewNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleRenew = () => {
        setSubmitting(true);
        router.post(
            `/admin/contracts/${contract.id}/renew`,
            {
                months: Number(renewMonths) || 12,
                monthly_rental: renewRental !== '' ? Number(renewRental) : null,
                notes: renewNotes || null,
            },
            {
                onFinish: () => {
                    setSubmitting(false);
                    setRenewOpen(false);
                },
            },
        );
    };

    const handleTerminate = () => {
        setSubmitting(true);
        router.post(
            `/admin/contracts/${contract.id}/terminate`,
            { reason: reason || 'Administrative termination' },
            {
                onFinish: () => {
                    setSubmitting(false);
                    setTerminateOpen(false);
                },
            },
        );
    };

    const vendorName = (contract.vendor?.name ?? 'Stallholder').toUpperCase();
    const businessName = (contract.vendor?.business_name ?? 'Market Enterprise').toUpperCase();

    return (
        <AdminLayout
            title={`Contract ${contract.contract_number}`}
            description="Official Contract of Lease between the Municipal Government of Basista and the market stallholder."
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'Lease Contracts', href: '/admin/contracts' },
                { label: contract.contract_number },
            ]}
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={contract.status === 'active' ? 'success' : 'danger'} size="lg" dot>
                        {contract.status === 'active' ? 'Active' : 'Terminated'}
                    </Badge>
                    <Button href="/admin/contracts" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                        Back
                    </Button>
                    <Button variant="primary" size="sm" leftIcon={<Printer className="size-4" />} onClick={() => window.print()}>
                        Print Contract
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<RefreshCw className="size-4" />}
                        onClick={() => setRenewOpen(true)}>
                        Renew Lease
                    </Button>
                    {contract.status === 'active' && (
                        <Button
                            variant="danger"
                            size="sm"
                            leftIcon={<Ban className="size-4" />}
                            onClick={() => setTerminateOpen(true)}>
                            Terminate Lease
                        </Button>
                    )}
                </div>
            }>
            {contract.renewal_status === 'requested' && (
                <div className="print:hidden">
                    <Alert tone="warning" title="Vendor Requested Lease Renewal">
                        Requested on {formatLongDate(contract.renewal_requested_at)}.
                        {contract.renewal_notes ? ` Remarks: ${contract.renewal_notes}` : ''} Click &ldquo;Renew Lease&rdquo; above to approve and extend this contract.
                    </Alert>
                </div>
            )}
            <Card className="mx-auto max-w-4xl overflow-hidden print:border-none print:shadow-none">
                <div className="awning-stripe awning-green print:hidden" aria-hidden="true" />
                <div className="p-6 sm:p-12 print:p-0">
                    {/* Republic of the Philippines Header */}
                    <div className="flex flex-col items-center border-b-2 border-foreground pb-6 text-center">
                        <BasistaSeal size="lg" className="mb-3" />
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Republic of the Philippines
                        </p>
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Province of Pangasinan
                        </p>
                        <h2 className="mt-1 font-display text-h3 uppercase text-foreground">
                            Municipality of Basista
                        </h2>
                        <p className="mt-0.5 text-caption font-bold uppercase tracking-[0.14em] text-primary">
                            Office of the Municipal Economic Enterprise Development Office (MEEDO)
                        </p>
                        <p className="text-caption text-muted-foreground">Basista Public Market Administration</p>
                    </div>

                    <div className="my-7 text-center">
                        <h3 className="font-display text-h2 uppercase tracking-wide text-foreground">
                            Contract of Lease for Public Market Stall
                        </h3>
                        <p className="mt-1 font-mono text-caption font-bold text-muted-foreground">
                            Contract No.: {contract.contract_number}
                        </p>
                    </div>

                    <div className="space-y-4 text-justify text-body-sm leading-relaxed text-foreground">
                        <p className="font-bold">KNOW ALL MEN BY THESE PRESENTS:</p>
                        <p>
                            This Contract of Lease is entered into and executed this{' '}
                            <strong>{formatOrdinalDate(contract.start_date)}</strong>, at Basista, Pangasinan, Philippines,
                            by and between:
                        </p>
                        <p className="border-l-2 border-primary pl-4">
                            The <strong>MUNICIPAL GOVERNMENT OF BASISTA, PANGASINAN</strong>, represented herein by its
                            Municipal Mayor and the Market Administrator of MEEDO, hereinafter referred to as the{' '}
                            <strong>&ldquo;LESSOR&rdquo;</strong>;
                        </p>
                        <p className="text-center font-bold">- and -</p>
                        <p className="border-l-2 border-primary pl-4">
                            <strong>{vendorName}</strong>, of legal age, Filipino, residing at{' '}
                            {contract.vendor?.address ?? 'Basista, Pangasinan'}, operating under the trade name{' '}
                            <strong>&ldquo;{businessName}&rdquo;</strong>, hereinafter referred to as the{' '}
                            <strong>&ldquo;LESSEE&rdquo;</strong>.
                        </p>

                        <div className="space-y-3 pt-4">
                            <p className="font-display font-bold uppercase text-foreground">WITNESSETH:</p>
                            <p>
                                <strong>1. SUBJECT OF LEASE:</strong> The LESSOR hereby leases unto the LESSEE, and the
                                LESSEE accepts the lease of that commercial market space designated as{' '}
                                <strong>Stall No. {contract.stall?.stall_number}</strong>, located at{' '}
                                {contract.stall?.section?.name}, {contract.stall?.section?.floor}, Basista Public Market,
                                containing an area of approximately{' '}
                                <strong>{contract.stall?.size_sqm} square meters</strong>.
                            </p>
                            <p>
                                <strong>2. TERM:</strong> The lease shall be for a period of one (1) year commencing on{' '}
                                <strong>{formatLongDate(contract.start_date)}</strong> and expiring on{' '}
                                <strong>{formatLongDate(contract.end_date)}</strong>, renewable under mutual agreement and
                                subject to good standing compliance.
                            </p>
                            <p>
                                <strong>3. RENTAL RATE &amp; DUE DATES:</strong> The LESSEE agrees to pay a monthly rental
                                fee of <strong>{peso(contract.monthly_rental)} PESOS</strong>, Philippine Currency, payable
                                on or before the <strong>{contract.payment_due_day}th day</strong> of each calendar month at
                                the Office of the Municipal Treasurer or via sanctioned digital payment channels.
                            </p>
                            <p>
                                <strong>4. SECURITY DEPOSIT &amp; ADVANCE:</strong> The LESSEE has deposited the amount of{' '}
                                <strong>{peso(contract.security_deposit)}</strong> as security deposit and{' '}
                                <strong>{peso(contract.advance_payment)}</strong> as one month advance rental.
                            </p>
                            <p>
                                <strong>5. SANITATION &amp; MARKET ORDINANCE:</strong> The LESSEE covenants to maintain
                                utmost cleanliness, practice daily solid waste segregation, calibrate all trade measuring
                                devices periodically, and strictly adhere to Municipal Market Ordinance No. 2024-03.
                            </p>
                            <p>
                                <strong>6. DELINQUENCY &amp; PENALTY:</strong> Delay in payment of more than thirty (30)
                                days shall subject the stallholder to statutory surcharges and a formal Notice of
                                Delinquency, failure of which shall authorize the LESSOR to pad-lock and declare the stall
                                vacant.
                            </p>
                        </div>
                    </div>

                    {/* Signatures */}
                    <div className="mt-14 grid grid-cols-2 gap-8 border-t border-border pt-8 text-caption">
                        <div className="space-y-12">
                            <p className="text-muted-foreground">For the LESSOR (LGU Basista):</p>
                            <div className="border-t border-foreground pt-2 font-bold text-foreground">
                                <div>HON. MUNICIPAL MAYOR</div>
                                <div className="font-normal text-muted-foreground">Municipality of Basista, Pangasinan</div>
                            </div>
                        </div>

                        <div className="space-y-12 text-right">
                            <p className="text-muted-foreground">For the LESSEE (Stallholder):</p>
                            <div className="border-t border-foreground pt-2 font-bold text-foreground">
                                <div>{vendorName}</div>
                                <div className="font-normal text-muted-foreground">Stallholder / Vendor</div>
                            </div>
                        </div>
                    </div>

                    <p className="mt-10 border-t border-border pt-6 text-center text-caption text-muted-foreground">
                        Signed in the presence of the Municipal Economic Enterprise Development Officer (MEEDO) and
                        Municipal Treasurer.
                    </p>
                </div>
            </Card>

            <Modal
                open={renewOpen}
                onClose={() => setRenewOpen(false)}
                title="Renew Lease Contract"
                description={`Extend ${contract.contract_number} for Stall #${contract.stall?.stall_number}`}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setRenewOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" loading={submitting} onClick={handleRenew}>
                            Confirm Renewal
                        </Button>
                    </>
                }>
                <div className="space-y-4">
                    <Input
                        label="Extension Period (Months)"
                        type="number"
                        min={1}
                        max={60}
                        value={renewMonths}
                        onChange={(e) => setRenewMonths(e.target.value)}
                    />
                    <Input
                        label="Monthly Rental Rate (₱)"
                        type="number"
                        step="0.01"
                        value={renewRental}
                        onChange={(e) => setRenewRental(e.target.value)}
                    />
                    <Input
                        label="Renewal Notes (Optional)"
                        value={renewNotes}
                        onChange={(e) => setRenewNotes(e.target.value)}
                        placeholder="e.g. Approved by MEEDO for 1-year extension"
                    />
                </div>
            </Modal>

            <Modal
                open={terminateOpen}
                onClose={() => setTerminateOpen(false)}
                title="Terminate Lease Contract"
                description={`Contract ${contract.contract_number} · Stall #${contract.stall?.stall_number}`}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setTerminateOpen(false)}>
                            Keep Active
                        </Button>
                        <Button variant="danger" loading={submitting} onClick={handleTerminate}>
                            Confirm Termination
                        </Button>
                    </>
                }>
                <div className="space-y-4">
                    <p className="text-body-sm text-muted-foreground">
                        Terminating this contract will immediately release{' '}
                        <strong className="text-foreground">Stall #{contract.stall?.stall_number}</strong> back to{' '}
                        <strong className="text-primary">Available</strong> status.
                    </p>
                    <Input
                        label="Reason for termination"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Voluntary surrender or delinquency"
                    />
                </div>
            </Modal>
        </AdminLayout>
    );
}
