@extends('layouts.app')

@section('title', 'Billing & Rent Monitoring')

@section('content')
<div class="space-y-6">

    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Billing Statements & Rental Monitoring</h2>
            <p class="text-xs text-slate-500 mt-0.5">Track vendor rental billings, surcharge penalties, and outstanding account balances.</p>
        </div>
        <div class="flex items-center gap-2">
            <form action="{{ route('admin.billings.generate') }}" method="POST" onsubmit="return confirm('Generate monthly billings for active contracts?')">
                @csrf
                <button type="submit" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                    <span>Batch Generate Billings</span>
                </button>
            </form>
        </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <form action="{{ route('admin.billings.index') }}" method="GET" class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
            <div>
                <label class="block font-semibold text-slate-700 mb-1">Billing Month</label>
                <select name="month" class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value="">All Billing Periods</option>
                    @foreach($billingMonths as $m)
                        <option value="{{ $m }}" {{ $month == $m ? 'selected' : '' }}>{{ $m }}</option>
                    @endforeach
                </select>
            </div>

            <div>
                <label class="block font-semibold text-slate-700 mb-1">Payment Status</label>
                <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value="">All Statuses</option>
                    <option value="paid" {{ $status == 'paid' ? 'selected' : '' }}>Paid</option>
                    <option value="partially_paid" {{ $status == 'partially_paid' ? 'selected' : '' }}>Partially Paid</option>
                    <option value="unpaid" {{ $status == 'unpaid' ? 'selected' : '' }}>Unpaid</option>
                    <option value="overdue" {{ $status == 'overdue' ? 'selected' : '' }}>Overdue</option>
                </select>
            </div>

            <div class="flex gap-2">
                <button type="submit" class="flex-1 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition">
                    Filter Invoices
                </button>
                <a href="{{ route('admin.billings.index') }}" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold text-center">
                    Reset
                </a>
            </div>
        </form>
    </div>

    <!-- Billings Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Invoice #</th>
                        <th class="py-3 px-4">Billing Month</th>
                        <th class="py-3 px-4">Stallholder (Vendor)</th>
                        <th class="py-3 px-4">Stall Code</th>
                        <th class="py-3 px-4 text-center">Due Date</th>
                        <th class="py-3 px-4 text-right">Total Billed</th>
                        <th class="py-3 px-4 text-right">Balance Due</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($billings as $b)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $b->bill_number }}
                            </td>
                            <td class="py-3.5 px-4 font-bold text-slate-800">
                                {{ $b->billing_month }}
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-slate-800">{{ $b->vendor->name }}</div>
                                <div class="text-[10px] text-slate-400">{{ $b->vendor->business_name }}</div>
                            </td>
                            <td class="py-3.5 px-4 font-mono font-bold text-emerald-700">
                                {{ $b->stall->stall_number }}
                            </td>
                            <td class="py-3.5 px-4 text-center text-slate-600">
                                {{ $b->due_date->format('M d, Y') }}
                            </td>
                            <td class="py-3.5 px-4 text-right font-bold text-slate-800">
                                ₱{{ number_format($b->total_amount, 2) }}
                            </td>
                            <td class="py-3.5 px-4 text-right font-black {{ $b->balance > 0 ? 'text-rose-600' : 'text-slate-400' }}">
                                ₱{{ number_format($b->balance, 2) }}
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border {{ $b->status_badge }}">
                                    {{ ucfirst(str_replace('_', ' ', $b->status)) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <div class="flex items-center justify-center gap-1.5">
                                    <a href="{{ route('admin.billings.show', $b->id) }}" class="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-slate-100" title="View Statement of Account">
                                        <i class="fa-solid fa-file-invoice"></i>
                                    </a>
                                    @if($b->status === 'unpaid' || $b->status === 'overdue')
                                        <form action="{{ route('admin.billings.penalty', $b->id) }}" method="POST" onsubmit="return confirm('Apply ₱200 late surcharge penalty?')">
                                            @csrf
                                            <button type="submit" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100" title="Apply Late Surcharge (₱200)">
                                                <i class="fa-solid fa-circle-exclamation"></i>
                                            </button>
                                        </form>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="9" class="text-center py-8 text-slate-400">No billings found.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $billings->links() }}
        </div>
    </div>

</div>
@endsection
