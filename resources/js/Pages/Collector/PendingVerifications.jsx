import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, ExternalLink, Image, ShieldCheck, XCircle } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Badge, Button, Card, Input, Modal, inputBaseClass } from '../../Components/ui';
import { cn } from '../../lib/cn';
import { peso } from '../../lib/status';

function generateOrNumber(year) {
    const suffix = Math.floor(10000 + Math.random() * 90000);
    return `OR-BAS-${year}-${suffix}`;
}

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

export default function PendingVerifications({ pendingPayments, currentYear = new Date().getFullYear() }) {
    const items = pendingPayments?.data ?? [];
    const [verifyTarget, setVerifyTarget] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);

    const verifyForm = useForm({
        official_receipt_no: '',
        notes: '',
    });

    const rejectForm = useForm({
        reason: '',
    });

    const openVerify = (payment) => {
        verifyForm.setData({
            official_receipt_no: generateOrNumber(currentYear),
            notes: '',
        });
        verifyForm.clearErrors();
        setVerifyTarget(payment);
    };

    const openReject = (payment) => {
        rejectForm.setData({ reason: '' });
        rejectForm.clearErrors();
        setRejectTarget(payment);
    };

    const submitVerify = (event) => {
        event.preventDefault();
        if (!verifyTarget) {
            return;
        }
        verifyForm.post(`/collector/verify/${verifyTarget.id}`, {
            onSuccess: () => setVerifyTarget(null),
        });
    };

    const submitReject = (event) => {
        event.preventDefault();
        if (!rejectTarget) {
            return;
        }
        rejectForm.post(`/collector/reject/${rejectTarget.id}`, {
            onSuccess: () => setRejectTarget(null),
        });
    };

    return (
        <PortalLayout
            title="Online Payments Awaiting Verification"
            description="Inspect GCash, Maya, and bank transfer submissions from stallholders and issue Official Receipts."
            breadcrumbs={[
                { label: 'Treasury', href: '/collector/dashboard' },
                { label: 'Online Verifications' },
            ]}
            headerActions={
                <Button href="/collector/dashboard" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                    Back to Terminal
                </Button>
            }>
            {items.length > 0 ? (
                <div className="space-y-4">
                    {items.map((payment) => (
                        <Card key={payment.id} padding="lg">
                            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                                <div className="flex-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <Badge tone="warning" dot>
                                            {String(payment.payment_method ?? '').toUpperCase()} Submission
                                        </Badge>
                                        <span className="font-mono text-caption font-bold text-muted-foreground">
                                            Ref: {payment.payment_reference}
                                        </span>
                                        <span className="text-caption text-muted-foreground">
                                            · {formatDate(payment.created_at)}
                                        </span>
                                    </div>

                                    <h2 className="font-display text-h3 text-foreground">
                                        {payment.vendor?.name ?? 'Vendor'}
                                    </h2>

                                    <p className="text-body-sm text-muted-foreground">
                                        Business:{' '}
                                        <strong className="text-foreground">
                                            {payment.vendor?.business_name || 'Registered Vendor'}
                                        </strong>{' '}
                                        · Stall:{' '}
                                        <strong className="font-mono text-primary">
                                            #{payment.billing?.stall?.stall_number ?? '—'}
                                        </strong>{' '}
                                        ({payment.billing?.stall?.section?.name ?? 'Market Section'})
                                    </p>

                                    <p className="text-body-sm text-muted-foreground">
                                        Statement Invoice:{' '}
                                        <strong className="font-mono text-foreground">
                                            {payment.billing?.bill_number ?? '—'}
                                        </strong>{' '}
                                        ({payment.billing?.billing_month ?? '—'})
                                    </p>

                                    <div className="inline-block rounded-control border border-border bg-surface-muted/60 px-3 py-2 font-mono text-caption text-muted-foreground">
                                        Transfer Reference #:{' '}
                                        <strong className="text-foreground">
                                            {payment.transaction_reference || 'N/A'}
                                        </strong>
                                    </div>
                                </div>

                                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:border-l lg:border-border lg:pl-6">
                                    <div className="sm:text-right">
                                        <span className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                                            Amount Paid
                                        </span>
                                        <p className="font-mono text-h2 font-bold text-success">
                                            {peso(payment.amount_paid)}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
                                        {payment.proof_url && (
                                            <a
                                                href={payment.proof_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-control border border-border-strong bg-surface px-3.5 text-body-sm font-semibold text-foreground transition hover:bg-surface-muted">
                                                <Image className="size-4" aria-hidden="true" />
                                                <span>Inspect Proof</span>
                                                <ExternalLink className="size-3.5" aria-hidden="true" />
                                            </a>
                                        )}

                                        <Button
                                            variant="primary"
                                            size="sm"
                                            leftIcon={<ShieldCheck className="size-4" />}
                                            onClick={() => openVerify(payment)}>
                                            Verify &amp; Issue OR
                                        </Button>

                                        <Button
                                            variant="danger"
                                            size="sm"
                                            leftIcon={<XCircle className="size-4" />}
                                            onClick={() => openReject(payment)}>
                                            Reject
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card padding="lg" className="py-14 text-center">
                    <CheckCircle2 className="mx-auto mb-3 size-11 text-success" aria-hidden="true" />
                    <h2 className="font-display text-h3 text-foreground">All caught up!</h2>
                    <p className="mt-1 text-body-sm text-muted-foreground">
                        There are no pending online payments waiting for verification.
                    </p>
                </Card>
            )}

            {pendingPayments?.links && pendingPayments.links.length > 3 && (
                <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
                    {pendingPayments.links.map((link, index) => (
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

            <Modal
                open={Boolean(verifyTarget)}
                onClose={() => setVerifyTarget(null)}
                title="Verify Payment & Issue Official Receipt"
                description={
                    verifyTarget
                        ? `Confirm payment of ${peso(verifyTarget.amount_paid)} from ${verifyTarget.vendor?.name ?? 'Vendor'}.`
                        : undefined
                }>
                <form onSubmit={submitVerify} className="space-y-4">
                    <Input
                        label="Assign Official Receipt (OR) Number"
                        name="official_receipt_no"
                        value={verifyForm.data.official_receipt_no}
                        onChange={(e) => verifyForm.setData('official_receipt_no', e.target.value.toUpperCase())}
                        error={verifyForm.errors.official_receipt_no}
                        required
                        className="font-mono font-bold uppercase"
                    />

                    <div>
                        <label
                            htmlFor="verify-notes"
                            className="mb-1.5 block text-body-sm font-semibold text-foreground">
                            Verification Remarks (Optional)
                        </label>
                        <textarea
                            id="verify-notes"
                            name="notes"
                            rows={2}
                            value={verifyForm.data.notes}
                            onChange={(e) => verifyForm.setData('notes', e.target.value)}
                            placeholder="e.g. Verified against LGU GCash merchant portal"
                            className={inputBaseClass}
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
                        <Button type="button" variant="outline" onClick={() => setVerifyTarget(null)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" loading={verifyForm.processing}>
                            Confirm &amp; Generate OR
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                open={Boolean(rejectTarget)}
                onClose={() => setRejectTarget(null)}
                title="Reject Payment Submission"
                description="State the reason why this online payment submission cannot be confirmed.">
                <form onSubmit={submitReject} className="space-y-4">
                    <div>
                        <label
                            htmlFor="reject-reason"
                            className="mb-1.5 block text-body-sm font-semibold text-foreground">
                            Reason for Rejection <span className="text-danger">*</span>
                        </label>
                        <textarea
                            id="reject-reason"
                            name="reason"
                            rows={3}
                            required
                            value={rejectForm.data.reason}
                            onChange={(e) => rejectForm.setData('reason', e.target.value)}
                            placeholder="e.g. Reference number not found in merchant records or unreadable screenshot..."
                            className={inputBaseClass}
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
                        <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="danger" loading={rejectForm.processing}>
                            Confirm Rejection
                        </Button>
                    </div>
                </form>
            </Modal>
        </PortalLayout>
    );
}
