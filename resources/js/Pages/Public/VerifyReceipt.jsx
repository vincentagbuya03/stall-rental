import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ShieldAlert, ArrowLeft, Receipt, Store, Calendar, CreditCard } from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import { Badge, BasistaSeal, Button, Card } from '../../Components/ui';
import { peso } from '../../lib/status';

export default function VerifyReceipt({ reference, verified = false, receipt = null }) {
    return (
        <PublicLayout>
            <Head title={`Verify Receipt ${reference}`} />

            <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
                <div className="mb-6">
                    <Button href="/" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                        Back to Market Portal
                    </Button>
                </div>

                <Card padding="lg" className="overflow-hidden">
                    <div className="flex flex-col items-center border-b border-border pb-6 text-center">
                        <BasistaSeal size="md" className="mb-3" />
                        <p className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">
                            Municipality of Basista · Office of the Municipal Treasurer
                        </p>
                        <h1 className="mt-1 font-display text-h2 text-foreground">Official Receipt Verification</h1>
                        <p className="mt-1 font-mono text-caption text-muted-foreground">Reference: {reference}</p>
                    </div>

                    {verified && receipt ? (
                        <div className="mt-6 space-y-6">
                            <div className="flex items-center gap-3 rounded-card border border-success/30 bg-success-soft p-4">
                                <CheckCircle2 className="size-7 shrink-0 text-success" aria-hidden="true" />
                                <div>
                                    <div className="font-bold text-foreground">Authentic &amp; Verified Municipal Receipt</div>
                                    <p className="text-caption text-muted-foreground">
                                        This official receipt is recorded and cleared in the Basista Public Market Treasury ledger.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-3 rounded-card border border-border bg-surface-muted/60 p-4 text-body-sm sm:grid-cols-2">
                                <div>
                                    <span className="text-caption font-semibold uppercase text-muted-foreground">Official Receipt #</span>
                                    <div className="mt-0.5 font-mono font-bold text-foreground">{receipt.official_receipt_no}</div>
                                </div>
                                <div>
                                    <span className="text-caption font-semibold uppercase text-muted-foreground">Payment Date</span>
                                    <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-foreground">
                                        <Calendar className="size-4 text-primary" aria-hidden="true" />
                                        {receipt.payment_date}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-caption font-semibold uppercase text-muted-foreground">Stallholder / Payor</span>
                                    <div className="mt-0.5 font-bold text-foreground">{receipt.vendor_name}</div>
                                    {receipt.business_name && (
                                        <div className="text-caption text-muted-foreground">{receipt.business_name}</div>
                                    )}
                                </div>
                                <div>
                                    <span className="text-caption font-semibold uppercase text-muted-foreground">Market Stall</span>
                                    <div className="mt-0.5 flex items-center gap-1.5 font-mono font-bold text-primary">
                                        <Store className="size-4" aria-hidden="true" />
                                        Stall #{receipt.stall_number}
                                    </div>
                                    {receipt.section_name && (
                                        <div className="text-caption text-muted-foreground">{receipt.section_name}</div>
                                    )}
                                </div>
                                <div>
                                    <span className="text-caption font-semibold uppercase text-muted-foreground">Statement Covered</span>
                                    <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-foreground">
                                        <Receipt className="size-4 text-muted-foreground" aria-hidden="true" />
                                        {receipt.bill_number} ({receipt.billing_month})
                                    </div>
                                </div>
                                <div>
                                    <span className="text-caption font-semibold uppercase text-muted-foreground">Payment Channel</span>
                                    <div className="mt-0.5 flex items-center gap-1.5">
                                        <CreditCard className="size-4 text-muted-foreground" aria-hidden="true" />
                                        <Badge tone="info" size="sm">{receipt.payment_method}</Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-card border border-primary/25 bg-primary-soft/50 p-4">
                                <div>
                                    <div className="text-caption font-semibold uppercase text-muted-foreground">Total Amount Verified</div>
                                    <div className="text-caption text-muted-foreground">Cleared by: {receipt.collector_name}</div>
                                </div>
                                <div className="font-mono text-h2 font-black text-primary">{peso(receipt.amount_paid)}</div>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-6 space-y-4">
                            <div className="flex items-start gap-3 rounded-card border border-danger/30 bg-danger-soft p-4">
                                <ShieldAlert className="size-7 shrink-0 text-danger" aria-hidden="true" />
                                <div>
                                    <div className="font-bold text-foreground">Receipt Not Found or Unverified</div>
                                    <p className="mt-1 text-caption text-muted-foreground">
                                        No verified municipal receipt matches <strong className="font-mono">{reference}</strong>.
                                        If you believe this is an error, please present the printed receipt to the Office of the Municipal Treasurer, Basista, Pangasinan.
                                    </p>
                                </div>
                            </div>
                            <div className="text-center">
                                <Link href="/track" className="text-body-sm font-semibold text-primary hover:underline">
                                    Looking for a stall application instead? Track Application →
                                </Link>
                            </div>
                        </div>
                    )}
                </Card>
            </section>
        </PublicLayout>
    );
}
