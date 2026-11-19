@extends('layouts.app')

@section('title', 'Record In-Person Payment')

@section('content')
<div class="max-w-2xl mx-auto space-y-6">

    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-xl font-black text-slate-900">Record Stall Rental Payment</h2>
            <p class="text-xs text-slate-500 mt-0.5">Municipal Treasury Window Cashier Collection Terminal</p>
        </div>
        <a href="{{ route('collector.dashboard') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900">
            ← Back to Terminal
        </a>
    </div>

    <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs" 
         x-data="{ 
            selectedBalance: {{ $selectedBilling ? $selectedBilling->balance : 0 }},
            amountPaid: {{ $selectedBilling ? $selectedBilling->balance : 0 }},
            cashTendered: 0,
            get changeDue() {
                return Math.max(0, this.cashTendered - this.amountPaid);
            }
         }">

        @if ($errors->any())
            <div class="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <ul class="list-disc pl-4 space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('collector.payment.store') }}" method="POST" class="space-y-5 text-xs">
            @csrf

            <!-- 1. Select Billing -->
            <div>
                <label class="block font-bold text-slate-800 mb-1">Select Outstanding Invoice / Vendor *</label>
                <select name="billing_id" required 
                        @change="
                            let opt = $event.target.selectedOptions[0];
                            selectedBalance = parseFloat(opt.dataset.balance || 0);
                            amountPaid = selectedBalance;
                        "
                        class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium text-slate-800">
                    <option value="">-- Choose Invoice to Pay --</option>
                    @foreach($unpaidBillings as $b)
                        <option value="{{ $b->id }}" 
                                data-balance="{{ $b->balance }}"
                                {{ ($selectedBilling && $selectedBilling->id == $b->id) ? 'selected' : '' }}>
                            {{ $b->bill_number }} - {{ $b->vendor->name }} (Stall #{{ $b->stall->stall_number }}) - Due: ₱{{ number_format($b->balance, 2) }} ({{ $b->billing_month }})
                        </option>
                    @endforeach
                </select>
            </div>

            <!-- Balance Banner -->
            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                <span class="text-slate-500 font-semibold">Total Outstanding Balance on Invoice:</span>
                <span class="text-base font-black text-rose-600 font-mono" x-text="'₱' + Number(selectedBalance).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})">
                    ₱0.00
                </span>
            </div>

            <!-- Official Receipt & Payment Method -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-slate-800 mb-1">Official Receipt (OR) Number *</label>
                    <input type="text" name="official_receipt_no" required 
                           value="{{ 'OR-BAS-' . date('Y') . '-' . rand(10000, 99999) }}"
                           placeholder="e.g. OR-BAS-2026-11899"
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-slate-900 bg-slate-50 uppercase">
                    <p class="text-[10px] text-slate-400 mt-1">Official Accountable Form No. 51 Serial #</p>
                </div>

                <div>
                    <label class="block font-bold text-slate-800 mb-1">Payment Method *</label>
                    <select name="payment_method" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-semibold">
                        <option value="cash" selected>Cash (Municipal Treasury Window)</option>
                        <option value="gcash">GCash (Over-The-Counter)</option>
                        <option value="maya">Maya / PayMaya</option>
                        <option value="bank_transfer">Landbank / Bank Transfer</option>
                    </select>
                </div>
            </div>

            <!-- Amount to Pay & Cash Calculator -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                <div>
                    <label class="block font-bold text-emerald-950 mb-1">Amount to Collect (₱) *</label>
                    <input type="number" step="0.01" name="amount_paid" x-model="amountPaid" required
                           class="w-full px-3 py-2.5 rounded-xl border border-emerald-300 outline-none focus:ring-2 focus:ring-emerald-500 font-black text-emerald-800 text-sm bg-white">
                </div>

                <div>
                    <label class="block font-bold text-slate-700 mb-1">Cash Tendered (₱)</label>
                    <input type="number" step="0.01" x-model="cashTendered" placeholder="Amount given"
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-900 text-sm bg-white">
                </div>

                <div>
                    <label class="block font-bold text-slate-700 mb-1">Change Due (₱)</label>
                    <div class="h-10 px-3 flex items-center font-black text-sm text-slate-800 font-mono bg-white border border-slate-200 rounded-xl"
                         x-text="'₱' + Number(changeDue).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})">
                        ₱0.00
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-slate-800 mb-1">Payment Date *</label>
                    <input type="date" name="payment_date" value="{{ date('Y-m-d') }}" required
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium">
                </div>

                <div>
                    <label class="block font-bold text-slate-800 mb-1">Transaction Reference (Optional)</label>
                    <input type="text" name="transaction_reference" placeholder="e.g. CASH-WINDOW-2"
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                </div>
            </div>

            <div>
                <label class="block font-bold text-slate-800 mb-1">Treasury Remarks / Notes</label>
                <textarea name="notes" rows="2" placeholder="e.g. Paid in full for current month rental and sanitation fees"
                          class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <a href="{{ route('collector.dashboard') }}" class="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold">
                    Cancel
                </a>
                <button type="submit" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-sm flex items-center gap-2">
                    <i class="fa-solid fa-receipt"></i>
                    <span>Generate Official Receipt & Post Payment</span>
                </button>
            </div>
        </form>

    </div>

</div>
@endsection
