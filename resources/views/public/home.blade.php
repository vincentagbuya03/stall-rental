@extends('layouts.public')

@section('title', 'Home - Basista Public Market')

@section('content')
<!-- Hero Section -->
<section class="relative bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white overflow-hidden py-16 lg:py-24">
    <!-- Background patterns -->
    <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
    
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div class="lg:col-span-7 space-y-6">
                <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>Official LGU Basista MEEDO Portal</span>
                </div>

                <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    Web-based Public Market Stall Rental and Payment Monitoring System
                </h1>
                
                <p class="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
                    A modernized municipal platform for the Municipality of Basista, Pangasinan. Explore available stalls in real-time, submit online lease applications, monitor monthly rental dues, and track electronic payments seamlessly.
                </p>

                <!-- Action Buttons -->
                <div class="flex flex-wrap items-center gap-4 pt-2">
                    <a href="{{ route('public.stalls') }}" class="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition shadow-lg shadow-emerald-500/25 flex items-center gap-2">
                        <i class="fa-solid fa-map-location-dot"></i>
                        <span>Explore Stalls & Floor Map</span>
                    </a>

                    <a href="{{ route('public.apply') }}" class="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm transition backdrop-blur-xs flex items-center gap-2">
                        <i class="fa-solid fa-file-signature"></i>
                        <span>Apply for Market Stall</span>
                    </a>

                    <a href="{{ route('public.track') }}" class="px-5 py-3.5 rounded-xl text-slate-300 hover:text-white font-semibold text-sm transition flex items-center gap-1.5">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <span>Track Application</span>
                    </a>
                </div>

                <!-- Capstone Team Ribbon -->
                <div class="pt-4 border-t border-slate-700/60 flex items-center gap-3 text-xs text-slate-400">
                    <span class="font-bold text-emerald-400 uppercase tracking-wider">Team A2:</span>
                    <span>Bermarie Dumo (Lead) • John Paul Cabuang • Jim Boy Dela Cruz • Joanna Carla Flor</span>
                </div>
            </div>

            <!-- Hero Stats Box -->
            <div class="lg:col-span-5">
                <div class="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl text-white space-y-6">
                    <div class="flex items-center justify-between border-b border-white/10 pb-4">
                        <div>
                            <div class="text-xs uppercase tracking-wider text-emerald-300 font-bold">Market Stall Capacity</div>
                            <div class="text-2xl font-black mt-0.5">Basista Public Market</div>
                        </div>
                        <div class="w-12 h-12 rounded-2xl bg-emerald-500/30 border border-emerald-400/40 flex items-center justify-center text-emerald-300 text-xl font-bold">
                            <i class="fa-solid fa-building-circle-check"></i>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="bg-slate-900/60 rounded-2xl p-4 border border-white/5">
                            <div class="text-xs text-slate-400 font-medium">Total Stalls</div>
                            <div class="text-3xl font-extrabold text-white mt-1">{{ $totalStalls }}</div>
                            <div class="text-[11px] text-slate-400 mt-1">Across 6 market wings</div>
                        </div>

                        <div class="bg-slate-900/60 rounded-2xl p-4 border border-white/5">
                            <div class="text-xs text-emerald-400 font-medium">Available to Rent</div>
                            <div class="text-3xl font-extrabold text-emerald-400 mt-1">{{ $availableStalls }}</div>
                            <div class="text-[11px] text-slate-400 mt-1">Open for application</div>
                        </div>

                        <div class="bg-slate-900/60 rounded-2xl p-4 border border-white/5">
                            <div class="text-xs text-blue-400 font-medium">Occupied Stalls</div>
                            <div class="text-3xl font-extrabold text-blue-400 mt-1">{{ $occupiedStalls }}</div>
                            <div class="text-[11px] text-slate-400 mt-1">Active vendor leases</div>
                        </div>

                        <div class="bg-slate-900/60 rounded-2xl p-4 border border-white/5">
                            <div class="text-xs text-amber-400 font-medium">Occupancy Rate</div>
                            <div class="text-3xl font-extrabold text-amber-400 mt-1">{{ $occupancyRate }}%</div>
                            <div class="text-[11px] text-slate-400 mt-1">High tenant utilization</div>
                        </div>
                    </div>

                    <div class="pt-2">
                        <a href="{{ route('public.stalls') }}" class="block w-full text-center py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs transition">
                            View Live Stall Map & Directory →
                        </a>
                    </div>
                </div>
            </div>

        </div>
    </div>
</section>

<!-- Market Sections Overview -->
<section class="py-16 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-12">
            <span class="text-xs font-bold text-emerald-600 uppercase tracking-widest">Market Zoning & Sections</span>
            <h2 class="text-3xl font-extrabold text-slate-900 mt-1">Explore Basista Public Market Wings</h2>
            <p class="text-slate-500 text-sm mt-2">
                The public market complex is partitioned into designated enterprise zones compliant with municipal sanitation and commercial safety standards.
            </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @foreach($sections as $sec)
                <div class="rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition bg-white group hover:border-emerald-300">
                    <div class="flex items-center justify-between mb-4">
                        <div class="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl shadow-xs" style="background-color: {{ $sec->color ?? '#10b981' }}">
                            <i class="fa-solid {{ $sec->icon ?? 'fa-store' }}"></i>
                        </div>
                        <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                            {{ $sec->code }}
                        </span>
                    </div>

                    <h3 class="font-bold text-base text-slate-900 group-hover:text-emerald-700 transition">{{ $sec->name }}</h3>
                    <p class="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{{ $sec->description }}</p>

                    <div class="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                        <div>
                            <span class="text-slate-400">Base Monthly:</span>
                            <div class="font-bold text-slate-800">₱{{ number_format($sec->default_monthly_rate, 2) }}</div>
                        </div>
                        <div class="text-right">
                            <span class="text-slate-400">Available:</span>
                            <div class="font-bold {{ $sec->available_stalls_count > 0 ? 'text-emerald-600' : 'text-slate-400' }}">
                                {{ $sec->available_stalls_count }} of {{ $sec->stalls_count }}
                            </div>
                        </div>
                    </div>

                    <div class="mt-4">
                        <a href="{{ route('public.stalls', ['section_id' => $sec->id]) }}" class="block text-center py-2 px-3 rounded-lg bg-slate-50 hover:bg-emerald-50 text-xs font-semibold text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-200 transition">
                            View {{ $sec->code }} Stalls
                        </a>
                    </div>
                </div>
            @endforeach
        </div>
    </div>
</section>

<!-- Featured Available Stalls -->
<section class="py-16 bg-slate-100">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
                <span class="text-xs font-bold text-emerald-700 uppercase tracking-widest">Immediate Vacancy</span>
                <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Available Stalls Ready for Lease</h2>
                <p class="text-slate-500 text-xs sm:text-sm mt-1">Submit your application online to secure prime commercial stall locations.</p>
            </div>
            <a href="{{ route('public.stalls') }}" class="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1">
                <span>View All Stalls</span>
                <i class="fa-solid fa-arrow-right"></i>
            </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            @forelse($featuredStalls as $stall)
                <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <i class="fa-solid fa-circle-check text-[10px] mr-1"></i> Available
                        </span>
                        <span class="text-xs text-slate-400 font-mono">{{ $stall->section->code }}</span>
                    </div>

                    <div class="text-xl font-extrabold text-slate-900">Stall #{{ $stall->stall_number }}</div>
                    <div class="text-xs text-slate-500 font-medium mt-0.5">{{ $stall->section->name }}</div>

                    <div class="bg-slate-50 rounded-xl p-3 my-4 space-y-1.5 text-xs">
                        <div class="flex justify-between">
                            <span class="text-slate-500">Floor Area:</span>
                            <span class="font-bold text-slate-800">{{ $stall->size_sqm }} sqm</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-500">Monthly Rent:</span>
                            <span class="font-extrabold text-emerald-700">₱{{ number_format($stall->monthly_rate, 2) }}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-500">Location:</span>
                            <span class="text-slate-700 truncate max-w-[150px]">{{ $stall->location_notes ?? 'Main aisle' }}</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        <a href="{{ route('public.stalls.show', $stall->id) }}" class="py-2 px-3 text-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            Details
                        </a>
                        <a href="{{ route('public.apply', ['stall_id' => $stall->id]) }}" class="py-2 px-3 text-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs">
                            Apply Now
                        </a>
                    </div>
                </div>
            @empty
                <div class="col-span-3 text-center py-10 bg-white rounded-2xl border border-dashed border-slate-300">
                    <i class="fa-solid fa-store-slash text-3xl text-slate-400 mb-2"></i>
                    <p class="text-sm font-semibold text-slate-700">All market stalls are currently occupied or reserved.</p>
                    <p class="text-xs text-slate-400 mt-1">Check back periodically or contact MEEDO for waitlist opportunities.</p>
                </div>
            @endforelse
        </div>
    </div>
</section>

<!-- How It Works 4-Step Process -->
<section class="py-16 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-3xl mx-auto mb-14">
            <span class="text-xs font-bold text-emerald-600 uppercase tracking-widest">Lease Process</span>
            <h2 class="text-3xl font-extrabold text-slate-900 mt-1">How Stall Rental & Payment Works</h2>
            <p class="text-slate-500 text-sm mt-2">
                A transparent, streamlined workflow designed for stallholders and municipal administrators.
            </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div class="relative bg-slate-50 rounded-2xl p-6 border border-slate-200 text-center">
                <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg mx-auto mb-4 shadow-sm">
                    1
                </div>
                <h3 class="font-bold text-slate-900 text-sm mb-2">Select Market Stall</h3>
                <p class="text-xs text-slate-500 leading-relaxed">
                    Browse the stall directory and visual section map to find an available stall matching your business nature.
                </p>
            </div>

            <div class="relative bg-slate-50 rounded-2xl p-6 border border-slate-200 text-center">
                <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg mx-auto mb-4 shadow-sm">
                    2
                </div>
                <h3 class="font-bold text-slate-900 text-sm mb-2">Submit Online Application</h3>
                <p class="text-xs text-slate-500 leading-relaxed">
                    Fill out vendor details and upload required documents (Barangay Clearance, Valid ID, 2x2 Photo, DTI).
                </p>
            </div>

            <div class="relative bg-slate-50 rounded-2xl p-6 border border-slate-200 text-center">
                <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg mx-auto mb-4 shadow-sm">
                    3
                </div>
                <h3 class="font-bold text-slate-900 text-sm mb-2">Approval & Contract Execution</h3>
                <p class="text-xs text-slate-500 leading-relaxed">
                    MEEDO reviews credentials, assigns stall, and generates an official Lease Agreement with account login credentials.
                </p>
            </div>

            <div class="relative bg-slate-50 rounded-2xl p-6 border border-slate-200 text-center">
                <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg mx-auto mb-4 shadow-sm">
                    4
                </div>
                <h3 class="font-bold text-slate-900 text-sm mb-2">Monthly Billing & Payments</h3>
                <p class="text-xs text-slate-500 leading-relaxed">
                    Receive Statement of Account monthly. Pay via GCash/Maya or at Treasury cashier to receive verified Official Receipts.
                </p>
            </div>
        </div>
    </div>
</section>

<!-- Capstone Team Presentation Showcase Banner -->
<section class="py-12 bg-slate-900 text-white border-t border-slate-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-gradient-to-r from-emerald-900/60 to-slate-800/80 border border-emerald-500/30 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div class="space-y-2 text-center md:text-left">
                <div class="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 uppercase tracking-wide">
                    Capstone Project Presentation System
                </div>
                <h3 class="text-xl sm:text-2xl font-black">Team A2 - Approved Capstone Project</h3>
                <p class="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    "Web-based Public Market Stall Rental and Payment Monitoring System for Basista, Pangasinan"
                </p>
                <div class="text-xs text-emerald-400 font-medium pt-1">
                    Leader: Bermarie De Guzman Dumo • Members: John Paul Bacani Cabuang, Jim Boy Tomas Dela Cruz, Joanna Carla Mislang Flor
                </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-3 shrink-0">
                <a href="{{ route('login.quick', 'admin') }}" class="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition text-center shadow-md">
                    Launch Admin Dashboard →
                </a>
                <a href="{{ route('login.quick', 'collector') }}" class="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition text-center shadow-md">
                    Launch Treasury Cashier →
                </a>
            </div>
        </div>
    </div>
</section>
@endsection
