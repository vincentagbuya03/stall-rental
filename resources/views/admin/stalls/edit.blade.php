@extends('layouts.app')

@section('title', 'Edit Stall #' . $stall->stall_number)

@section('content')
<div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
        <div>
            <h2 class="text-xl font-black text-slate-900">Edit Market Stall #{{ $stall->stall_number }}</h2>
            <p class="text-xs text-slate-500 mt-0.5">Update rental parameters or occupancy state.</p>
        </div>
        <a href="{{ route('admin.stalls.index') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900">
            ← Back to Inventory
        </a>
    </div>

    <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        @if ($errors->any())
            <div class="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <ul class="list-disc pl-4 space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('admin.stalls.update', $stall->id) }}" method="POST" class="space-y-4">
            @csrf
            @method('PUT')

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Stall Number / Code *</label>
                    <input type="text" name="stall_number" value="{{ old('stall_number', $stall->stall_number) }}" required
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none uppercase font-mono">
                </div>

                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Market Section *</label>
                    <select name="market_section_id" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                        @foreach($sections as $sec)
                            <option value="{{ $sec->id }}" {{ old('market_section_id', $stall->market_section_id) == $sec->id ? 'selected' : '' }}>
                                {{ $sec->name }} ({{ $sec->code }})
                            </option>
                        @endforeach
                    </select>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Size Area (sqm) *</label>
                    <input type="number" step="0.1" name="size_sqm" value="{{ old('size_sqm', $stall->size_sqm) }}" required
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                </div>

                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Monthly Rental Rate (₱) *</label>
                    <input type="number" step="0.01" name="monthly_rate" value="{{ old('monthly_rate', $stall->monthly_rate) }}" required
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                </div>

                <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Daily Rate (₱) (Optional)</label>
                    <input type="number" step="0.01" name="daily_rate" value="{{ old('daily_rate', $stall->daily_rate) }}"
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                </div>
            </div>

            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Occupancy Status *</label>
                <select name="status" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                    <option value="available" {{ old('status', $stall->status) == 'available' ? 'selected' : '' }}>Available for Rent</option>
                    <option value="occupied" {{ old('status', $stall->status) == 'occupied' ? 'selected' : '' }}>Occupied</option>
                    <option value="under_maintenance" {{ old('status', $stall->status) == 'under_maintenance' ? 'selected' : '' }}>Under Maintenance</option>
                    <option value="reserved" {{ old('status', $stall->status) == 'reserved' ? 'selected' : '' }}>Reserved</option>
                </select>
            </div>

            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Location Notes & Landmarks</label>
                <textarea name="location_notes" rows="2" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">{{ old('location_notes', $stall->location_notes) }}</textarea>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <a href="{{ route('admin.stalls.index') }}" class="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Cancel
                </a>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm">
                    Update Stall Details
                </button>
            </div>
        </form>
    </div>
</div>
@endsection
