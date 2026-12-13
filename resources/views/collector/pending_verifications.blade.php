@extends('layouts.app')

@section('title', 'Online Payment Verifications')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Online Payments Awaiting Verification</h2>
            <p class="text-xs text-slate-500 mt-0.5">Inspect GCash & Maya transfer screenshots submitted by stallholders and issue Official Receipts.</p>
        </div>
        <a href="{{ route('collector.dashboard') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900">
            ← Back to Cashier Hub
        </a>
    </div>

    <!-- Verifications Queue List -->
    <div class="space-y-4">
        @forelse($pendingPayments as $p)
            <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                 x-data="{ verifyModal: false, rejectModal: false }">
                
                <div class="space-y-2 flex-1">
                    <div class="flex items-center gap-3">
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300">
                            {{ $p->payment_method }} Submission
                        </span>
                        <span class="text-xs font-mono font-bold text-slate-400">Ref: {{ $p->payment_reference }}</span>
                        <span class="text-xs text-slate-400">• {{ $p->created_at->diffForHumans() }}</span>
                    </div>

                    <div class="text-base font-extrabold text-slate-900">{{ $p->vendor->name }}</div>
                    <div class="text-xs text-slate-500">
                        Business: <strong class="text-slate-700">{{ $p->vendor->business_name }}</strong> • 
                        Stall: <strong class="text-emerald-700 font-mono">#{{ $p->billing->stall->stall_number }}</strong> ({{ $p->billing->stall->section->name }})
                    </div>
                    <div class="text-xs text-slate-600">
                        Statement Invoice: <strong class="font-mono text-slate-800">{{ $p->billing->bill_number }}</strong> ({{ $p->billing->billing_month }})
                    </div>
                    <div class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 inline-block font-mono">
                        Transfer Reference #: <strong class="text-slate-900">{{ $p->transaction_reference }}</strong>
                    </div>
                </div>

                <!-- Amount & Proof -->
                <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6 lg:border-l lg:border-slate-100 lg:pl-6">
                    <div class="text-left sm:text-right">
                        <span class="text-xs text-slate-400 font-semibold uppercase">Amount Paid:</span>
                        <div class="text-2xl font-black text-emerald-700">₱{{ number_format($p->amount_paid, 2) }}</div>
                    </div>

                    <div class="flex flex-col gap-2 shrink-0">
                        @if($p->proof_image)
                            <a href="{{ \App\Services\FileStorageService::url($p->proof_image) }}" target="_blank" class="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs text-center inline-flex items-center gap-1.5 justify-center">
                                <i class="fa-solid fa-image"></i>
                                <span>Inspect Proof</span>
                            </a>
                        @endif

                        <button @click="verifyModal = true" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 justify-center">
                            <i class="fa-solid fa-check"></i>
                            <span>Verify & Issue OR</span>
                        </button>

                        <button @click="rejectModal = true" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200">
                            Reject
                        </button>
                    </div>
                </div>

                <!-- Verify Modal -->
                <div x-show="verifyModal" class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" style="display: none;">
                    <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative" @click.away="verifyModal = false">
                        <h3 class="text-base font-bold text-slate-900 mb-1">Verify Payment & Issue Official Receipt</h3>
                        <p class="text-xs text-slate-500 mb-4">Confirm payment of ₱{{ number_format($p->amount_paid, 2) }} from {{ $p->vendor->name }}.</p>

                        <form action="{{ route('collector.verify', $p->id) }}" method="POST" class="space-y-4 text-xs">
                            @csrf

                            <div>
                                <label class="block font-bold text-slate-800 mb-1">Assign Official Receipt (OR) Number *</label>
                                <input type="text" name="official_receipt_no" required 
                                       value="{{ 'OR-BAS-' . date('Y') . '-' . rand(10000, 99999) }}"
                                       class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-slate-900 uppercase">
                            </div>

                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Verification Remarks (Optional)</label>
                                <textarea name="notes" rows="2" placeholder="e.g. Verified against LGU GCash merchant portal"
                                          class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
                            </div>

                            <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                <button type="button" @click="verifyModal = false" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 font-semibold">
                                    Cancel
                                </button>
                                <button type="submit" class="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                                    Confirm & Generate OR
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <!-- Reject Modal -->
                <div x-show="rejectModal" class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" style="display: none;">
                    <div class="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative" @click.away="rejectModal = false">
                        <h3 class="text-base font-bold text-slate-900 mb-1">Reject Payment Submission</h3>
                        <p class="text-xs text-slate-500 mb-4">State the reason why this payment cannot be confirmed.</p>

                        <form action="{{ route('collector.reject', $p->id) }}" method="POST" class="space-y-4 text-xs">
                            @csrf

                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Reason for Rejection *</label>
                                <textarea name="reason" rows="3" required placeholder="e.g. Reference number not found in merchant bank records or blurred proof..."
                                          class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-rose-500"></textarea>
                            </div>

                            <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                <button type="button" @click="rejectModal = false" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 font-semibold">
                                    Cancel
                                </button>
                                <button type="submit" class="py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold">
                                    Confirm Rejection
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

            </div>
        @empty
            <div class="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                <div class="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-3">
                    <i class="fa-solid fa-circle-check"></i>
                </div>
                <h3 class="text-base font-bold text-slate-900">All caught up!</h3>
                <p class="text-xs text-slate-500 mt-1">There are no pending online payments waiting for verification.</p>
            </div>
        @endforelse
    </div>

    @if($pendingPayments->hasPages())
        <div class="p-4 bg-white rounded-2xl border border-slate-200">
            {{ $pendingPayments->links() }}
        </div>
    @endif

</div>
@endsection
