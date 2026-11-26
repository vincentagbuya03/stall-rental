import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function Home({ sections, totalStalls, availableStalls, occupiedStalls, occupancyRate, featuredStalls }) {
    return (
        <PublicLayout>
            <Head title="Home - Basista Public Market Stall Rental & Monitoring" />

            {/* Hero Section */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white py-16 sm:py-24 border-b border-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-4 backdrop-blur-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                            <span>Official Municipal Market Portal</span>
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                            Basista Public Market <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
                                Stall Rental & Payment System
                            </span>
                        </h1>
                        <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed font-normal">
                            Explore available municipal market stalls, review official lease rates, submit tenancy applications online, and track payment billings seamlessly.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link 
                                href="/stalls" 
                                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/25 flex items-center gap-2">
                                <i className="fa-solid fa-map-location-dot"></i>
                                <span>Browse Stalls & Interactive Map</span>
                            </Link>
                            <Link 
                                href="/apply" 
                                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm transition backdrop-blur-xs flex items-center gap-2">
                                <i className="fa-solid fa-file-pen"></i>
                                <span>Apply for Stall Rental</span>
                            </Link>
                            <Link 
                                href="/track" 
                                className="px-4 py-3 rounded-xl bg-transparent hover:bg-white/5 text-slate-300 hover:text-white text-xs font-semibold transition flex items-center gap-1.5">
                                <i className="fa-solid fa-magnifying-glass"></i>
                                <span>Track Application</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md">
                        <span className="text-xs font-semibold text-slate-500 block">Total Stalls</span>
                        <div className="text-2xl font-black text-slate-900 mt-1">{totalStalls}</div>
                        <span className="text-[11px] text-slate-400 mt-0.5 block">Across {sections.length} Sections</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md">
                        <span className="text-xs font-semibold text-slate-500 block">Available for Rent</span>
                        <div className="text-2xl font-black text-emerald-600 mt-1">{availableStalls}</div>
                        <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block">Open for applications</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md">
                        <span className="text-xs font-semibold text-slate-500 block">Occupied Stalls</span>
                        <div className="text-2xl font-black text-blue-600 mt-1">{occupiedStalls}</div>
                        <span className="text-[11px] text-blue-700 font-semibold mt-0.5 block">{occupancyRate}% Occupancy Rate</span>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md">
                        <span className="text-xs font-semibold text-slate-500 block">Treasury Cashier</span>
                        <div className="text-sm font-black text-slate-900 mt-2 flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                            <span>GCash & Cash Ready</span>
                        </div>
                        <span className="text-[11px] text-slate-400 mt-0.5 block">Daily official receipts</span>
                    </div>
                </div>
            </div>

            {/* Market Sections Overview */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Market Zoning</span>
                        <h2 className="text-2xl font-black text-slate-900 mt-1">Designated Market Sections</h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Explore sections organized according to municipal sanitation and zoning ordinance.</p>
                    </div>
                    <Link href="/stalls" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
                        <span>View all stalls</span>
                        <i className="fa-solid fa-arrow-right text-[10px]"></i>
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {sections.map(sec => (
                        <div key={sec.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                                        {sec.code}
                                    </span>
                                    <span className="text-xs font-bold text-slate-500">
                                        {sec.stalls_count} Total Stalls
                                    </span>
                                </div>
                                <h3 className="text-lg font-black text-slate-900">{sec.name}</h3>
                                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{sec.description || 'Designated market trade section.'}</p>
                            </div>

                            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                                <div>
                                    <span className="text-slate-400 block text-[10px]">Available</span>
                                    <span className="font-bold text-emerald-600">{sec.available_stalls_count ?? 0} Vacant</span>
                                </div>
                                <Link 
                                    href={`/stalls?section_id=${sec.id}`}
                                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-bold transition">
                                    View Stalls
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Featured Available Stalls */}
            {featuredStalls && featuredStalls.length > 0 && (
                <div className="bg-slate-100/70 border-y border-slate-200 py-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Ready for Occupancy</span>
                                <h2 className="text-2xl font-black text-slate-900 mt-1">Available Stalls for Lease</h2>
                            </div>
                            <Link href="/stalls?status=available" className="text-xs font-bold text-emerald-700 hover:underline">
                                View all available stalls →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {featuredStalls.map(stall => (
                                <div key={stall.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                                Available
                                            </span>
                                            <span className="text-xs font-mono font-semibold text-slate-400">{stall.section.code}</span>
                                        </div>
                                        <h3 className="text-xl font-black text-slate-900">{stall.stall_number}</h3>
                                        <p className="text-xs text-slate-500">{stall.section.name}</p>

                                        <div className="bg-slate-50 rounded-xl p-3 my-3 text-xs space-y-1 border border-slate-100">
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">Floor Dimension:</span>
                                                <span className="font-bold text-slate-800">{stall.size_sqm} m²</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">Monthly Lease:</span>
                                                <span className="font-extrabold text-emerald-700">₱{Number(stall.monthly_rate).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 pt-2">
                                        <Link href={`/stalls/${stall.id}`} className="py-2 text-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                            Details
                                        </Link>
                                        <Link href={`/apply?stall_id=${stall.id}`} className="py-2 text-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs">
                                            Apply Now
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}
