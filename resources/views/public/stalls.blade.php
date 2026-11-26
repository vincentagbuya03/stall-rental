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

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" x-data="{ 
    viewMode: 'grid',
    selectedStall: null,
    openStallModal(stall) {
        this.selectedStall = stall;
        const modal = document.getElementById('stall-spec-modal');
        if (modal) {
            modal.showModal();
        }
    },
    closeStallModal() {
        const modal = document.getElementById('stall-spec-modal');
        if (modal) {
            modal.close();
        }
    }
}">

    <!-- Filter & Search Bar + View Toggle -->
    <div class="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs mb-8">
        <form action="{{ route('public.stalls') }}" method="GET" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
            <div>
                <label for="search-input" class="block text-xs font-semibold text-slate-700 mb-1">Search Stall / Location</label>
                <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                        <i class="fa-solid fa-search text-xs"></i>
                    </span>
                    <input type="search" id="search-input" name="search" value="{{ $search }}" placeholder="e.g. WET-M01 or East Gate"
                           class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none">
                </div>
            </div>

            <div>
                <label for="section-select" class="block text-xs font-semibold text-slate-700 mb-1">Market Section</label>
                <select id="section-select" name="section_id" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                    <option value="">All Market Sections</option>
                    @foreach($sections as $sec)
                        <option value="{{ $sec->id }}" {{ $sectionId == $sec->id ? 'selected' : '' }}>
                            {{ $sec->name }} ({{ $sec->code }})
                        </option>
                    @endforeach
                </select>
            </div>

            <div>
                <label for="status-select" class="block text-xs font-semibold text-slate-700 mb-1">Occupancy Status</label>
                <select id="status-select" name="status" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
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

        <!-- View Switcher Tabs -->
        <div class="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                <button type="button" @click="viewMode = 'grid'" 
                        :class="viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
                        class="px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5">
                    <i class="fa-solid fa-grip"></i>
                    <span>Card Grid</span>
                </button>
                <button type="button" @click="viewMode = 'map'" 
                        :class="viewMode === 'map' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'"
                        class="px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5">
                    <i class="fa-solid fa-map-location-dot"></i>
                    <span>Interactive Floor Map</span>
                </button>
            </div>

            <div class="text-xs text-slate-500">
                Showing <span class="font-bold text-slate-800">{{ $stalls->total() }}</span> total registered stalls
            </div>
        </div>
    </div>

    <!-- VIEW 1: Standard Stalls Directory Cards -->
    <div x-show="viewMode === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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
                    <h2 class="text-xl font-black text-slate-900">{{ $stall->stall_number }}</h2>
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

    <!-- VIEW 2: Interactive 2D Floor Plan Map -->
    <div x-show="viewMode === 'map'" x-cloak class="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
                <h2 class="text-lg font-black text-slate-900 flex items-center gap-2">
                    <i class="fa-solid fa-building text-emerald-600"></i>
                    <span>Basista Public Market Floor Plan Layout</span>
                </h2>
                <p class="text-xs text-slate-500 mt-0.5">Click any stall box to view rental details and apply directly.</p>
            </div>
            
            <!-- Map Mini Legend -->
            <div class="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-md bg-emerald-500 inline-block"></span> Available</span>
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-md bg-blue-500 inline-block"></span> Occupied</span>
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-md bg-amber-500 inline-block"></span> Maintenance</span>
                <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-md bg-purple-500 inline-block"></span> Reserved</span>
            </div>
        </div>

        <!-- Section Clusters Grid -->
        <div class="space-y-6">
            @foreach($sections as $sec)
                @php
                    $sectionStalls = $stalls->where('section_id', $sec->id);
                @endphp
                <div class="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                    <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                            <h3 class="font-bold text-sm text-slate-800">{{ $sec->name }}</h3>
                            <span class="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                                {{ $sec->code }}
                            </span>
                        </div>
                        <span class="text-xs text-slate-500">{{ $sectionStalls->count() }} Stalls in Section</span>
                    </div>

                    <!-- Stall Grid Tiles for this section -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                        @forelse($sectionStalls as $stall)
                            @php
                                $colorClass = match($stall->status) {
                                    'available' => 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600',
                                    'occupied' => 'bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-600 hover:text-white hover:border-blue-600',
                                    'under_maintenance' => 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-600 hover:text-white hover:border-amber-600',
                                    'reserved' => 'bg-purple-50 border-purple-300 text-purple-800 hover:bg-purple-600 hover:text-white hover:border-purple-600',
                                    default => 'bg-slate-50 border-slate-300 text-slate-700'
                                };
                            @endphp
                            <button type="button" 
                                    @click="openStallModal({
                                        id: {{ $stall->id }},
                                        number: '{{ $stall->stall_number }}',
                                        section: '{{ $stall->section->name }}',
                                        section_code: '{{ $stall->section->code }}',
                                        status: '{{ $stall->status }}',
                                        size: '{{ $stall->size_sqm }}',
                                        rate: '{{ number_format($stall->monthly_rate, 2) }}',
                                        location: '{{ $stall->location_notes ?? 'Standard Corridor' }}',
                                        apply_url: '{{ route('public.apply', ['stall_id' => $stall->id]) }}',
                                        show_url: '{{ route('public.stalls.show', $stall->id) }}'
                                    })"
                                    class="p-3 rounded-xl border text-center transition flex flex-col items-center justify-center cursor-pointer shadow-2xs group {{ $colorClass }}">
                                <span class="text-xs font-black tracking-tight">{{ $stall->stall_number }}</span>
                                <span class="text-[10px] opacity-80 mt-0.5">{{ $stall->size_sqm }}m²</span>
                            </button>
                        @empty
                            <div class="col-span-full text-center py-4 text-xs text-slate-400 italic">
                                No stalls currently matching your filter in this section.
                            </div>
                        @endforelse
                    </div>
                </div>
            @endforeach
        </div>
    </div>

    <!-- Native Accessible Dialog Modal for Stall Specification (Google Chrome Modern Web Guidance compliant) -->
    <dialog id="stall-spec-modal" aria-labelledby="stall-modal-title" 
            class="rounded-3xl p-0 border-0 shadow-2xl bg-white max-w-md w-full mx-auto my-auto backdrop:bg-slate-900/60 backdrop:backdrop-blur-xs">
        <template x-if="selectedStall">
            <div class="p-6">
                <!-- Modal Header -->
                <div class="flex items-start justify-between pb-4 border-b border-slate-100">
                    <div>
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600" x-text="selectedStall.section"></span>
                        <h2 id="stall-modal-title" class="text-2xl font-black text-slate-900 mt-0.5" x-text="'Stall ' + selectedStall.number"></h2>
                    </div>
                    <form method="dialog">
                        <button value="cancel" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition" aria-label="Close dialog">
                            <i class="fa-solid fa-xmark text-sm"></i>
                        </button>
                    </form>
                </div>

                <!-- Modal Body -->
                <div class="py-5 space-y-3">
                    <div class="flex items-center justify-between text-xs">
                        <span class="text-slate-500">Occupancy Status:</span>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize"
                              :class="{
                                  'bg-emerald-100 text-emerald-800 border border-emerald-200': selectedStall.status === 'available',
                                  'bg-blue-100 text-blue-800 border border-blue-200': selectedStall.status === 'occupied',
                                  'bg-amber-100 text-amber-800 border border-amber-200': selectedStall.status === 'under_maintenance',
                                  'bg-purple-100 text-purple-800 border border-purple-200': selectedStall.status === 'reserved'
                              }"
                              x-text="selectedStall.status.replace('_', ' ')">
                        </span>
                    </div>

                    <div class="bg-slate-50 rounded-2xl p-4 text-xs space-y-2 border border-slate-100">
                        <div class="flex justify-between">
                            <span class="text-slate-500">Floor Dimension:</span>
                            <span class="font-bold text-slate-900" x-text="selectedStall.size + ' sq. meters'"></span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-500">Monthly Lease:</span>
                            <span class="font-black text-emerald-700 text-sm" x-text="'₱' + selectedStall.rate"></span>
                        </div>
                        <div class="flex justify-between pt-2 border-t border-slate-200/60">
                            <span class="text-slate-500">Location Notes:</span>
                            <span class="text-slate-700 font-medium" x-text="selectedStall.location"></span>
                        </div>
                    </div>
                </div>

                <!-- Modal Actions -->
                <div class="pt-2 flex gap-3">
                    <form method="dialog" class="flex-1">
                        <button value="cancel" autofocus class="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition">
                            Close
                        </button>
                    </form>
                    <template x-if="selectedStall.status === 'available'">
                        <a :href="selectedStall.apply_url" class="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center transition shadow-sm flex items-center justify-center gap-1.5">
                            <i class="fa-solid fa-file-pen text-xs"></i>
                            <span>Apply for Stall</span>
                        </a>
                    </template>
                </div>
            </div>
        </template>
    </dialog>

    <!-- Pagination -->
    <div x-show="viewMode === 'grid'" class="mt-8">
        {{ $stalls->links() }}
    </div>

</div>
@endsection
