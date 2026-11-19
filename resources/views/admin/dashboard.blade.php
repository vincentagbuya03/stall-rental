@extends('layouts.app')

@section('title', 'Market Administrator Dashboard')

@section('content')
<div class="space-y-6">

    <!-- Top Executive Header Banner -->
    <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
                <span class="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista MEEDO Management System</span>
                <h2 class="text-2xl sm:text-3xl font-black mt-1">Market Operations & Payment Overview</h2>
                <p class="text-xs sm:text-sm text-slate-300 mt-1">
                    Real-time monitoring of stall occupancy, billing collections, and vendor tenancy in Basista, Pangasinan.
                </p>
            </div>
            
            <div class="flex flex-wrap items-center gap-3">
                <form action="{{ route('admin.billings.generate') }}" method="POST" onsubmit="return confirm('Generate monthly billings for all active contracts for {{ $currentMonthStr }}?')">
                    @csrf
                    <button type="submit" class="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
                        <i class="fa-solid fa-file-invoice-dollar"></i>
                        <span>Generate {{ $currentMonthStr }} Billings</span>
                    </button>
                </form>

                <a href="{{ route('admin.stalls.create') }}" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition backdrop-blur-xs flex items-center gap-2">
                    <i class="fa-solid fa-plus"></i>
                    <span>Add New Stall</span>
                </a>
            </div>
        </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <!-- Total Stalls -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Stall Capacity & Occupancy</span>
                <div class="text-2xl font-black text-slate-900 mt-1">{{ $occupiedStalls }} / {{ $totalStalls }}</div>
                <div class="text-[11px] text-emerald-600 font-bold mt-1">
                    {{ $occupancyRate }}% Occupancy Rate
                </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-store"></i>
            </div>
        </div>

        <!-- Available Stalls -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Available for Lease</span>
                <div class="text-2xl font-black text-emerald-600 mt-1">{{ $availableStalls }}</div>
                <div class="text-[11px] text-slate-400 mt-1">
                    {{ $underMaintenanceStalls }} under repair
                </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-circle-check"></i>
            </div>
        </div>

        <!-- Collected This Month -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Collections ({{ Carbon\Carbon::now()->format('M Y') }})</span>
                <div class="text-2xl font-black text-slate-900 mt-1">₱{{ number_format($totalCollectedThisMonth, 2) }}</div>
                <div class="text-[11px] text-blue-600 font-bold mt-1">
                    Verified LGU Receipts
                </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-peso-sign"></i>
            </div>
        </div>

        <!-- Receivables / Overdue -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Outstanding Receivables</span>
                <div class="text-2xl font-black text-rose-600 mt-1">₱{{ number_format($totalReceivables, 2) }}</div>
                <div class="text-[11px] text-rose-500 font-bold mt-1">
                    {{ $overdueCount }} delinquent billings
                </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
        </div>

    </div>

    <!-- Interactive Visual Stall Floor Map Matrix -->
    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
            <div>
                <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
                    <i class="fa-solid fa-border-all text-emerald-600"></i>
                    <span>Interactive Public Market Floor Plan Matrix</span>
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">Click any stall cell to inspect tenant information or edit stall parameters.</p>
            </div>

            <!-- Floor Map Legend -->
            <div class="flex flex-wrap items-center gap-3 text-xs">
                <div class="flex items-center gap-1.5">
                    <span class="w-3.5 h-3.5 rounded-md bg-emerald-500"></span>
                    <span class="text-slate-600 font-medium">Available ({{ $availableStalls }})</span>
                </div>
                <div class="flex items-center gap-1.5">
                    <span class="w-3.5 h-3.5 rounded-md bg-blue-600"></span>
                    <span class="text-slate-600 font-medium">Occupied ({{ $occupiedStalls }})</span>
                </div>
                <div class="flex items-center gap-1.5">
                    <span class="w-3.5 h-3.5 rounded-md bg-amber-500"></span>
                    <span class="text-slate-600 font-medium">Maintenance ({{ $underMaintenanceStalls }})</span>
                </div>
                <div class="flex items-center gap-1.5">
                    <span class="w-3.5 h-3.5 rounded-md bg-purple-500"></span>
                    <span class="text-slate-600 font-medium">Reserved</span>
                </div>
            </div>
        </div>

        <!-- Grid of Stalls -->
        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 pt-2">
            @foreach($allStalls as $st)
                @php
                    $bgColor = match($st->status) {
                        'available' => 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100',
                        'occupied' => 'bg-blue-50 border-blue-300 text-blue-950 hover:bg-blue-100',
                        'under_maintenance' => 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100',
                        'reserved' => 'bg-purple-50 border-purple-300 text-purple-950 hover:bg-purple-100',
                        default => 'bg-slate-50 border-slate-300 text-slate-950',
                    };
                    $dotColor = match($st->status) {
                        'available' => 'bg-emerald-500',
                        'occupied' => 'bg-blue-600',
                        'under_maintenance' => 'bg-amber-500',
                        'reserved' => 'bg-purple-500',
                        default => 'bg-slate-400',
                    };
                @endphp
                <a href="{{ route('admin.stalls.edit', $st->id) }}" 
                   title="Stall #{{ $st->stall_number }} ({{ $st->section->name }}) - ₱{{ number_format($st->monthly_rate, 2) }}"
                   class="p-3 rounded-xl border-2 {{ $bgColor }} transition flex flex-col justify-between group shadow-2xs">
                    <div class="flex items-center justify-between">
                        <span class="text-[10px] font-mono font-bold uppercase opacity-75">{{ $st->section->code }}</span>
                        <span class="w-2 h-2 rounded-full {{ $dotColor }}"></span>
                    </div>
                    <div class="font-black text-sm my-1 tracking-tight">{{ $st->stall_number }}</div>
                    <div class="text-[10px] font-medium opacity-80">₱{{ number_format($st->monthly_rate, 0) }}</div>
                </a>
            @endforeach
        </div>
    </div>

    <!-- Section Breakdown & Delinquency Alerts -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Left 7 Cols: Section Capacity Table -->
        <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <i class="fa-solid fa-layer-group text-emerald-600"></i>
                    <span>Stall Capacity by Market Wing</span>
                </h3>
                <a href="{{ route('admin.sections.index') }}" class="text-xs font-bold text-emerald-700 hover:underline">
                    Manage Sections →
                </a>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                    <thead>
                        <tr class="text-slate-400 uppercase tracking-wider border-b border-slate-100">
                            <th class="py-2.5">Section</th>
                            <th class="py-2.5 text-center">Floor</th>
                            <th class="py-2.5 text-center">Total</th>
                            <th class="py-2.5 text-center">Occupied</th>
                            <th class="py-2.5 text-right">Base Rate</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 font-medium">
                        @foreach($sections as $sec)
                            <tr class="hover:bg-slate-50">
                                <td class="py-2.5 font-bold text-slate-800 flex items-center gap-2">
                                    <span class="w-2.5 h-2.5 rounded-full" style="background-color: {{ $sec->color ?? '#10b981' }}"></span>
                                    <span>{{ $sec->name }}</span>
                                </td>
                                <td class="py-2.5 text-center text-slate-500">{{ $sec->floor }}</td>
                                <td class="py-2.5 text-center font-bold text-slate-800">{{ $sec->stalls_count }}</td>
                                <td class="py-2.5 text-center">
                                    <span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold">
                                        {{ $sec->occupied_count }}
                                    </span>
                                </td>
                                <td class="py-2.5 text-right font-bold text-slate-800">₱{{ number_format($sec->default_monthly_rate, 2) }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Right 5 Cols: Delinquency / Overdue Stalls -->
        <div class="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-triangle-exclamation text-rose-600"></i>
                        <span>Delinquent Overdue Billings</span>
                    </h3>
                    <span class="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                        {{ $overdueCount }} Overdue
                    </span>
                </div>

                <div class="space-y-3">
                    @forelse($delinquentBillings as $del)
                        <div class="p-3 rounded-2xl bg-rose-50/50 border border-rose-200 flex items-center justify-between text-xs">
                            <div>
                                <div class="font-bold text-slate-900">{{ $del->vendor->name }}</div>
                                <div class="text-[11px] text-slate-500">Stall #{{ $del->stall->stall_number }} • {{ $del->billing_month }}</div>
                                <div class="text-[11px] text-rose-700 font-semibold mt-0.5">Due: {{ $del->due_date->format('M d, Y') }}</div>
                            </div>
                            <div class="text-right">
                                <div class="text-sm font-black text-rose-700">₱{{ number_format($del->balance, 2) }}</div>
                                <a href="{{ route('admin.notices.index') }}" class="text-[10px] font-bold text-rose-600 hover:underline">
                                    Issue Notice →
                                </a>
                            </div>
                        </div>
                    @empty
                        <div class="text-center py-8 text-slate-400 text-xs">
                            <i class="fa-solid fa-circle-check text-2xl text-emerald-500 mb-1"></i>
                            <p>No overdue delinquent accounts. All vendors up to date!</p>
                        </div>
                    @endforelse
                </div>
            </div>

            <div class="pt-4 border-t border-slate-100">
                <a href="{{ route('admin.billings.index', ['status' => 'overdue']) }}" class="block text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition">
                    View All Delinquency Records →
                </a>
            </div>
        </div>

    </div>

    <!-- Recent Payments Table -->
    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                <i class="fa-solid fa-receipt text-emerald-600"></i>
                <span>Recent Treasury Payments & Collections</span>
            </h3>
            <a href="{{ route('admin.reports.index') }}" class="text-xs font-bold text-emerald-700 hover:underline">
                View All Financial Logs →
            </a>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="text-slate-400 uppercase tracking-wider border-b border-slate-100">
                        <th class="py-2.5">Official Receipt / Ref</th>
                        <th class="py-2.5">Vendor</th>
                        <th class="py-2.5">Stall</th>
                        <th class="py-2.5 text-center">Payment Method</th>
                        <th class="py-2.5 text-center">Date</th>
                        <th class="py-2.5 text-right">Amount Paid</th>
                        <th class="py-2.5 text-center">Receipt</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($recentPayments as $p)
                        <tr class="hover:bg-slate-50">
                            <td class="py-2.5 font-mono font-bold text-slate-800">
                                {{ $p->official_receipt_no ?? $p->payment_reference }}
                            </td>
                            <td class="py-2.5 text-slate-800 font-bold">{{ $p->vendor->name }}</td>
                            <td class="py-2.5 text-slate-600 font-mono">{{ $p->billing->stall->stall_number }}</td>
                            <td class="py-2.5 text-center">
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                                    {{ $p->payment_method }}
                                </span>
                            </td>
                            <td class="py-2.5 text-center text-slate-500">{{ $p->payment_date->format('M d, Y') }}</td>
                            <td class="py-2.5 text-right font-extrabold text-emerald-700">₱{{ number_format($p->amount_paid, 2) }}</td>
                            <td class="py-2.5 text-center">
                                <a href="{{ route('receipt.view', $p->id) }}" target="_blank" class="text-slate-500 hover:text-emerald-700 font-semibold">
                                    <i class="fa-solid fa-print"></i>
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-6 text-slate-400">No payment logs recorded yet.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

</div>
@endsection
