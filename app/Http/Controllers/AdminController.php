<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Billing;
use App\Models\LeaseContract;
use App\Models\MaintenanceRequest;
use App\Models\MarketSection;
use App\Models\Notice;
use App\Models\Payment;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\User;
use App\Notifications\ApplicationStatusNotification;
use App\Notifications\BillingOverdueNotification;
use App\Notifications\MonthlyBillingGeneratedNotification;
use App\Notifications\NoticeIssuedNotification;
use App\Notifications\PaymentReminderNotification;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Throwable;

class AdminController extends Controller
{
    public function dashboard()
    {
        $totalStalls = Stall::count();
        $occupiedStalls = Stall::where('status', 'occupied')->count();
        $availableStalls = Stall::where('status', 'available')->count();
        $underMaintenanceStalls = Stall::where('status', 'under_maintenance')->count();
        $occupancyRate = $totalStalls > 0 ? round(($occupiedStalls / $totalStalls) * 100, 1) : 0;

        $currentMonthStr = Carbon::now()->format('F Y');
        $totalCollectedThisMonth = Payment::where('status', 'verified')
            ->whereMonth('payment_date', Carbon::now()->month)
            ->whereYear('payment_date', Carbon::now()->year)
            ->sum('amount_paid');

        $totalReceivables = Billing::whereIn('status', ['unpaid', 'partially_paid', 'overdue'])->sum('balance');
        $overdueCount = Billing::where('status', 'overdue')->count();

        $pendingApplicationsCount = RentalApplication::where('status', 'pending')->count();
        $activeContractsCount = LeaseContract::where('status', 'active')->count();

        $sections = MarketSection::withCount([
            'stalls',
            'stalls as occupied_count' => function ($q) {
                $q->where('status', 'occupied');
            }
        ])->get();

        $recentPayments = Payment::with(['vendor', 'billing.stall'])
            ->latest()
            ->take(6)
            ->get();

        $delinquentBillings = Billing::with(['vendor', 'stall.section'])
            ->where('status', 'overdue')
            ->latest('due_date')
            ->take(5)
            ->get();

        $allStalls = Stall::with('section')->get();

        return Inertia::render('Admin/Dashboard', compact(
            'totalStalls',
            'occupiedStalls',
            'availableStalls',
            'underMaintenanceStalls',
            'occupancyRate',
            'totalCollectedThisMonth',
            'totalReceivables',
            'overdueCount',
            'pendingApplicationsCount',
            'activeContractsCount',
            'sections',
            'recentPayments',
            'delinquentBillings',
            'allStalls',
            'currentMonthStr'
        ));
    }

    // Stalls CRUD
    public function stalls(Request $request)
    {
        $sectionId = $request->query('section_id');
        $status = $request->query('status');
        $search = $request->query('search');

        $query = Stall::with(['section', 'currentVendor']);

        if ($sectionId) {
            $query->where('market_section_id', $sectionId);
        }
        if ($status) {
            $query->where('status', $status);
        }
        if ($search) {
            $query->where('stall_number', 'like', "%{$search}%")
                ->orWhere('location_notes', 'like', "%{$search}%");
        }

        $stalls = $query->paginate(15)->withQueryString();
        $mapStalls = Stall::with(['section', 'currentVendor'])
            ->orderBy('market_section_id')
            ->orderBy('grid_x')
            ->orderBy('grid_y')
            ->orderBy('stall_number')
            ->get();
        $sections = MarketSection::all();

        return Inertia::render('Admin/Stalls/Index', compact('stalls', 'mapStalls', 'sections', 'sectionId', 'status', 'search'));
    }

    public function createStall()
    {
        $sections = MarketSection::all();
        $vendors = User::where('role', 'vendor')->get();

        return Inertia::render('Admin/Stalls/Form', compact('sections', 'vendors'));
    }

    public function storeStall(Request $request)
    {
        $validated = $request->validate([
            'stall_number' => 'required|string|unique:stalls,stall_number|max:50',
            'market_section_id' => 'required|exists:market_sections,id',
            'size_sqm' => 'required|numeric|min:1',
            'monthly_rate' => 'required|numeric|min:0',
            'daily_rate' => 'nullable|numeric|min:0',
            'status' => 'required|in:available,occupied,under_maintenance,reserved',
            'location_notes' => 'nullable|string',
            'grid_x' => 'nullable|integer',
            'grid_y' => 'nullable|integer',
        ]);

        $stall = Stall::create($validated);
        ActivityLog::log('STALL_CREATED', "Stall {$stall->stall_number} created.");

        return redirect()->route('admin.stalls.index')->with('success', "Stall {$stall->stall_number} added successfully.");
    }

    public function editStall($id)
    {
        $stall = Stall::findOrFail($id);
        $sections = MarketSection::all();
        $vendors = User::where('role', 'vendor')->get();

        return Inertia::render('Admin/Stalls/Form', compact('stall', 'sections', 'vendors'));
    }

    public function updateStall(Request $request, $id)
    {
        $stall = Stall::findOrFail($id);

        $validated = $request->validate([
            'stall_number' => "required|string|unique:stalls,stall_number,{$id}|max:50",
            'market_section_id' => 'required|exists:market_sections,id',
            'size_sqm' => 'required|numeric|min:1',
            'monthly_rate' => 'required|numeric|min:0',
            'daily_rate' => 'nullable|numeric|min:0',
            'status' => 'required|in:available,occupied,under_maintenance,reserved',
            'location_notes' => 'nullable|string',
            'grid_x' => 'nullable|integer',
            'grid_y' => 'nullable|integer',
        ]);

        $stall->update($validated);
        ActivityLog::log('STALL_UPDATED', "Stall {$stall->stall_number} updated.");

        return redirect()->route('admin.stalls.index')->with('success', "Stall {$stall->stall_number} updated successfully.");
    }

    public function updateStallLayout(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'positions' => 'required|array|min:1',
            'positions.*.id' => 'required|integer|exists:stalls,id',
            'positions.*.map_x' => 'nullable|integer|min:0|max:1200',
            'positions.*.map_y' => 'nullable|integer|min:0|max:800',
        ]);

        foreach ($validated['positions'] as $pos) {
            Stall::whereKey($pos['id'])->update([
                'map_x' => $pos['map_x'],
                'map_y' => $pos['map_y'],
            ]);
        }

        $count = count($validated['positions']);
        ActivityLog::log('STALL_LAYOUT_UPDATED', "Updated 2D floor plan positions for {$count} stall(s).");

        return back()->with('success', "2D floor plan layout saved for {$count} stall(s).");
    }

    public function deleteStall($id)
    {
        $stall = Stall::findOrFail($id);
        if ($stall->status === 'occupied') {
            return back()->with('error', 'Cannot delete an occupied stall. Terminate the active lease first.');
        }

        $stallNumber = $stall->stall_number;
        $stall->delete();
        ActivityLog::log('STALL_DELETED', "Stall {$stallNumber} deleted.");

        return redirect()->route('admin.stalls.index')->with('success', "Stall {$stallNumber} deleted.");
    }

    // Sections
    public function sections()
    {
        $sections = MarketSection::withCount('stalls')->get();

        return Inertia::render('Admin/Sections/Index', compact('sections'));
    }

    public function storeSection(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|unique:market_sections,code|max:20',
            'description' => 'nullable|string',
            'floor' => 'required|string|max:100',
            'base_rate_per_sqm' => 'required|numeric|min:0',
            'default_monthly_rate' => 'required|numeric|min:0',
            'icon' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:20',
        ]);

        MarketSection::create($validated);
        ActivityLog::log('SECTION_CREATED', "Market section {$validated['name']} created.");

        return redirect()->route('admin.sections.index')->with('success', 'Market section created successfully.');
    }

    // Applications Management
    public function applications(Request $request)
    {
        $status = $request->query('status');
        $query = RentalApplication::with(['preferredSection', 'preferredStall', 'reviewer']);

        if ($status) {
            $query->where('status', $status);
        }

        $applications = $query->latest()->paginate(15)->withQueryString();
        $counts = [
            'all' => RentalApplication::count(),
            'pending' => RentalApplication::where('status', 'pending')->count(),
            'under_review' => RentalApplication::where('status', 'under_review')->count(),
            'approved' => RentalApplication::where('status', 'approved')->count(),
            'rejected' => RentalApplication::where('status', 'rejected')->count(),
        ];

        return Inertia::render('Admin/Applications/Index', compact('applications', 'status', 'counts'));
    }

    public function showApplication($id)
    {
        $application = RentalApplication::with(['preferredSection', 'preferredStall', 'user', 'reviewer'])->findOrFail($id);
        $availableStalls = Stall::with('section')->where('status', 'available')->get();

        return Inertia::render('Admin/Applications/Show', compact('application', 'availableStalls'));
    }

    public function reviewApplication(Request $request, $id)
    {
        $application = RentalApplication::findOrFail($id);

        $validated = $request->validate([
            'action' => 'required|in:approved,rejected,under_review',
            'remarks' => 'required|string',
            'assigned_stall_id' => 'required_if:action,approved|nullable|exists:stalls,id',
            'start_date' => 'required_if:action,approved|nullable|date',
            'end_date' => 'required_if:action,approved|nullable|date|after:start_date',
        ]);

        $status = $validated['action'];
        $application->update([
            'status' => $status,
            'remarks' => $validated['remarks'],
            'reviewed_by' => auth()->id(),
            'reviewed_at' => now(),
        ]);

        // If approved, create user account if doesn't exist, create lease contract and occupy stall
        if ($status === 'approved') {
            $stall = Stall::findOrFail($validated['assigned_stall_id']);

                // Find linked vendor account (or safely create if approving a legacy guest record)
                $user = $application->user ?: User::where('email', $application->email)->first();
                if (!$user) {
                    $user = User::create([
                        'name' => $application->applicant_name,
                        'email' => $application->email,
                        'email_verified_at' => now(),
                        'password' => Hash::make(Str::random(32)),
                        'role' => 'vendor',
                        'phone' => $application->phone,
                        'address' => $application->address,
                        'business_name' => $application->business_name,
                        'status' => 'active',
                    ]);
                }

                $application->update(['user_id' => $user->id]);

                // Assign stall
                $stall->update([
                    'status' => 'occupied',
                    'current_vendor_id' => $user->id,
                ]);

                // Create Lease Contract
                $contractNumber = 'LC-BAS-' . date('Y') . '-' . str_pad(LeaseContract::count() + 1, 3, '0', STR_PAD_LEFT);
                $contract = LeaseContract::create([
                    'contract_number' => $contractNumber,
                    'vendor_id' => $user->id,
                    'stall_id' => $stall->id,
                    'application_id' => $application->id,
                    'start_date' => $validated['start_date'],
                    'end_date' => $validated['end_date'],
                    'monthly_rental' => $stall->monthly_rate,
                    'security_deposit' => $stall->monthly_rate * 2,
                    'advance_payment' => $stall->monthly_rate,
                    'payment_due_day' => 5,
                    'status' => 'active',
                    'terms_and_conditions' => 'Standard Basista Public Market Ordinance applies.',
                ]);

                // Create Initial Billing
                $billNumber = 'BILL-' . date('Ym') . '-' . str_pad(Billing::count() + 1, 3, '0', STR_PAD_LEFT);
                Billing::create([
                    'bill_number' => $billNumber,
                    'lease_contract_id' => $contract->id,
                    'vendor_id' => $user->id,
                    'stall_id' => $stall->id,
                    'billing_month' => Carbon::parse($validated['start_date'])->format('F Y'),
                    'due_date' => Carbon::parse($validated['start_date'])->addDays(15),
                    'rental_fee' => $stall->monthly_rate,
                    'electricity_fee' => 0,
                    'water_fee' => 0,
                    'maintenance_fee' => 100,
                    'penalty_fee' => 0,
                    'total_amount' => $stall->monthly_rate + 100,
                    'paid_amount' => 0,
                    'balance' => $stall->monthly_rate + 100,
                    'status' => 'unpaid',
                ]);

                ActivityLog::log('APPLICATION_APPROVED', "Application {$application->reference_no} approved. Contract {$contractNumber} generated for Stall {$stall->stall_number}.");

                try {
                    $user->notify(new ApplicationStatusNotification($application->fresh()));
                } catch (Throwable $exception) {
                    report($exception);
                }

                return redirect()->route('admin.contracts.show', $contract->id)
                    ->with('success', "Application approved! Lease Contract {$contractNumber} generated and Stall {$stall->stall_number} assigned.");
            }

            ActivityLog::log('APPLICATION_REVIEWED', "Application {$application->reference_no} marked as {$status}.");

            try {
                Notification::route('mail', $application->email)
                    ->notify(new ApplicationStatusNotification($application->fresh()));
            } catch (Throwable $exception) {
                report($exception);
            }

            return redirect()->route('admin.applications.index')->with('info', "Application {$application->reference_no} updated to {$status}.");
        }

        // Contracts
        public function contracts(Request $request)
        {
            $status = $request->query('status');
            $query = LeaseContract::with(['vendor', 'stall.section']);

            if ($status === 'renewal_requested') {
                $query->where('status', 'active')->where('renewal_status', 'requested');
            } elseif ($status === 'expiring_soon') {
                $query->where('status', 'active')->whereDate('end_date', '<=', Carbon::today()->addDays(60));
            } elseif ($status) {
                $query->where('status', $status);
            }

            $contracts = $query->latest()->paginate(15)->withQueryString();
            $counts = [
                'all' => LeaseContract::count(),
                'active' => LeaseContract::where('status', 'active')->count(),
                'expiring_soon' => LeaseContract::where('status', 'active')->whereDate('end_date', '<=', Carbon::today()->addDays(60))->count(),
                'renewal_requested' => LeaseContract::where('status', 'active')->where('renewal_status', 'requested')->count(),
                'terminated' => LeaseContract::where('status', 'terminated')->count(),
                'monthly_revenue' => (float) LeaseContract::where('status', 'active')->sum('monthly_rental'),
            ];

            return Inertia::render('Admin/Contracts/Index', compact('contracts', 'status', 'counts'));
        }

        public function showContract($id)
        {
            $contract = LeaseContract::with(['vendor', 'stall.section', 'application', 'billings'])->findOrFail($id);

            return Inertia::render('Admin/Contracts/Show', compact('contract'));
        }

        public function terminateContract(Request $request, $id)
        {
            $contract = LeaseContract::findOrFail($id);
            $contract->update([
                'status' => 'terminated',
                'notes' => ($contract->notes ? $contract->notes . ' | ' : '') . 'Terminated on ' . now()->format('Y-m-d') . ': ' . $request->input('reason', 'Administrative termination'),
            ]);

            // Release stall
            $stall = $contract->stall;
            if ($stall) {
                $stall->update([
                    'status' => 'available',
                    'current_vendor_id' => null,
                ]);
            }

            ActivityLog::log('CONTRACT_TERMINATED', "Contract {$contract->contract_number} terminated. Stall {$stall->stall_number} freed.");

            return redirect()->route('admin.contracts.index')->with('success', "Contract {$contract->contract_number} terminated and stall set to Available.");
        }

        public function renewContract(Request $request, $id)
        {
            $contract = LeaseContract::with(['stall', 'vendor'])->findOrFail($id);

            $validated = $request->validate([
                'months' => 'required|integer|min:1|max:60',
                'monthly_rental' => 'nullable|numeric|min:1',
                'notes' => 'nullable|string|max:500',
            ]);

            $baseEndDate = $contract->end_date && $contract->end_date->isFuture()
                ? $contract->end_date->copy()
                : Carbon::today();

            $newEndDate = $baseEndDate->addMonths((int) $validated['months']);
            $newRate = isset($validated['monthly_rental']) && $validated['monthly_rental'] !== null
                ? (float) $validated['monthly_rental']
                : (float) $contract->monthly_rental;

            $renewalNote = 'Renewed on ' . now()->format('Y-m-d') . " (+{$validated['months']} months until {$newEndDate->format('Y-m-d')})";
            if (!empty($validated['notes'])) {
                $renewalNote .= ": {$validated['notes']}";
            }

            $contract->update([
                'end_date' => $newEndDate,
                'monthly_rental' => $newRate,
                'status' => 'active',
                'renewal_status' => 'approved',
                'renewal_notes' => $validated['notes'] ?? $contract->renewal_notes,
                'notes' => ($contract->notes ? $contract->notes . ' | ' : '') . $renewalNote,
            ]);

            if ($contract->stall) {
                $contract->stall->update([
                    'status' => 'occupied',
                    'current_vendor_id' => $contract->vendor_id,
                    'monthly_rate' => $newRate,
                ]);
            }

            ActivityLog::log('CONTRACT_RENEWED', "Contract {$contract->contract_number} renewed until {$newEndDate->format('Y-m-d')} at ₱" . number_format($newRate, 2) . '/month.');

            return redirect()->route('admin.contracts.show', $contract->id)
                ->with('success', "Contract {$contract->contract_number} renewed through {$newEndDate->format('M d, Y')}!");
        }

        public function processOverdueBillings(Request $request)
        {
            $applyPenalty = $request->boolean('apply_penalty', false);
            $penaltyAmount = (float) $request->input('penalty', 200);

            $options = [];
            if ($applyPenalty) {
                $options['--apply-penalty'] = true;
                $options['--penalty'] = $penaltyAmount;
            }

            Artisan::call('billings:process-overdue', $options);
            $output = trim(Artisan::output());

            return back()->with('success', $output !== '' ? $output : 'Overdue billing check completed.');
        }

        // Billings
        public function billings(Request $request)
        {
            $status = $request->query('status');
            $month = $request->query('month');
            $query = Billing::with(['vendor', 'stall.section', 'payments']);

            if ($status) {
                $query->where('status', $status);
            }
            if ($month) {
                $query->where('billing_month', $month);
            }

            $billings = $query->latest('due_date')->paginate(15)->withQueryString();
            $billingMonths = Billing::select('billing_month')->distinct()->pluck('billing_month');
            $summary = [
                'total_count' => Billing::count(),
                'unpaid_count' => Billing::whereIn('status', ['unpaid', 'partially_paid'])->count(),
                'overdue_count' => Billing::where('status', 'overdue')->count(),
                'outstanding_balance' => (float) Billing::sum('balance'),
            ];

            return Inertia::render('Admin/Billings/Index', compact('billings', 'status', 'month', 'billingMonths', 'summary'));
        }

        public function showBilling($id)
        {
            $billing = Billing::with(['vendor', 'stall.section', 'contract', 'payments.collector'])->findOrFail($id);

            return Inertia::render('Admin/Billings/Show', compact('billing'));
        }

        public function generateMonthlyBillings(Request $request)
        {
            $targetMonth = $request->input('billing_month', Carbon::now()->format('F Y'));
            $dueDate = Carbon::parse($request->input('due_date', Carbon::now()->startOfMonth()->addDays(5)));

            $activeContracts = LeaseContract::where('status', 'active')->with(['stall', 'vendor'])->get();
            $createdCount = 0;

            foreach ($activeContracts as $contract) {
                // Check if already billed for this month
                $exists = Billing::where('lease_contract_id', $contract->id)
                    ->where('billing_month', $targetMonth)
                    ->exists();

                if (!$exists) {
                    $billNo = 'BILL-' . date('Ym') . '-' . str_pad(Billing::count() + 1 + $createdCount, 3, '0', STR_PAD_LEFT);
                    $rental = $contract->monthly_rental;
                    $maint = 100.00;
                    $total = $rental + $maint;

                    $billing = Billing::create([
                        'bill_number' => $billNo,
                        'lease_contract_id' => $contract->id,
                        'vendor_id' => $contract->vendor_id,
                        'stall_id' => $contract->stall_id,
                        'billing_month' => $targetMonth,
                        'due_date' => $dueDate,
                        'rental_fee' => $rental,
                        'electricity_fee' => 0,
                        'water_fee' => 0,
                        'maintenance_fee' => $maint,
                        'penalty_fee' => 0,
                        'total_amount' => $total,
                        'paid_amount' => 0,
                        'balance' => $total,
                        'status' => 'unpaid',
                    ]);

                    if ($contract->vendor) {
                        try {
                            $contract->vendor->notify(new MonthlyBillingGeneratedNotification($billing));
                        } catch (Throwable $exception) {
                            report($exception);
                        }
                    }

                    $createdCount++;
                }
            }

            ActivityLog::log('BILLINGS_GENERATED', "Generated {$createdCount} billing statements for {$targetMonth}.");

            return redirect()->route('admin.billings.index')
                ->with('success', "Batch billing completed: {$createdCount} invoices generated for {$targetMonth}.");
        }

        public function applyPenalty(Request $request, $id)
        {
            $billing = Billing::with(['vendor', 'stall'])->findOrFail($id);
            $penalty = (float) $request->input('penalty_fee', 200.00);

            $newTotal = $billing->total_amount + $penalty;
            $newBalance = $billing->balance + $penalty;

            $billing->update([
                'penalty_fee' => $billing->penalty_fee + $penalty,
                'total_amount' => $newTotal,
                'balance' => $newBalance,
                'status' => 'overdue',
            ]);

            ActivityLog::log('PENALTY_APPLIED', "Penalty of ₱{$penalty} applied to Bill {$billing->bill_number}.");

            if ($billing->vendor) {
                try {
                    $billing->vendor->notify(new BillingOverdueNotification($billing->fresh(['stall']), $penalty));
                } catch (Throwable $exception) {
                    report($exception);
                }
            }

            return back()->with('success', "Surcharge/Penalty applied to Bill {$billing->bill_number} and vendor notified via email.");
        }

        public function sendBillingReminder($id): RedirectResponse
        {
            $billing = Billing::with(['vendor', 'stall'])->findOrFail($id);

            if ((float) $billing->balance <= 0 || $billing->status === 'paid') {
                return back()->with('info', "Bill {$billing->bill_number} is already fully paid.");
            }

            if (!$billing->vendor || !$billing->vendor->email) {
                return back()->with('error', "Cannot send reminder: no vendor email found for Bill {$billing->bill_number}.");
            }

            try {
                $billing->vendor->notify(new PaymentReminderNotification($billing));
            } catch (Throwable $exception) {
                report($exception);

                return back()->with('error', "Failed to send reminder email for Bill {$billing->bill_number}. Please try again.");
            }

            ActivityLog::log('PAYMENT_REMINDER_SENT', "Payment reminder email sent to {$billing->vendor->email} for Bill {$billing->bill_number}.");

            return back()->with('success', "Payment reminder sent to {$billing->vendor->email} for Bill {$billing->bill_number}.");
        }

        // Notices
        public function notices(Request $request)
        {
            $notices = Notice::with(['vendor', 'stall', 'issuer'])->latest()->paginate(15);
            $vendors = User::where('role', 'vendor')->get();
            $stalls = Stall::where('status', 'occupied')->get();

            return Inertia::render('Admin/Notices/Index', compact('notices', 'vendors', 'stalls'));
        }

        public function storeNotice(Request $request)
        {
            $validated = $request->validate([
                'vendor_id' => 'required|exists:users,id',
                'stall_id' => 'nullable|exists:stalls,id',
                'type' => 'required|in:billing_reminder,notice_of_delinquency,stall_inspection,violation,announcement',
                'title' => 'required|string|max:255',
                'message' => 'required|string',
                'deadline_date' => 'nullable|date',
            ]);

            $noticeNo = 'NOT-' . date('Y') . '-' . str_pad(Notice::count() + 1, 3, '0', STR_PAD_LEFT);

            $notice = Notice::create([
                'notice_number' => $noticeNo,
                'vendor_id' => $validated['vendor_id'],
                'stall_id' => $validated['stall_id'] ?? null,
                'type' => $validated['type'],
                'title' => $validated['title'],
                'message' => $validated['message'],
                'deadline_date' => $validated['deadline_date'] ?? null,
                'status' => 'issued',
                'issued_by' => auth()->id(),
            ]);

            ActivityLog::log('NOTICE_ISSUED', "Notice {$noticeNo} issued to vendor ID {$validated['vendor_id']}.");

            $vendor = User::find($validated['vendor_id']);
            if ($vendor) {
                try {
                    $vendor->notify(new NoticeIssuedNotification($notice));
                } catch (Throwable $exception) {
                    report($exception);
                }
            }

            return redirect()->route('admin.notices.index')->with('success', "Notice {$noticeNo} issued successfully.");
        }

        public function printNotice($id)
        {
            $notice = Notice::with(['vendor', 'stall.section', 'issuer'])->findOrFail($id);

            return Inertia::render('Admin/Notices/Print', compact('notice'));
        }

        // Maintenance
        public function maintenance()
        {
            $requests = MaintenanceRequest::with(['vendor', 'stall.section'])->latest()->paginate(15);

            return Inertia::render('Admin/Maintenance/Index', compact('requests'));
        }

        public function updateMaintenanceStatus(Request $request, $id)
        {
            $req = MaintenanceRequest::findOrFail($id);
            $req->update([
                'status' => $request->input('status'),
                'admin_notes' => $request->input('admin_notes'),
                'resolved_at' => $request->input('status') === 'completed' ? now() : null,
            ]);

            ActivityLog::log('MAINTENANCE_UPDATED', "Maintenance Request {$req->request_code} set to {$req->status}.");

            return back()->with('success', 'Maintenance request updated.');
        }

        // Reports
        public function reports(Request $request)
        {
            $month = $request->query('month', Carbon::now()->format('Y-m'));
            $year = Carbon::parse($month)->year;
            $monthNum = Carbon::parse($month)->month;

            $totalCollections = Payment::where('status', 'verified')
                ->whereYear('payment_date', $year)
                ->whereMonth('payment_date', $monthNum)
                ->sum('amount_paid');

            $paymentsByMethod = Payment::where('status', 'verified')
                ->whereYear('payment_date', $year)
                ->whereMonth('payment_date', $monthNum)
                ->selectRaw('payment_method, sum(amount_paid) as total, count(*) as count')
                ->groupBy('payment_method')
                ->get();

            $sectionsRevenue = MarketSection::with([
                'stalls.billings' => function ($q) use ($year, $monthNum) {
                    $q->whereYear('due_date', $year)->whereMonth('due_date', $monthNum);
                }
            ])->get()->map(function ($sec) {
                $billed = $sec->stalls->flatMap->billings->sum('total_amount');
                $paid = $sec->stalls->flatMap->billings->sum('paid_amount');

                return [
                    'name' => $sec->name,
                    'code' => $sec->code,
                    'stalls_count' => $sec->stalls->count(),
                    'billed' => $billed,
                    'paid' => $paid,
                    'balance' => $billed - $paid,
                ];
            });

            $delinquentVendors = Billing::with(['vendor', 'stall.section'])
                ->where('status', 'overdue')
                ->get();

            $allPayments = Payment::with(['vendor', 'billing.stall', 'collector'])
                ->where('status', 'verified')
                ->whereYear('payment_date', $year)
                ->whereMonth('payment_date', $monthNum)
                ->latest('payment_date')
                ->get();

            if ($request->query('export') === 'csv') {
                return $this->exportCollectionsCsv($allPayments, $month);
            }

            if ($request->query('export') === 'delinquent_csv') {
                return $this->exportDelinquentCsv($delinquentVendors, $month);
            }

            if ($request->query('export') === 'sections_csv') {
                return $this->exportSectionsRevenueCsv($sectionsRevenue, $month);
            }

            return Inertia::render('Admin/Reports/Index', compact(
                'month',
                'totalCollections',
                'paymentsByMethod',
                'sectionsRevenue',
                'delinquentVendors',
                'allPayments'
            ));
        }

        public function activityLogs(Request $request)
        {
            $search = trim((string) $request->query('search', ''));
            $action = trim((string) $request->query('action', ''));
            $from = $request->query('from');
            $to = $request->query('to');

            $query = ActivityLog::with('user')->latest();

            if ($search !== '') {
                $query->where(function ($q) use ($search) {
                    $q->where('description', 'like', "%{$search}%")
                        ->orWhere('action', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($uq) use ($search) {
                            $uq->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        });
                });
            }

            if ($action !== '') {
                $query->where('action', $action);
            }

            if ($from) {
                $query->whereDate('created_at', '>=', $from);
            }

            if ($to) {
                $query->whereDate('created_at', '<=', $to);
            }

            if ($request->query('export') === 'csv') {
                return $this->exportActivityLogsCsv($query->limit(1000)->get());
            }

            $logs = $query->paginate(25)->withQueryString();
            $actions = ActivityLog::select('action')->distinct()->orderBy('action')->pluck('action');
            $stats = [
                'total' => ActivityLog::count(),
                'today' => ActivityLog::whereDate('created_at', Carbon::today())->count(),
                'unique_actions' => $actions->count(),
            ];

            return Inertia::render('Admin/ActivityLogs/Index', [
                'logs' => $logs,
                'actions' => $actions,
                'stats' => $stats,
                'filters' => [
                    'search' => $search,
                    'action' => $action,
                    'from' => $from ?? '',
                    'to' => $to ?? '',
                ],
            ]);
        }

        protected function exportActivityLogsCsv($logs)
        {
            $filename = 'Basista_Market_Audit_Logs_' . date('Y-m-d') . '.csv';
            $headers = [
                'Content-type' => 'text/csv',
                'Content-Disposition' => "attachment; filename={$filename}",
                'Pragma' => 'no-cache',
                'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
                'Expires' => '0',
            ];

            $callback = function () use ($logs) {
                $file = fopen('php://output', 'w');
                fputcsv($file, ['Timestamp', 'User', 'Role', 'Action', 'Description', 'IP Address']);

                foreach ($logs as $log) {
                    fputcsv($file, [
                        $log->created_at?->format('Y-m-d H:i:s'),
                        $log->user->name ?? 'System',
                        $log->user->role ?? 'system',
                        $log->action,
                        $log->description,
                        $log->ip_address ?? '',
                    ]);
                }

                fclose($file);
            };

            return response()->stream($callback, 200, $headers);
        }

        protected function exportDelinquentCsv($delinquentVendors, string $month)
        {
            $filename = "Basista_Market_Delinquent_Accounts_{$month}.csv";
            $headers = [
                'Content-type' => 'text/csv',
                'Content-Disposition' => "attachment; filename={$filename}",
                'Pragma' => 'no-cache',
                'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
                'Expires' => '0',
            ];

            $callback = function () use ($delinquentVendors) {
                $file = fopen('php://output', 'w');
                fputcsv($file, ['Bill Number', 'Billing Month', 'Vendor Name', 'Stall Number', 'Section', 'Due Date', 'Total Billed', 'Paid Amount', 'Balance Due']);

                foreach ($delinquentVendors as $bill) {
                    fputcsv($file, [
                        $bill->bill_number,
                        $bill->billing_month,
                        $bill->vendor->name ?? 'N/A',
                        $bill->stall->stall_number ?? 'N/A',
                        $bill->stall->section->name ?? 'N/A',
                        $bill->due_date?->format('Y-m-d'),
                        number_format((float) $bill->total_amount, 2),
                        number_format((float) $bill->paid_amount, 2),
                        number_format((float) $bill->balance, 2),
                    ]);
                }

                fclose($file);
            };

            return response()->stream($callback, 200, $headers);
        }

        protected function exportSectionsRevenueCsv($sectionsRevenue, string $month)
        {
            $filename = "Basista_Market_Section_Revenue_{$month}.csv";
            $headers = [
                'Content-type' => 'text/csv',
                'Content-Disposition' => "attachment; filename={$filename}",
                'Pragma' => 'no-cache',
                'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
                'Expires' => '0',
            ];

            $callback = function () use ($sectionsRevenue) {
                $file = fopen('php://output', 'w');
                fputcsv($file, ['Section Code', 'Market Section', 'Stalls Count', 'Total Billed', 'Collected', 'Uncollected Balance']);

                foreach ($sectionsRevenue as $row) {
                    fputcsv($file, [
                        $row['code'],
                        $row['name'],
                        $row['stalls_count'],
                        number_format((float) $row['billed'], 2),
                        number_format((float) $row['paid'], 2),
                        number_format((float) $row['balance'], 2),
                    ]);
                }

                fclose($file);
            };

            return response()->stream($callback, 200, $headers);
        }

        protected function exportCollectionsCsv($payments, $month)
        {
            $filename = "Basista_Market_Collections_{$month}.csv";
            $headers = [
                'Content-type' => 'text/csv',
                'Content-Disposition' => "attachment; filename=$filename",
                'Pragma' => 'no-cache',
                'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
                'Expires' => '0',
            ];

            $columns = ['Receipt # / Ref', 'Payment Date', 'Vendor Name', 'Stall Number', 'Amount Paid', 'Method', 'Collector'];

            $callback = function () use ($payments, $columns) {
                $file = fopen('php://output', 'w');
                fputcsv($file, $columns);

                foreach ($payments as $p) {
                    fputcsv($file, [
                        $p->official_receipt_no ?? $p->payment_reference,
                        $p->payment_date->format('Y-m-d'),
                        $p->vendor->name ?? 'N/A',
                        $p->billing->stall->stall_number ?? 'N/A',
                        number_format($p->amount_paid, 2),
                        strtoupper($p->payment_method),
                        $p->collector->name ?? 'Treasury',
                    ]);
                }
                fclose($file);
            };

            return response()->stream($callback, 200, $headers);
        }
    }
