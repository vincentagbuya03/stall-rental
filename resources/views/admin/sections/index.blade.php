@extends('layouts.app')

@section('title', 'Market Sections')

@section('content')
<div class="space-y-6" x-data="{ addModal: false }">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Market Sections & Enterprise Zones</h2>
            <p class="text-xs text-slate-500 mt-0.5">Partitioning and monthly baseline rate configuration for Basista Public Market.</p>
        </div>
        <button @click="addModal = true" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
            <i class="fa-solid fa-plus"></i>
            <span>Add Market Section</span>
        </button>
    </div>

    <!-- Sections Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        @foreach($sections as $sec)
            <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl shadow-xs" style="background-color: {{ $sec->color ?? '#10b981' }}">
                            <i class="fa-solid {{ $sec->icon ?? 'fa-store' }}"></i>
                        </div>
                        <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                            {{ $sec->code }}
                        </span>
                    </div>

                    <h3 class="font-extrabold text-base text-slate-900">{{ $sec->name }}</h3>
                    <div class="text-xs text-slate-400 font-semibold mt-0.5">{{ $sec->floor }}</div>

                    <p class="text-xs text-slate-500 mt-3 leading-relaxed">
                        {{ $sec->description ?? 'No specific description provided.' }}
                    </p>
                </div>

                <div class="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs">
                    <div class="flex justify-between">
                        <span class="text-slate-400">Default Monthly Rate:</span>
                        <span class="font-black text-emerald-700">₱{{ number_format($sec->default_monthly_rate, 2) }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-slate-400">Total Stalls Installed:</span>
                        <span class="font-bold text-slate-800">{{ $sec->stalls_count }} Units</span>
                    </div>
                    <div class="pt-2">
                        <a href="{{ route('admin.stalls.index', ['section_id' => $sec->id]) }}" class="block w-full text-center py-2 px-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold border border-slate-200 transition">
                            View {{ $sec->code }} Stalls Inventory →
                        </a>
                    </div>
                </div>
            </div>
        @endforeach
    </div>

    <!-- Add Section Modal -->
    <div x-show="addModal" class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" style="display: none;">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative" @click.away="addModal = false">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 class="text-base font-bold text-slate-900">Add New Market Section</h3>
                <button @click="addModal = false" class="text-slate-400 hover:text-slate-700">
                    <i class="fa-solid fa-xmark text-lg"></i>
                </button>
            </div>

            <form action="{{ route('admin.sections.store') }}" method="POST" class="space-y-4 text-xs">
                @csrf

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Section Name *</label>
                    <input type="text" name="name" required placeholder="e.g. Souvenirs & Crafts Wing"
                           class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Code * (Short, unique)</label>
                        <input type="text" name="code" required placeholder="e.g. SOUV"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 uppercase font-mono">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Floor / Wing *</label>
                        <input type="text" name="floor" required value="Ground Floor"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Default Monthly Rate (₱) *</label>
                        <input type="number" step="0.01" name="default_monthly_rate" required value="2000.00"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Base Rate / sqm (₱)</label>
                        <input type="number" step="0.01" name="base_rate_per_sqm" value="200.00"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Icon (FontAwesome)</label>
                        <input type="text" name="icon" value="fa-store" placeholder="e.g. fa-basket-shopping"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Badge Color (Hex)</label>
                        <input type="text" name="color" value="#059669" placeholder="#059669"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>
                </div>

                <div>
                    <label class="block font-semibold text-slate-700 mb-1">Description</label>
                    <textarea name="description" rows="2" class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
                </div>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button type="button" @click="addModal = false" class="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 font-semibold">
                        Cancel
                    </button>
                    <button type="submit" class="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                        Save Section
                    </button>
                </div>
            </form>
        </div>
    </div>

</div>
@endsection
