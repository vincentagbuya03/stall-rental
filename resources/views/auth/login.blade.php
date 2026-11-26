@extends('layouts.public')

@section('title', 'Sign In')

@section('content')
<div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-100">
    <div class="max-w-md w-full space-y-6">
        
        <!-- Header -->
        <div class="text-center">
            <div class="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30 mb-4">
                <i class="fa-solid fa-lock text-2xl"></i>
            </div>
            <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Sign in to your Account</h2>
            <p class="text-xs text-slate-500 mt-1">Basista Public Market Stall Rental & Payment Monitoring System</p>
        </div>

        <!-- Quick Demo Login Switcher (Ideal for defense presentation) -->
        <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs">
            <div class="flex items-center gap-2 mb-2.5">
                <i class="fa-solid fa-bolt text-emerald-600 text-sm"></i>
                <span class="text-xs font-bold text-emerald-900 uppercase tracking-wide">1-Click Demo Login (Defense & Testing)</span>
            </div>
            <div class="grid grid-cols-3 gap-2">
                <a href="{{ route('login.quick', 'admin') }}" class="p-2.5 rounded-xl bg-white border border-emerald-200 text-center hover:bg-emerald-600 hover:text-white transition group shadow-2xs">
                    <div class="font-bold text-xs text-slate-800 group-hover:text-white">Admin</div>
                    <div class="text-[10px] text-slate-500 group-hover:text-emerald-100">MEEDO Staff</div>
                </a>
                <a href="{{ route('login.quick', 'collector') }}" class="p-2.5 rounded-xl bg-white border border-blue-200 text-center hover:bg-blue-600 hover:text-white transition group shadow-2xs">
                    <div class="font-bold text-xs text-slate-800 group-hover:text-white">Collector</div>
                    <div class="text-[10px] text-slate-500 group-hover:text-blue-100">Treasury Cashier</div>
                </a>
                <a href="{{ route('login.quick', 'vendor') }}" class="p-2.5 rounded-xl bg-white border border-amber-200 text-center hover:bg-amber-600 hover:text-white transition group shadow-2xs">
                    <div class="font-bold text-xs text-slate-800 group-hover:text-white">Vendor</div>
                    <div class="text-[10px] text-slate-500 group-hover:text-amber-100">B. Dumo (Lead)</div>
                </a>
            </div>
        </div>

        <!-- Standard Login Card -->
        <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
            @if ($errors->any())
                <div class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <span>{{ $errors->first() }}</span>
                </div>
            @endif

            <form action="{{ route('login.submit') }}" method="POST" class="space-y-4" x-data="{ showPassword: false }">
                @csrf

                <div>
                    <label for="email" class="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <div class="relative">
                        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                            <i class="fa-solid fa-envelope text-sm"></i>
                        </span>
                        <input type="email" id="email" name="email" value="{{ old('email') }}" required autofocus
                               autocomplete="username" spellcheck="false" enterkeyhint="next"
                               class="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                               placeholder="e.g. admin@basista.gov.ph">
                    </div>
                </div>

                <div>
                    <div class="flex items-center justify-between mb-1">
                        <label for="password" class="block text-xs font-semibold text-slate-700">Password</label>
                        <button type="button" @click="showPassword = !showPassword" 
                                class="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 focus:outline-hidden"
                                :aria-label="showPassword ? 'Hide password' : 'Show password'">
                            <span x-text="showPassword ? 'Hide password' : 'Show password'">Show password</span>
                        </button>
                    </div>
                    <div class="relative">
                        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                            <i class="fa-solid fa-lock text-sm"></i>
                        </span>
                        <input :type="showPassword ? 'text' : 'password'" id="password" name="password" required
                               autocomplete="current-password" enterkeyhint="done"
                               class="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                               placeholder="••••••••">
                        <button type="button" @click="showPassword = !showPassword"
                                class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                                :aria-label="showPassword ? 'Hide password text' : 'Show password text'">
                            <i class="fa-solid" :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"></i>
                        </button>
                    </div>
                </div>

                <div class="flex items-center justify-between text-xs">
                    <label class="flex items-center gap-2 text-slate-600 cursor-pointer">
                        <input type="checkbox" name="remember" class="rounded text-emerald-600 focus:ring-emerald-500 border-slate-300">
                        <span>Remember me</span>
                    </label>
                    <span class="text-slate-400">Default password: <code class="text-emerald-700 font-mono font-bold">password</code></span>
                </div>

                <button type="submit" class="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2">
                    <i class="fa-solid fa-arrow-right-to-bracket"></i>
                    <span>Sign In to Dashboard</span>
                </button>
            </form>

            <div class="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
                New market vendor? 
                <a href="{{ route('register') }}" class="font-bold text-emerald-700 hover:underline">Register vendor account</a> 
                or 
                <a href="{{ route('public.apply') }}" class="font-bold text-teal-700 hover:underline">Apply for a stall</a>
            </div>
        </div>
    </div>
</div>
@endsection
