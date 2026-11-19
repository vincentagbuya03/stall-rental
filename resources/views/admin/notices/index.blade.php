@extends('layouts.app')

@section('title', 'Notices & Violations')

@section('content')
<div class="space-y-6" x-data="{ issueModal: false }">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Official Market Notices & Delinquency Warnings</h2>
            <p class="text-xs text-slate-500 mt-0.5">Issue regulatory inspection directives, billing reminders, and formal notices of delinquency.</p>
        </div>
        <button @click="issueModal = true" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
            <i class="fa-solid fa-bullhorn"></i>
            <span>Issue New Notice</span>
        </button>
    </div>

    <!-- Notices Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Notice #</th>
                        <th class="py-3 px-4">Notice Type</th>
                        <th class="py-3 px-4">Stallholder (Vendor)</th>
                        <th class="py-3 px-4">Stall</th>
                        <th class="py-3 px-4">Subject / Title</th>
                        <th class="py-3 px-4 text-center">Compliance Deadline</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Print</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($notices as $n)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $n->notice_number }}
                            </td>
                            <td class="py-3.5 px-4">
                                @php
                                    $badgeStyle = match($n->type) {
                                        'notice_of_delinquency' => 'bg-rose-100 text-rose-800 border-rose-200',
                                        'violation' => 'bg-red-100 text-red-800 border-red-200',
                                        'stall_inspection' => 'bg-blue-100 text-blue-800 border-blue-200',
                                        default => 'bg-amber-100 text-amber-800 border-amber-200',
                                    };
                                @endphp
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border {{ $badgeStyle }}">
                                    {{ ucwords(str_replace('_', ' ', $n->type)) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-slate-800">{{ $n->vendor->name }}</div>
                                <div class="text-[10px] text-slate-400">{{ $n->vendor->business_name }}</div>
                            </td>
                            <td class="py-3.5 px-4 font-mono font-bold text-emerald-700">
                                {{ $n->stall ? 'Stall #' . $n->stall->stall_number : 'General' }}
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-slate-800">{{ $n->title }}</div>
                                <div class="text-[10px] text-slate-500 line-clamp-1">{{ $n->message }}</div>
                            </td>
                            <td class="py-3.5 px-4 text-center text-slate-600 font-semibold">
                                {{ $n->deadline_date ? $n->deadline_date->format('M d, Y') : 'Immediate' }}
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase {{ $n->status === 'acknowledged' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700' }}">
                                    {{ $n->status }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <a href="{{ route('admin.notices.print', $n->id) }}" target="_blank" class="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-slate-100" title="Print Letter">
                                    <i class="fa-solid fa-print"></i>
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" class="text-center py-8 text-slate-400">No notices issued yet.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $notices->links() }}
        </div>
    </div>

    <!-- Issue Notice Modal -->
    <div x-show="issueModal" class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" style="display: none;">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative" @click.away="issueModal = false">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 class="text-base font-bold text-slate-900">Issue Official Notice / Demand</h3>
                <button @click="issueModal = false" class="text-slate-400 hover:text-slate-700">
                    <i class="fa-solid fa-xmark text-lg"></i>
                </button>
            </div>

            <form action="{{ route('admin.notices.store') }}" method="POST" class="space-y-4 text-xs">
                @csrf

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Target Vendor (Stallholder) *</label>
                    <select name="vendor_id" required class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                        <option value="">-- Choose Vendor --</option>
                        @foreach($vendors as $v)
                            <option value="{{ $v->id }}">{{ $v->name }} ({{ $v->business_name ?? 'Tenant' }})</option>
                        @endforeach
                    </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Stall Number (Optional)</label>
                        <select name="stall_id" class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                            <option value="">-- Any / All Stalls --</option>
                            @foreach($stalls as $st)
                                <option value="{{ $st->id }}">{{ $st->stall_number }} ({{ $st->section->name }})</option>
                            @endforeach
                        </select>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Notice Classification *</label>
                        <select name="type" required class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-semibold">
                            <option value="notice_of_delinquency">Notice of Delinquency (Unpaid Rent)</option>
                            <option value="billing_reminder">Billing Reminder</option>
                            <option value="stall_inspection">Sanitary & Scale Inspection</option>
                            <option value="violation">Market Ordinance Violation</option>
                            <option value="announcement">General Administration Notice</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Notice Subject / Title *</label>
                    <input type="text" name="title" required placeholder="e.g. Final Notice to Settle Delinquent Stall Rental"
                           class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Notice Content / Directive *</label>
                    <textarea name="message" rows="4" required placeholder="Enter the official communication, instructions, and statutory consequences..."
                              class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Compliance Deadline Date</label>
                    <input type="date" name="deadline_date" value="{{ date('Y-m-d', strtotime('+5 days')) }}"
                           class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                </div>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button type="button" @click="issueModal = false" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 font-semibold">
                        Cancel
                    </button>
                    <button type="submit" class="py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">
                        Issue Formal Notice
                    </button>
                </div>
            </form>
        </div>
    </div>

</div>
@endsection
