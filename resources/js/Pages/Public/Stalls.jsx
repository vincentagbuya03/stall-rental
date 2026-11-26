import React, { useState, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function Stalls({ stalls, sections, sectionId, status, search }) {
    const [viewMode, setViewMode] = useState('grid');
    const [selectedStall, setSelectedStall] = useState(null);
    const modalRef = useRef(null);

    const [formState, setFormState] = useState({
        search: search || '',
        section_id: sectionId || '',
        status: status || ''
    });

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        router.get('/stalls', formState, { preserveState: true });
    };

    const handleReset = () => {
        setFormState({ search: '', section_id: '', status: '' });
        router.get('/stalls', {}, { preserveState: true });
    };

    const openStallModal = (stall) => {
        setSelectedStall(stall);
        modalRef.current?.showModal();
    };

    const closeStallModal = () => {
        modalRef.current?.close();
    };

    const getStatusBadge = (st) => {
        switch (st) {
            case 'available':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'occupied':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'under_maintenance':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'reserved':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            default:
                return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    return (
        <PublicLayout>
            <Head title="Stalls & Interactive Floor Map - Basista Public Market" />

            {/* Header Banner */}
            <div className="bg-slate-900 text-white py-10 border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Basista Public Market</span>
                            <h1 className="text-2xl sm:text-3xl font-black mt-1">Stall Directory & Availability Map</h1>
                            <p className="text-xs sm:text-sm text-slate-300 mt-1">Browse stalls by section, check rental pricing, and view live occupancy status.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link 
                                href="/apply" 
                                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition shadow-md flex items-center gap-2">
                                <i className="fa-solid fa-file-pen"></i>
                                <span>Apply for Stall</span>
                            </Link>
                        </div>
                    </div>

                    {/* Status Legend */}
                    <div className="mt-6 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-4 text-xs">
                        <span className="text-slate-400 font-semibold">Status Legend:</span>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                            <span className="text-slate-300">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                            <span className="text-slate-300">Occupied</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                            <span className="text-slate-300">Under Maintenance</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                            <span className="text-slate-300">Reserved</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Container */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Search & Filter Bar + View Toggle */}
                <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs mb-8">
                    <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                        <div>
                            <label htmlFor="search-input" className="block text-xs font-semibold text-slate-700 mb-1">Search Stall / Location</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                                    <i className="fa-solid fa-search text-xs"></i>
                                </span>
                                <input 
                                    type="search" 
                                    id="search-input" 
                                    value={formState.search}
                                    onChange={(e) => setFormState({ ...formState, search: e.target.value })}
                                    placeholder="e.g. WET-M01 or East Gate"
                                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="section-select" className="block text-xs font-semibold text-slate-700 mb-1">Market Section</label>
                            <select 
                                id="section-select" 
                                value={formState.section_id}
                                onChange={(e) => setFormState({ ...formState, section_id: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                                <option value="">All Market Sections</option>
                                {sections.map(sec => (
                                    <option key={sec.id} value={sec.id}>{sec.name} ({sec.code})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="status-select" className="block text-xs font-semibold text-slate-700 mb-1">Occupancy Status</label>
                            <select 
                                id="status-select" 
                                value={formState.status}
                                onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                                <option value="">All Statuses</option>
                                <option value="available">Available for Rent</option>
                                <option value="occupied">Occupied</option>
                                <option value="under_maintenance">Under Maintenance</option>
                                <option value="reserved">Reserved</option>
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <button type="submit" className="flex-1 py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
                                Filter Stalls
                            </button>
                            <button type="button" onClick={handleReset} className="py-2 px-3 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-semibold flex items-center justify-center">
                                Reset
                            </button>
                        </div>
                    </form>

                    {/* View Switcher Controls */}
                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                            <button 
                                type="button" 
                                onClick={() => setViewMode('grid')}
                                className={`px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5 ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}>
                                <i className="fa-solid fa-grip"></i>
                                <span>Card Grid View</span>
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setViewMode('map')}
                                className={`px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5 ${viewMode === 'map' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}>
                                <i className="fa-solid fa-map-location-dot"></i>
                                <span>Interactive Floor Map</span>
                            </button>
                        </div>

                        <div className="text-xs text-slate-500">
                            Showing <span className="font-bold text-slate-800">{stalls.total}</span> registered stalls
                        </div>
                    </div>
                </div>

                {/* VIEW 1: Card Grid */}
                {viewMode === 'grid' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {stalls.data && stalls.data.length > 0 ? (
                            stalls.data.map(stall => (
                                <div key={stall.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border capitalize ${getStatusBadge(stall.status)}`}>
                                                {stall.status.replace('_', ' ')}
                                            </span>
                                            <span className="text-xs font-mono font-semibold text-slate-400">{stall.section?.code}</span>
                                        </div>

                                        <h2 className="text-xl font-black text-slate-900">{stall.stall_number}</h2>
                                        <p className="text-xs text-slate-500 mt-0.5 font-medium">{stall.section?.name}</p>

                                        <div className="bg-slate-50 rounded-xl p-3 my-3 text-xs space-y-1.5 border border-slate-100">
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">Floor Area:</span>
                                                <span className="font-bold text-slate-800">{stall.size_sqm} m²</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-500">Monthly Rent:</span>
                                                <span className="font-extrabold text-emerald-700">₱{Number(stall.monthly_rate).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                            </div>
                                            <div className="flex justify-between pt-1 border-t border-slate-200/60">
                                                <span className="text-slate-500">Location:</span>
                                                <span className="text-slate-700 truncate max-w-[140px] text-right">{stall.location_notes || 'Standard Corridor'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        {stall.status === 'available' ? (
                                            <div className="grid grid-cols-2 gap-2">
                                                <button 
                                                    type="button" 
                                                    onClick={() => openStallModal(stall)} 
                                                    className="py-2 text-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                                    View Specs
                                                </button>
                                                <Link 
                                                    href={`/apply?stall_id=${stall.id}`} 
                                                    className="py-2 text-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs">
                                                    Apply Now
                                                </Link>
                                            </div>
                                        ) : (
                                            <button 
                                                type="button" 
                                                onClick={() => openStallModal(stall)} 
                                                className="block w-full py-2 text-center rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                                                View Stall Details
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                                <i className="fa-solid fa-filter-circle-xmark text-3xl text-slate-400 mb-2"></i>
                                <h3 className="text-sm font-bold text-slate-800">No market stalls match your filter criteria.</h3>
                                <p className="text-xs text-slate-500 mt-1">Try resetting the search keywords or section dropdown.</p>
                                <div className="mt-4">
                                    <button onClick={handleReset} className="py-2 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold inline-block">
                                        Clear All Filters
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW 2: Interactive 2D Floor Plan Map */}
                {viewMode === 'map' && (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                            <div>
                                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                    <i className="fa-solid fa-building text-emerald-600"></i>
                                    <span>Basista Public Market Floor Plan Layout</span>
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">Click any stall tile to view specifications and lease terms.</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {sections.map(sec => {
                                const sectionStalls = stalls.data?.filter(s => s.market_section_id === sec.id) || [];
                                return (
                                    <div key={sec.id} className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                                                <h3 className="font-bold text-sm text-slate-800">{sec.name}</h3>
                                                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                                                    {sec.code}
                                                </span>
                                            </div>
                                            <span className="text-xs text-slate-500">{sectionStalls.length} Stalls Filtered</span>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                                            {sectionStalls.length > 0 ? (
                                                sectionStalls.map(stall => {
                                                    const colorClass = 
                                                        stall.status === 'available' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600' :
                                                        stall.status === 'occupied' ? 'bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-600 hover:text-white hover:border-blue-600' :
                                                        stall.status === 'under_maintenance' ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-600 hover:text-white hover:border-amber-600' :
                                                        'bg-purple-50 border-purple-300 text-purple-800 hover:bg-purple-600 hover:text-white hover:border-purple-600';

                                                    return (
                                                        <button 
                                                            key={stall.id}
                                                            type="button"
                                                            onClick={() => openStallModal(stall)}
                                                            className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center cursor-pointer shadow-2xs group ${colorClass}`}>
                                                            <span className="text-xs font-black tracking-tight">{stall.stall_number}</span>
                                                            <span className="text-[10px] opacity-80 mt-0.5">{stall.size_sqm}m²</span>
                                                        </button>
                                                    );
                                                })
                                            ) : (
                                                <div className="col-span-full text-center py-4 text-xs text-slate-400 italic">
                                                    No stalls matching criteria in this section.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Pagination */}
                {viewMode === 'grid' && stalls.links && stalls.links.length > 3 && (
                    <div className="mt-8 flex items-center justify-center gap-1">
                        {stalls.links.map((link, i) => (
                            <Link 
                                key={i}
                                href={link.url || '#'}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition ${
                                    link.active 
                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' 
                                        : !link.url 
                                            ? 'opacity-40 pointer-events-none border-slate-200' 
                                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Native HTML5 Accessible Modal Dialog (Compliant with Modern Web Guidance) */}
            <dialog 
                ref={modalRef} 
                aria-labelledby="stall-modal-title"
                className="rounded-3xl p-0 border-0 shadow-2xl bg-white max-w-md w-full mx-auto my-auto backdrop:bg-slate-900/60 backdrop:backdrop-blur-xs">
                {selectedStall && (
                    <div className="p-6">
                        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                                    {selectedStall.section?.name}
                                </span>
                                <h2 id="stall-modal-title" className="text-2xl font-black text-slate-900 mt-0.5">
                                    Stall {selectedStall.stall_number}
                                </h2>
                            </div>
                            <form method="dialog">
                                <button value="cancel" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition" aria-label="Close dialog">
                                    <i className="fa-solid fa-xmark text-sm"></i>
                                </button>
                            </form>
                        </div>

                        <div className="py-5 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-500">Status:</span>
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize border ${getStatusBadge(selectedStall.status)}`}>
                                    {selectedStall.status.replace('_', ' ')}
                                </span>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 text-xs space-y-2 border border-slate-100">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Floor Dimension:</span>
                                    <span className="font-bold text-slate-900">{selectedStall.size_sqm} sq. meters</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Monthly Lease:</span>
                                    <span className="font-black text-emerald-700 text-sm">₱{Number(selectedStall.monthly_rate).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between pt-2 border-t border-slate-200/60">
                                    <span className="text-slate-500">Location:</span>
                                    <span className="text-slate-700 font-medium">{selectedStall.location_notes || 'Standard Corridor'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2 flex gap-3">
                            <form method="dialog" className="flex-1">
                                <button value="cancel" autoFocus className="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition">
                                    Close
                                </button>
                            </form>
                            {selectedStall.status === 'available' && (
                                <Link 
                                    href={`/apply?stall_id=${selectedStall.id}`} 
                                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center transition shadow-sm flex items-center justify-center gap-1.5">
                                    <i className="fa-solid fa-file-pen text-xs"></i>
                                    <span>Apply for Stall</span>
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </dialog>
        </PublicLayout>
    );
}
