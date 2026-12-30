import React, { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { ArrowLeft, Receipt } from 'lucide-react';
import PortalLayout from '../../Layouts/PortalLayout';
import { Alert, Button, Card, Input, Select, inputBaseClass } from '../../Components/ui';
import { peso } from '../../lib/status';

export default function RecordPayment({
    unpaidBillings = [],
    selectedBilling = null,
    defaultOrNumber = '',
    todayDate = '',
}) {
    const initialBalance = selectedBilling ? Number(selectedBilling.balance ?? 0) : 0;
    const [cashTendered, setCashTendered] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        billing_id: selectedBilling?.id ? String(selectedBilling.id) : '',
        official_receipt_no: defaultOrNumber,
        payment_method: 'cash',
        amount_paid: initialBalance > 0 ? String(initialBalance) : '',
        payment_date: todayDate,
        transaction_reference: '',
        notes: '',
    });

    const activeBilling = useMemo(
        () => unpaidBillings.find((b) => String(b.id) === String(data.billing_id)) ?? null,
        [unpaidBillings, data.billing_id],
    );

    const selectedBalance = Number(activeBilling?.balance ?? 0);
    const amountNum = Number(data.amount_paid || 0);
    const tenderedNum = Number(cashTendered || 0);
    const changeDue = Math.max(0, tenderedNum - amountNum);

    const handleBillingChange = (event) => {
        const nextId = event.target.value;
        const found = unpaidBillings.find((b) => String(b.id) === String(nextId));
        const balance = found ? Number(found.balance ?? 0) : 0;

        setData((prev) => ({
            ...prev,
            billing_id: nextId,
            amount_paid: balance > 0 ? String(balance) : '',
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        post('/collector/record-payment');
    };

    const hasErrors = Object.keys(errors).length > 0;

    return (
        <PortalLayout
            title="Record Stall Rental Payment"
            description="Municipal Treasury Window Cashier Collection Terminal."
            breadcrumbs={[
                { label: 'Treasury', href: '/collector/dashboard' },
                { label: 'Record Payment' },
            ]}
            headerActions={
                <Button href="/collector/dashboard" variant="outline" size="sm" leftIcon={<ArrowLeft className="size-4" />}>
                    Back to Terminal
                </Button>
            }>
            <Card padding="lg" className="mx-auto max-w-3xl">
                {hasErrors && (
                    <div className="mb-5">
                        <Alert tone="error" title="Unable to post payment">
                            {Object.values(errors)[0]}
                        </Alert>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <Select
                        label="Select Outstanding Invoice / Vendor"
                        name="billing_id"
                        value={data.billing_id}
                        onChange={handleBillingChange}
                        error={errors.billing_id}
                        required
                        placeholder="-- Choose Invoice to Pay --"
                        options={unpaidBillings.map((b) => ({
                            value: String(b.id),
                            label: `${b.bill_number} — ${b.vendor?.name ?? 'Vendor'} (Stall #${b.stall?.stall_number ?? '—'}) · Due: ${peso(b.balance)} (${b.billing_month})`,
                        }))}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface-muted/60 px-4 py-3">
                        <span className="text-body-sm font-semibold text-muted-foreground">
                            Total Outstanding Balance on Invoice
                        </span>
                        <span className="font-mono text-h4 font-bold text-danger">{peso(selectedBalance)}</span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Official Receipt (OR) Number"
                            name="official_receipt_no"
                            value={data.official_receipt_no}
                            onChange={(e) => setData('official_receipt_no', e.target.value.toUpperCase())}
                            error={errors.official_receipt_no}
                            required
                            hint="Official Accountable Form No. 51 Serial #"
                            placeholder="e.g. OR-BAS-2026-11899"
                            className="font-mono font-bold uppercase"
                        />

                        <Select
                            label="Payment Method"
                            name="payment_method"
                            value={data.payment_method}
                            onChange={(e) => setData('payment_method', e.target.value)}
                            error={errors.payment_method}
                            required
                            options={[
                                { value: 'cash', label: 'Cash (Municipal Treasury Window)' },
                                { value: 'gcash', label: 'GCash (Over-The-Counter)' },
                                { value: 'maya', label: 'Maya / PayMaya' },
                                { value: 'bank_transfer', label: 'Landbank / Bank Transfer' },
                            ]}
                        />
                    </div>

                    <div className="grid gap-4 rounded-card border border-primary/25 bg-primary-soft/45 p-4 sm:grid-cols-3">
                        <Input
                            label="Amount to Collect (₱)"
                            type="number"
                            step="0.01"
                            min="1"
                            name="amount_paid"
                            value={data.amount_paid}
                            onChange={(e) => setData('amount_paid', e.target.value)}
                            error={errors.amount_paid}
                            required
                            className="font-mono font-bold"
                        />

                        <Input
                            label="Cash Tendered (₱)"
                            type="number"
                            step="0.01"
                            min="0"
                            value={cashTendered}
                            onChange={(e) => setCashTendered(e.target.value)}
                            placeholder="Amount received"
                            className="font-mono"
                        />

                        <div>
                            <span className="mb-1.5 block text-body-sm font-semibold text-foreground">
                                Change Due (₱)
                            </span>
                            <div className="flex min-h-11 items-center rounded-control border border-border bg-surface px-3.5 py-2.5 font-mono text-body-sm font-bold text-foreground">
                                {peso(changeDue)}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                            label="Payment Date"
                            type="date"
                            name="payment_date"
                            value={data.payment_date}
                            onChange={(e) => setData('payment_date', e.target.value)}
                            error={errors.payment_date}
                            required
                        />

                        <Input
                            label="Transaction Reference (Optional)"
                            name="transaction_reference"
                            value={data.transaction_reference}
                            onChange={(e) => setData('transaction_reference', e.target.value)}
                            error={errors.transaction_reference}
                            placeholder="e.g. CASH-WINDOW-2"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="collector-payment-notes"
                            className="mb-1.5 block text-body-sm font-semibold text-foreground">
                            Treasury Remarks / Notes
                        </label>
                        <textarea
                            id="collector-payment-notes"
                            name="notes"
                            rows={2}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="e.g. Paid in full for current month rental and sanitation fees"
                            className={inputBaseClass}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
                        <Button href="/collector/dashboard" variant="outline">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={processing}
                            leftIcon={<Receipt className="size-4" />}>
                            Generate Official Receipt &amp; Post Payment
                        </Button>
                    </div>
                </form>
            </Card>
        </PortalLayout>
    );
}
