@extends('layouts.public')

@section('title', 'Market Stalls & Floor Map')

@section('content')
<div class="bg-slate-900 text-white py-10 border-b border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <span class="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market</span>
                <h1 class="text-2xl sm:text-3xl font-black mt-1">Stall Directory & Availability Map</h1>
                <p class="text-xs sm:text-sm text-slate-300 mt-1">Browse stalls by section, check rental pricing, and view live occupancy status.</p>
            </div>
            <div class="flex items-center gap-3">
                <a href="{{ route('public.apply') }}" class="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition shadow-md flex items-center gap-2">
                    <i class="fa-solid fa-file-pen"></i>
                    <span>Apply for Stall</span>
                </a>
            </div>
        </div>

        <!-- Legend Statuses -->
        <div class="mt-6 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-4 text-xs">
            <span class="text-slate-400 font-semibold">Status Legend:</span>
            <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
                <span class="text-slate-300">Available</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-blue-500"></span>
                <span class="text-slate-300">Occupied</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-amber-500"></span>
                <span class="text-slate-300">Under Maintenance</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-purple-500"></span>
                <span class="text-slate-300">Reserved</span>
            </div>
        </div>
    </div>
</div>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

    <!-- Filter & Search Bar -->
    <div class="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs mb-8">
        <form action="{{ route('public.stalls') }}" method="GET" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Search Stall / Location</label>
                <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <i class="fa-solid fa-search text-xs"></i>
                    </span>
                    <input type="text" name="search" value="{{ $search }}" placeholder="e.g. WET-M01 or East Gate"
                           class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none">
                </div>
            </div>

            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Market Section</label>
                <select name="section_id" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                    <option value="">All Market Sections</option>
                    @foreach($sections as $sec)
                        <option value="{{ $sec->id }}" {{ $sectionId == $sec->id ? 'selected' : '' }}>
                            {{ $sec->name }} ({{ $sec->code }})
                        </option>
                    @endforeach
                </select>
            </div>

            <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Occupancy Status</label>
                <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                    <option value="">All Statuses</option>
                    <option value="available" {{ $status == 'available' ? 'selected' : '' }}>Available for Rent</option>
                    <option value="occupied" {{ $status == 'occupied' ? 'selected' : '' }}>Occupied</option>
                    <option value="under_maintenance" {{ $status == 'under_maintenance' ? 'selected' : '' }}>Under Maintenance</option>
                    <option value="reserved" {{ $status == 'reserved' ? 'selected' : '' }}>Reserved</option>
                </select>
            </div>

            <div class="flex gap-2">
                <button type="submit" class="flex-1 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
                    Filter Stalls
                </button>
                <a href="{{ route('public.stalls') }}" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-semibold flex items-center justify-center">
                    Reset
                </a>
            </div>
        </form>
    </div>

    <!-- Stalls Directory Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        @forelse($stalls as $stall)
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                <div>
                    <!-- Card Top Header -->
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border {{ $stall->status_badge }}">
                            {{ ucfirst(str_replace('_', ' ', $stall->status)) }}
                        </span>
                        <span class="text-xs font-mono font-semibold text-slate-400">{{ $stall->section->code }}</span>
                    </div>

                    <!-- Stall Number -->
                    <h3 class="text-xl font-black text-slate-900">{{ $stall->stall_number }}</h3>
                    <p class="text-xs text-slate-500 mt-0.5 font-medium">{{ $stall->section->name }}</p>

                    <!-- Details Box -->
                    <div class="bg-slate-50 rounded-xl p-3 my-3 text-xs space-y-1.5 border border-slate-100">
                        <div class="flex justify-between">
                            <span class="text-slate-500">Floor Area:</span>
                            <span class="font-bold text-slate-800">{{ $stall->size_sqm }} m²</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-500">Monthly Rent:</span>
                            <span class="font-extrabold text-emerald-700">₱{{ number_format($stall->monthly_rate, 2) }}</span>
                        </div>
                        @if($stall->daily_rate)
                            <div class="flex justify-between">
                                <span class="text-slate-500">Daily Rate:</span>
                                <span class="text-slate-700 font-semibold">₱{{ number_format($stall->daily_rate, 2) }}/day</span>
                            </div>
                        @endif
                        <div class="flex justify-between pt-1 border-t border-slate-200/60">
                            <span class="text-slate-500">Location:</span>
                            <span class="text-slate-700 truncate max-w-[140px] text-right">{{ $stall->location_notes ?? 'Standard Corridor' }}</span>
                        </div>
                    </div>
                </div>

                <!-- Action Button -->
                <div class="pt-2">
                    @if($stall->status === 'available')
                        <div class="grid grid-cols-2 gap-2">
                            <a href="{{ route('public.stalls.show', $stall->id) }}" class="py-2 text-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                View Specs
                            </a>
                            <a href="{{ route('public.apply', ['stall_id' => $stall->id]) }}" class="py-2 text-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs">
                                Apply Now
                            </a>
                        </div>
                    @else
                        <a href="{{ route('public.stalls.show', $stall->id) }}" class="block w-full py-2 text-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                            View Stall Details
                        </a>
                    @endif
                </div>
            </div>
        @empty
            <div class="col-span-full text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                <i class="fa-solid fa-filter-circle-xmark text-3xl text-slate-400 mb-2"></i>
                <h3 class="text-sm font-bold text-slate-800">No market stalls match your filter criteria.</h3>
                <p class="text-xs text-slate-500 mt-1">Try resetting the search keywords or section dropdown.</p>
                <div class="mt-4">
                    <a href="{{ route('public.stalls') }}" class="py-2 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold inline-block">
                        Clear All Filters
                    </a>
                </div>
            </div>
        @endforelse
    </div>

    <!-- Pagination -->
    <div class="mt-8">
        {{ $stalls->links() }}
    </div>

</div>
@endsection
