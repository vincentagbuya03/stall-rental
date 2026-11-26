import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function ApplySuccess({ application }) {
    return (
        <PublicLayout>
            <Head title="Application Submitted - Basista Public Market" />

            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto mb-4">
                        <i className="fa-solid fa-circle-check"></i>
                    </div>

                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">Application Received</span>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                        Stall Rental Application Submitted!
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-md mx-auto">
                        Your application has been logged into the Basista MEEDO public market registry for official review.
                    </p>

                    <div className="my-6 p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 text-left space-y-3">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                            <span className="text-xs text-slate-500 font-semibold uppercase">Application Reference Code:</span>
                            <span className="text-lg font-mono font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                                {application.reference_no}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                                <span className="text-slate-400">Applicant:</span>
                                <div className="font-bold text-slate-800">{application.applicant_name}</div>
                            </div>
                            <div>
                                <span className="text-slate-400">Proposed Business:</span>
                                <div className="font-bold text-slate-800">{application.business_name}</div>
                            </div>
                            <div>
                                <span className="text-slate-400">Preferred Section:</span>
                                <div className="font-bold text-slate-800">
                                    {application.preferredSection?.name ?? 'General'}
                                </div>
                            </div>
                            <div>
                                <span className="text-slate-400">Preferred Stall:</span>
                                <div className="font-bold text-slate-800">
                                    {application.preferredStall?.stall_number ?? 'Any Available'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-left bg-blue-50/70 p-4 rounded-xl border border-blue-200 text-xs text-blue-900 space-y-1 mb-6">
                        <div className="font-bold flex items-center gap-1.5 text-blue-950">
                            <i className="fa-solid fa-circle-info"></i>
                            <span>What happens next?</span>
                        </div>
                        <p>1. The Municipal Economic Enterprise Development Office will verify your uploaded documents.</p>
                        <p>
                            2. You will be contacted via SMS / phone ({application.phone}) or email regarding your stall inspection
                            and contract signing.
                        </p>
                        <p>3. You can track your real-time application status anytime using your reference code.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            href={`/track?query=${application.reference_no}`}
                            className="w-full sm:w-auto py-2.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm">
                            Track Application Status
                        </Link>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="w-full sm:w-auto py-2.5 px-5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition">
                            <i className="fa-solid fa-print mr-1"></i> Print Stub
                        </button>
                        <Link
                            href="/"
                            className="w-full sm:w-auto py-2.5 px-5 rounded-xl text-slate-600 hover:text-slate-900 font-semibold text-xs transition">
                            Return to Home
                        </Link>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
