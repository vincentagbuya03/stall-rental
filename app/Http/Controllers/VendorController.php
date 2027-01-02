<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Billing;
use App\Models\LeaseContract;
use App\Models\MaintenanceRequest;
use App\Models\Notice;
use App\Models\Payment;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Services\FileStorageService;
use App\Services\XenditService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class VendorController extends Controller
{
    public function dashboard()
    {
        $user = auth()->user();

        $stalls = Stall::with('section')
            ->where('current_vendor_id', $user->id)
            ->get();

        $activeContracts = LeaseContract::with('stall.section')
            ->where('vendor_id', $user->id)
            ->where('status', 'active')
            ->get();

        $billings = Billing::with('stall')
            ->where('vendor_id', $user->id)
            ->latest('due_date')
            ->take(5)
            ->get();

        $totalBalance = Billing::where('vendor_id', $user->id)
            ->whereIn('status', ['unpaid', 'partially_paid', 'overdue'])
            ->sum('balance');

        $overdueCount = Billing::where('vendor_id', $user->id)
            ->where('status', 'overdue')
            ->count();

        $recentPayments = Payment::with('billing.stall')
            ->where('vendor_id', $user->id)
            ->latest()
            ->take(5)
            ->get();

        $notices = Notice::where('vendor_id', $user->id)
            ->latest()
            ->take(3)
            ->get();

        $maintenanceRequests = MaintenanceRequest::with('stall')
            ->where('vendor_id', $user->id)
            ->latest()
            ->take(3)
            ->get();

        $applications = RentalApplication::with(['preferredSection', 'preferredStall'])
            ->where(function ($query) use ($user) {
                $query->where('user_id', $user->id)
                    ->orWhere('email', $user->email);
            })
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('Vendor/Dashboard', [
            'user' => $user->only(['id', 'name', 'email', 'business_name', 'phone', 'address']),
            'stalls' => $stalls,
            'activeContracts' => $activeContracts,
            'billings' => $billings,
            'totalBalance' => (float) $totalBalance,
            'overdueCount' => $overdueCount,
            'recentPayments' => $recentPayments,
            'notices' => $notices,
            'maintenanceRequests' => $maintenanceRequests,
            'applications' => $applications,
        ]);
    }

    public function myStalls()
    {
        $user = auth()->user();
        $stalls = Stall::with(['section', 'activeContract'])
            ->where('current_vendor_id', $user->id)
            ->get();

        return Inertia::render('Vendor/MyStalls', [
            'stalls' => $stalls,
        ]);
    }

    public function requestContractRenewal(Request $request, int $contractId)
    {
        $user = auth()->user();
        $contract = LeaseContract::with('stall')
            ->where('vendor_id', $user->id)
            ->findOrFail($contractId);

        if ($contract->status !== 'active') {
            return back()->with('error', 'Only active lease contracts can be requested for renewal.');
        }

        if ($contract->renewal_status === 'requested') {
            return back()->with('info', "A renewal request for Contract {$contract->contract_number} is already pending MEEDO review.");
        }

        $validated = $request->validate([
            'renewal_notes' => 'nullable|string|max:500',
        ]);

        $contract->update([
            'renewal_status' => 'requested',
            'renewal_requested_at' => now(),
            'renewal_notes' => $validated['renewal_notes'] ?? 'Vendor requested lease renewal via Vendor Portal.',
        ]);

        ActivityLog::log('CONTRACT_RENEWAL_REQUESTED', "Vendor {$user->name} requested renewal for Contract {$contract->contract_number}.");

        return back()->with('success', "Renewal request submitted for Contract {$contract->contract_number}! MEEDO will review and update your lease term.");
    }

    public function myBillings()
    {
        $user = auth()->user();
        $billings = Billing::with(['stall.section', 'payments'])
            ->where('vendor_id', $user->id)
            ->latest('due_date')
            ->paginate(12);

        $totalOutstanding = Billing::where('vendor_id', $user->id)
            ->whereIn('status', ['unpaid', 'partially_paid', 'overdue'])
            ->sum('balance');

        return Inertia::render('Vendor/MyBillings', [
            'billings' => $billings,
            'totalOutstanding' => (float) $totalOutstanding,
        ]);
    }

    public function showBillingStatement($id)
    {
        $user = auth()->user();
        $billing = Billing::with(['vendor', 'stall.section', 'contract', 'payments'])
            ->where('vendor_id', $user->id)
            ->findOrFail($id);

        return Inertia::render('Vendor/BillingStatement', [
            'billing' => $billing,
        ]);
    }

    public function submitPaymentForm($billingId, XenditService $xendit)
    {
        $user = auth()->user();
        $billing = Billing::with('stall.section')
            ->where('vendor_id', $user->id)
            ->findOrFail($billingId);

        if ($billing->status === 'paid') {
            return redirect()->route('vendor.billings')->with('info', 'This bill has already been paid in full.');
        }

        $xenditEnabled = $xendit->isConfigured();

        return Inertia::render('Vendor/SubmitPayment', [
            'billing' => $billing,
            'xenditEnabled' => $xenditEnabled,
        ]);
    }

    public function storePaymentSubmission(Request $request, $billingId, FileStorageService $fileStorage)
    {
        $user = auth()->user();
        $billing = Billing::where('vendor_id', $user->id)->findOrFail($billingId);

        $validated = $request->validate([
            'amount_paid' => 'required|numeric|min:1|max:'.($billing->balance + 500),
            'payment_method' => 'required|in:gcash,maya,bank_transfer',
            'transaction_reference' => 'required|string|max:100',
            'proof_image' => 'required|image|mimes:jpeg,png,jpg|max:4096',
            'notes' => 'nullable|string',
        ]);

        $proofPath = $fileStorage->store($request->file('proof_image'), 'payments/proofs');
        $paymentRef = 'PAY-'.date('Ymd').'-'.strtoupper(Str::random(5));

        $payment = Payment::create([
            'payment_reference' => $paymentRef,
            'billing_id' => $billing->id,
            'vendor_id' => $user->id,
            'amount_paid' => $validated['amount_paid'],
            'payment_method' => $validated['payment_method'],
            'transaction_reference' => $validated['transaction_reference'],
            'proof_image' => $proofPath,
            'payment_date' => Carbon::today(),
            'status' => 'pending_verification',
            'notes' => $validated['notes'] ?? 'Online payment submission via Vendor Portal.',
        ]);

        ActivityLog::log('PAYMENT_SUBMITTED', "Vendor {$user->name} submitted online payment {$paymentRef} for Bill {$billing->bill_number}.");

        return redirect()->route('vendor.payments')
            ->with('success', "Payment submitted successfully! Reference: {$paymentRef}. Awaiting verification by Municipal Treasury.");
    }

    public function paymentHistory()
    {
        $user = auth()->user();
        $payments = Payment::with(['billing.stall', 'collector'])
            ->where('vendor_id', $user->id)
            ->latest('payment_date')
            ->paginate(15);

        return Inertia::render('Vendor/Payments', [
            'payments' => $payments,
        ]);
    }

    public function myNotices()
    {
        $user = auth()->user();
        $notices = Notice::with(['stall.section', 'issuer'])
            ->where('vendor_id', $user->id)
            ->latest()
            ->paginate(10);

        return Inertia::render('Vendor/Notices', [
            'notices' => $notices,
        ]);
    }

    public function acknowledgeNotice($id)
    {
        $user = auth()->user();
        $notice = Notice::where('vendor_id', $user->id)->findOrFail($id);
        $notice->update(['status' => 'acknowledged']);

        return back()->with('success', 'Notice marked as acknowledged.');
    }

    public function maintenance()
    {
        $user = auth()->user();
        $requests = MaintenanceRequest::with('stall')
            ->where('vendor_id', $user->id)
            ->latest()
            ->paginate(10);

        $myStalls = Stall::with('section')
            ->where('current_vendor_id', $user->id)
            ->get();

        return Inertia::render('Vendor/Maintenance', [
            'requests' => $requests,
            'myStalls' => $myStalls,
        ]);
    }

    public function storeMaintenance(Request $request)
    {
        $user = auth()->user();

        $validated = $request->validate([
            'stall_id' => 'required|exists:stalls,id',
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'urgency' => 'required|in:low,medium,high,urgent',
            'description' => 'required|string',
        ]);

        $requestCode = 'REQ-'.date('Y').'-'.strtoupper(Str::random(5));

        MaintenanceRequest::create([
            'request_code' => $requestCode,
            'vendor_id' => $user->id,
            'stall_id' => $validated['stall_id'],
            'title' => $validated['title'],
            'category' => $validated['category'],
            'urgency' => $validated['urgency'],
            'description' => $validated['description'],
            'status' => 'pending',
        ]);

        ActivityLog::log('MAINTENANCE_REQUESTED', "Maintenance ticket {$requestCode} logged by {$user->name}.");

        return back()->with('success', "Maintenance request submitted! Ticket #{$requestCode}.");
    }
}
