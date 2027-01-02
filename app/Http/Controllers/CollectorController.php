<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Billing;
use App\Models\Payment;
use App\Notifications\PaymentConfirmedNotification;
use App\Notifications\PaymentRejectedNotification;
use App\Services\FileStorageService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Throwable;

class CollectorController extends Controller
{
    public function dashboard()
    {
        $today = Carbon::today();
        $thisMonth = Carbon::now()->month;
        $thisYear = Carbon::now()->year;

        $collectedToday = Payment::where('status', 'verified')
            ->whereDate('payment_date', $today)
            ->sum('amount_paid');

        $collectedThisMonth = Payment::where('status', 'verified')
            ->whereMonth('payment_date', $thisMonth)
            ->whereYear('payment_date', $thisYear)
            ->sum('amount_paid');

        $pendingOnlinePaymentsCount = Payment::where('status', 'pending_verification')->count();
        $overdueBillingsCount = Billing::where('status', 'overdue')->count();

        $pendingPayments = Payment::with(['vendor', 'billing.stall.section'])
            ->where('status', 'pending_verification')
            ->latest()
            ->get();

        $todayPayments = Payment::with(['vendor', 'billing.stall'])
            ->where('status', 'verified')
            ->whereDate('payment_date', $today)
            ->latest()
            ->get();

        return Inertia::render('Collector/Dashboard', [
            'collectedToday' => (float) $collectedToday,
            'collectedThisMonth' => (float) $collectedThisMonth,
            'pendingOnlinePaymentsCount' => $pendingOnlinePaymentsCount,
            'overdueBillingsCount' => $overdueBillingsCount,
            'pendingPayments' => $pendingPayments,
            'todayPayments' => $todayPayments,
            'todayLabel' => $today->format('l, M d, Y'),
            'currentMonthLabel' => Carbon::now()->format('F Y'),
        ]);
    }

    public function recordPaymentForm(Request $request)
    {
        $selectedBillingId = $request->query('billing_id');
        $selectedBilling = $selectedBillingId ? Billing::with(['vendor', 'stall.section'])->find($selectedBillingId) : null;

        $unpaidBillings = Billing::with(['vendor', 'stall'])
            ->whereIn('status', ['unpaid', 'partially_paid', 'overdue'])
            ->orderBy('due_date')
            ->get();

        return Inertia::render('Collector/RecordPayment', [
            'unpaidBillings' => $unpaidBillings,
            'selectedBilling' => $selectedBilling,
            'defaultOrNumber' => 'OR-BAS-'.date('Y').'-'.random_int(10000, 99999),
            'todayDate' => date('Y-m-d'),
        ]);
    }

    public function storePayment(Request $request)
    {
        $validated = $request->validate([
            'billing_id' => 'required|exists:billings,id',
            'amount_paid' => 'required|numeric|min:1',
            'payment_method' => 'required|in:cash,gcash,maya,bank_transfer',
            'official_receipt_no' => 'required|string|max:50',
            'transaction_reference' => 'nullable|string|max:100',
            'payment_date' => 'required|date',
            'notes' => 'nullable|string',
        ]);

        $billing = Billing::findOrFail($validated['billing_id']);
        $amount = (float) $validated['amount_paid'];

        $paymentRef = 'PAY-'.date('Ymd').'-'.strtoupper(substr(uniqid(), -5));

        $payment = Payment::create([
            'payment_reference' => $paymentRef,
            'billing_id' => $billing->id,
            'vendor_id' => $billing->vendor_id,
            'official_receipt_no' => $validated['official_receipt_no'],
            'amount_paid' => $amount,
            'payment_method' => $validated['payment_method'],
            'transaction_reference' => $validated['transaction_reference'] ?? null,
            'payment_date' => $validated['payment_date'],
            'status' => 'verified',
            'collected_by' => auth()->id(),
            'notes' => $validated['notes'] ?? null,
        ]);

        // Update billing
        $newPaidAmount = $billing->paid_amount + $amount;
        $newBalance = max(0, $billing->total_amount - $newPaidAmount);
        $newStatus = $newBalance <= 0 ? 'paid' : 'partially_paid';

        $billing->update([
            'paid_amount' => $newPaidAmount,
            'balance' => $newBalance,
            'status' => $newStatus,
        ]);

        ActivityLog::log('PAYMENT_COLLECTED', "Payment of ₱{$amount} recorded for Bill {$billing->bill_number} (OR: {$payment->official_receipt_no}).");

        if ($billing->vendor) {
            try {
                $billing->vendor->notify(new PaymentConfirmedNotification($payment));
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return redirect()->route('collector.receipt', $payment->id)
            ->with('success', "Payment successfully recorded! Official Receipt #{$payment->official_receipt_no} generated.");
    }

    public function pendingVerifications()
    {
        $pendingPayments = Payment::with(['vendor', 'billing.stall.section'])
            ->where('status', 'pending_verification')
            ->latest()
            ->paginate(15)
            ->through(function (Payment $payment): array {
                return [
                    ...$payment->toArray(),
                    'proof_url' => $payment->proof_image ? FileStorageService::url($payment->proof_image) : null,
                ];
            });

        return Inertia::render('Collector/PendingVerifications', [
            'pendingPayments' => $pendingPayments,
            'currentYear' => (int) date('Y'),
        ]);
    }

    public function verifyOnlinePayment(Request $request, $id)
    {
        $payment = Payment::with('billing')->findOrFail($id);

        $validated = $request->validate([
            'official_receipt_no' => 'required|string|max:50',
            'notes' => 'nullable|string',
        ]);

        $billing = $payment->billing;
        $amount = $payment->amount_paid;

        $payment->update([
            'official_receipt_no' => $validated['official_receipt_no'],
            'status' => 'verified',
            'collected_by' => auth()->id(),
            'notes' => $validated['notes'] ? $payment->notes.' | Verified: '.$validated['notes'] : $payment->notes,
        ]);

        $newPaidAmount = $billing->paid_amount + $amount;
        $newBalance = max(0, $billing->total_amount - $newPaidAmount);
        $newStatus = $newBalance <= 0 ? 'paid' : 'partially_paid';

        $billing->update([
            'paid_amount' => $newPaidAmount,
            'balance' => $newBalance,
            'status' => $newStatus,
        ]);

        ActivityLog::log('PAYMENT_VERIFIED', "Online payment {$payment->payment_reference} verified. OR: {$payment->official_receipt_no}.");

        if ($payment->vendor) {
            try {
                $payment->vendor->notify(new PaymentConfirmedNotification($payment->fresh()));
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return redirect()->route('collector.receipt', $payment->id)
            ->with('success', "Payment verified and Official Receipt #{$payment->official_receipt_no} issued!");
    }

    public function rejectOnlinePayment(Request $request, $id)
    {
        $payment = Payment::with(['vendor', 'billing'])->findOrFail($id);
        $reason = $request->input('reason', 'Payment reference or proof could not be verified.');

        $payment->update([
            'status' => 'rejected',
            'collected_by' => auth()->id(),
            'notes' => ($payment->notes ? $payment->notes.' | ' : '').'Rejected: '.$reason,
        ]);

        ActivityLog::log('PAYMENT_REJECTED', "Online payment {$payment->payment_reference} rejected: {$reason}");

        if ($payment->vendor) {
            try {
                $payment->vendor->notify(new PaymentRejectedNotification($payment->fresh(['billing']), $reason));
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return back()->with('error', 'Payment marked as rejected and vendor has been notified.');
    }

    public function dailyJournal(Request $request)
    {
        $date = $request->query('date', Carbon::today()->format('Y-m-d'));
        $payments = Payment::with(['vendor', 'billing.stall.section', 'collector'])
            ->where('status', 'verified')
            ->whereDate('payment_date', $date)
            ->get();

        $totalCash = $payments->where('payment_method', 'cash')->sum('amount_paid');
        $totalOnline = $payments->whereIn('payment_method', ['gcash', 'maya', 'bank_transfer', 'xendit'])->sum('amount_paid');
        $grandTotal = $payments->sum('amount_paid');

        if ($request->query('export') === 'csv') {
            $filename = "Basista_Daily_Journal_{$date}.csv";
            $headers = [
                'Content-type' => 'text/csv',
                'Content-Disposition' => "attachment; filename={$filename}",
                'Pragma' => 'no-cache',
                'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
                'Expires' => '0',
            ];

            $callback = function () use ($payments) {
                $file = fopen('php://output', 'w');
                fputcsv($file, ['OR Number', 'Payor', 'Stall Code', 'Invoice #', 'Channel', 'Amount Collected', 'Collector']);

                foreach ($payments as $payment) {
                    fputcsv($file, [
                        $payment->official_receipt_no ?? $payment->payment_reference,
                        $payment->vendor->name ?? 'N/A',
                        $payment->billing->stall->stall_number ?? 'N/A',
                        $payment->billing->bill_number ?? 'N/A',
                        strtoupper($payment->payment_method),
                        number_format((float) $payment->amount_paid, 2),
                        $payment->collector->name ?? 'Treasury',
                    ]);
                }

                fclose($file);
            };

            return response()->stream($callback, 200, $headers);
        }

        return Inertia::render('Collector/DailyJournal', [
            'payments' => $payments,
            'date' => $date,
            'totalCash' => (float) $totalCash,
            'totalOnline' => (float) $totalOnline,
            'grandTotal' => (float) $grandTotal,
        ]);
    }

    public function receipt($id)
    {
        $payment = Payment::with(['vendor', 'billing.stall.section', 'billing.contract', 'collector'])->findOrFail($id);
        $verifyCode = $payment->official_receipt_no ?? $payment->payment_reference;
        $verifyUrl = route('public.receipt.verify', $verifyCode);
        $qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=4&data='.urlencode($verifyUrl);

        return Inertia::render('Collector/Receipt', [
            'payment' => $payment,
            'verifyCode' => $verifyCode,
            'verifyUrl' => $verifyUrl,
            'qrUrl' => $qrUrl,
        ]);
    }
}
