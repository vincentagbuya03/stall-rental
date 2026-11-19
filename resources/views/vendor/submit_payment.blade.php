@extends('layouts.app')

@section('title', 'Pay Bill ' . $billing->bill_number)

@section('content')
<div class="max-w-2xl mx-auto space-y-6">

    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-xl font-black text-slate-900">Submit Online Rental Payment</h2>
            <p class="text-xs text-slate-500 mt-0.5">Pay via GCash, Maya, or Bank Transfer and upload transaction proof.</p>
        </div>
        <a href="{{ route('vendor.billings') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900">
            ← Back to Invoices
        </a>
    </div>

    <!-- Official Payment Instructions & Channels Box -->
    <div class="bg-gradient-to-r from-emerald-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <div class="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
                <span class="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Official LGU Payment Channels</span>
                <h3 class="text-lg font-black mt-0.5">Municipality of Basista Treasury</h3>
            </div>
            <div class="w-10 h-10 rounded-xl bg-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg">
                <i class="fa-solid fa-qrcode"></i>
            </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div class="font-bold text-emerald-300 flex items-center gap-1.5">
                    <i class="fa-solid fa-mobile-screen"></i> GCash Merchant
                </div>
                <div class="font-mono text-sm font-black mt-1">0917-888-BASISTA (2274)</div>
                <div class="text-[11px] text-slate-400">Account: LGU BASISTA MEEDO</div>
            </div>

            <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div class="font-bold text-teal-300 flex items-center gap-1.5">
                    <i class="fa-solid fa-building-columns"></i> Landbank of the Philippines
                </div>
                <div class="font-mono text-sm font-black mt-1">1234-5678-90</div>
                <div class="text-[11px] text-slate-400">Account: Mun. Gov. of Basista General Fund</div>
            </div>
        </div>

        <p class="text-[11px] text-slate-300 italic">
            * Please send exact amount, take a clear screenshot of your transaction confirmation showing the Reference Number, and attach it below.
        </p>
    </div>

    <!-- Payment Submission Form -->
    <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center mb-6 text-xs">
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
            <div class="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <ul class="list-disc pl-4 space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('vendor.payment.submit', $billing->id) }}" method="POST" enctype="multipart/form-data" class="space-y-5 text-xs">
            @csrf

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-slate-800 mb-1">Amount to Pay (₱) *</label>
                    <input type="number" step="0.01" name="amount_paid" value="{{ old('amount_paid', $billing->balance) }}" required
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-emerald-800 text-sm">
                </div>

                <div>
                    <label class="block font-bold text-slate-800 mb-1">Payment Method Used *</label>
                    <select name="payment_method" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-semibold">
                        <option value="gcash" {{ old('payment_method') == 'gcash' ? 'selected' : '' }}>GCash Transfer</option>
                        <option value="maya" {{ old('payment_method') == 'maya' ? 'selected' : '' }}>Maya / PayMaya</option>
                        <option value="bank_transfer" {{ old('payment_method') == 'bank_transfer' ? 'selected' : '' }}>Landbank / Online Bank</option>
                    </select>
                </div>
            </div>

            <div>
                <label class="block font-bold text-slate-800 mb-1">Transaction / Reference Number *</label>
                <input type="text" name="transaction_reference" value="{{ old('transaction_reference') }}" required 
                       placeholder="e.g. GCash Ref # 902381290312"
                       class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-slate-900 font-bold">
            </div>

            <div>
                <label class="block font-bold text-slate-800 mb-1">Upload Receipt Screenshot (Clear Image) *</label>
                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <input type="file" name="proof_image" required accept="image/*"
                           class="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700">
                    <p class="text-[11px] text-slate-400 mt-2">Accepted formats: JPEG, PNG, JPG (Max 4MB)</p>
                </div>
            </div>

            <div>
                <label class="block font-bold text-slate-800 mb-1">Notes / Remarks (Optional)</label>
                <textarea name="notes" rows="2" placeholder="Any additional notes for the Municipal Treasury..."
                          class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">{{ old('notes') }}</textarea>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <a href="{{ route('vendor.billings') }}" class="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold">
                    Cancel
                </a>
                <button type="submit" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-sm flex items-center gap-2">
                    <i class="fa-solid fa-upload"></i>
                    <span>Submit Payment Proof for Verification</span>
                </button>
            </div>
        </form>

    </div>

</div>
@endsection
