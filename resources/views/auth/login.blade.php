@extends('layouts.public')

@section('title', 'Sign In')

@section('content')
    <div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-100">
        <div class="max-w-md w-full space-y-6">

            <!-- Header -->
            <div class="text-center">
                <img src="{{ asset('images/basista.png') }}" alt="Basista Logo"
                    class="w-14 h-14 mx-auto mb-4 rounded-2xl shadow-lg">
                <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Sign in to your Account</h2>
                <p class="text-xs text-slate-500 mt-1">Basista Public Market Stall Rental & Payment Monitoring System</p>
            </div>

            <!-- Standard Login Card -->
            <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
                @if ($errors->any())
                    <div
                        class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                        <i class="fa-solid fa-circle-exclamation"></i>
                        <span>{{ $errors->first() }}</span>
                    </div>
                @endif



                <form action="{{ route('login.submit') }}" method="POST" class="space-y-4" x-data="{ showPassword: false }">
                    @csrf

                    <div>
                        <label for="email" class="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                        <div class="relative">
                            <span
                                class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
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
                            <span
                                class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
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
                            <input type="checkbox" name="remember"
                                class="rounded text-emerald-600 focus:ring-emerald-500 border-slate-300">
                            <span>Remember me</span>
                        </label>
                        <span class="text-slate-400">Default password: <code
                                class="text-emerald-700 font-mono font-bold">password</code></span>
                    </div>
                    <a href="{{ route('auth.google.redirect') }}"
                        class="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition shadow-2xs flex items-center justify-center gap-2.5">
                        <svg aria-hidden="true" viewBox="0 0 24 24" class="w-4 h-4 shrink-0">
                            <path fill="#4285F4"
                                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z" />
                            <path fill="#34A853"
                                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z" />
                            <path fill="#FBBC05"
                                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z" />
                            <path fill="#EA4335"
                                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z" />
                        </svg>
                        <span>Continue with Google</span>
                    </a>

                    <div class="relative my-5">
                        <div class="absolute inset-0 flex items-center" aria-hidden="true">
                            <div class="w-full border-t border-slate-200"></div>
                        </div>
                        <div class="relative flex justify-center text-xs">
                            <span class="bg-white px-3 text-slate-400 font-medium">or sign in with email</span>
                        </div>
                    </div>
                    <button type="submit"
                        class="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2">
                        <i class="fa-solid fa-arrow-right-to-bracket"></i>
                        <span>Sign In to Dashboard</span>
                    </button>
                </form>

                <div class="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
                    New market vendor?
                    <a href="{{ route('register') }}" class="font-bold text-emerald-700 hover:underline">Register vendor
                        account</a>
                    or
                    <a href="{{ route('public.apply') }}" class="font-bold text-teal-700 hover:underline">Apply for a
                        stall</a>
                </div>
            </div>
        </div>
    </div>
@endsection