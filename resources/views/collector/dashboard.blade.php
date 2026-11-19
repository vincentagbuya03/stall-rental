@extends('layouts.app')

@section('title', 'Municipal Treasury Cashier Terminal')

@section('content')
<div class="space-y-6">

    <!-- Header Banner -->
    <div class="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
                <span class="text-xs font-bold text-blue-400 uppercase tracking-widest">Office of the Municipal Treasurer • Basista</span>
                <h2 class="text-2xl sm:text-3xl font-black mt-1">Market Fee Collection & Cashier Terminal</h2>
                <p class="text-xs sm:text-sm text-slate-300 mt-1">
                    Record in-person cash payments, verify electronic transfers (GCash/Maya), and issue official government receipts.
                </p>
            </div>
            
            <div class="flex flex-wrap items-center gap-3">
                <a href="{{ route('collector.payment.record') }}" class="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition shadow-md flex items-center gap-2">
                    <i class="fa-solid fa-cash-register"></i>
                    <span>Record In-Person Cash Payment</span>
                </a>
                <a href="{{ route('collector.verifications') }}" class="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition backdrop-blur-xs flex items-center gap-2">
                    <i class="fa-solid fa-mobile-screen-button"></i>
                    <span>Verify Online Payments ({{ $pendingOnlinePaymentsCount }})</span>
                </a>
            </div>
        </div>
    </div>

    <!-- Quick Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Collected Today</span>
                <div class="text-2xl font-black text-emerald-700 mt-1">₱{{ number_format($collectedToday, 2) }}</div>
                <div class="text-[11px] text-slate-400 mt-1">{{ Carbon\Carbon::today()->format('l, M d, Y') }}</div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-calendar-day"></i>
            </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Month-to-Date Collections</span>
                <div class="text-2xl font-black text-blue-700 mt-1">₱{{ number_format($collectedThisMonth, 2) }}</div>
                <div class="text-[11px] text-slate-400 mt-1">{{ Carbon\Carbon::now()->format('F Y') }} Total</div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-sack-dollar"></i>
            </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Awaiting Online Verification</span>
                <div class="text-2xl font-black text-amber-600 mt-1">{{ $pendingOnlinePaymentsCount }}</div>
                <div class="text-[11px] text-amber-500 font-semibold mt-1">GCash / Maya transfers</div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-clock-rotate-left"></i>
            </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Overdue Delinquent Billings</span>
                <div class="text-2xl font-black text-rose-600 mt-1">{{ $overdueBillingsCount }}</div>
                <div class="text-[11px] text-rose-500 font-semibold mt-1">Past statutory due date</div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
        </div>

    </div>

    <!-- Two Columns: Pending Verifications & Today's Cash Journal -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Left 6: Online Payments Awaiting Verification -->
        <div class="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-mobile-screen-button text-amber-600"></i>
                        <span>Online Payments Awaiting Verification</span>
                    </h3>
                    <a href="{{ route('collector.verifications') }}" class="text-xs font-bold text-emerald-700 hover:underline">
                        View All ({{ $pendingOnlinePaymentsCount }}) →
                    </a>
                </div>

                <div class="space-y-3">
                    @forelse($pendingPayments as $p)
                        <div class="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-between text-xs">
                            <div>
                                <div class="font-bold text-slate-900">{{ $p->vendor->name }}</div>
                                <div class="text-[11px] text-slate-500">Stall #{{ $p->billing->stall->stall_number }} • Ref: <span class="font-mono font-bold">{{ $p->transaction_reference }}</span></div>
                                <div class="text-[10px] uppercase font-bold text-amber-800 mt-0.5">{{ $p->payment_method }} • {{ $p->created_at->diffForHumans() }}</div>
                            </div>
                            <div class="text-right">
                                <div class="text-sm font-black text-emerald-700">₱{{ number_format($p->amount_paid, 2) }}</div>
                                <a href="{{ route('collector.verifications') }}" class="inline-block mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] shadow-2xs">
                                    Verify OR #
                                </a>
                            </div>
                        </div>
                    @empty
                        <div class="text-center py-8 text-slate-400 text-xs">
                            <i class="fa-solid fa-circle-check text-2xl text-emerald-500 mb-1"></i>
                            <p>No pending online submissions at this moment.</p>
                        </div>
                    @endforelse
                </div>
            </div>

            <div class="pt-4 border-t border-slate-100">
                <a href="{{ route('collector.verifications') }}" class="block text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition">
                    Open Online Verifications Queue →
                </a>
            </div>
        </div>

        <!-- Right 6: Today's Collection Log -->
        <div class="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-receipt text-blue-600"></i>
                        <span>Today's Verified Receipts</span>
                    </h3>
                    <a href="{{ route('collector.daily_journal') }}" class="text-xs font-bold text-blue-700 hover:underline">
                        Daily Journal →
                    </a>
                </div>

                <div class="space-y-3">
                    @forelse($todayPayments as $tp)
                        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                            <div>
                                <div class="font-mono font-bold text-slate-900">{{ $tp->official_receipt_no ?? $tp->payment_reference }}</div>
                                <div class="text-[11px] text-slate-600 font-semibold">{{ $tp->vendor->name }} (Stall #{{ $tp->billing->stall->stall_number }})</div>
                                <div class="text-[10px] text-slate-400 uppercase font-bold">{{ $tp->payment_method }}</div>
                            </div>
                            <div class="text-right">
                                <div class="text-sm font-black text-emerald-700">₱{{ number_format($tp->amount_paid, 2) }}</div>
                                <a href="{{ route('collector.receipt', $tp->id) }}" target="_blank" class="text-[11px] font-bold text-slate-600 hover:text-emerald-700">
                                    <i class="fa-solid fa-print"></i> Print OR
                                </a>
                            </div>
                        </div>
                    @empty
                        <div class="text-center py-8 text-slate-400 text-xs">
                            <i class="fa-solid fa-cash-register text-2xl text-slate-300 mb-1"></i>
                            <p>No collections recorded today yet.</p>
                        </div>
                    @endforelse
                </div>
            </div>

            <div class="pt-4 border-t border-slate-100">
                <a href="{{ route('collector.payment.record') }}" class="block text-center py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs">
                    + Collect New Payment Now
                </a>
            </div>
        </div>

    </div>

</div>
@endsection
