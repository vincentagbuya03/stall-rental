@extends('layouts.app')

@section('title', 'Stall Maintenance')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Report Stall Maintenance & Repairs</h2>
            <p class="text-xs text-slate-500 mt-0.5">Submit repair requests for water faucets, electrical fixtures, roofing leaks, or drainage.</p>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left: Form -->
        <div class="lg:col-span-1">
            <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-2">
                    <i class="fa-solid fa-screwdriver-wrench text-emerald-600"></i>
                    <span>New Repair Request</span>
                </h3>

                @if ($errors->any())
                    <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                        <ul class="list-disc pl-4 space-y-1">
                            @foreach ($errors->all() as $error)
                                <li>{{ $error }}</li>
                            @endforeach
                        </ul>
                    </div>
                @endif

                <form action="{{ route('vendor.maintenance.store') }}" method="POST" class="space-y-4 text-xs">
                    @csrf

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Affected Stall *</label>
                        <select name="stall_id" required class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium">
                            @foreach($myStalls as $st)
                                <option value="{{ $st->id }}">Stall #{{ $st->stall_number }} ({{ $st->section->name }})</option>
                            @endforeach
                        </select>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Issue Category *</label>
                        <select name="category" required class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-semibold">
                            <option value="Plumbing">Plumbing & Water Facility</option>
                            <option value="Electrical">Electrical & Lighting</option>
                            <option value="Roofing">Roofing & Leakage</option>
                            <option value="Structure">Roller Shutter / Counter Structure</option>
                            <option value="Sanitation">Drainage & Waste Trap</option>
                        </select>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Urgency Level *</label>
                        <select name="urgency" required class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium">
                            <option value="low">Low (Minor upkeep)</option>
                            <option value="medium" selected>Medium (Standard repair)</option>
                            <option value="high">High (Affecting daily business)</option>
                            <option value="urgent">Urgent (Safety or flooding hazard)</option>
                        </select>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Issue Title *</label>
                        <input type="text" name="title" required placeholder="e.g. Faucet leaking underneath prep table"
                               class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Detailed Description *</label>
                        <textarea name="description" rows="3" required placeholder="Describe what needs repair..."
                                  class="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
                    </div>

                    <button type="submit" class="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm">
                        Submit Maintenance Ticket
                    </button>
                </form>
            </div>
        </div>

        <!-- Right: Tickets History -->
        <div class="lg:col-span-2 space-y-4">
            <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <i class="fa-solid fa-clock-rotate-left text-emerald-600"></i>
                    <span>Maintenance Request Tickets</span>
                </h3>

                <div class="space-y-3">
                    @forelse($requests as $r)
                        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-mono font-bold text-slate-900">#{{ $r->request_code }}</span>
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border {{ $r->status === 'completed' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300' }}">
                                    {{ strtoupper(str_replace('_', ' ', $r->status)) }}
                                </span>
                            </div>

                            <div class="font-bold text-slate-900 text-sm">[{{ $r->category }}] {{ $r->title }}</div>
                            <p class="text-slate-600">{{ $r->description }}</p>

                            @if($r->admin_notes)
                                <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-[11px]">
                                    <strong>Engineering Feedback:</strong> {{ $r->admin_notes }}
                                </div>
                            @endif

                            <div class="text-[10px] text-slate-400 pt-1 border-t border-slate-200 flex justify-between">
                                <span>Stall #{{ $r->stall->stall_number }}</span>
                                <span>Filed: {{ $r->created_at->format('M d, Y h:i A') }}</span>
                            </div>
                        </div>
                    @empty
                        <div class="text-center py-10 text-slate-400 text-xs">
                            <i class="fa-solid fa-wrench text-2xl text-slate-300 mb-1"></i>
                            <p>No maintenance tickets submitted.</p>
                        </div>
                    @endforelse
                </div>

                @if($requests->hasPages())
                    <div class="pt-4 border-t border-slate-100">
                        {{ $requests->links() }}
                    </div>
                @endif
            </div>
        </div>

    </div>

</div>
@endsection
