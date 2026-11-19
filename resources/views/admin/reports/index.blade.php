@extends('layouts.app')

@section('title', 'Financial Reports & Analytics')

@section('content')
<div class="space-y-6">

    <!-- Header & Export Action -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Market Financial Analytics & Collection Reports</h2>
            <p class="text-xs text-slate-500 mt-0.5">Municipal Treasury revenues, payment channels, and accounts receivable aging.</p>
        </div>
        <div class="flex items-center gap-2">
            <a href="{{ route('admin.reports.index', ['month' => $month, 'export' => 'csv']) }}" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
                <i class="fa-solid fa-file-csv text-sm"></i>
                <span>Export Collections to CSV</span>
            </a>
            <button onclick="window.print()" class="px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold">
                <i class="fa-solid fa-print"></i>
            </button>
        </div>
    </div>

    <!-- Month Filter -->
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <form action="{{ route('admin.reports.index') }}" method="GET" class="flex items-center gap-3 text-xs">
            <label class="font-bold text-slate-700">Filter Month:</label>
            <input type="month" name="month" value="{{ $month }}" class="px-3 py-1.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
            <button type="submit" class="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold">Update Report</button>
        </form>
        <div class="text-xs text-slate-500">
            Reporting Period: <strong class="text-slate-900">{{ Carbon\Carbon::parse($month)->format('F Y') }}</strong>
        </div>
    </div>

    <!-- Summary Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-xs font-semibold text-slate-400">Total Collections Verified</span>
            <div class="text-2xl font-black text-emerald-700 mt-1">₱{{ number_format($totalCollections, 2) }}</div>
            <div class="text-[11px] text-slate-500 mt-1">For {{ Carbon\Carbon::parse($month)->format('F Y') }}</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-xs font-semibold text-slate-400">Transactions Recorded</span>
            <div class="text-2xl font-black text-slate-900 mt-1">{{ $allPayments->count() }} Payments</div>
            <div class="text-[11px] text-slate-500 mt-1">Official Receipts Issued</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-xs font-semibold text-slate-400">Overdue Delinquencies</span>
            <div class="text-2xl font-black text-rose-600 mt-1">{{ $delinquentVendors->count() }} Accounts</div>
            <div class="text-[11px] text-rose-500 mt-1">Subject to surcharge</div>
        </div>
    </div>

    <!-- Charts & Revenue by Section -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Left 7 Cols: Revenue by Market Section -->
        <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <h3 class="font-bold text-sm text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                <span>Collection Assessment by Market Section</span>
            </h3>

            <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                    <thead>
                        <tr class="text-slate-400 uppercase tracking-wider border-b border-slate-100">
                            <th class="py-2.5">Section</th>
                            <th class="py-2.5 text-center">Stalls</th>
                            <th class="py-2.5 text-right">Total Billed</th>
                            <th class="py-2.5 text-right">Collected</th>
                            <th class="py-2.5 text-right">Receivable</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 font-medium">
                        @foreach($sectionsRevenue as $sec)
                            <tr class="hover:bg-slate-50">
                                <td class="py-2.5 font-bold text-slate-800">{{ $sec['name'] }}</td>
                                <td class="py-2.5 text-center text-slate-500">{{ $sec['stalls_count'] }}</td>
                                <td class="py-2.5 text-right font-bold text-slate-800">₱{{ number_format($sec['billed'], 2) }}</td>
                                <td class="py-2.5 text-right font-bold text-emerald-700">₱{{ number_format($sec['paid'], 2) }}</td>
                                <td class="py-2.5 text-right font-bold {{ $sec['balance'] > 0 ? 'text-rose-600' : 'text-slate-400' }}">
                                    ₱{{ number_format($sec['balance'], 2) }}
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Right 5 Cols: Payment Methods Breakdown -->
        <div class="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <h3 class="font-bold text-sm text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                <i class="fa-solid fa-wallet text-emerald-600"></i>
                <span>Collections by Payment Channel</span>
            </h3>

            <div class="space-y-4 pt-2">
                @foreach($paymentsByMethod as $meth)
                    <div>
                        <div class="flex justify-between text-xs font-bold mb-1">
                            <span class="uppercase text-slate-800">{{ $meth->payment_method }} ({{ $meth->count }} payments)</span>
                            <span class="text-emerald-700">₱{{ number_format($meth->total, 2) }}</span>
                        </div>
                        @php
                            $pct = $totalCollections > 0 ? round(($meth->total / $totalCollections) * 100, 1) : 0;
                        @endphp
                        <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                            <div class="bg-emerald-600 h-2.5 rounded-full" style="width: {{ $pct }}%"></div>
                        </div>
                    </div>
                @endforeach

                @if($paymentsByMethod->isEmpty())
                    <div class="text-center py-6 text-slate-400 text-xs">
                        No payments recorded for this month.
                    </div>
                @endif
            </div>
        </div>

    </div>

    <!-- Full Collections Journal Table -->
    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <h3 class="font-bold text-sm text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
            <i class="fa-solid fa-list-check text-emerald-600"></i>
            <span>Verified Collections Journal ({{ Carbon\Carbon::parse($month)->format('F Y') }})</span>
        </h3>

        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-2.5 px-3">OR Number</th>
                        <th class="py-2.5 px-3">Date</th>
                        <th class="py-2.5 px-3">Stallholder (Vendor)</th>
                        <th class="py-2.5 px-3">Stall #</th>
                        <th class="py-2.5 px-3 text-center">Channel</th>
                        <th class="py-2.5 px-3 text-right">Amount Paid</th>
                        <th class="py-2.5 px-3 text-center">Collector</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($allPayments as $p)
                        <tr class="hover:bg-slate-50">
                            <td class="py-2.5 px-3 font-mono font-bold text-slate-900">
                                {{ $p->official_receipt_no ?? $p->payment_reference }}
                            </td>
                            <td class="py-2.5 px-3 text-slate-500">{{ $p->payment_date->format('M d, Y') }}</td>
                            <td class="py-2.5 px-3 font-bold text-slate-800">{{ $p->vendor->name }}</td>
                            <td class="py-2.5 px-3 font-mono text-emerald-700 font-bold">{{ $p->billing->stall->stall_number }}</td>
                            <td class="py-2.5 px-3 text-center uppercase text-[10px] font-bold">{{ $p->payment_method }}</td>
                            <td class="py-2.5 px-3 text-right font-black text-emerald-700">₱{{ number_format($p->amount_paid, 2) }}</td>
                            <td class="py-2.5 px-3 text-center text-slate-500">{{ $p->collector->name ?? 'Treasury' }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-6 text-slate-400">No payment logs for this month.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

</div>
@endsection
