@extends('layouts.app')

@section('title', 'Vendor Tenant Portal')

@section('content')
<div class="space-y-6">

    <!-- Welcome Header Banner -->
    <div class="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
                <span class="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market • Stallholder Portal</span>
                <h2 class="text-2xl sm:text-3xl font-black mt-1">Welcome, {{ $user->name }}</h2>
                <p class="text-xs sm:text-sm text-slate-300 mt-1">
                    {{ $user->business_name ?? 'Registered Stallholder' }} • Monitor your stall lease, monthly bills, and payment records.
                </p>
            </div>
            
            <div class="flex flex-wrap items-center gap-3">
                <a href="{{ route('vendor.billings') }}" class="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition shadow-md flex items-center gap-2">
                    <i class="fa-solid fa-file-invoice-dollar"></i>
                    <span>View Monthly Invoices (SOA)</span>
                </a>
                <a href="{{ route('vendor.maintenance') }}" class="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition backdrop-blur-xs flex items-center gap-2">
                    <i class="fa-solid fa-wrench"></i>
                    <span>Report Stall Issue</span>
                </a>
            </div>
        </div>
    </div>

    <!-- Outstanding Dues Alert Banner -->
    @if($totalBalance > 0)
        <div class="p-5 rounded-3xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-300 text-amber-700 flex items-center justify-center text-xl shrink-0">
                    <i class="fa-solid fa-circle-exclamation"></i>
                </div>
                <div>
                    <h3 class="font-bold text-sm text-amber-950">Outstanding Balance Due</h3>
                    <p class="text-xs text-amber-800 mt-0.5">
                        You have an outstanding rental balance of <strong class="text-base text-rose-700 font-mono">₱{{ number_format($totalBalance, 2) }}</strong> across active billing statements.
                        @if($overdueCount > 0)
                            <span class="text-rose-600 font-bold">({{ $overdueCount }} invoice is currently overdue).</span>
                        @endif
                    </p>
                </div>
            </div>

            <a href="{{ route('vendor.billings') }}" class="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition shadow-sm text-center shrink-0">
                Pay Now Online / View Bills →
            </a>
        </div>
    @else
        <div class="p-4 rounded-3xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900 text-xs">
            <i class="fa-solid fa-circle-check text-emerald-600 text-xl"></i>
            <div>
                <strong>All Good!</strong> Your stallholder account is currently in good standing with zero overdue dues. Thank you for your prompt payments!
            </div>
        </div>
    @endif

    <!-- 3 Summary Metrics -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">My Assigned Stalls</span>
                <div class="text-2xl font-black text-slate-900 mt-1">{{ $stalls->count() }} Stall(s)</div>
                <div class="text-[11px] text-emerald-600 font-bold mt-1">
                    @foreach($stalls as $s)
                        #{{ $s->stall_number }}@if(!$loop->last), @endif
                    @endforeach
                </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-store"></i>
            </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Active Lease Contract</span>
                <div class="text-sm font-black text-slate-900 mt-2 font-mono">
                    {{ $activeContracts->first()?->contract_number ?? 'No active contract' }}
                </div>
                <div class="text-[11px] text-slate-400 mt-1">
                    Expires: {{ $activeContracts->first()?->end_date?->format('M d, Y') ?? 'N/A' }}
                </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-file-contract"></i>
            </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
                <span class="text-xs font-semibold text-slate-500">Official Notices Received</span>
                <div class="text-2xl font-black text-slate-900 mt-1">{{ $notices->count() }}</div>
                <div class="text-[11px] text-slate-400 mt-1">From Market Administration</div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl font-bold">
                <i class="fa-solid fa-bell"></i>
            </div>
        </div>

    </div>

    <!-- Active Invoices Table -->
    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                <i class="fa-solid fa-file-invoice-dollar text-emerald-600"></i>
                <span>Recent Monthly Invoices & Billing Statements</span>
            </h3>
            <a href="{{ route('vendor.billings') }}" class="text-xs font-bold text-emerald-700 hover:underline">
                View All Statements →
            </a>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-2.5 px-3">Statement #</th>
                        <th class="py-2.5 px-3">Billing Month</th>
                        <th class="py-2.5 px-3">Stall #</th>
                        <th class="py-2.5 px-3 text-center">Due Date</th>
                        <th class="py-2.5 px-3 text-right">Total Assessment</th>
                        <th class="py-2.5 px-3 text-right">Balance Due</th>
                        <th class="py-2.5 px-3 text-center">Status</th>
                        <th class="py-2.5 px-3 text-center">Action</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($billings as $b)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3 px-3 font-mono font-bold text-slate-900">{{ $b->bill_number }}</td>
                            <td class="py-3 px-3 font-bold text-slate-800">{{ $b->billing_month }}</td>
                            <td class="py-3 px-3 font-mono text-emerald-700 font-bold">#{{ $b->stall->stall_number }}</td>
                            <td class="py-3 px-3 text-center text-slate-600">{{ $b->due_date->format('M d, Y') }}</td>
                            <td class="py-3 px-3 text-right font-bold text-slate-800">₱{{ number_format($b->total_amount, 2) }}</td>
                            <td class="py-3 px-3 text-right font-black {{ $b->balance > 0 ? 'text-rose-600' : 'text-slate-400' }}">
                                ₱{{ number_format($b->balance, 2) }}
                            </td>
                            <td class="py-3 px-3 text-center">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border {{ $b->status_badge }}">
                                    {{ ucfirst(str_replace('_', ' ', $b->status)) }}
                                </span>
                            </td>
                            <td class="py-3 px-3 text-center">
                                <div class="flex items-center justify-center gap-1.5">
                                    <a href="{{ route('vendor.billing.statement', $b->id) }}" class="p-1 px-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold" title="View SOA">
                                        Statement
                                    </a>
                                    @if($b->status !== 'paid')
                                        <a href="{{ route('vendor.payment.form', $b->id) }}" class="p-1 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-2xs">
                                            Pay Online
                                        </a>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" class="text-center py-6 text-slate-400">No invoices generated yet.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <!-- Notices & Payments Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <!-- Notices -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-bullhorn text-purple-600"></i>
                        <span>Official Market Communications & Notices</span>
                    </h3>
                    <a href="{{ route('vendor.notices') }}" class="text-xs font-bold text-purple-700 hover:underline">
                        View All →
                    </a>
                </div>

                <div class="space-y-3">
                    @forelse($notices as $n)
                        <div class="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-200 text-xs">
                            <div class="flex items-center justify-between mb-1">
                                <span class="font-bold text-purple-950">{{ $n->title }}</span>
                                <span class="text-[10px] text-slate-400">{{ $n->created_at->format('M d') }}</span>
                            </div>
                            <p class="text-slate-600 line-clamp-2">{{ $n->message }}</p>
                        </div>
                    @empty
                        <div class="text-center py-8 text-slate-400 text-xs">
                            <i class="fa-solid fa-envelope-open text-2xl text-slate-300 mb-1"></i>
                            <p>No notices issued to your stall account.</p>
                        </div>
                    @endforelse
                </div>
            </div>

            <div class="pt-4 border-t border-slate-100">
                <a href="{{ route('vendor.notices') }}" class="block text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition">
                    Open Notices Inbox →
                </a>
            </div>
        </div>

        <!-- Recent Payments -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                    <h3 class="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-receipt text-emerald-600"></i>
                        <span>Recent Payments & Receipts</span>
                    </h3>
                    <a href="{{ route('vendor.payments') }}" class="text-xs font-bold text-emerald-700 hover:underline">
                        All Receipts →
                    </a>
                </div>

                <div class="space-y-3">
                    @forelse($recentPayments as $rp)
                        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                            <div>
                                <div class="font-mono font-bold text-slate-900">{{ $rp->official_receipt_no ?? $rp->payment_reference }}</div>
                                <div class="text-[11px] text-slate-500 uppercase">{{ $rp->payment_method }} • {{ $rp->payment_date->format('M d, Y') }}</div>
                                <span class="text-[10px] font-bold px-2 py-0.5 rounded-md {{ $rp->status_badge }} inline-block mt-0.5">
                                    {{ ucfirst(str_replace('_', ' ', $rp->status)) }}
                                </span>
                            </div>
                            <div class="text-right">
                                <div class="text-sm font-black text-emerald-700">₱{{ number_format($rp->amount_paid, 2) }}</div>
                                @if($rp->status === 'verified')
                                    <a href="{{ route('receipt.view', $rp->id) }}" target="_blank" class="text-[11px] font-bold text-slate-600 hover:text-emerald-700">
                                        <i class="fa-solid fa-print"></i> Official Receipt
                                    </a>
                                @endif
                            </div>
                        </div>
                    @empty
                        <div class="text-center py-8 text-slate-400 text-xs">
                            <i class="fa-solid fa-receipt text-2xl text-slate-300 mb-1"></i>
                            <p>No payment records found.</p>
                        </div>
                    @endforelse
                </div>
            </div>

            <div class="pt-4 border-t border-slate-100">
                <a href="{{ route('vendor.payments') }}" class="block text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition">
                    View Complete Payment Ledger →
                </a>
            </div>
        </div>

    </div>

</div>
@endsection
