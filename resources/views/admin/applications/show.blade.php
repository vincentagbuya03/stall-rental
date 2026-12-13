@extends('layouts.app')

@section('title', 'Review Application ' . $application->reference_no)

@section('content')
<div class="space-y-6">

    <div class="flex items-center justify-between">
        <a href="{{ route('admin.applications.index') }}" class="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Applications</span>
        </a>
        <span class="px-3 py-1 rounded-full text-xs font-bold border {{ $application->status_badge }}">
            Status: {{ ucfirst(str_replace('_', ' ', $application->status)) }}
        </span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left 2 Cols: Details & Documents -->
        <div class="lg:col-span-2 space-y-6">
            
            <!-- Applicant Bio Card -->
            <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                <div class="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                    <div>
                        <span class="text-xs text-slate-400 font-mono font-bold uppercase">Reference Code</span>
                        <h2 class="text-xl font-black font-mono text-slate-900">{{ $application->reference_no }}</h2>
                    </div>
                    <div class="text-right text-xs text-slate-400">
                        Date Filed: {{ $application->created_at->format('M d, Y h:i A') }}
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Applicant Full Name</span>
                        <div class="text-sm font-bold text-slate-900 mt-0.5">{{ $application->applicant_name }}</div>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Contact Information</span>
                        <div class="text-sm font-bold text-slate-900 mt-0.5">{{ $application->phone }}</div>
                        <div class="text-[11px] text-slate-500">{{ $application->email }}</div>
                    </div>

                    <div class="sm:col-span-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Barangay Residence</span>
                        <div class="text-sm font-bold text-slate-900 mt-0.5">{{ $application->address }}</div>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Business Trade Name</span>
                        <div class="text-sm font-bold text-emerald-700 mt-0.5">{{ $application->business_name }}</div>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Nature of Business</span>
                        <div class="text-sm font-bold text-slate-900 mt-0.5">{{ $application->business_type }}</div>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Requested Section</span>
                        <div class="text-sm font-bold text-slate-900 mt-0.5">{{ $application->preferredSection->name ?? 'Any' }}</div>
                    </div>

                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                        <span class="text-slate-400 font-semibold uppercase">Requested Stall Code</span>
                        <div class="text-sm font-mono font-bold text-slate-900 mt-0.5">{{ $application->preferredStall->stall_number ?? 'Auto-Assign Available' }}</div>
                    </div>
                </div>
            </div>

            <!-- Uploaded Documents Preview -->
            <div class="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <i class="fa-solid fa-folder-open text-emerald-600"></i>
                    <span>Submitted Verification Documents</span>
                </h3>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <!-- Valid ID -->
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                        <div>
                            <div class="font-bold text-slate-800">1. Government Valid ID</div>
                            <p class="text-[11px] text-slate-400 mt-0.5">PhilID, Driver's License, or Passport</p>
                        </div>
                        <div class="pt-3">
                            @if($application->valid_id_path)
                                <a href="{{ \App\Services\FileStorageService::url($application->valid_id_path) }}" target="_blank" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold inline-flex items-center gap-1.5 text-[11px]">
                                    <i class="fa-solid fa-eye"></i> View Document
                                </a>
                            @else
                                <span class="text-slate-400 italic">No document file attached</span>
                            @endif
                        </div>
                    </div>

                    <!-- Barangay Clearance -->
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                        <div>
                            <div class="font-bold text-slate-800">2. Barangay Business Clearance</div>
                            <p class="text-[11px] text-slate-400 mt-0.5">Basista LGU barangay clearance</p>
                        </div>
                        <div class="pt-3">
                            @if($application->barangay_clearance_path)
                                <a href="{{ \App\Services\FileStorageService::url($application->barangay_clearance_path) }}" target="_blank" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold inline-flex items-center gap-1.5 text-[11px]">
                                    <i class="fa-solid fa-eye"></i> View Document
                                </a>
                            @else
                                <span class="text-slate-400 italic">No document file attached</span>
                            @endif
                        </div>
                    </div>

                    <!-- 2x2 Photo -->
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                        <div>
                            <div class="font-bold text-slate-800">3. 2x2 ID Photo</div>
                            <p class="text-[11px] text-slate-400 mt-0.5">Stallholder official picture</p>
                        </div>
                        <div class="pt-3">
                            @if($application->id_photo_path)
                                <a href="{{ \App\Services\FileStorageService::url($application->id_photo_path) }}" target="_blank" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold inline-flex items-center gap-1.5 text-[11px]">
                                    <i class="fa-solid fa-eye"></i> View Photo
                                </a>
                            @else
                                <span class="text-slate-400 italic">No photo attached</span>
                            @endif
                        </div>
                    </div>

                    <!-- DTI / Mayor's Permit -->
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                        <div>
                            <div class="font-bold text-slate-800">4. DTI / Mayor's Permit</div>
                            <p class="text-[11px] text-slate-400 mt-0.5">Business name registry</p>
                        </div>
                        <div class="pt-3">
                            @if($application->dti_permit_path)
                                <a href="{{ \App\Services\FileStorageService::url($application->dti_permit_path) }}" target="_blank" class="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold inline-flex items-center gap-1.5 text-[11px]">
                                    <i class="fa-solid fa-eye"></i> View Document
                                </a>
                            @else
                                <span class="text-slate-400 italic">No certificate attached</span>
                            @endif
                        </div>
                    </div>
                </div>
            </div>

        </div>

        <!-- Right Col: Review & Approval Workflow -->
        <div class="space-y-6">
            <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <h3 class="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <i class="fa-solid fa-stamp text-emerald-600"></i>
                    <span>Official Evaluation Decision</span>
                </h3>

                <form action="{{ route('admin.applications.review', $application->id) }}" method="POST" class="space-y-4 text-xs" x-data="{ decision: '{{ $application->status === 'approved' ? 'approved' : 'approved' }}' }">
                    @csrf

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Evaluation Action *</label>
                        <select name="action" x-model="decision" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-semibold">
                            <option value="approved">Approve & Execute Lease Contract</option>
                            <option value="under_review">Mark Under Review (Require Inspection)</option>
                            <option value="rejected">Reject Application</option>
                        </select>
                    </div>

                    <!-- Fields shown when approving -->
                    <div x-show="decision === 'approved'" class="space-y-3 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                        <div class="font-bold text-emerald-950 flex items-center gap-1.5">
                            <i class="fa-solid fa-key text-emerald-600"></i>
                            <span>Stall Assignment & Contract Terms</span>
                        </div>

                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Assign Stall *</label>
                            <select name="assigned_stall_id" class="w-full px-3 py-2 rounded-xl border border-emerald-300 outline-none bg-white">
                                @if($application->preferredStall && $application->preferredStall->status === 'available')
                                    <option value="{{ $application->preferredStall->id }}" selected>
                                        {{ $application->preferredStall->stall_number }} (Preferred) - ₱{{ number_format($application->preferredStall->monthly_rate, 2) }}/mo
                                    </option>
                                @endif
                                @foreach($availableStalls as $st)
                                    @if(!$application->preferredStall || $application->preferredStall->id !== $st->id)
                                        <option value="{{ $st->id }}">
                                            {{ $st->stall_number }} ({{ $st->section->name }}) - ₱{{ number_format($st->monthly_rate, 2) }}/mo
                                        </option>
                                    @endif
                                @endforeach
                            </select>
                        </div>

                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Lease Start Date *</label>
                            <input type="date" name="start_date" value="{{ date('Y-m-01') }}"
                                   class="w-full px-3 py-2 rounded-xl border border-emerald-300 outline-none bg-white">
                        </div>

                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Lease End Date (1 Year standard) *</label>
                            <input type="date" name="end_date" value="{{ date('Y-m-d', strtotime('+1 year')) }}"
                                   class="w-full px-3 py-2 rounded-xl border border-emerald-300 outline-none bg-white">
                        </div>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Evaluation Remarks / Feedback to Applicant *</label>
                        <textarea name="remarks" rows="3" required placeholder="e.g. Approved. Requirements verified and stall assigned."
                                  class="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-emerald-500">{{ old('remarks', $application->remarks) }}</textarea>
                    </div>

                    <button type="submit" class="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-2">
                        <i class="fa-solid fa-check-double"></i>
                        <span>Save Evaluation & Process</span>
                    </button>
                </form>
            </div>

            <!-- Reviewer Log -->
            @if($application->reviewer)
                <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-xs space-y-1">
                    <span class="text-slate-400 font-semibold uppercase">Last Reviewed By:</span>
                    <div class="font-bold text-slate-800">{{ $application->reviewer->name }}</div>
                    <div class="text-[11px] text-slate-500">{{ $application->reviewed_at?->format('M d, Y h:i A') }}</div>
                </div>
            @endif

        </div>

    </div>

</div>
@endsection
