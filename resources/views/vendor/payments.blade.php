@extends('layouts.app')

@section('title', 'Payment History & Receipts')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Payment History & Official Receipts</h2>
            <p class="text-xs text-slate-500 mt-0.5">Record of all rental fees and utility payments remitted to the Municipal Treasury.</p>
        </div>
        <a href="{{ route('vendor.billings') }}" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm">
            View Current Billings
        </a>
    </div>

    <!-- Payments Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Official Receipt / Ref</th>
                        <th class="py-3 px-4">Payment Date</th>
                        <th class="py-3 px-4">Invoice Period</th>
                        <th class="py-3 px-4">Stall Code</th>
                        <th class="py-3 px-4 text-center">Channel</th>
                        <th class="py-3 px-4 text-right">Amount Paid</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Official Receipt</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($payments as $p)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $p->official_receipt_no ?? $p->payment_reference }}
                            </td>
                            <td class="py-3.5 px-4 text-slate-600">
                                {{ $p->payment_date->format('M d, Y') }}
                            </td>
                            <td class="py-3.5 px-4 font-semibold text-slate-800">
                                {{ $p->billing->billing_month }}
                            </td>
                            <td class="py-3.5 px-4 font-mono text-emerald-700 font-bold">
                                Stall #{{ $p->billing->stall->stall_number }}
                            </td>
                            <td class="py-3.5 px-4 text-center uppercase font-bold text-[10px]">
                                {{ $p->payment_method }}
                            </td>
                            <td class="py-3.5 px-4 text-right font-black text-emerald-700">
                                ₱{{ number_format($p->amount_paid, 2) }}
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border {{ $p->status_badge }}">
                                    {{ ucfirst(str_replace('_', ' ', $p->status)) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                @if($p->status === 'verified')
                                    <a href="{{ route('receipt.view', $p->id) }}" target="_blank" class="p-1.5 px-3 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1.5 shadow-2xs">
                                        <i class="fa-solid fa-print"></i>
                                        <span>View OR</span>
                                    </a>
                                @else
                                    <span class="text-slate-400 italic">Pending Clearing</span>
                                @endif
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" class="text-center py-8 text-slate-400">No payment logs found.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $payments->links() }}
        </div>
    </div>

</div>
@endsection
