@extends('layouts.app')

@section('title', 'My Billing Statements')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Statements of Account (SOA)</h2>
            <p class="text-xs text-slate-500 mt-0.5">Review monthly municipal rental dues, electricity, sanitation fees, and penalties.</p>
        </div>
        <div class="flex items-center gap-3">
            <span class="text-xs text-slate-500">Total Outstanding Balance:</span>
            <span class="text-lg font-black text-rose-600 font-mono">₱{{ number_format($totalOutstanding, 2) }}</span>
        </div>
    </div>

    <!-- Billings Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">SOA Invoice #</th>
                        <th class="py-3 px-4">Billing Month</th>
                        <th class="py-3 px-4">Stall Code</th>
                        <th class="py-3 px-4 text-center">Due Date</th>
                        <th class="py-3 px-4 text-right">Assessment</th>
                        <th class="py-3 px-4 text-right">Paid Amount</th>
                        <th class="py-3 px-4 text-right">Balance Due</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($billings as $b)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">{{ $b->bill_number }}</td>
                            <td class="py-3.5 px-4 font-bold text-slate-800">{{ $b->billing_month }}</td>
                            <td class="py-3.5 px-4 font-mono text-emerald-700 font-bold">Stall #{{ $b->stall->stall_number }}</td>
                            <td class="py-3.5 px-4 text-center text-slate-600">{{ $b->due_date->format('M d, Y') }}</td>
                            <td class="py-3.5 px-4 text-right font-bold text-slate-800">₱{{ number_format($b->total_amount, 2) }}</td>
                            <td class="py-3.5 px-4 text-right font-bold text-emerald-700">₱{{ number_format($b->paid_amount, 2) }}</td>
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
                                    <a href="{{ route('vendor.billing.statement', $b->id) }}" class="p-1 px-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold" title="View SOA">
                                        SOA
                                    </a>
                                    @if($b->status !== 'paid')
                                        <a href="{{ route('vendor.payment.form', $b->id) }}" class="p-1 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-2xs">
                                            Pay Online
                                        </a>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="9" class="text-center py-8 text-slate-400">No billing statements issued yet.</td>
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
