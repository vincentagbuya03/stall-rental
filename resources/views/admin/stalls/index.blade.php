@extends('layouts.app')

@section('title', 'Stall Inventory & Management')

@section('content')
<div class="space-y-6">

    <!-- Top Header & Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Public Market Stall Inventory</h2>
            <p class="text-xs text-slate-500 mt-0.5">Manage stall codes, market sections, rental rates, and current tenant assignments.</p>
        </div>
        <div class="flex items-center gap-2">
            <a href="{{ route('admin.stalls.create') }}" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
                <i class="fa-solid fa-plus"></i>
                <span>Add New Stall</span>
            </a>
        </div>
    </div>

    <!-- Filter Card -->
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <form action="{{ route('admin.stalls.index') }}" method="GET" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end text-xs">
            <div>
                <label class="block font-semibold text-slate-700 mb-1">Search Stall / Location</label>
                <input type="text" name="search" value="{{ $search }}" placeholder="e.g. WET-M01"
                       class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
            </div>

            <div>
                <label class="block font-semibold text-slate-700 mb-1">Market Section</label>
                <select name="section_id" class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value="">All Sections</option>
                    @foreach($sections as $sec)
                        <option value="{{ $sec->id }}" {{ $sectionId == $sec->id ? 'selected' : '' }}>{{ $sec->name }} ({{ $sec->code }})</option>
                    @endforeach
                </select>
            </div>

            <div>
                <label class="block font-semibold text-slate-700 mb-1">Status</label>
                <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                    <option value="">All Statuses</option>
                    <option value="available" {{ $status == 'available' ? 'selected' : '' }}>Available</option>
                    <option value="occupied" {{ $status == 'occupied' ? 'selected' : '' }}>Occupied</option>
                    <option value="under_maintenance" {{ $status == 'under_maintenance' ? 'selected' : '' }}>Under Maintenance</option>
                    <option value="reserved" {{ $status == 'reserved' ? 'selected' : '' }}>Reserved</option>
                </select>
            </div>

            <div class="flex gap-2">
                <button type="submit" class="flex-1 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition">
                    Filter
                </button>
                <a href="{{ route('admin.stalls.index') }}" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold text-center">
                    Reset
                </a>
            </div>
        </form>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
                <thead>
                    <tr class="bg-slate-50 text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th class="py-3 px-4">Stall Code</th>
                        <th class="py-3 px-4">Section / Wing</th>
                        <th class="py-3 px-4 text-center">Size (m²)</th>
                        <th class="py-3 px-4 text-right">Monthly Rent</th>
                        <th class="py-3 px-4 text-center">Status</th>
                        <th class="py-3 px-4">Current Stallholder (Vendor)</th>
                        <th class="py-3 px-4 text-center">Actions</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                    @forelse($stalls as $stall)
                        <tr class="hover:bg-slate-50">
                            <td class="py-3.5 px-4 font-mono font-bold text-slate-900">
                                {{ $stall->stall_number }}
                            </td>
                            <td class="py-3.5 px-4">
                                <div class="font-bold text-slate-800">{{ $stall->section->name }}</div>
                                <div class="text-[10px] text-slate-400">{{ $stall->location_notes ?? 'Main row' }}</div>
                            </td>
                            <td class="py-3.5 px-4 text-center text-slate-700 font-bold">{{ $stall->size_sqm }} m²</td>
                            <td class="py-3.5 px-4 text-right font-extrabold text-emerald-700">₱{{ number_format($stall->monthly_rate, 2) }}</td>
                            <td class="py-3.5 px-4 text-center">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border {{ $stall->status_badge }}">
                                    {{ ucfirst(str_replace('_', ' ', $stall->status)) }}
                                </span>
                            </td>
                            <td class="py-3.5 px-4 text-slate-800 font-semibold">
                                @if($stall->currentVendor)
                                    <div class="flex items-center gap-1.5">
                                        <i class="fa-solid fa-user-check text-emerald-600 text-[11px]"></i>
                                        <span>{{ $stall->currentVendor->name }}</span>
                                    </div>
                                    <div class="text-[10px] text-slate-400">{{ $stall->currentVendor->business_name }}</div>
                                @else
                                    <span class="text-slate-400 italic">None (Vacant)</span>
                                @endif
                            </td>
                            <td class="py-3.5 px-4 text-center">
                                <div class="flex items-center justify-center gap-2">
                                    <a href="{{ route('admin.stalls.edit', $stall->id) }}" class="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-slate-100" title="Edit Stall">
                                        <i class="fa-solid fa-pen-to-square"></i>
                                    </a>
                                    @if($stall->status !== 'occupied')
                                        <form action="{{ route('admin.stalls.delete', $stall->id) }}" method="POST" onsubmit="return confirm('Delete Stall {{ $stall->stall_number }}?')">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100" title="Delete">
                                                <i class="fa-solid fa-trash"></i>
                                            </button>
                                        </form>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center py-8 text-slate-400">No stalls found matching criteria.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="p-4 border-t border-slate-100">
            {{ $stalls->links() }}
        </div>
    </div>

</div>
@endsection
