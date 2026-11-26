import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <PublicLayout>
            <Head title="Sign In - Basista Public Market Stall System" />

            <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-100/70">
                <div className="max-w-md w-full space-y-6">
                    {/* Header */}
                    <div className="text-center">
                        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30 mb-4">
                            <i className="fa-solid fa-lock text-2xl"></i>
                        </div>
                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sign in to your Account</h1>
                        <p className="text-xs text-slate-500 mt-1">Basista Public Market Stall Rental & Payment Monitoring</p>
                    </div>

                    {/* Quick Demo Switcher */}
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs">
                        <div className="flex items-center gap-2 mb-2.5">
                            <i className="fa-solid fa-bolt text-emerald-600 text-sm"></i>
                            <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">1-Click Demo Login (Defense & Testing)</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <a href="/login/quick/admin" className="p-2.5 rounded-xl bg-white border border-emerald-200 text-center hover:bg-emerald-600 hover:text-white transition group shadow-2xs">
                                <div className="font-bold text-xs text-slate-800 group-hover:text-white">Admin</div>
                                <div className="text-[10px] text-slate-500 group-hover:text-emerald-100">MEEDO Staff</div>
                            </a>
                            <a href="/login/quick/collector" className="p-2.5 rounded-xl bg-white border border-blue-200 text-center hover:bg-blue-600 hover:text-white transition group shadow-2xs">
                                <div className="font-bold text-xs text-slate-800 group-hover:text-white">Collector</div>
                                <div className="text-[10px] text-slate-500 group-hover:text-blue-100">Treasury Cashier</div>
                            </a>
                            <a href="/login/quick/vendor" className="p-2.5 rounded-xl bg-white border border-amber-200 text-center hover:bg-amber-600 hover:text-white transition group shadow-2xs">
                                <div className="font-bold text-xs text-slate-800 group-hover:text-white">Vendor</div>
                                <div className="text-[10px] text-slate-500 group-hover:text-amber-100">Tenant Portal</div>
                            </a>
                        </div>
                    </div>

                    {/* Standard Login Card */}
                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
                        {errors.email && (
                            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                                <i className="fa-solid fa-circle-exclamation"></i>
                                <span>{errors.email}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                        <i className="fa-solid fa-envelope text-sm"></i>
                                    </span>
                                    <input 
                                        type="email" 
                                        id="email" 
                                        name="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required 
                                        autoFocus
                                        autoComplete="username"
                                        spellCheck={false}
                                        enterKeyHint="next"
                                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                                        placeholder="e.g. admin@basista.gov.ph"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label htmlFor="password" className="block text-xs font-semibold text-slate-700">Password</label>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 focus:outline-hidden"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}>
                                        <span>{showPassword ? 'Hide password' : 'Show password'}</span>
                                    </button>
                                </div>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                        <i className="fa-solid fa-lock text-sm"></i>
                                    </span>
                                    <input 
                                        type={showPassword ? 'text' : 'password'}
                                        id="password" 
                                        name="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        required
                                        autoComplete="current-password"
                                        enterKeyHint="done"
                                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                                        placeholder="••••••••"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                                        aria-label={showPassword ? 'Hide password text' : 'Show password text'}>
                                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between text-xs">
                                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                                    />
                                    <span>Remember me</span>
                                </label>
                                <span className="text-slate-400">Default password: <code className="text-emerald-700 font-mono font-bold">password</code></span>
                            </div>

                            <button 
                                type="submit" 
                                disabled={processing}
                                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2">
                                <i className="fa-solid fa-arrow-right-to-bracket"></i>
                                <span>{processing ? 'Signing In...' : 'Sign In to Dashboard'}</span>
                            </button>
                        </form>

                        <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
                            New market vendor?{' '}
                            <Link href="/register" className="font-bold text-emerald-700 hover:underline">Register vendor account</Link>
                            {' '}or{' '}
                            <Link href="/apply" className="font-bold text-teal-700 hover:underline">Apply for a stall</Link>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
