import React from 'react';
import { useForm } from '@inertiajs/react';
import { ArrowLeft, CreditCard, Upload, Zap } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Alert, Badge, Button, Card, Input, Select, inputBaseClass } from '../../Components/ui';
import { peso } from '../../lib/status';

export default function SubmitPayment({ billing, xenditEnabled = false }) {
    const balance = Number(billing?.balance ?? 0);

    const xenditForm = useForm({
        amount_paid: balance > 0 ? String(balance) : '',
    });

    const manualForm = useForm({
        amount_paid: balance > 0 ? String(balance) : '',
        payment_method: 'gcash',
        transaction_reference: '',
        proof_image: null,
        notes: '',
    });

    const submitXendit = (event) => {
        event.preventDefault();
        xenditForm.post(`/vendor/billings/${billing?.id}/pay/xendit`);
    };

    const submitManual = (event) => {
        event.preventDefault();
        manualForm.post(`/vendor/billings/${billing?.id}/pay`, {
            forceFormData: true,
        });
    };

    return (
        <PortalLayout
            title={`Pay Bill ${billing?.bill_number ?? ''}`}
            description="Settle your stall rental online via Xendit or upload a manual GCash, Maya, or bank transfer receipt."
            breadcrumbs={[
                { label: 'Vendor Portal', href: '/vendor/dashboard' },
                { label: 'Billing Statements', href: '/vendor/my-billings' },
                { label: `Pay ${billing?.bill_number ?? 'Invoice'}` },
            ]}
            headerActions={
                <Button href="/vendor/my-billings" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                    Back to Invoices
                </Button>
            }>
            <div className="mx-auto max-w-2xl space-y-6">
                <Card padding="md">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <span className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                                Invoice to Settle
                            </span>
                            <h2 className="mt-0.5 font-mono text-h3 font-bold text-foreground">
                                {billing?.bill_number}
                            </h2>
                            <p className="text-body-sm text-muted-foreground">
                                {billing?.billing_month} · Stall #{billing?.stall?.stall_number ?? '—'} (
                                {billing?.stall?.section?.name ?? 'Market'})
                            </p>
                        </div>
                        <div className="sm:text-right">
                            <span className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                                Outstanding Balance
                            </span>
                            <p className="font-mono text-h2 font-bold text-danger">{peso(balance)}</p>
                        </div>
                    </div>
                </Card>

                <Card padding="lg" className="border-primary/30">
                    <div className="space-y-4">
                        <div>
                            <Badge tone="primary" size="sm">
                                <Zap className="size-3" aria-hidden="true" />
                                Instant Verification
                            </Badge>
                            <h3 className="mt-2 font-display text-h3 text-foreground">Pay Online via Xendit</h3>
                            <p className="mt-1 text-body-sm text-muted-foreground">
                                Supports GCash, Maya, QR Ph, Credit/Debit Cards, and Online Banking. Your Official
                                Receipt is issued automatically once payment is confirmed.
                            </p>
                        </div>

                        {xenditEnabled ? (
                            <form onSubmit={submitXendit} className="space-y-4">
                                <Input
                                    label="Amount to Pay (₱)"
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    max={balance}
                                    name="amount_paid"
                                    value={xenditForm.data.amount_paid}
                                    onChange={(e) => xenditForm.setData('amount_paid', e.target.value)}
                                    error={xenditForm.errors.amount_paid}
                                    required
                                    className="font-mono font-bold"
                                />

                                <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                                    <Button href="/vendor/my-billings" variant="outline">
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        loading={xenditForm.processing}
                                        leftIcon={<CreditCard className="size-4" />}>
                                        Pay {peso(xenditForm.data.amount_paid || balance)} with Xendit
                                    </Button>
                                </div>
                            </form>
                        ) : (
                            <Alert tone="info" title="Xendit Checkout Not Configured">
                                Online instant checkout requires <code className="font-mono font-bold">XENDIT_SECRET_KEY</code>{' '}
                                in the environment. You may submit a manual transfer receipt below for Treasury
                                verification.
                            </Alert>
                        )}
                    </div>
                </Card>

                <Card padding="lg">
                    <div className="mb-5 border-b border-border pb-4">
                        <h3 className="font-display text-h3 text-foreground">
                            Submit Manual Transfer Proof (Treasury Verification)
                        </h3>
                        <p className="mt-1 text-body-sm text-muted-foreground">
                            Already transferred via GCash, Maya, or Bank Transfer? Upload your payment screenshot for
                            Municipal Treasury verification and OR issuance.
                        </p>
                    </div>

                    <form onSubmit={submitManual} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                label="Amount Transferred (₱)"
                                type="number"
                                step="0.01"
                                min="1"
                                max={balance + 500}
                                name="amount_paid"
                                value={manualForm.data.amount_paid}
                                onChange={(e) => manualForm.setData('amount_paid', e.target.value)}
                                error={manualForm.errors.amount_paid}
                                required
                                className="font-mono font-bold"
                            />

                            <Select
                                label="Transfer Channel"
                                name="payment_method"
                                value={manualForm.data.payment_method}
                                onChange={(e) => manualForm.setData('payment_method', e.target.value)}
                                error={manualForm.errors.payment_method}
                                required
                                options={[
                                    { value: 'gcash', label: 'GCash' },
                                    { value: 'maya', label: 'Maya / PayMaya' },
                                    { value: 'bank_transfer', label: 'Landbank / Bank Transfer' },
                                ]}
                            />
                        </div>

                        <Input
                            label="Transaction / Reference Number"
                            name="transaction_reference"
                            value={manualForm.data.transaction_reference}
                            onChange={(e) => manualForm.setData('transaction_reference', e.target.value)}
                            error={manualForm.errors.transaction_reference}
                            required
                            placeholder="e.g. 9012345678901"
                            className="font-mono"
                        />

                        <div>
                            <label
                                htmlFor="payment-proof-image"
                                className="mb-1.5 block text-body-sm font-semibold text-foreground">
                                Upload Transfer Screenshot (JPG / PNG, max 4 MB){' '}
                                <span className="text-danger" aria-hidden="true">
                                    *
                                </span>
                            </label>
                            <input
                                id="payment-proof-image"
                                type="file"
                                name="proof_image"
                                accept="image/jpeg,image/png,image/jpg"
                                required
                                onChange={(e) => manualForm.setData('proof_image', e.target.files?.[0] ?? null)}
                                className={inputBaseClass}
                            />
                            {manualForm.errors.proof_image && (
                                <p className="mt-1.5 text-caption font-medium text-danger" role="alert">
                                    {manualForm.errors.proof_image}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="manual-payment-notes"
                                className="mb-1.5 block text-body-sm font-semibold text-foreground">
                                Notes (Optional)
                            </label>
                            <textarea
                                id="manual-payment-notes"
                                name="notes"
                                rows={2}
                                value={manualForm.data.notes}
                                onChange={(e) => manualForm.setData('notes', e.target.value)}
                                placeholder="Optional remarks for the Treasury Cashier"
                                className={inputBaseClass}
                            />
                        </div>

                        <div className="flex justify-end border-t border-border pt-4">
                            <Button
                                type="submit"
                                variant="secondary"
                                loading={manualForm.processing}
                                leftIcon={<Upload className="size-4" />}>
                                Submit Proof for Verification
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </PortalLayout>
    );
}
