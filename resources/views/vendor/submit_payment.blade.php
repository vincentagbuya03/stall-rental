@extends('layouts.app')

@section('title', 'Pay Bill ' . $billing->bill_number)

@section('content')
<div class="max-w-2xl mx-auto space-y-6">

    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-xl font-black text-slate-900">Pay Rental Bill Online</h2>
            <p class="text-xs text-slate-500 mt-0.5">Settle your stall rental securely via Xendit using GCash, Maya, QR Ph, Card, or Online Banking.</p>
        </div>
        <a href="{{ route('vendor.billings') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900">
            ← Back to Invoices
        </a>
    </div>

    <!-- Xendit Payment Card -->
    <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">

        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
            <div>
                <span class="text-slate-400 font-semibold uppercase">Invoice To Settle:</span>
                <div class="text-sm font-black text-slate-900 mt-0.5">{{ $billing->bill_number }}</div>
                <div class="text-slate-500">{{ $billing->billing_month }} • Stall #{{ $billing->stall->stall_number }}</div>
            </div>
            <div class="text-right">
                <span class="text-slate-400 font-semibold uppercase">Outstanding Balance:</span>
                <div class="text-xl font-black text-rose-600 font-mono">₱{{ number_format($billing->balance, 2) }}</div>
            </div>
        </div>

        @if ($errors->any())
            <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <ul class="list-disc pl-4 space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <div class="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4">
            <div>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white">
                    <i class="fa-solid fa-bolt"></i> Instant Verification
                </span>
                <h3 class="text-base font-black text-slate-900 mt-2">Pay Online via Xendit</h3>
                <p class="text-xs text-slate-600 mt-1">
                    Supports GCash, Maya, QR Ph, Credit/Debit Cards, and Online Banking. Your Official Receipt is issued automatically once payment is confirmed.
                </p>
            </div>

            @if($xenditEnabled)
                <form action="{{ route('vendor.payment.xendit.checkout', $billing->id) }}" method="POST" class="space-y-4 text-xs">
                    @csrf
                    <div>
                        <label class="block font-bold text-slate-800 mb-1">Amount to Pay (₱) *</label>
                        <input type="number" step="0.01" min="1" max="{{ $billing->balance }}" name="amount_paid"
                               value="{{ old('amount_paid', $billing->balance) }}" required
                               class="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-white outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-emerald-900 text-sm">
                    </div>

                    <div class="pt-2 flex items-center justify-end gap-3">
                        <a href="{{ route('vendor.billings') }}" class="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 font-semibold">
                            Cancel
                        </a>
                        <button type="submit"
                                class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-sm flex items-center justify-center gap-2">
                            <i class="fa-solid fa-credit-card"></i>
                            <span>Pay Now with Xendit</span>
                        </button>
                    </div>
                </form>
            @else
                <div class="p-3 rounded-xl bg-white/80 border border-emerald-200 text-xs text-slate-600">
                    <i class="fa-solid fa-circle-info text-emerald-600 mr-1"></i>
                    Xendit checkout is not configured yet. Add <code class="font-mono font-bold text-slate-800">XENDIT_SECRET_KEY</code> to your <code class="font-mono font-bold text-slate-800">.env</code> file to enable online payments.
                </div>
            @endif
        </div>

    </div>

</div>
@endsection
