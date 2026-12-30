<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Billing;
use App\Models\Payment;
use App\Notifications\PaymentConfirmedNotification;
use App\Services\XenditService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class XenditPaymentController extends Controller
{
    /**
     * Create a Xendit hosted invoice and redirect the vendor to checkout.
     */
    public function checkout(Request $request, int $billingId, XenditService $xendit): Response
    {
        if (! $xendit->isConfigured()) {
            return back()->with('error', 'Xendit online checkout is not configured yet. Please set XENDIT_SECRET_KEY in your environment.');
        }

        $user = auth()->user();
        $billing = Billing::with('stall')
            ->where('vendor_id', $user->id)
            ->findOrFail($billingId);

        if ($billing->status === 'paid' || (float) $billing->balance <= 0) {
            return redirect()->route('vendor.billings')
                ->with('info', 'This bill has already been paid in full.');
        }

        $validated = $request->validate([
            'amount_paid' => 'required|numeric|min:1|max:'.(float) $billing->balance,
        ]);

        $amount = round((float) $validated['amount_paid'], 2);
        $paymentRef = 'PAY-'.date('Ymd').'-'.strtoupper(Str::random(5));

        $payment = Payment::create([
            'payment_reference' => $paymentRef,
            'billing_id' => $billing->id,
            'vendor_id' => $user->id,
            'amount_paid' => $amount,
            'payment_method' => 'xendit',
            'payment_date' => Carbon::today(),
            'status' => 'pending_verification',
            'notes' => 'Xendit online checkout initiated via Vendor Portal.',
        ]);

        $stallLabel = $billing->stall ? "Stall #{$billing->stall->stall_number}" : "Billing #{$billing->id}";

        try {
            $invoice = $xendit->createInvoice([
                'external_id' => $paymentRef,
                'amount' => $amount,
                'currency' => 'PHP',
                'description' => "Basista Public Market Rental - {$billing->bill_number} ({$stallLabel})",
                'payer_email' => $user->email,
                'customer' => [
                    'given_names' => $user->name,
                    'email' => $user->email,
                ],
                'success_redirect_url' => route('vendor.payment.xendit.success', $payment->id),
                'failure_redirect_url' => route('vendor.payment.xendit.failure', $payment->id),
            ]);
        } catch (RuntimeException $exception) {
            $payment->delete();

            return back()->with('error', $exception->getMessage());
        }

        $payment->update([
            'transaction_reference' => (string) $invoice['id'],
        ]);

        ActivityLog::log(
            'XENDIT_CHECKOUT_INITIATED',
            "Vendor {$user->name} initiated Xendit checkout {$paymentRef} (Invoice {$invoice['id']}) for Bill {$billing->bill_number}."
        );

        if ($request->header('X-Inertia')) {
            return Inertia::location((string) $invoice['invoice_url']);
        }

        return redirect()->away((string) $invoice['invoice_url']);
    }

    /**
     * Handle vendor redirect back from Xendit after completing checkout.
     */
    public function handleSuccess(Payment $payment, XenditService $xendit): RedirectResponse
    {
        abort_unless($payment->vendor_id === auth()->id(), 403);

        if ($payment->status === 'verified') {
            return redirect()->route('vendor.payments')
                ->with('success', "Payment confirmed! Official Receipt #{$payment->official_receipt_no} has been issued.");
        }

        if ($payment->transaction_reference && $xendit->isConfigured()) {
            try {
                $invoice = $xendit->getInvoice($payment->transaction_reference);
                $invoiceStatus = strtoupper((string) ($invoice['status'] ?? ''));

                if (in_array($invoiceStatus, ['PAID', 'SETTLED'], true)) {
                    $settled = $this->settlePayment($payment, $invoice, $xendit);

                    return redirect()->route('vendor.payments')
                        ->with('success', "Payment confirmed via Xendit! Official Receipt #{$settled->official_receipt_no} has been issued.");
                }
            } catch (RuntimeException) {
                // Fall through to pending message if Xendit API is temporarily unreachable.
            }
        }

        return redirect()->route('vendor.payments')
            ->with('info', "Payment {$payment->payment_reference} is still being confirmed by Xendit. It will update automatically once settled.");
    }

    /**
     * Handle vendor redirect back from Xendit when checkout fails or expires.
     */
    public function handleFailure(Payment $payment): RedirectResponse
    {
        abort_unless($payment->vendor_id === auth()->id(), 403);

        if ($payment->status === 'pending_verification') {
            $payment->update([
                'status' => 'rejected',
                'notes' => trim(($payment->notes ?? '').' | Xendit checkout was cancelled or expired.'),
            ]);

            ActivityLog::log(
                'XENDIT_CHECKOUT_FAILED',
                "Xendit checkout {$payment->payment_reference} was cancelled or expired."
            );
        }

        return redirect()->route('vendor.payment.form', $payment->billing_id)
            ->with('error', 'Xendit payment was not completed. You may try again below.');
    }

    /**
     * Handle asynchronous Xendit invoice webhook callbacks.
     */
    public function webhook(Request $request, XenditService $xendit): JsonResponse
    {
        if (! $xendit->verifyWebhookToken($request->header('x-callback-token'))) {
            return response()->json(['message' => 'Invalid callback token.'], 401);
        }

        $payload = $request->all();
        $externalId = $payload['external_id'] ?? null;
        $invoiceId = $payload['id'] ?? null;
        $status = strtoupper((string) ($payload['status'] ?? ''));

        $payment = Payment::query()
            ->when($externalId, fn ($query) => $query->where('payment_reference', $externalId))
            ->when(! $externalId && $invoiceId, fn ($query) => $query->where('transaction_reference', $invoiceId))
            ->first();

        if (! $payment && $invoiceId) {
            $payment = Payment::where('transaction_reference', $invoiceId)->first();
        }

        if (! $payment) {
            return response()->json(['message' => 'Payment not found.'], 404);
        }

        if (in_array($status, ['PAID', 'SETTLED'], true)) {
            $this->settlePayment($payment, $payload, $xendit);
        } elseif ($status === 'EXPIRED' && $payment->status === 'pending_verification') {
            $payment->update([
                'status' => 'rejected',
                'notes' => trim(($payment->notes ?? '').' | Xendit invoice expired.'),
            ]);

            ActivityLog::log(
                'XENDIT_INVOICE_EXPIRED',
                "Xendit invoice {$payment->payment_reference} expired before payment."
            );
        }

        return response()->json(['received' => true]);
    }

    /**
     * Idempotently mark a Xendit payment as verified and update its parent billing balance.
     *
     * @param  array<string, mixed>  $invoice
     */
    private function settlePayment(Payment $payment, array $invoice, XenditService $xendit): Payment
    {
        return DB::transaction(function () use ($payment, $invoice, $xendit): Payment {
            $lockedPayment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($lockedPayment->status === 'verified') {
                return $lockedPayment;
            }

            $billing = Billing::whereKey($lockedPayment->billing_id)->lockForUpdate()->firstOrFail();
            $channel = isset($invoice['payment_channel']) ? (string) $invoice['payment_channel'] : null;
            $mappedMethod = $xendit->mapPaymentMethod($channel);
            $officialReceiptNo = $lockedPayment->official_receipt_no
                ?: 'OR-XND-'.date('Ymd').'-'.strtoupper(Str::random(5));

            $channelNote = $channel ? "Paid via Xendit ({$channel})" : 'Paid via Xendit';

            $lockedPayment->update([
                'official_receipt_no' => $officialReceiptNo,
                'payment_method' => $mappedMethod,
                'transaction_reference' => (string) ($invoice['id'] ?? $lockedPayment->transaction_reference),
                'payment_date' => Carbon::today(),
                'status' => 'verified',
                'notes' => trim(($lockedPayment->notes ? $lockedPayment->notes.' | ' : '').$channelNote),
            ]);

            $newPaidAmount = round((float) $billing->paid_amount + (float) $lockedPayment->amount_paid, 2);
            $newBalance = max(0, round((float) $billing->total_amount - $newPaidAmount, 2));
            $newStatus = $newBalance <= 0 ? 'paid' : 'partially_paid';

            $billing->update([
                'paid_amount' => $newPaidAmount,
                'balance' => $newBalance,
                'status' => $newStatus,
            ]);

            ActivityLog::log(
                'PAYMENT_VERIFIED',
                "Xendit payment {$lockedPayment->payment_reference} settled for Bill {$billing->bill_number}. OR: {$officialReceiptNo}."
            );

            $settled = $lockedPayment->fresh(['vendor']);

            if ($settled && $settled->vendor) {
                try {
                    $settled->vendor->notify(new PaymentConfirmedNotification($settled));
                } catch (Throwable $exception) {
                    report($exception);
                }
            }

            return $settled;
        });
    }
}
