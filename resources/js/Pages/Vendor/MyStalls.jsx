import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { AlertTriangle, Clock, FileSpreadsheet, RefreshCw, Store, Wrench } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Alert, Badge, Button, Card } from '../../Components/ui';
import { peso, sectionCategory } from '../../lib/status';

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

export default function MyStalls({ stalls = [] }) {
    const { auth } = usePage().props;
    const [submittingContractId, setSubmittingContractId] = useState(null);

    const requestRenewal = (contractId) => {
        setSubmittingContractId(contractId);
        router.post(
            `/vendor/contracts/${contractId}/request-renewal`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setSubmittingContractId(null),
            },
        );
    };

    return (
        <PortalLayout
            title="My Leased Market Stalls"
            description={`Commercial stalls assigned to ${auth?.user?.name ?? 'your account'} under Basista Public Market lease.`}
            breadcrumbs={[
                { label: 'Vendor Portal', href: '/vendor/dashboard' },
                { label: 'My Assigned Stalls' },
            ]}
            headerActions={
                <Button
                    href="/vendor/my-billings"
                    variant="primary"
                    size="sm"
                    leftIcon={<FileSpreadsheet className="size-4" />}>
                    View Stall Billings (SOA)
                </Button>
            }>
            {stalls.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2">
                    {stalls.map((stall) => {
                        const contract = stall.active_contract ?? stall.activeContract ?? null;
                        const category = sectionCategory(stall.section);

                        return (
                            <Card key={stall.id} padding="lg" className="flex flex-col justify-between">
                                <div>
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                        <Badge tone={category.tone} dot={category.dot}>
                                            {stall.section?.code ?? 'SEC'} Section
                                        </Badge>
                                        <Badge tone="info" dot>
                                            Leased &amp; Occupied
                                        </Badge>
                                    </div>

                                    <h2 className="font-display text-h2 text-foreground">
                                        Stall #{stall.stall_number}
                                    </h2>
                                    <p className="mt-0.5 text-body-sm text-muted-foreground">
                                        {stall.section?.name ?? 'Market Section'}
                                        {stall.section?.floor ? ` · ${stall.section.floor}` : ''}
                                    </p>

                                    <dl className="my-5 space-y-2.5 rounded-card border border-border bg-surface-muted/50 p-4 text-body-sm">
                                        <div className="flex items-center justify-between gap-3">
                                            <dt className="text-muted-foreground">Floor Dimension Area:</dt>
                                            <dd className="font-semibold text-foreground">{stall.size_sqm} sq. meters</dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <dt className="text-muted-foreground">Agreed Monthly Rental:</dt>
                                            <dd className="font-mono font-bold text-primary">
                                                {peso(stall.monthly_rate)}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <dt className="text-muted-foreground">Location Notes:</dt>
                                            <dd className="text-right text-foreground">
                                                {stall.location_notes || 'Standard Corridor'}
                                            </dd>
                                        </div>

                                        {contract && (
                                            <>
                                                <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
                                                    <dt className="text-muted-foreground">Lease Contract:</dt>
                                                    <dd className="font-mono font-bold text-foreground">
                                                        {contract.contract_number}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="text-muted-foreground">Lease Term:</dt>
                                                    <dd className="text-right font-medium text-foreground">
                                                        {formatDate(contract.start_date)} to{' '}
                                                        {formatDate(contract.end_date)}
                                                    </dd>
                                                </div>
                                            </>
                                        )}
                                    </dl>

                                    {contract?.renewal_status === 'requested' && (
                                        <div className="mb-4">
                                            <Alert tone="warning" icon={<Clock className="size-4" />}>
                                                Lease renewal request pending MEEDO review.
                                            </Alert>
                                        </div>
                                    )}

                                    {contract &&
                                        contract.renewal_status !== 'requested' &&
                                        contract.is_expiring_soon && (
                                            <div className="mb-4">
                                                <Alert tone="danger" icon={<AlertTriangle className="size-4" />}>
                                                    Contract expiring soon (
                                                    {Math.max(0, Number(contract.days_until_expiry ?? 0))} day(s) left).
                                                </Alert>
                                            </div>
                                        )}
                                </div>

                                <div className="space-y-2.5 border-t border-border pt-4">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <Button href="/vendor/my-billings" variant="outline" size="sm">
                                            Billing Ledger
                                        </Button>
                                        <Button
                                            href="/vendor/maintenance"
                                            variant="secondary"
                                            size="sm"
                                            leftIcon={<Wrench className="size-4" />}>
                                            Report Issue
                                        </Button>
                                    </div>

                                    {contract && contract.renewal_status !== 'requested' && (
                                        <Button
                                            type="button"
                                            variant="soft"
                                            size="sm"
                                            loading={submittingContractId === contract.id}
                                            leftIcon={<RefreshCw className="size-4" />}
                                            onClick={() => requestRenewal(contract.id)}
                                            className="w-full">
                                            Request Lease Renewal
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card padding="lg" className="py-14 text-center">
                    <Store className="mx-auto mb-3 size-11 text-muted-foreground/60" aria-hidden="true" />
                    <h2 className="font-display text-h3 text-foreground">No stalls assigned yet</h2>
                    <p className="mx-auto mt-1 max-w-md text-body-sm text-muted-foreground">
                        If you recently submitted a rental application, check the application status tracker or await
                        MEEDO lease approval.
                    </p>
                    <div className="mt-5 flex justify-center gap-2.5">
                        <Button href="/track" variant="outline" size="sm">
                            Track Application
                        </Button>
                        <Button href="/apply" variant="primary" size="sm">
                            Submit Rental Application
                        </Button>
                    </div>
                </Card>
            )}
        </PortalLayout>
    );
}
