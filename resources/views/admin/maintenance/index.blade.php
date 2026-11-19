@extends('layouts.app')

@section('title', 'Stall Maintenance')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Market Facilities & Stall Maintenance</h2>
            <p class="text-xs text-slate-500 mt-0.5">Track stallholder repair tickets, plumbing, electrical issues, and sanitation works.</p>
        </div>
    </div>

    <!-- Maintenance Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Ticket #</th>
                        <th class="py-3 px-4">Stall & Section</th>
                        <th class="py-3 px-4">Stallholder</th>
                        <th class="py-3 px-4">Category & Subject</th>
                        <th class="py-3 px-4 text-center">Urgency</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4 text-center">Update Work Status</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($requests as $r)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $r->request_code }}
                            </td>
                            <td class="py-3.5 px-4 font-mono font-bold text-emerald-700">
                                Stall #{{ $r->stall->stall_number }}
                                <div class="text-[10px] text-slate-400 font-sans font-normal">{{ $r->stall->section->name }}</div>
                            </td>
                            <td class="py-3.5 px-4 font-semibold text-slate-800">
                                {{ $r->vendor->name }}
                            </td>
                            <td class="py-3.5 px-4">
                                <span class="font-bold text-slate-800">[{{ $r->category }}] {{ $r->title }}</span>
                                <p class="text-[11px] text-slate-500 mt-0.5">{{ $r->description }}</p>
                                @if($r->admin_notes)
                                    <p class="text-[10px] text-emerald-700 italic mt-1 font-sans">Engineering Notes: {{ $r->admin_notes }}</p>
                                @endif
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                @php
                                    $urgencyBadge = match($r->urgency) {
                                        'urgent' => 'bg-rose-100 text-rose-800 border-rose-300 font-black',
                                        'high' => 'bg-amber-100 text-amber-800 border-amber-300',
                                        'medium' => 'bg-blue-100 text-blue-800 border-blue-300',
                                        default => 'bg-slate-100 text-slate-700 border-slate-300',
                                    };
                                @endphp
                                <span class="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold border {{ $urgencyBadge }}">
                                    {{ $r->urgency }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                @php
                                    $statusBadge = match($r->status) {
                                        'completed' => 'bg-emerald-100 text-emerald-800 border-emerald-300',
                                        'in_progress' => 'bg-blue-100 text-blue-800 border-blue-300',
                                        default => 'bg-amber-100 text-amber-800 border-amber-300',
                                    };
                                @endphp
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border {{ $statusBadge }}">
                                    {{ str_replace('_', ' ', $r->status) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <form action="{{ route('admin.maintenance.update', $r->id) }}" method="POST" class="inline-flex items-center gap-1">
                                    @csrf
                                    <select name="status" class="px-2 py-1 rounded-lg border border-slate-300 text-[11px] bg-white">
                                        <option value="pending" {{ $r->status === 'pending' ? 'selected' : '' }}>Pending</option>
                                        <option value="in_progress" {{ $r->status === 'in_progress' ? 'selected' : '' }}>In Progress</option>
                                        <option value="completed" {{ $r->status === 'completed' ? 'selected' : '' }}>Completed</option>
                                    </select>
                                    <button type="submit" class="p-1 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px]">
                                        Save
                                    </button>
                                </form>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-8 text-slate-400">No maintenance tickets logged.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $requests->links() }}
        </div>
    </div>

</div>
@endsection
