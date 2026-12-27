@extends('layouts.app')

@section('title', 'My Assigned Stalls')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">My Leased Market Stalls</h2>
            <p class="text-xs text-slate-500 mt-0.5">Commercial stalls assigned to {{ auth()->user()->name }} under Basista Public Market lease.</p>
        </div>
        <div class="flex items-center gap-2">
            <a href="{{ route('vendor.billings') }}" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm">
                View Stall Billings (SOA)
            </a>
        </div>
    </div>

    <!-- Stalls Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @forelse($stalls as $stall)
            <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {{ $stall->section->code }} Section
                        </span>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            Leased & Occupied
                        </span>
                    </div>

                    <h3 class="text-2xl font-black text-slate-900">Stall #{{ $stall->stall_number }}</h3>
                    <div class="text-xs text-slate-500 font-semibold mt-0.5">{{ $stall->section->name }} • {{ $stall->section->floor }}</div>

                    <!-- Specs Box -->
                    <div class="bg-slate-50 rounded-2xl p-4 my-4 space-y-2 text-xs border border-slate-100">
                        <div class="flex justify-between">
                            <span class="text-slate-400">Floor Dimension Area:</span>
                            <span class="font-bold text-slate-800">{{ $stall->size_sqm }} sq. meters</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-400">Agreed Monthly Rental:</span>
                            <span class="font-extrabold text-emerald-700">₱{{ number_format($stall->monthly_rate, 2) }}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-400">Location Notes:</span>
                            <span class="text-slate-700">{{ $stall->location_notes ?? 'Standard Corridor' }}</span>
                        </div>
                        @if($stall->activeContract)
                            <div class="pt-2 border-t border-slate-200 flex justify-between">
                                <span class="text-slate-400">Lease Contract:</span>
                                <span class="font-mono font-bold text-slate-900">{{ $stall->activeContract->contract_number }}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-slate-400">Lease Term:</span>
                                <span class="font-semibold text-slate-700">
                                    {{ $stall->activeContract->start_date->format('M d, Y') }} to {{ $stall->activeContract->end_date->format('M d, Y') }}
                                </span>
                            </div>
                            @if($stall->activeContract->renewal_status === 'requested')
                                <div class="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                                    <i class="fa-solid fa-clock mr-1"></i>
                                    Lease renewal request pending MEEDO review.
                                </div>
                            @elseif($stall->activeContract->is_expiring_soon)
                                <div class="mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-semibold">
                                    <i class="fa-solid fa-triangle-exclamation mr-1"></i>
                                    Contract expiring soon ({{ max(0, (int) $stall->activeContract->days_until_expiry) }} day(s) left).
                                </div>
                            @endif
                        @endif
                    </div>
                </div>

                <div class="space-y-2 pt-2">
                    <div class="grid grid-cols-2 gap-2">
                        <a href="{{ route('vendor.billings') }}" class="py-2.5 px-3 text-center rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold">
                            Billing Ledger
                        </a>
                        <a href="{{ route('vendor.maintenance') }}" class="py-2.5 px-3 text-center rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                            Report Issue
                        </a>
                    </div>
                    @if($stall->activeContract && $stall->activeContract->renewal_status !== 'requested')
                        <form action="{{ route('vendor.contracts.renew', $stall->activeContract->id) }}" method="POST">
                            @csrf
                            <button type="submit" class="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-arrows-rotate"></i>
                                <span>Request Lease Renewal</span>
                            </button>
                        </form>
                    @endif
                </div>
            </div>
        @empty
            <div class="col-span-full bg-white rounded-3xl border border-slate-200 p-12 text-center">
                <i class="fa-solid fa-store-slash text-3xl text-slate-300 mb-2"></i>
                <h3 class="text-base font-bold text-slate-800">No stalls assigned yet</h3>
                <p class="text-xs text-slate-500 mt-1">If you recently submitted a rental application, please check the status tracker or await MEEDO approval.</p>
                <div class="mt-4">
                    <a href="{{ route('public.apply') }}" class="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs inline-block">
                        Submit Rental Application
                    </a>
                </div>
            </div>
        @endforelse
    </div>

</div>
@endsection
