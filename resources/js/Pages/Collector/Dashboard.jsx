import React from 'react';
import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import {
    AlertTriangle,
    ArrowRight,
    BookOpenCheck,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    HandCoins,
    Printer,
    Receipt,
    Smartphone,
    Wallet,
} from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Badge, Button, Card, StatCard } from '../../Components/ui';
import { fadeUp, staggerContainer } from '../../lib/motion';
import { peso } from '../../lib/status';

function formatDateTime(value) {
    if (!value) {
        return '—';
    }
    return new Date(value).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function CollectorDashboard({
    collectedToday = 0,
    collectedThisMonth = 0,
    pendingOnlinePaymentsCount = 0,
    overdueBillingsCount = 0,
    pendingPayments = [],
    todayPayments = [],
    todayLabel = '',
    currentMonthLabel = '',
}) {
    return (
        <PortalLayout
            title="Cashier Collection Terminal"
            description="Office of the Municipal Treasurer · Record cash collections, verify online transfers, and issue Official Receipts."
            breadcrumbs={[{ label: 'Treasury', href: '/collector/dashboard' }, { label: 'Cashier Terminal' }]}
            headerActions={
                <div className="flex flex-wrap gap-2">
                    <Button
                        href="/collector/verifications"
                        variant="outline"
                        size="sm"
                        leftIcon={<Smartphone className="size-4" />}>
                        Verify Online ({pendingOnlinePaymentsCount})
                    </Button>
                    <Button
                        href="/collector/record-payment"
                        variant="primary"
                        size="sm"
                        leftIcon={<HandCoins className="size-4" />}>
                        Record Cash Payment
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
                        icon={<CalendarCheck2 className="size-5" />}
                        label="Collected Today"
                        value={Number(collectedToday)}
                        prefix="₱"
                        decimals={2}
                        hint={todayLabel || 'Verified today'}
                        tone="success"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Wallet className="size-5" />}
                        label="Month-to-Date Collections"
                        value={Number(collectedThisMonth)}
                        prefix="₱"
                        decimals={2}
                        hint={currentMonthLabel ? `${currentMonthLabel} total` : 'Current month'}
                        tone="primary"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<Clock className="size-5" />}
                        label="Awaiting Verification"
                        value={Number(pendingOnlinePaymentsCount)}
                        hint="GCash / Maya / Xendit transfers"
                        tone="warning"
                    />
                </motion.div>
                <motion.div variants={fadeUp}>
                    <StatCard
                        icon={<AlertTriangle className="size-5" />}
                        label="Overdue Billings"
                        value={Number(overdueBillingsCount)}
                        hint="Past statutory due date"
                        tone="danger"
                    />
                </motion.div>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-12">
                <Card padding="lg" className="flex flex-col justify-between lg:col-span-6">
                    <div>
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2">
                                <Smartphone className="size-5 text-warning" aria-hidden="true" />
                                <h2 className="font-display text-h4 text-foreground">
                                    Online Payments Awaiting Verification
                                </h2>
                            </div>
                            <Link
                                href="/collector/verifications"
                                className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
                                View all ({pendingOnlinePaymentsCount})
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        {pendingPayments.length > 0 ? (
                            <div className="space-y-3">
                                {pendingPayments.slice(0, 6).map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-warning-soft/35 p-3.5">
                                        <div>
                                            <p className="font-semibold text-foreground">
                                                {payment.vendor?.name ?? 'Vendor'}
                                            </p>
                                            <p className="text-caption text-muted-foreground">
                                                Stall #{payment.billing?.stall?.stall_number ?? '—'} · Ref:{' '}
                                                <span className="font-mono font-bold text-foreground">
                                                    {payment.transaction_reference || payment.payment_reference}
                                                </span>
                                            </p>
                                            <div className="mt-1 flex items-center gap-2">
                                                <Badge tone="warning" size="sm">
                                                    {String(payment.payment_method ?? '').toUpperCase()}
                                                </Badge>
                                                <span className="text-caption text-muted-foreground">
                                                    {formatDateTime(payment.created_at)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-mono text-body font-bold text-primary">
                                                {peso(payment.amount_paid)}
                                            </p>
                                            <Button
                                                href="/collector/verifications"
                                                variant="primary"
                                                size="xs"
                                                className="mt-1.5">
                                                Verify OR #
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-10 text-center">
                                <CheckCircle2 className="mx-auto mb-2 size-8 text-success" aria-hidden="true" />
                                <p className="text-body-sm font-semibold text-foreground">All caught up</p>
                                <p className="mt-0.5 text-caption text-muted-foreground">
                                    No pending online payment submissions at this moment.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-5 border-t border-border pt-4">
                        <Button href="/collector/verifications" variant="outline" size="sm" className="w-full">
                            Open Online Verifications Queue
                        </Button>
                    </div>
                </Card>

                <Card padding="lg" className="flex flex-col justify-between lg:col-span-6">
                    <div>
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="size-5 text-primary" aria-hidden="true" />
                                <h2 className="font-display text-h4 text-foreground">Today&apos;s Verified Receipts</h2>
                            </div>
                            <Link
                                href="/collector/daily-journal"
                                className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
                                <BookOpenCheck className="size-3.5" aria-hidden="true" />
                                Daily Journal
                            </Link>
                        </div>

                        {todayPayments.length > 0 ? (
                            <div className="space-y-3">
                                {todayPayments.slice(0, 6).map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface-muted/40 p-3.5">
                                        <div>
                                            <p className="font-mono text-body-sm font-bold text-foreground">
                                                {payment.official_receipt_no || payment.payment_reference}
                                            </p>
                                            <p className="text-caption font-medium text-muted-foreground">
                                                {payment.vendor?.name ?? 'Vendor'} · Stall #
                                                {payment.billing?.stall?.stall_number ?? '—'}
                                            </p>
                                            <Badge tone="neutral" size="sm" className="mt-1">
                                                {String(payment.payment_method ?? '').toUpperCase()}
                                            </Badge>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-mono text-body font-bold text-success">
                                                {peso(payment.amount_paid)}
                                            </p>
                                            <Button
                                                href={`/collector/receipt/${payment.id}`}
                                                variant="ghost"
                                                size="xs"
                                                leftIcon={<Printer className="size-3.5" />}
                                                className="mt-1">
                                                Print OR
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-10 text-center">
                                <HandCoins className="mx-auto mb-2 size-8 text-muted-foreground/60" aria-hidden="true" />
                                <p className="text-body-sm font-semibold text-foreground">No collections recorded today</p>
                                <p className="mt-0.5 text-caption text-muted-foreground">
                                    Post an over-the-counter payment or verify an online transfer to issue an OR.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-5 border-t border-border pt-4">
                        <Button
                            href="/collector/record-payment"
                            variant="primary"
                            size="sm"
                            leftIcon={<HandCoins className="size-4" />}
                            className="w-full">
                            Collect New Payment Now
                        </Button>
                    </div>
                </Card>
            </div>
        </PortalLayout>
    );
}
