import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

const statusBadge = (status) => {
    switch (status) {
        case 'pending':
            return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        case 'under_review':
            return 'bg-blue-100 text-blue-800 border-blue-300';
        case 'approved':
            return 'bg-emerald-100 text-emerald-800 border-emerald-300';
        case 'rejected':
            return 'bg-rose-100 text-rose-800 border-rose-300';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-300';
    }
};

const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
    });

export default function Track({ application, search }) {
    const [query, setQuery] = useState(search || '');

    const handleSubmit = (e) => {
        e.preventDefault();
        router.get('/track', { query }, { preserveState: true });
    };

    const reviewed = application && ['under_review', 'approved'].includes(application.status);
    const approved = application?.status === 'approved';
    const rejected = application?.status === 'rejected';

    return (
        <PublicLayout>
            <Head title="Track Rental Application - Basista Public Market" />

            <div className="bg-slate-900 text-white py-10 border-b border-slate-800">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market</span>
                    <h1 className="text-2xl sm:text-3xl font-black mt-1">Application Status Tracker</h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                        Enter your Application Reference Number or registered email to verify the current evaluation status.
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs mb-8">
                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                                <i className="fa-solid fa-magnifying-glass text-sm"></i>
                            </span>
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                required
                                placeholder="Enter Reference Number (e.g. APP-2026-0001) or Email"
                                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                            />
                        </div>
                        <button
                            type="submit"
                            className="py-2.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm">
                            Track Application
                        </button>
                    </form>
                </div>

                {search && !application && (
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
                        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-xl mx-auto mb-3">
                            <i className="fa-solid fa-file-circle-xmark"></i>
                        </div>
                        <h3 className="text-base font-bold text-slate-800">No application found</h3>
                        <p className="text-xs text-slate-500 mt-1">
                            We couldn't find an application matching &quot;<span className="font-bold">{search}</span>&quot;.
                            Please double-check your reference code or contact the market office.
                        </p>
                    </div>
                )}

                {application && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
                            <div>
                                <span className="text-xs text-slate-400 font-semibold uppercase">Application Ref:</span>
                                <h2 className="text-xl font-black font-mono text-slate-900">{application.reference_no}</h2>
                            </div>
                            <div>
                                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusBadge(application.status)}`}>
                                    {application.status.replace('_', ' ').toUpperCase()}
                                </span>
                            </div>
                        </div>

                        <div className="py-4">
                            <div className="grid grid-cols-4 gap-2 text-center text-xs">
                                <div>
                                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center mx-auto mb-1">
                                        <i className="fa-solid fa-check text-xs"></i>
                                    </div>
                                    <div className="font-bold text-slate-800">Submitted</div>
                                    <div className="text-[10px] text-slate-400">{formatDate(application.created_at)}</div>
                                </div>

                                <div>
                                    <div
                                        className={`w-8 h-8 rounded-full ${
                                            reviewed ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                                        } font-bold flex items-center justify-center mx-auto mb-1`}>
                                        {reviewed ? <i className="fa-solid fa-check text-xs"></i> : 2}
                                    </div>
                                    <div className="font-bold text-slate-800">Under Review</div>
                                    <div className="text-[10px] text-slate-400">MEEDO Verification</div>
                                </div>

                                <div>
                                    <div
                                        className={`w-8 h-8 rounded-full ${
                                            approved
                                                ? 'bg-emerald-600 text-white'
                                                : rejected
                                                  ? 'bg-rose-600 text-white'
                                                  : 'bg-slate-200 text-slate-500'
                                        } font-bold flex items-center justify-center mx-auto mb-1`}>
                                        {approved ? (
                                            <i className="fa-solid fa-check text-xs"></i>
                                        ) : rejected ? (
                                            <i className="fa-solid fa-xmark text-xs"></i>
                                        ) : (
                                            3
                                        )}
                                    </div>
                                    <div className="font-bold text-slate-800">{rejected ? 'Rejected' : 'Approved'}</div>
                                    <div className="text-[10px] text-slate-400">Final Decision</div>
                                </div>

                                <div>
                                    <div
                                        className={`w-8 h-8 rounded-full ${
                                            approved ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                                        } font-bold flex items-center justify-center mx-auto mb-1`}>
                                        {approved ? <i className="fa-solid fa-key text-xs"></i> : 4}
                                    </div>
                                    <div className="font-bold text-slate-800">Stall Turnover</div>
                                    <div className="text-[10px] text-slate-400">Lease Executed</div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <div>
                                <span className="text-slate-400">Applicant Name:</span>
                                <div className="font-bold text-slate-800 text-sm mt-0.5">{application.applicant_name}</div>
                            </div>
                            <div>
                                <span className="text-slate-400">Registered Business:</span>
                                <div className="font-bold text-slate-800 text-sm mt-0.5">{application.business_name}</div>
                            </div>
                            <div>
                                <span className="text-slate-400">Target Section:</span>
                                <div className="font-bold text-slate-800 mt-0.5">
                                    {application.preferredSection?.name ?? 'Any'}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-400">Requested Stall:</span>
                                <div className="font-bold text-slate-800 mt-0.5">
                                    {application.preferredStall?.stall_number ?? 'Auto-assign available'}
                                </div>
                            </div>
                            <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                                <span className="text-slate-400">Official Evaluation Remarks:</span>
                                <div className="font-medium text-slate-700 mt-0.5 italic">
                                    {application.remarks ?? 'Application is on queue for initial documentary verification.'}
                                </div>
                            </div>
                        </div>

                        {approved && (
                            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
                                <div className="font-bold flex items-center gap-2 text-sm text-emerald-950">
                                    <i className="fa-solid fa-circle-check text-emerald-600"></i>
                                    <span>Congratulations! Your Stall Rental is Approved.</span>
                                </div>
                                <p>
                                    Your Lease Contract has been generated. Please proceed to the Basista Municipal Hall MEEDO office
                                    to sign your formal contract, submit initial advance and deposit to the Treasury, and receive your
                                    stall keys.
                                </p>
                                <div className="pt-1">
                                    <Link href="/login" className="font-bold text-emerald-800 underline">
                                        Sign in to your vendor portal account
                                    </Link>{' '}
                                    to view your billing statements and lease contract.
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
