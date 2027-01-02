<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\MarketSection;
use App\Models\Payment;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Notifications\ApplicationSubmittedNotification;
use App\Services\FileStorageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Throwable;

class PublicController extends Controller
{
    public function home()
    {
        $sections = MarketSection::withCount([
            'stalls',
            'stalls as available_stalls_count' => function ($query) {
                $query->where('status', 'available');
            },
            'stalls as occupied_stalls_count' => function ($query) {
                $query->where('status', 'occupied');
            },
        ])->get();

        $totalStalls = Stall::count();
        $availableStalls = Stall::where('status', 'available')->count();
        $occupiedStalls = Stall::where('status', 'occupied')->count();
        $occupancyRate = $totalStalls > 0 ? round(($occupiedStalls / $totalStalls) * 100, 1) : 0;

        $featuredStalls = Stall::with('section')
            ->where('status', 'available')
            ->take(6)
            ->get();

        return Inertia::render('Public/Home', compact('sections', 'totalStalls', 'availableStalls', 'occupiedStalls', 'occupancyRate', 'featuredStalls'));
    }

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
            $query->where(function ($q) use ($search) {
                $q->where('stall_number', 'like', "%{$search}%")
                    ->orWhere('location_notes', 'like', "%{$search}%");
            });
        }

        $stalls = $query->paginate(60)->withQueryString();
        $allStalls = Stall::with(['section', 'currentVendor'])
            ->orderBy('market_section_id')
            ->orderBy('grid_x')
            ->orderBy('grid_y')
            ->orderBy('stall_number')
            ->get();
        $sections = MarketSection::withCount([
            'stalls',
            'stalls as available_stalls_count' => function ($q) {
                $q->where('status', 'available');
            },
        ])->get();

        return Inertia::render('Public/Stalls', compact('stalls', 'allStalls', 'sections', 'sectionId', 'status', 'search'));
    }

    public function stallDetail($id)
    {
        $stall = Stall::with(['section', 'currentVendor'])->findOrFail($id);
        $relatedStalls = Stall::where('market_section_id', $stall->market_section_id)
            ->where('id', '!=', $stall->id)
            ->take(3)
            ->get();

        return Inertia::render('Public/StallDetail', compact('stall', 'relatedStalls'));
    }

    public function showApply(Request $request)
    {
        $user = $request->user();
        if ($user && ! $user->email_verified_at && $user->verification_code !== null) {
            $request->session()->put('verification_user_id', $user->id);

            return redirect()->route('verification.notice')
                ->with('info', 'Please verify your email address before submitting a stall application.');
        }

        $selectedStallId = $request->query('stall_id');
        $selectedStall = $selectedStallId ? Stall::find($selectedStallId) : null;
        $sections = MarketSection::all();
        $availableStalls = Stall::where('status', 'available')->get();

        return Inertia::render('Public/Apply', compact('sections', 'availableStalls', 'selectedStall'));
    }

    public function submitApply(Request $request, FileStorageService $fileStorage)
    {
        $user = $request->user();

        $validated = $request->validate([
            'applicant_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string|max:255',
            'business_name' => 'required|string|max:255',
            'business_type' => 'required|string|max:255',
            'preferred_section_id' => 'required|exists:market_sections,id',
            'preferred_stall_id' => 'nullable|exists:stalls,id',
            'valid_id' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:4096',
            'barangay_clearance' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:4096',
            'dti_permit' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:4096',
            'id_photo' => 'nullable|image|max:2048',
            'terms' => 'accepted',
        ], [
            'terms.accepted' => 'You must read and agree to the Terms and Conditions and Market Code Ordinances before submitting your application.',
        ]);

        $referenceNo = 'APP-'.date('Y').'-'.strtoupper(Str::random(5));

        $validIdPath = $request->hasFile('valid_id')
            ? $fileStorage->store($request->file('valid_id'), 'applications/ids')
            : null;
        $clearancePath = $request->hasFile('barangay_clearance')
            ? $fileStorage->store($request->file('barangay_clearance'), 'applications/clearances')
            : null;
        $dtiPath = $request->hasFile('dti_permit')
            ? $fileStorage->store($request->file('dti_permit'), 'applications/dti')
            : null;
        $photoPath = $request->hasFile('id_photo')
            ? $fileStorage->store($request->file('id_photo'), 'applications/photos')
            : null;

        $applicantEmail = $user->email;

        $application = RentalApplication::create([
            'reference_no' => $referenceNo,
            'user_id' => $user->id,
            'applicant_name' => $validated['applicant_name'],
            'email' => $applicantEmail,
            'phone' => $validated['phone'],
            'address' => $validated['address'],
            'business_name' => $validated['business_name'],
            'business_type' => $validated['business_type'],
            'preferred_section_id' => $validated['preferred_section_id'],
            'preferred_stall_id' => $validated['preferred_stall_id'] ?? null,
            'valid_id_path' => $validIdPath,
            'barangay_clearance_path' => $clearancePath,
            'dti_permit_path' => $dtiPath,
            'id_photo_path' => $photoPath,
            'status' => 'pending',
            'remarks' => 'Submitted online via Vendor Account.',
        ]);

        $user->update([
            'phone' => $user->phone ?: $validated['phone'],
            'address' => $user->address ?: $validated['address'],
            'business_name' => $user->business_name ?: $validated['business_name'],
        ]);

        ActivityLog::log('APPLICATION_SUBMITTED', "New stall rental application {$referenceNo} submitted by {$application->applicant_name}.");

        try {
            Notification::route('mail', $application->email)
                ->notify(new ApplicationSubmittedNotification($application->load(['preferredSection', 'preferredStall'])));
        } catch (Throwable $exception) {
            report($exception);
        }

        return redirect()->route('public.apply.success', ['reference' => $referenceNo]);
    }

    public function applySuccess($reference)
    {
        $application = RentalApplication::with(['preferredSection', 'preferredStall'])
            ->where('reference_no', $reference)
            ->firstOrFail();

        return Inertia::render('Public/ApplySuccess', compact('application'));
    }

    public function trackApplication(Request $request)
    {
        $search = $request->query('query');
        $application = null;

        if ($search) {
            $application = RentalApplication::with(['preferredSection', 'preferredStall', 'reviewer'])
                ->where('reference_no', trim($search))
                ->orWhere('email', trim($search))
                ->first();
        }

        return Inertia::render('Public/Track', compact('application', 'search'));
    }

    public function verifyReceipt(string $reference)
    {
        $cleanRef = trim($reference);

        $payment = Payment::with(['vendor', 'billing.stall.section', 'collector'])
            ->where('status', 'verified')
            ->where(function ($query) use ($cleanRef) {
                $query->where('official_receipt_no', $cleanRef)
                    ->orWhere('payment_reference', $cleanRef);
            })
            ->first();

        return Inertia::render('Public/VerifyReceipt', [
            'reference' => $cleanRef,
            'verified' => $payment !== null,
            'receipt' => $payment ? [
                'official_receipt_no' => $payment->official_receipt_no ?? $payment->payment_reference,
                'payment_reference' => $payment->payment_reference,
                'payment_date' => $payment->payment_date?->format('F d, Y'),
                'amount_paid' => (float) $payment->amount_paid,
                'payment_method' => strtoupper($payment->payment_method),
                'transaction_reference' => $payment->transaction_reference,
                'vendor_name' => $payment->vendor?->name,
                'business_name' => $payment->vendor?->business_name,
                'stall_number' => $payment->billing?->stall?->stall_number,
                'section_name' => $payment->billing?->stall?->section?->name,
                'bill_number' => $payment->billing?->bill_number,
                'billing_month' => $payment->billing?->billing_month,
                'collector_name' => $payment->collector?->name ?? 'Automated Treasury Gateway',
            ] : null,
        ]);
    }

    public function terms()
    {
        return Inertia::render('Public/Terms', [
            'documentMeta' => [
                'code' => 'MEEDO-TC-2026-01',
                'version' => '1.0',
                'effectiveDate' => 'January 1, 2026',
                'lastUpdated' => now()->format('F j, Y'),
                'authority' => 'Municipal Economic Enterprise Development Office (MEEDO), LGU Basista, Pangasinan',
                'legalBasis' => 'Republic Act No. 7160 (Local Government Code of 1991) & Basista Municipal Revenue Code',
                'contactEmail' => 'meedo@basista.gov.ph',
                'contactPhone' => '(075) 522-0000',
                'officeAddress' => 'Basista Public Market Complex, Poblacion, Basista, Pangasinan 2422',
            ],
        ]);
    }
}
