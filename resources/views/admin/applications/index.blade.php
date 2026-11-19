@extends('layouts.app')

@section('title', 'Rental Applications')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Market Stall Rental Applications</h2>
            <p class="text-xs text-slate-500 mt-0.5">Review, verify legal documents, and approve or decline public market stall lease applications.</p>
        </div>
        <div class="flex items-center gap-2">
            <a href="{{ route('public.apply') }}" target="_blank" class="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5">
                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                <span>Open Public Form</span>
            </a>
        </div>
    </div>

    <!-- Status Tabs -->
    <div class="flex flex-wrap items-center gap-2 text-xs">
        <a href="{{ route('admin.applications.index') }}" class="px-3.5 py-2 rounded-xl transition font-bold {{ !$status ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' }}">
            All Applications
        </a>
        <a href="{{ route('admin.applications.index', ['status' => 'pending']) }}" class="px-3.5 py-2 rounded-xl transition font-bold {{ $status === 'pending' ? 'bg-amber-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' }}">
            Pending Review
        </a>
        <a href="{{ route('admin.applications.index', ['status' => 'under_review']) }}" class="px-3.5 py-2 rounded-xl transition font-bold {{ $status === 'under_review' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' }}">
            Under Review
        </a>
        <a href="{{ route('admin.applications.index', ['status' => 'approved']) }}" class="px-3.5 py-2 rounded-xl transition font-bold {{ $status === 'approved' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' }}">
            Approved Leases
        </a>
        <a href="{{ route('admin.applications.index', ['status' => 'rejected']) }}" class="px-3.5 py-2 rounded-xl transition font-bold {{ $status === 'rejected' ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' }}">
            Rejected
        </a>
    </div>

    <!-- Applications Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Reference Code</th>
                        <th class="py-3 px-4">Applicant Name</th>
                        <th class="py-3 px-4">Proposed Business</th>
                        <th class="py-3 px-4">Preferred Stall / Section</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Date Filed</th>
                        <th class="py-3 px-4 text-center">Action</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($applications as $app)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $app->reference_no }}
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-slate-800">{{ $app->applicant_name }}</div>
                                <div class="text-[11px] text-slate-400">{{ $app->phone }} • {{ $app->email }}</div>
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-semibold text-slate-800">{{ $app->business_name }}</div>
                                <div class="text-[10px] text-slate-500">{{ $app->business_type }}</div>
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-emerald-700">{{ $app->preferredSection->name ?? 'Any Section' }}</div>
                                <div class="text-[10px] text-slate-400 font-mono">
                                    {{ $app->preferredStall ? 'Stall #' . $app->preferredStall->stall_number : 'No specific stall chosen' }}
                                </div>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border {{ $app->status_badge }}">
                                    {{ ucfirst(str_replace('_', ' ', $app->status)) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center text-slate-500">
                                {{ $app->created_at->format('M d, Y') }}
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <a href="{{ route('admin.applications.show', $app->id) }}" class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-[11px] transition shadow-2xs">
                                    Review Docs →
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-8 text-slate-400">No applications found under this status.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $applications->links() }}
        </div>
    </div>

</div>
@endsection
