@extends('layouts.app')

@section('title', 'Official Receipt ' . ($payment->official_receipt_no ?? $payment->payment_reference))

@section('content')
<div class="space-y-6">

    <!-- Action Bar (No Print) -->
    <div class="no-print flex items-center justify-between">
        <a href="javascript:history.back()" class="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back</span>
        </a>
        <div class="flex items-center gap-2">
            <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
                <i class="fa-solid fa-print"></i>
                <span>Print Official Receipt</span>
            </button>
        </div>
    </div>

    <!-- Official Government Receipt (Accountable Form No. 51) -->
    <div class="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm max-w-xl mx-auto print:border-none print:shadow-none print:p-0">
        
        <!-- Top Official Banner -->
        <div class="border-2 border-slate-900 p-6 space-y-4">
            
            <div class="flex items-start justify-between border-b-2 border-slate-900 pb-4">
                <div>
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Accountable Form No. 51</div>
                    <div class="text-[10px] font-bold uppercase text-slate-500">Revised January 1992</div>
                    <div class="text-xs font-black uppercase text-slate-900 mt-1">OFFICIAL RECEIPT</div>
                    <div class="text-[11px] font-bold text-emerald-800 uppercase">Republic of the Philippines</div>
                    <div class="text-[10px] font-semibold text-slate-600 uppercase">Municipality of Basista, Pangasinan</div>
                </div>

                <div class="text-right">
                    <span class="text-[10px] text-slate-400 font-bold uppercase">No.</span>
                    <div class="text-base font-black font-mono text-rose-600">{{ $payment->official_receipt_no ?? $payment->payment_reference }}</div>
                    <div class="text-[11px] text-slate-600 mt-1">Date: <strong>{{ $payment->payment_date->format('F d, Y') }}</strong></div>
                </div>
            </div>

            <!-- Payor Information -->
            <div class="grid grid-cols-3 gap-2 text-xs py-1 border-b border-slate-200">
                <span class="text-slate-500 font-semibold uppercase text-[10px]">Agency / LGU:</span>
                <span class="col-span-2 font-bold text-slate-900">MUNICIPALITY OF BASISTA (MEEDO)</span>

                <span class="text-slate-500 font-semibold uppercase text-[10px]">Payor:</span>
                <span class="col-span-2 font-black text-slate-900 uppercase">{{ $payment->vendor->name }}</span>

                <span class="text-slate-500 font-semibold uppercase text-[10px]">Business Name:</span>
                <span class="col-span-2 font-semibold text-slate-800">{{ $payment->vendor->business_name ?? 'Market Vendor' }}</span>

                <span class="text-slate-500 font-semibold uppercase text-[10px]">Stall Assigned:</span>
                <span class="col-span-2 font-mono font-bold text-emerald-800">
                    Stall #{{ $payment->billing->stall->stall_number }} ({{ $payment->billing->stall->section->name }})
                </span>
            </div>

            <!-- Line Items -->
            <div class="border border-slate-900 rounded-lg overflow-hidden text-xs">
                <table class="w-full text-left">
                    <thead>
                        <tr class="bg-slate-100 font-bold border-b border-slate-900 text-[10px] uppercase">
                            <th class="p-2 border-r border-slate-900">Nature of Collection</th>
                            <th class="p-2 text-right">Amount (PHP)</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200 font-medium">
                        <tr>
                            <td class="p-2 border-r border-slate-900">
                                <div class="font-bold">Public Market Stall Rental Fee</div>
                                <div class="text-[10px] text-slate-500">
                                    Billing Period: {{ $payment->billing->billing_month }} (Invoice: {{ $payment->billing->bill_number }})
                                </div>
                                @if($payment->notes)
                                    <div class="text-[10px] text-slate-400 italic">{{ $payment->notes }}</div>
                                @endif
                            </td>
                            <td class="p-2 text-right font-black font-mono text-sm">
                                ₱{{ number_format($payment->amount_paid, 2) }}
                            </td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr class="bg-slate-100 font-black border-t border-slate-900 text-xs">
                            <td class="p-2 border-r border-slate-900 text-right uppercase">Total Amount Received:</td>
                            <td class="p-2 text-right text-emerald-800 font-mono text-sm">₱{{ number_format($payment->amount_paid, 2) }}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <!-- Payment Method Details -->
            <div class="text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                <div>
                    Payment Method: <strong class="uppercase text-slate-900">{{ $payment->payment_method }}</strong>
                    @if($payment->transaction_reference)
                        <span class="text-slate-400 font-mono">({{ $payment->transaction_reference }})</span>
                    @endif
                </div>
                <div class="font-bold text-emerald-800">
                    <i class="fa-solid fa-circle-check"></i> VERIFIED & CLEARED
                </div>
            </div>

            <!-- Signature & QR Verification -->
            @php
                $verifyCode = $payment->official_receipt_no ?? $payment->payment_reference;
                $verifyUrl = route('public.receipt.verify', $verifyCode);
                $qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=4&data=' . urlencode($verifyUrl);
            @endphp
            <div class="pt-6 grid grid-cols-2 gap-4 text-xs items-end">
                <div class="flex items-center gap-3">
                    <a href="{{ $verifyUrl }}" target="_blank" rel="noopener noreferrer" class="shrink-0 p-1 rounded-lg border border-slate-200 bg-white">
                        <img src="{{ $qrUrl }}" alt="QR Code to verify Official Receipt {{ $verifyCode }}" width="76" height="76" class="block">
                    </a>
                    <div class="text-[10px] text-slate-500 leading-snug">
                        <div class="font-bold text-slate-800 uppercase">Scan to Verify Receipt</div>
                        <div class="mt-0.5">Verify authenticity online at the Basista Public Market Portal.</div>
                        <div class="font-mono text-[9px] text-emerald-700 break-all mt-0.5">{{ $verifyCode }}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="border-b border-slate-900 pb-1 font-bold text-slate-900 uppercase">
                        {{ $payment->collector->name ?? 'Treasury Cashier' }}
                    </div>
                    <div class="text-[10px] text-slate-500 uppercase">Collecting Officer / Cashier</div>
                    <div class="text-[10px] text-slate-400">Office of the Municipal Treasurer</div>
                </div>
            </div>

        </div>

    </div>

</div>
@endsection
