@extends('layouts.public')

@section('title', 'Apply for Market Stall')

@section('content')
<div class="bg-slate-900 text-white py-10 border-b border-slate-800">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <span class="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market</span>
        <h1 class="text-2xl sm:text-3xl font-black mt-1">Market Stall Rental Application</h1>
        <p class="text-xs sm:text-sm text-slate-300 mt-1">
            Complete the application form below. Our Municipal Economic Enterprise Development Office (MEEDO) will evaluate your business credentials.
        </p>
    </div>
</div>

<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        
        @if ($errors->any())
            <div class="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <div class="font-bold mb-1">Please correct the following errors:</div>
                <ul class="list-disc pl-4 space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('public.apply.submit') }}" method="POST" enctype="multipart/form-data" class="space-y-8">
            @csrf

            <!-- 1. Stall Preference -->
            <div>
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">1</span>
                    <span>Stall Selection & Preference</span>
                </h3>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Target Market Section *</label>
                        <select name="preferred_section_id" id="preferred_section_id" required
                                class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                            <option value="">-- Choose Section --</option>
                            @foreach($sections as $sec)
                                <option value="{{ $sec->id }}" {{ (old('preferred_section_id') == $sec->id || (isset($selectedStall) && $selectedStall->market_section_id == $sec->id)) ? 'selected' : '' }}>
                                    {{ $sec->name }} ({{ $sec->code }}) - Base: ₱{{ number_format($sec->default_monthly_rate, 2) }}/mo
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Preferred Specific Stall (Optional)</label>
                        <select name="preferred_stall_id" id="preferred_stall_id"
                                class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                            <option value="">-- Any Available Stall in Section --</option>
                            @foreach($availableStalls as $st)
                                <option value="{{ $st->id }}" {{ (old('preferred_stall_id') == $st->id || (isset($selectedStall) && $selectedStall->id == $st->id)) ? 'selected' : '' }}>
                                    {{ $st->stall_number }} ({{ $st->size_sqm }} sqm) - ₱{{ number_format($st->monthly_rate, 2) }}/mo
                                </option>
                            @endforeach
                        </select>
                    </div>
                </div>
            </div>

            <!-- 2. Applicant Information -->
            <div>
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">2</span>
                    <span>Applicant Personal Information</span>
                </h3>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div class="sm:col-span-2">
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Full Applicant Name *</label>
                        <input type="text" name="applicant_name" value="{{ old('applicant_name', auth()->user()?->name) }}" required
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="e.g. Maria Clara Santos">
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Contact Phone Number *</label>
                        <input type="text" name="phone" value="{{ old('phone', auth()->user()?->phone) }}" required
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="0918-123-4567">
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                        <input type="email" name="email" value="{{ old('email', auth()->user()?->email) }}" required
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="maria@example.com">
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Barangay & Street Address in Basista *</label>
                        <input type="text" name="address" value="{{ old('address', auth()->user()?->address) }}" required
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="e.g. Brgy. Poblacion, Basista, Pangasinan">
                    </div>
                </div>
            </div>

            <!-- 3. Business Details -->
            <div>
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">3</span>
                    <span>Business Details</span>
                </h3>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Proposed Business / Trade Name *</label>
                        <input type="text" name="business_name" value="{{ old('business_name', auth()->user()?->business_name) }}" required
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="e.g. Maria Fresh Farm Produce & Fruits">
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Nature / Line of Merchandise *</label>
                        <input type="text" name="business_type" value="{{ old('business_type') }}" required
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="e.g. Fresh Meat, Seafood, RTW Clothing, Grains">
                    </div>
                </div>
            </div>

            <!-- 4. Required Supporting Documents -->
            <div>
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">4</span>
                    <span>Document Uploads (Scanned or Clear Photo)</span>
                </h3>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <label class="block text-xs font-bold text-slate-800 mb-1">1. Valid Government ID</label>
                        <p class="text-[11px] text-slate-500 mb-2">PhilID, Driver's License, Voter's ID (JPEG, PNG, PDF up to 4MB)</p>
                        <input type="file" name="valid_id" class="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
                    </div>

                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <label class="block text-xs font-bold text-slate-800 mb-1">2. Barangay Business Clearance</label>
                        <p class="text-[11px] text-slate-500 mb-2">Issued by your Barangay of residence in Basista</p>
                        <input type="file" name="barangay_clearance" class="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
                    </div>

                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <label class="block text-xs font-bold text-slate-800 mb-1">3. 2x2 ID Photo</label>
                        <p class="text-[11px] text-slate-500 mb-2">White background recent picture</p>
                        <input type="file" name="id_photo" class="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
                    </div>

                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <label class="block text-xs font-bold text-slate-800 mb-1">4. DTI Registration / Mayor's Permit</label>
                        <p class="text-[11px] text-slate-500 mb-2">If existing or DTI application receipt</p>
                        <input type="file" name="dti_permit" class="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100">
                    </div>
                </div>
            </div>

            <!-- Agreement -->
            <div class="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-start gap-3 text-xs text-emerald-900">
                <input type="checkbox" id="terms" required class="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 border-emerald-300">
                <label for="terms" class="cursor-pointer">
                    I hereby certify that all information supplied above is true and correct to the best of my knowledge. I agree to abide by the Market Code Ordinances and sanitation regulations of the Municipality of Basista, Pangasinan.
                </label>
            </div>

            <!-- Submit Button -->
            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <a href="{{ route('public.stalls') }}" class="py-2.5 px-4 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Cancel
                </a>
                <button type="submit" class="py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-md flex items-center gap-2">
                    <i class="fa-solid fa-paper-plane"></i>
                    <span>Submit Lease Application</span>
                </button>
            </div>
        </form>

    </div>
</div>
@endsection
