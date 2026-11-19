@extends('layouts.public')

@section('title', 'Track Rental Application')

@section('content')
<div class="bg-slate-900 text-white py-10 border-b border-slate-800">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market</span>
        <h1 class="text-2xl sm:text-3xl font-black mt-1">Application Status Tracker</h1>
        <p class="text-xs sm:text-sm text-slate-300 mt-1">
            Enter your Application Reference Number or registered email to verify the current evaluation status.
        </p>
    </div>
</div>

<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    
    <!-- Search Bar -->
    <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs mb-8">
        <form action="{{ route('public.track') }}" method="GET" class="flex flex-col sm:flex-row gap-3">
            <div class="flex-1 relative">
                <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <i class="fa-solid fa-magnifying-glass text-sm"></i>
                </span>
                <input type="text" name="query" value="{{ $search }}" required
                       placeholder="Enter Reference Number (e.g. APP-2026-0001) or Email"
                       class="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
            </div>
            <button type="submit" class="py-2.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm">
                Track Application
            </button>
        </form>
    </div>

    @if($search && !$application)
        <div class="bg-white p-8 rounded-2xl border border-slate-200 text-center">
            <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-xl mx-auto mb-3">
                <i class="fa-solid fa-file-circle-xmark"></i>
            </div>
            <h3 class="text-base font-bold text-slate-800">No application found</h3>
            <p class="text-xs text-slate-500 mt-1">
                We couldn't find an application matching "<span class="font-bold">{{ $search }}</span>". Please double-check your reference code or contact the market office.
            </p>
        </div>
    @elseif($application)
        <!-- Result Card -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
                <div>
                    <span class="text-xs text-slate-400 font-semibold uppercase">Application Ref:</span>
                    <h2 class="text-xl font-black font-mono text-slate-900">{{ $application->reference_no }}</h2>
                </div>
                <div>
                    <span class="text-xs font-bold px-3 py-1 rounded-full border {{ $application->status_badge }}">
                        {{ strtoupper(str_replace('_', ' ', $application->status)) }}
                    </span>
                </div>
            </div>

            <!-- Visual Progress Tracker -->
            <div class="py-4">
                <div class="grid grid-cols-4 gap-2 text-center text-xs">
                    <!-- Step 1 -->
                    <div>
                        <div class="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center mx-auto mb-1">
                            <i class="fa-solid fa-check text-xs"></i>
                        </div>
                        <div class="font-bold text-slate-800">Submitted</div>
                        <div class="text-[10px] text-slate-400">{{ $application->created_at->format('M d, Y') }}</div>
                    </div>

                    <!-- Step 2 -->
                    <div>
                        <div class="w-8 h-8 rounded-full {{ in_array($application->status, ['under_review', 'approved']) ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500' }} font-bold flex items-center justify-center mx-auto mb-1">
                            @if(in_array($application->status, ['under_review', 'approved']))
                                <i class="fa-solid fa-check text-xs"></i>
                            @else
                                2
                            @endif
                        </div>
                        <div class="font-bold text-slate-800">Under Review</div>
                        <div class="text-[10px] text-slate-400">MEEDO Verification</div>
                    </div>

                    <!-- Step 3 -->
                    <div>
                        <div class="w-8 h-8 rounded-full {{ $application->status === 'approved' ? 'bg-emerald-600 text-white' : ($application->status === 'rejected' ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-500') }} font-bold flex items-center justify-center mx-auto mb-1">
                            @if($application->status === 'approved')
                                <i class="fa-solid fa-check text-xs"></i>
                            @elseif($application->status === 'rejected')
                                <i class="fa-solid fa-xmark text-xs"></i>
                            @else
                                3
                            @endif
                        </div>
                        <div class="font-bold text-slate-800">{{ $application->status === 'rejected' ? 'Rejected' : 'Approved' }}</div>
                        <div class="text-[10px] text-slate-400">Final Decision</div>
                    </div>

                    <!-- Step 4 -->
                    <div>
                        <div class="w-8 h-8 rounded-full {{ $application->status === 'approved' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500' }} font-bold flex items-center justify-center mx-auto mb-1">
                            @if($application->status === 'approved')
                                <i class="fa-solid fa-key text-xs"></i>
                            @else
                                4
                            @endif
                        </div>
                        <div class="font-bold text-slate-800">Stall Turnover</div>
                        <div class="text-[10px] text-slate-400">Lease Executed</div>
                    </div>
                </div>
            </div>

            <!-- Details Table -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                    <span class="text-slate-400">Applicant Name:</span>
                    <div class="font-bold text-slate-800 text-sm mt-0.5">{{ $application->applicant_name }}</div>
                </div>
                <div>
                    <span class="text-slate-400">Registered Business:</span>
                    <div class="font-bold text-slate-800 text-sm mt-0.5">{{ $application->business_name }}</div>
                </div>
                <div>
                    <span class="text-slate-400">Target Section:</span>
                    <div class="font-bold text-slate-800 mt-0.5">{{ $application->preferredSection->name ?? 'Any' }}</div>
                </div>
                <div>
                    <span class="text-slate-400">Requested Stall:</span>
                    <div class="font-bold text-slate-800 mt-0.5">{{ $application->preferredStall->stall_number ?? 'Auto-assign available' }}</div>
                </div>
                <div class="sm:col-span-2 pt-2 border-t border-slate-200">
                    <span class="text-slate-400">Official Evaluation Remarks:</span>
                    <div class="font-medium text-slate-700 mt-0.5 italic">
                        {{ $application->remarks ?? 'Application is on queue for initial documentary verification.' }}
                    </div>
                </div>
            </div>

            @if($application->status === 'approved')
                <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
                    <div class="font-bold flex items-center gap-2 text-sm text-emerald-950">
                        <i class="fa-solid fa-circle-check text-emerald-600"></i>
                        <span>Congratulations! Your Stall Rental is Approved.</span>
                    </div>
                    <p>
                        Your Lease Contract has been generated. Please proceed to the Basista Municipal Hall MEEDO office to sign your formal contract, submit initial advance and deposit to the Treasury, and receive your stall keys.
                    </p>
                    <div class="pt-1">
                        <a href="{{ route('login') }}" class="font-bold text-emerald-800 underline">Sign in to your vendor portal account</a> to view your billing statements and lease contract.
                    </div>
                </div>
            @endif

        </div>
    @endif

</div>
@endsection
