@extends('layouts.app')

@section('title', 'Lease Contracts')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Market Stall Lease Agreements</h2>
            <p class="text-xs text-slate-500 mt-0.5">Municipal tenancy contracts executed between LGU Basista and stallholder vendors.</p>
        </div>
        <div class="flex items-center gap-2">
            <span class="text-xs text-slate-500">Total Active Contracts: <strong class="text-slate-900 font-bold">{{ $contracts->total() }}</strong></span>
        </div>
    </div>

    <!-- Contracts Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Contract Number</th>
                        <th class="py-3 px-4">Stallholder (Vendor)</th>
                        <th class="py-3 px-4">Stall Code & Wing</th>
                        <th class="py-3 px-4 text-center">Tenure Period</th>
                        <th class="py-3 px-4 text-right">Monthly Rent</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Official Agreement</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($contracts as $c)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $c->contract_number }}
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-slate-800">{{ $c->vendor->name }}</div>
                                <div class="text-[10px] text-slate-400">{{ $c->vendor->business_name }}</div>
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-mono font-bold text-emerald-700">Stall #{{ $c->stall->stall_number }}</div>
                                <div class="text-[10px] text-slate-400">{{ $c->stall->section->name }}</div>
                            </td>
                            <td class="py-3.5 px-4 text-center text-slate-600">
                                <div>{{ $c->start_date->format('M d, Y') }}</div>
                                <div class="text-[10px] text-slate-400">to {{ $c->end_date->format('M d, Y') }}</div>
                            </td>
                            <td class="py-3.5 px-4 text-right font-extrabold text-emerald-700">
                                ₱{{ number_format($c->monthly_rental, 2) }}
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold {{ $c->status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300' }}">
                                    {{ strtoupper($c->status) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <a href="{{ route('admin.contracts.show', $c->id) }}" class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1.5 transition shadow-2xs">
                                    <i class="fa-solid fa-file-contract"></i>
                                    <span>View Contract</span>
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-8 text-slate-400">No lease contracts on record.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $contracts->links() }}
        </div>
    </div>

</div>
@endsection
