import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

const statusBadge = (status) => {
    switch (status) {
        case 'available':
            return 'bg-emerald-100 text-emerald-800 border-emerald-300';
        case 'occupied':
            return 'bg-blue-100 text-blue-800 border-blue-300';
        case 'under_maintenance':
            return 'bg-amber-100 text-amber-800 border-amber-300';
        case 'reserved':
            return 'bg-purple-100 text-purple-800 border-purple-300';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-300';
    }
};

const peso = (amount) =>
    `₱${Number(amount).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

export default function StallDetail({ stall }) {
    const dailyRate = stall.daily_rate ?? stall.monthly_rate / 30;

    return (
        <PublicLayout>
            <Head title={`Stall #${stall.stall_number} - Basista Public Market`} />

            <div className="bg-slate-900 text-white py-10 border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/stalls"
                        className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 mb-3">
                        <i className="fa-solid fa-arrow-left"></i>
                        <span>Back to Stalls Directory</span>
                    </Link>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                                {stall.section?.code} Section
                            </span>
                            <h1 className="text-3xl font-black mt-0.5">Market Stall #{stall.stall_number}</h1>
                            <p className="text-xs sm:text-sm text-slate-300 mt-1">
                                {stall.section?.name} &middot; {stall.section?.floor}
                            </p>
                        </div>
                        <div>
                            <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${statusBadge(stall.status)}`}>
                                {stall.status.replace('_', ' ')}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                            <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                                <i className="fa-solid fa-circle-info text-emerald-600"></i>
                                <span>Stall Specifications &amp; Amenities</span>
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-6">
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs text-slate-400 font-semibold uppercase">Floor Area</span>
                                    <div className="text-2xl font-black text-slate-900 mt-1">
                                        {stall.size_sqm} <span className="text-sm font-normal text-slate-500">sq. meters</span>
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs text-slate-400 font-semibold uppercase">Monthly Rental Fee</span>
                                    <div className="text-2xl font-black text-emerald-700 mt-1">{peso(stall.monthly_rate)}</div>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs text-slate-400 font-semibold uppercase">Daily Rate Option</span>
                                    <div className="text-lg font-bold text-slate-800 mt-1">{peso(dailyRate)} / day</div>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-xs text-slate-400 font-semibold uppercase">Building Floor / Wing</span>
                                    <div className="text-lg font-bold text-slate-800 mt-1">{stall.section?.floor}</div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Location Notes</h3>
                                    <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        {stall.location_notes ??
                                            'Centrally located within Basista Public Market aisle with standard pedestrian foot traffic.'}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Section Description</h3>
                                    <p className="text-sm text-slate-700 leading-relaxed">{stall.section?.description}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
                            <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                                <i className="fa-solid fa-list-check text-emerald-600"></i>
                                <span>Municipal Lease Requirements Checklist</span>
                            </h2>
                            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                                <li className="flex items-start gap-2.5">
                                    <i className="fa-solid fa-circle-check text-emerald-600 mt-0.5"></i>
                                    <span>Valid Government-issued ID (e.g. PhilID / Driver's License / Voter's ID / Passport).</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <i className="fa-solid fa-circle-check text-emerald-600 mt-0.5"></i>
                                    <span>Barangay Business Clearance from Basista, Pangasinan.</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <i className="fa-solid fa-circle-check text-emerald-600 mt-0.5"></i>
                                    <span>2x2 ID colored picture with white background.</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <i className="fa-solid fa-circle-check text-emerald-600 mt-0.5"></i>
                                    <span>DTI Business Name Registration (or Mayor's Permit application slip).</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <i className="fa-solid fa-circle-check text-emerald-600 mt-0.5"></i>
                                    <span>Initial Security Deposit (2 months) &amp; 1 Month Advance Rental upon contract approval.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                            <h3 className="font-bold text-slate-900 text-base mb-2">Lease this Stall</h3>
                            <p className="text-xs text-slate-500 mb-6">
                                Stalls are awarded on a first-come, first-evaluated basis following Municipal Market Code standards.
                            </p>

                            {stall.status === 'available' ? (
                                <div className="space-y-3">
                                    <Link
                                        href={`/apply?stall_id=${stall.id}`}
                                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm text-center block">
                                        <i className="fa-solid fa-file-pen mr-2"></i>
                                        <span>Submit Rental Application</span>
                                    </Link>
                                    <p className="text-[11px] text-center text-slate-400">Takes less than 3 minutes to apply online.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                                        <i className="fa-solid fa-lock text-slate-400 text-xl"></i>
                                        <div className="text-xs font-bold text-slate-700">Currently Not Available</div>
                                        <p className="text-[11px] text-slate-500">
                                            This stall is currently {stall.status.replace('_', ' ')}.
                                        </p>
                                    </div>
                                    <Link
                                        href="/stalls"
                                        className="mt-4 block w-full py-2.5 px-4 rounded-xl border border-slate-300 text-center text-xs font-bold text-slate-700 hover:bg-slate-50">
                                        Browse Other Available Stalls
                                    </Link>
                                </>
                            )}
                        </div>

                        <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm space-y-3">
                            <h3 className="font-bold text-sm text-white flex items-center gap-2">
                                <i className="fa-solid fa-headset text-emerald-400"></i>
                                <span>Market Administrator Office</span>
                            </h3>
                            <p className="text-xs text-slate-300 leading-relaxed">
                                Have questions regarding market stall lease guidelines or municipal fees? Visit us at Basista Municipal Hall or email MEEDO.
                            </p>
                            <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 space-y-1">
                                <div><strong className="text-white">Email:</strong> meedo@basista.gov.ph</div>
                                <div><strong className="text-white">Office:</strong> MEEDO, 2nd Flr, Municipal Hall</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
