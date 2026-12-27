@extends('layouts.app')

@section('title', 'Daily Collection Journal')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Daily Cashier Collection Journal</h2>
            <p class="text-xs text-slate-500 mt-0.5">Municipal Treasury daily audit summary of market fee collections.</p>
        </div>
        <div class="flex items-center gap-2 no-print">
            <a href="{{ route('collector.daily_journal', ['date' => $date, 'export' => 'csv']) }}" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
                <i class="fa-solid fa-file-csv"></i>
                <span>Export CSV</span>
            </a>
            <button onclick="window.print()" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
                <i class="fa-solid fa-print"></i>
                <span>Print Daily Journal</span>
            </button>
        </div>
    </div>

    <!-- Date Filter -->
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <form action="{{ route('collector.daily_journal') }}" method="GET" class="flex items-center gap-3 text-xs">
            <label class="font-bold text-slate-700">Audit Date:</label>
            <input type="date" name="date" value="{{ $date }}" class="px-3 py-1.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
            <button type="submit" class="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold">Filter</button>
        </form>
        <div class="text-xs text-slate-500">
            Journal for: <strong class="text-slate-900">{{ Carbon\Carbon::parse($date)->format('F d, Y (l)') }}</strong>
        </div>
    </div>

    <!-- Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-xs font-semibold text-slate-400">Total Cash Collections</span>
            <div class="text-2xl font-black text-emerald-700 mt-1">₱{{ number_format($totalCash, 2) }}</div>
            <div class="text-[11px] text-slate-500 mt-1">Over-the-counter cash window</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-xs font-semibold text-slate-400">Total Digital Collections</span>
            <div class="text-2xl font-black text-blue-700 mt-1">₱{{ number_format($totalOnline, 2) }}</div>
            <div class="text-[11px] text-slate-500 mt-1">GCash / Maya verified</div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span class="text-xs font-semibold text-slate-400">Total Day Revenue</span>
            <div class="text-2xl font-black text-slate-900 mt-1">₱{{ number_format($grandTotal, 2) }}</div>
            <div class="text-[11px] text-slate-500 mt-1">{{ $payments->count() }} transactions</div>
        </div>
    </div>

    <!-- Printable Journal Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs print:border-none print:shadow-none">
        
        <!-- Printable Header -->
        <div class="print-only text-center p-6 border-b border-slate-200 space-y-1">
            <div class="text-xs uppercase font-semibold">Republic of the Philippines • Province of Pangasinan</div>
            <div class="text-sm uppercase font-black">Municipality of Basista • Office of the Municipal Treasurer</div>
            <div class="text-xs font-bold uppercase text-emerald-800">Daily Report of Collections and Deposits (RCD)</div>
            <div class="text-xs">Date: {{ Carbon\Carbon::parse($date)->format('F d, Y') }}</div>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">OR Number</th>
                        <th class="py-3 px-4">Payor (Stallholder)</th>
                        <th class="py-3 px-4">Stall Code</th>
                        <th class="py-3 px-4">Invoice #</th>
                        <th class="py-3 px-4 text-center">Channel</th>
                        <th class="py-3 px-4 text-right">Amount Collected</th>
                        <th class="py-3 px-4 text-center">Collector</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($payments as $p)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3 px-4 font-mono font-bold text-slate-900">
                                {{ $p->official_receipt_no ?? $p->payment_reference }}
                            </td>
                            <td class="py-3 px-4 font-bold text-slate-800">{{ $p->vendor->name }}</td>
                            <td class="py-3 px-4 font-mono text-emerald-700 font-bold">{{ $p->billing->stall->stall_number }}</td>
                            <td class="py-3 px-4 font-mono text-slate-500">{{ $p->billing->bill_number }}</td>
                            <td class="py-3 px-4 text-center uppercase font-bold text-[10px]">{{ $p->payment_method }}</td>
                            <td class="py-3 px-4 text-right font-black text-emerald-700">₱{{ number_format($p->amount_paid, 2) }}</td>
                            <td class="py-3 px-4 text-center text-slate-500">{{ $p->collector->name ?? 'Treasury' }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-8 text-slate-400">No collections recorded for this date.</td>
                        </tr>
                    @endforelse
                </tbody>
                <tfoot>
                    <tr class="bg-slate-100 font-black border-t-2 border-slate-300">
                        <td colspan="5" class="py-3 px-4 text-right uppercase text-slate-900">Total Day Remittance:</td>
                        <td class="py-3 px-4 text-right text-emerald-700 font-mono text-sm">₱{{ number_format($grandTotal, 2) }}</td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    </div>

</div>
@endsection
