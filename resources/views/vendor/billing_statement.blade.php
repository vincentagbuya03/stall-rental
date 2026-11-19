@extends('layouts.app')

@section('title', 'Statement of Account ' . $billing->bill_number)

@section('content')
<div class="space-y-6">

    <div class="no-print flex items-center justify-between">
        <a href="{{ route('vendor.billings') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Invoices</span>
        </a>
        <div class="flex items-center gap-2">
            <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
                <i class="fa-solid fa-print"></i>
                <span>Print Statement (SOA)</span>
            </button>
            @if($billing->status !== 'paid')
                <a href="{{ route('vendor.payment.form', $billing->id) }}" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
                    <i class="fa-solid fa-receipt"></i>
                    <span>Pay Online</span>
                </a>
            @endif
        </div>
    </div>

    <!-- Official Statement of Account (SOA) View -->
    <div class="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm max-w-3xl mx-auto print:border-none print:shadow-none print:p-0">
        
        <!-- Header -->
        <div class="text-center pb-6 border-b-2 border-slate-900 space-y-1">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-600">Republic of the Philippines</div>
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-600">Province of Pangasinan • Municipality of Basista</div>
            <div class="text-base font-black uppercase text-slate-900">Office of the Municipal Treasurer</div>
            <div class="text-xs font-bold text-emerald-800 uppercase tracking-widest mt-1">Basista Public Market Administration</div>
            <div class="text-xs text-slate-500">Statement of Account (SOA)</div>
        </div>

        <!-- Meta Grid -->
        <div class="grid grid-cols-2 gap-6 my-6 text-xs">
            <div class="space-y-1.5">
                <span class="text-slate-400 font-semibold uppercase text-[10px]">Stallholder (Tenant):</span>
                <div class="text-sm font-black text-slate-900">{{ $billing->vendor->name }}</div>
                <div class="font-semibold text-slate-700">{{ $billing->vendor->business_name }}</div>
                <div class="text-slate-500">{{ $billing->vendor->address }}</div>
                <div class="text-slate-500">{{ $billing->vendor->phone }}</div>
            </div>

            <div class="space-y-1.5 text-right">
                <span class="text-slate-400 font-semibold uppercase text-[10px]">Statement Details:</span>
                <div class="text-sm font-mono font-black text-slate-900">SOA #: {{ $billing->bill_number }}</div>
                <div class="font-bold text-emerald-800">Billing Period: {{ $billing->billing_month }}</div>
                <div class="text-slate-700">Stall Assigned: <strong>{{ $billing->stall->stall_number }}</strong> ({{ $billing->stall->section->name }})</div>
                <div class="text-rose-600 font-bold">Due Date: {{ $billing->due_date->format('F d, Y') }}</div>
            </div>
        </div>

        <!-- Line Items Table -->
        <div class="my-6 border border-slate-200 rounded-2xl overflow-hidden">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-bold">
                        <th class="py-3 px-4">Item Description</th>
                        <th class="py-3 px-4 text-center">Unit / Basis</th>
                        <th class="py-3 px-4 text-right">Amount (PHP)</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    <tr>
                        <td class="py-3 px-4">
                            <div class="font-bold text-slate-900">Monthly Public Market Stall Rental</div>
                            <div class="text-[10px] text-slate-400">Fixed rate per Lease Contract No. {{ $billing->contract->contract_number ?? 'N/A' }}</div>
                        </td>
                        <td class="py-3 px-4 text-center text-slate-500">1 Month</td>
                        <td class="py-3 px-4 text-right font-bold text-slate-800">₱{{ number_format($billing->rental_fee, 2) }}</td>
                    </tr>
                    @if($billing->electricity_fee > 0)
                        <tr>
                            <td class="py-3 px-4 text-slate-800">Electricity & Utility Submeter Charge</td>
                            <td class="py-3 px-4 text-center text-slate-500">Submeter</td>
                            <td class="py-3 px-4 text-right font-bold text-slate-800">₱{{ number_format($billing->electricity_fee, 2) }}</td>
                        </tr>
                    @endif
                    @if($billing->water_fee > 0)
                        <tr>
                            <td class="py-3 px-4 text-slate-800">Common Water / Wash Facility Fee</td>
                            <td class="py-3 px-4 text-center text-slate-500">Monthly</td>
                            <td class="py-3 px-4 text-right font-bold text-slate-800">₱{{ number_format($billing->water_fee, 2) }}</td>
                        </tr>
                    @endif
                    <tr>
                        <td class="py-3 px-4 text-slate-800">Sanitation, Solid Waste & Maintenance Fee</td>
                        <td class="py-3 px-4 text-center text-slate-500">Standard</td>
                        <td class="py-3 px-4 text-right font-bold text-slate-800">₱{{ number_format($billing->maintenance_fee, 2) }}</td>
                    </tr>
                    @if($billing->penalty_fee > 0)
                        <tr class="bg-rose-50/50">
                            <td class="py-3 px-4 text-rose-700 font-bold">
                                <div>Late Surcharge / Statutory Penalty</div>
                                <div class="text-[10px] text-rose-500 font-normal">Pursuant to Section 14, Municipal Market Ordinance</div>
                            </td>
                            <td class="py-3 px-4 text-center text-rose-600 font-bold">Late</td>
                            <td class="py-3 px-4 text-right font-bold text-rose-700">₱{{ number_format($billing->penalty_fee, 2) }}</td>
                        </tr>
                    @endif
                </tbody>
                <tfoot>
                    <tr class="bg-slate-50 font-bold border-t border-slate-200">
                        <td colspan="2" class="py-3 px-4 text-right text-slate-700 uppercase">Gross Assessment:</td>
                        <td class="py-3 px-4 text-right font-bold text-slate-900">₱{{ number_format($billing->total_amount, 2) }}</td>
                    </tr>
                    <tr class="bg-slate-50 font-bold">
                        <td colspan="2" class="py-2 px-4 text-right text-emerald-700 uppercase">Less: Payments Credited:</td>
                        <td class="py-2 px-4 text-right font-bold text-emerald-700">- ₱{{ number_format($billing->paid_amount, 2) }}</td>
                    </tr>
                    <tr class="bg-slate-100 font-black border-t-2 border-slate-300 text-sm">
                        <td colspan="2" class="py-3 px-4 text-right text-slate-900 uppercase">Total Net Balance Due:</td>
                        <td class="py-3 px-4 text-right text-rose-600">₱{{ number_format($billing->balance, 2) }}</td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <!-- Payments Credited History -->
        @if($billing->payments->count() > 0)
            <div class="my-6">
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Payments Received:</h4>
                <div class="border border-slate-200 rounded-xl overflow-hidden text-xs">
                    <table class="w-full text-left">
                        <thead class="bg-slate-50 text-slate-400 font-semibold border-b border-slate-200">
                            <tr>
                                <th class="p-2">Official Receipt #</th>
                                <th class="p-2">Date Paid</th>
                                <th class="p-2 text-center">Method</th>
                                <th class="p-2 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 font-medium">
                            @foreach($billing->payments as $pay)
                                <tr>
                                    <td class="p-2 font-mono font-bold">{{ $pay->official_receipt_no ?? $pay->payment_reference }}</td>
                                    <td class="p-2 text-slate-500">{{ $pay->payment_date->format('M d, Y') }}</td>
                                    <td class="p-2 text-center uppercase">{{ $pay->payment_method }}</td>
                                    <td class="p-2 text-right font-bold text-emerald-700">₱{{ number_format($pay->amount_paid, 2) }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        @endif

        <!-- Footer Signatures -->
        <div class="mt-12 pt-6 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs">
            <div>
                <span class="text-slate-400">Assessed by:</span>
                <div class="border-t border-slate-800 pt-1 mt-8 font-bold text-slate-900">
                    MARKET REVENUE COLLECTOR
                    <div class="text-[10px] text-slate-500 font-normal">Municipal Treasury Office</div>
                </div>
            </div>

            <div class="text-right">
                <span class="text-slate-400">Certified Correct:</span>
                <div class="border-t border-slate-800 pt-1 mt-8 font-bold text-slate-900">
                    MUNICIPAL TREASURER
                    <div class="text-[10px] text-slate-500 font-normal">Municipality of Basista, Pangasinan</div>
                </div>
            </div>
        </div>

    </div>

</div>
@endsection
