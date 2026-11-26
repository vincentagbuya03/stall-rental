import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

export default function PublicLayout({ children, title }) {
    const { auth, flash } = usePage().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased selection:bg-emerald-500 selection:text-white">
            {/* Top Official LGU Banner */}
            <header className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span className="font-semibold text-slate-200">Republic of the Philippines</span>
                        <span className="text-slate-600">|</span>
                        <span>Municipality of Basista, Pangasinan</span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-slate-400">
                        <span>Municipal Economic Enterprise Development Office (MEEDO)</span>
                        <span className="hidden md:inline text-slate-600">•</span>
                        <span className="hidden md:inline font-mono">Market Operations: 4:00 AM - 7:00 PM</span>
                    </div>
                </div>
            </header>

            {/* Main Navbar */}
            <nav className="bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo & System Name */}
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:scale-105 transition">
                                <i className="fa-solid fa-store text-lg"></i>
                            </div>
                            <div>
                                <span className="text-base font-black text-slate-900 tracking-tight block leading-tight">
                                    Basista Public Market
                                </span>
                                <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block">
                                    Stall Rental & Monitoring
                                </span>
                            </div>
                        </Link>

                        {/* Desktop Navigation Links */}
                        <div className="hidden md:flex items-center gap-1">
                            <Link 
                                href="/" 
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition">
                                Home
                            </Link>
                            <Link 
                                href="/stalls" 
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition flex items-center gap-1.5">
                                <i className="fa-solid fa-map-location-dot text-emerald-600"></i>
                                <span>Stalls & Map</span>
                            </Link>
                            <Link 
                                href="/apply" 
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition">
                                Apply for Stall
                            </Link>
                            <Link 
                                href="/track" 
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition">
                                Track Application
                            </Link>
                        </div>

                        {/* Right Auth / Portal Action */}
                        <div className="hidden md:flex items-center gap-3">
                            {auth?.user ? (
                                <Link 
                                    href={auth.user.role === 'admin' ? '/admin/dashboard' : (auth.user.role === 'collector' ? '/collector/dashboard' : '/vendor/dashboard')}
                                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
                                    <i className="fa-solid fa-gauge-high"></i>
                                    <span>My Dashboard ({auth.user.role})</span>
                                </Link>
                            ) : (
                                <Link 
                                    href="/login" 
                                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition shadow-sm flex items-center gap-2">
                                    <i className="fa-solid fa-arrow-right-to-bracket text-emerald-400"></i>
                                    <span>Sign In Portal</span>
                                </Link>
                            )}
                        </div>

                        {/* Mobile Hamburger Button */}
                        <div className="md:hidden flex items-center">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                aria-label="Toggle mobile navigation menu"
                                aria-expanded={mobileMenuOpen}
                                className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-hidden">
                                <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-lg`}></i>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Dropdown Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
                        <Link href="/" className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Home</Link>
                        <Link href="/stalls" className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Stall Directory & Floor Map</Link>
                        <Link href="/apply" className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Apply for Stall</Link>
                        <Link href="/track" className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Track Application</Link>
                        <div className="pt-2 border-t border-slate-100">
                            <Link href="/login" className="block w-full text-center py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-sm shadow-sm">
                                Sign In to Portal
                            </Link>
                        </div>
                    </div>
                )}
            </nav>

            {/* Flash Notifications */}
            {flash?.success && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs">
                        <i className="fa-solid fa-circle-check text-emerald-600 text-base"></i>
                        <span>{flash.success}</span>
                    </div>
                </div>
            )}
            {flash?.error && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2 shadow-xs">
                        <i className="fa-solid fa-triangle-exclamation text-rose-600 text-base"></i>
                        <span>{flash.error}</span>
                    </div>
                </div>
            )}

            {/* Page Content */}
            <main className="flex-1">
                {children}
            </main>

            {/* Municipal Footer */}
            <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        {/* Col 1 */}
                        <div className="space-y-3 md:col-span-1">
                            <div className="flex items-center gap-2 text-white font-black text-sm">
                                <span className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-xs text-white">
                                    <i className="fa-solid fa-store"></i>
                                </span>
                                <span>Basista Public Market</span>
                            </div>
                            <p className="text-slate-400 text-xs leading-relaxed">
                                Municipal Economic Enterprise Development Office (MEEDO), Local Government Unit of Basista, Pangasinan.
                            </p>
                        </div>

                        {/* Col 2: Fast Links */}
                        <div>
                            <h4 className="font-bold text-slate-200 mb-3 uppercase tracking-wider text-[11px]">Portal Services</h4>
                            <ul className="space-y-2 text-xs">
                                <li><Link href="/stalls" className="hover:text-emerald-400 transition">Market Stall Directory</Link></li>
                                <li><Link href="/apply" className="hover:text-emerald-400 transition">Stall Rental Application</Link></li>
                                <li><Link href="/track" className="hover:text-emerald-400 transition">Application Tracker</Link></li>
                                <li><Link href="/login" className="hover:text-emerald-400 transition">Tenant & Collector Portal</Link></li>
                            </ul>
                        </div>

                        {/* Col 3: Sections */}
                        <div>
                            <h4 className="font-bold text-slate-200 mb-3 uppercase tracking-wider text-[11px]">Market Sections</h4>
                            <ul className="space-y-2 text-xs">
                                <li><span className="text-slate-300">Wet Market:</span> Fish, Pork, Beef & Poultry</li>
                                <li><span className="text-slate-300">Dry Goods:</span> Apparel, Footwear, Household</li>
                                <li><span className="text-slate-300">Produce:</span> Fresh Vegetables & Fruits</li>
                                <li><span className="text-slate-300">Commercial:</span> Food Court & Groceries</li>
                            </ul>
                        </div>

                        {/* Col 4: Contact & Schedule */}
                        <div>
                            <h4 className="font-bold text-slate-200 mb-3 uppercase tracking-wider text-[11px]">Municipal Support</h4>
                            <div className="space-y-2 text-xs text-slate-300">
                                <p><i className="fa-solid fa-location-dot text-emerald-500 mr-1.5"></i> Poblacion, Basista, Pangasinan</p>
                                <p><i className="fa-solid fa-phone text-emerald-500 mr-1.5"></i> (075) 522-0000</p>
                                <p><i className="fa-solid fa-clock text-emerald-500 mr-1.5"></i> Monday - Sunday: 4:00 AM - 7:00 PM</p>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
                        <div>© {new Date().getFullYear()} Municipal Government of Basista, Pangasinan. All rights reserved.</div>
                        <div className="flex items-center gap-4">
                            <span>Republic Act 7160 (Local Government Code)</span>
                            <span>•</span>
                            <span>Basista Municipal Revenue Code</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
