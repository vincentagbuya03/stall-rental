@extends('layouts.app')

@section('title', 'Market Notices')

@section('content')
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h2 class="text-xl font-black text-slate-900">Official Market Communications</h2>
            <p class="text-xs text-slate-500 mt-0.5">Notices of Delinquency, Inspection advisories, and administrative directives from MEEDO.</p>
        </div>
    </div>

    <!-- Notices List -->
    <div class="space-y-4">
        @forelse($notices as $n)
            <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                <div class="space-y-2 flex-1">
                    <div class="flex items-center gap-3">
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border {{ $n->type === 'notice_of_delinquency' ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-purple-100 text-purple-800 border-purple-300' }}">
                            {{ ucwords(str_replace('_', ' ', $n->type)) }}
                        </span>
                        <span class="text-xs font-mono font-bold text-slate-400">#{{ $n->notice_number }}</span>
                        <span class="text-xs text-slate-400">• {{ $n->created_at->format('M d, Y') }}</span>
                    </div>

                    <h3 class="text-base font-extrabold text-slate-900">{{ $n->title }}</h3>
                    <p class="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        {{ $n->message }}
                    </p>

                    @if($n->deadline_date)
                        <div class="text-xs text-rose-600 font-bold flex items-center gap-1.5">
                            <i class="fa-solid fa-clock"></i>
                            <span>Compliance Deadline: {{ $n->deadline_date->format('F d, Y') }}</span>
                        </div>
                    @endif
                </div>

                <div class="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 text-right">
                    @if($n->status === 'issued')
                        <form action="{{ route('vendor.notices.acknowledge', $n->id) }}" method="POST">
                            @csrf
                            <button type="submit" class="w-full px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs">
                                <i class="fa-solid fa-check mr-1"></i> Acknowledge
                            </button>
                        </form>
                    @else
                        <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-block text-center">
                            <i class="fa-solid fa-check text-xs"></i> Acknowledged
                        </span>
                    @endif
                </div>

            </div>
        @empty
            <div class="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                <i class="fa-solid fa-bell-slash text-3xl text-slate-300 mb-2"></i>
                <h3 class="text-base font-bold text-slate-800">No notices</h3>
                <p class="text-xs text-slate-500 mt-1">You have no pending regulatory communications or delinquency notices.</p>
            </div>
        @endforelse
    </div>

    @if($notices->hasPages())
        <div class="p-4 bg-white rounded-2xl border border-slate-200">
            {{ $notices->links() }}
        </div>
    @endif

</div>
@endsection
