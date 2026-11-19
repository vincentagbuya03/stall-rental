@extends('layouts.app')

@section('title', 'Notice ' . $notice->notice_number)

@section('content')
<div class="space-y-6">

    <div class="no-print flex items-center justify-between">
        <a href="{{ route('admin.notices.index') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Notices</span>
        </a>
        <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
            <i class="fa-solid fa-print"></i>
            <span>Print Official Notice Letter</span>
        </button>
    </div>

    <!-- Printable Official Notice Letter -->
    <div class="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm max-w-3xl mx-auto print:border-none print:shadow-none print:p-0">
        
        <!-- Header -->
        <div class="text-center pb-6 border-b-2 border-slate-900 space-y-1">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-600">Republic of the Philippines</div>
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-600">Province of Pangasinan • Municipality of Basista</div>
            <div class="text-base font-black uppercase text-slate-900">Municipal Economic Enterprise Development Office (MEEDO)</div>
            <div class="text-xs font-bold text-emerald-800 uppercase tracking-widest mt-1">Basista Public Market Administration</div>
            <div class="text-xs text-slate-500">Official Regulatory Communication</div>
        </div>

        <div class="flex justify-between items-center my-6 text-xs text-slate-600">
            <div>
                <strong>Notice Reference #:</strong> <span class="font-mono font-bold text-slate-900">{{ $notice->notice_number }}</span>
            </div>
            <div>
                <strong>Date Issued:</strong> {{ $notice->created_at->format('F d, Y') }}
            </div>
        </div>

        <!-- Addressee -->
        <div class="my-6 text-xs sm:text-sm text-slate-800 space-y-1">
            <div class="font-bold uppercase text-slate-900">TO: {{ strtoupper($notice->vendor->name) }}</div>
            <div>Stallholder, <strong>{{ $notice->stall ? 'Stall No. ' . $notice->stall->stall_number : 'Basista Public Market' }}</strong></div>
            <div class="text-slate-600">{{ $notice->vendor->business_name }}</div>
            <div class="text-slate-600">{{ $notice->vendor->address }}</div>
        </div>

        <!-- Subject Line -->
        <div class="my-6 p-3 bg-slate-100 rounded-xl font-bold text-xs sm:text-sm text-slate-900">
            <strong>SUBJECT:</strong> {{ strtoupper($notice->title) }}
        </div>

        <!-- Body -->
        <div class="text-xs sm:text-sm text-slate-800 leading-relaxed space-y-4 text-justify">
            <p>Dear Stallholder {{ $notice->vendor->name }},</p>
            
            <p>
                Please be formally advised that pursuant to the records of the Basista Public Market Administration and the Office of the Municipal Treasurer:
            </p>

            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 italic">
                "{{ $notice->message }}"
            </div>

            @if($notice->deadline_date)
                <p>
                    You are hereby given until <strong>{{ $notice->deadline_date->format('F d, Y') }}</strong> to appear at the Municipal Treasury or MEEDO Office to comply with this notice or settle any accrued delinquencies.
                </p>
            @endif

            <p>
                Failure to comply within the specified period may compel this office to initiate administrative remedies provided under Municipal Ordinance No. 2024-03, including the padlocking of the subject stall, revocation of market lease privileges, and reassignment to qualified applicants.
            </p>

            <p>Your prompt compliance and cooperation are earnestly requested.</p>
        </div>

        <!-- Signatures -->
        <div class="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs">
            <div>
                <span class="text-slate-400">Issued by:</span>
                <div class="border-t border-slate-800 pt-1 mt-8 font-bold text-slate-900">
                    MARKET ADMINISTRATOR / MEEDO HEAD
                    <div class="text-[10px] text-slate-500 font-normal">Municipality of Basista, Pangasinan</div>
                </div>
            </div>

            <div class="text-right">
                <span class="text-slate-400">Concurred by:</span>
                <div class="border-t border-slate-800 pt-1 mt-8 font-bold text-slate-900">
                    MUNICIPAL TREASURER
                    <div class="text-[10px] text-slate-500 font-normal">Municipal Treasury Office</div>
                </div>
            </div>
        </div>

    </div>

</div>
@endsection
