@extends('layouts.public')

@section('title', 'Vendor Registration')

@section('content')
<div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-100">
    <div class="max-w-xl w-full space-y-6">
        
        <div class="text-center">
            <div class="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-600/30 mb-4">
                <i class="fa-solid fa-user-plus text-2xl"></i>
            </div>
            <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Register Vendor Account</h2>
            <p class="text-xs text-slate-500 mt-1">Create an account to monitor your stall lease, monthly bills, and payments.</p>
        </div>

        <div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
            @if ($errors->any())
                <div class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    <ul class="list-disc pl-4 space-y-1">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            <a href="{{ route('auth.google.redirect') }}"
               class="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition shadow-2xs flex items-center justify-center gap-2.5">
                <svg aria-hidden="true" viewBox="0 0 24 24" class="w-4 h-4 shrink-0">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"/>
                    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"/>
                </svg>
                <span>Sign up with Google</span>
            </a>

            <div class="relative my-5">
                <div class="absolute inset-0 flex items-center" aria-hidden="true">
                    <div class="w-full border-t border-slate-200"></div>
                </div>
                <div class="relative flex justify-center text-xs">
                    <span class="bg-white px-3 text-slate-400 font-medium">or register with email</span>
                </div>
            </div>

            <form action="{{ route('register.submit') }}" method="POST" class="space-y-4" x-data="{ showPassword: false }">
                @csrf

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label for="name" class="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                        <input type="text" id="name" name="name" value="{{ old('name') }}" required
                               autocomplete="name" enterkeyhint="next"
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="e.g. Juan Dela Cruz">
                    </div>

                    <div>
                        <label for="email" class="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                        <input type="email" id="email" name="email" value="{{ old('email') }}" required
                               autocomplete="username" spellcheck="false" enterkeyhint="next"
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="juan@example.com">
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label for="phone" class="block text-xs font-semibold text-slate-700 mb-1">Mobile Contact # *</label>
                        <input type="tel" id="phone" name="phone" value="{{ old('phone') }}" required
                               inputmode="tel" autocomplete="tel" enterkeyhint="next"
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="0918-123-4567">
                    </div>

                    <div>
                        <label for="business_name" class="block text-xs font-semibold text-slate-700 mb-1">Business Name / Trade Name</label>
                        <input type="text" id="business_name" name="business_name" value="{{ old('business_name') }}"
                               autocomplete="organization" enterkeyhint="next"
                               class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                               placeholder="e.g. Juan Fresh Meat & Poultry">
                    </div>
                </div>

                <div>
                    <label for="address" class="block text-xs font-semibold text-slate-700 mb-1">Home / Barangay Address in Basista *</label>
                    <input type="text" id="address" name="address" value="{{ old('address') }}" required
                           autocomplete="street-address" enterkeyhint="next"
                           class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                           placeholder="e.g. Brgy. Poblacion, Basista, Pangasinan">
                </div>

                <div class="space-y-1">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold text-slate-700">Security Credentials</span>
                        <button type="button" @click="showPassword = !showPassword" 
                                class="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 focus:outline-hidden"
                                :aria-label="showPassword ? 'Hide password' : 'Show password'">
                            <span x-text="showPassword ? 'Hide passwords' : 'Show passwords'">Show passwords</span>
                        </button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label for="password" class="block text-xs font-medium text-slate-600 mb-1">Password *</label>
                            <input :type="showPassword ? 'text' : 'password'" id="password" name="password" required
                                   autocomplete="new-password" enterkeyhint="next"
                                   class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                   placeholder="Minimum 6 characters">
                        </div>

                        <div>
                            <label for="password_confirmation" class="block text-xs font-medium text-slate-600 mb-1">Confirm Password *</label>
                            <input :type="showPassword ? 'text' : 'password'" id="password_confirmation" name="password_confirmation" required
                                   autocomplete="new-password" enterkeyhint="done"
                                   class="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                   placeholder="Re-type password">
                        </div>
                    </div>
                </div>

                <div class="pt-1">
                    <div class="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-slate-700">
                        <input type="checkbox" id="terms" name="terms" value="1" {{ old('terms') ? 'checked' : '' }} required
                               class="mt-0.5 size-4 shrink-0 rounded border-emerald-400 accent-emerald-600">
                        <label for="terms" class="cursor-pointer leading-relaxed">
                            I have read and agree to the
                            <a href="{{ route('public.terms') }}" target="_blank" rel="noopener noreferrer"
                               class="font-bold text-emerald-700 underline underline-offset-2 hover:text-emerald-800">
                                Terms and Conditions
                            </a>
                            and the Basista Municipal Revenue Code governing market stall tenancy and portal use. *
                        </label>
                    </div>
                </div>

                <div class="pt-2">
                    <button type="submit" class="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2">
                        <i class="fa-solid fa-check"></i>
                        <span>Complete Registration</span>
                    </button>
                </div>
            </form>

            <div class="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
                Already have an account? 
                <a href="{{ route('login') }}" class="font-bold text-emerald-700 hover:underline">Sign In here</a>
            </div>
        </div>
    </div>
</div>
@endsection
