@extends('layouts.app')

@section('title', 'Contract ' . $contract->contract_number)

@section('content')
<div class="space-y-6">

    <!-- Top Action Bar (No Print) -->
    <div class="no-print flex items-center justify-between">
        <a href="{{ route('admin.contracts.index') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Contracts</span>
        </a>
        <div class="flex items-center gap-2">
            <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5">
                <i class="fa-solid fa-print"></i>
                <span>Print Official Contract</span>
            </button>
            @if($contract->status === 'active')
                <form action="{{ route('admin.contracts.terminate', $contract->id) }}" method="POST" onsubmit="return confirm('Are you sure you want to terminate this contract and vacate the stall?')">
                    @csrf
                    <button type="submit" class="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition">
                        Terminate Lease
                    </button>
                </form>
            @endif
        </div>
    </div>

    <!-- Official Printable Legal Contract Document -->
    <div class="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm max-w-4xl mx-auto print:border-none print:shadow-none print:p-0">
        
        <!-- Republic of the Philippines Header -->
        <div class="text-center pb-6 border-b-2 border-slate-900 space-y-1">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-600">Republic of the Philippines</div>
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-600">Province of Pangasinan</div>
            <div class="text-base font-black uppercase text-slate-900">Municipality of Basista</div>
            <div class="text-xs font-bold text-emerald-800 uppercase tracking-widest mt-1">Office of the Municipal Economic Enterprise Development Office (MEEDO)</div>
            <div class="text-xs text-slate-500">Basista Public Market Administration</div>
        </div>

        <div class="text-center my-6">
            <h1 class="text-xl font-black uppercase tracking-wide text-slate-900">Contract of Lease for Public Market Stall</h1>
            <div class="text-xs font-mono font-bold text-slate-500 mt-1">Contract No.: {{ $contract->contract_number }}</div>
        </div>

        <!-- Preamble -->
        <div class="text-xs sm:text-sm text-slate-800 leading-relaxed space-y-4 text-justify">
            <p>
                <strong>KNOW ALL MEN BY THESE PRESENTS:</strong>
            </p>
            <p>
                This Contract of Lease is entered into and executed this 
                <strong>{{ $contract->start_date->format('jS \d\a\y \o\f F, Y') }}</strong>, at Basista, Pangasinan, Philippines, by and between:
            </p>
            <p class="pl-4 border-l-2 border-slate-300">
                The <strong>MUNICIPAL GOVERNMENT OF BASISTA, PANGASINAN</strong>, represented herein by its Municipal Mayor and the Market Administrator of MEEDO, hereinafter referred to as the <strong>"LESSOR"</strong>;
            </p>
            <p class="text-center font-bold">- and -</p>
            <p class="pl-4 border-l-2 border-slate-300">
                <strong>{{ strtoupper($contract->vendor->name) }}</strong>, of legal age, Filipino, residing at {{ $contract->vendor->address }}, operating under the trade name <strong>"{{ strtoupper($contract->vendor->business_name) }}"</strong>, hereinafter referred to as the <strong>"LESSEE"</strong>.
            </p>

            <div class="pt-4 space-y-3">
                <div class="font-bold uppercase text-slate-900">WITNESSETH:</div>
                <p>
                    <strong>1. SUBJECT OF LEASE:</strong> The LESSOR hereby leases unto the LESSEE, and the LESSEE accepts the lease of that commercial market space designated as <strong>Stall No. {{ $contract->stall->stall_number }}</strong>, located at {{ $contract->stall->section->name }}, {{ $contract->stall->section->floor }}, Basista Public Market, containing an area of approximately <strong>{{ $contract->stall->size_sqm }} square meters</strong>.
                </p>
                <p>
                    <strong>2. TERM:</strong> The lease shall be for a period of one (1) year commencing on <strong>{{ $contract->start_date->format('F d, Y') }}</strong> and expiring on <strong>{{ $contract->end_date->format('F d, Y') }}</strong>, renewable under mutual agreement and subject to good standing compliance.
                </p>
                <p>
                    <strong>3. RENTAL RATE & DUE DATES:</strong> The LESSEE agrees to pay a monthly rental fee of <strong>₱{{ number_format($contract->monthly_rental, 2) }} PESOS</strong>, Philippine Currency, payable on or before the <strong>{{ $contract->payment_due_day }}th day</strong> of each calendar month at the Office of the Municipal Treasurer or via sanctioned digital payment channels.
                </p>
                <p>
                    <strong>4. SECURITY DEPOSIT & ADVANCE:</strong> The LESSEE has deposited the amount of <strong>₱{{ number_format($contract->security_deposit, 2) }}</strong> as security deposit and <strong>₱{{ number_format($contract->advance_payment, 2) }}</strong> as one month advance rental.
                </p>
                <p>
                    <strong>5. SANITATION & MARKET ORDINANCE:</strong> The LESSEE covenants to maintain utmost cleanliness, practice daily solid waste segregation, calibrate all trade measuring devices periodically, and strictly adhere to Municipal Market Ordinance No. 2024-03.
                </p>
                <p>
                    <strong>6. DELINQUENCY & PENALTY:</strong> Delay in payment of more than thirty (30) days shall subject the stallholder to statutory surcharges and a formal Notice of Delinquency, failure of which shall authorize the LESSOR to pad-lock and declare the stall vacant.
                </p>
            </div>
        </div>

        <!-- Signatures Block -->
        <div class="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs">
            <div class="space-y-12">
                <div>For the LESSOR (LGU Basista):</div>
                <div class="border-t border-slate-900 pt-2 font-bold text-slate-900">
                    <div>HON. MUNICIPAL MAYOR</div>
                    <div class="text-[10px] text-slate-500 font-normal">Municipality of Basista, Pangasinan</div>
                </div>
            </div>

            <div class="space-y-12 text-right">
                <div>For the LESSEE (Stallholder):</div>
                <div class="border-t border-slate-900 pt-2 font-bold text-slate-900">
                    <div>{{ strtoupper($contract->vendor->name) }}</div>
                    <div class="text-[10px] text-slate-500 font-normal">Stallholder / Vendor</div>
                </div>
            </div>
        </div>

        <!-- Notary / Witness Section -->
        <div class="mt-10 pt-6 border-t border-slate-200 text-center text-[10px] text-slate-400">
            Signed in the presence of the Municipal Economic Enterprise Development Officer (MEEDO) and Municipal Treasurer.
        </div>

    </div>

</div>
@endsection
