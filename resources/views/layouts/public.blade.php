<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <title>@yield('title', 'Basista Public Market') - Stall Rental & Payment Monitoring Portal</title>

    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: {
                            50: '#ecfdf5',
                            100: '#d1fae5',
                            500: '#10b981',
                            600: '#059669',
                            700: '#047857',
                            800: '#065f46',
                            900: '#064e3b',
                        },
                        basista: {
                            blue: '#0284c7',
                            dark: '#0f172a',
                            gold: '#f59e0b',
                        }
                    }
                }
            }
        }
    </script>


    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        integrity="sha384-t1nt8BQoYMLFN5p42tRAtuAAFQaCQODekUVeKKZrEnEyp4H2R0RHFz0KWpmj7i8g" crossorigin="anonymous"
        referrerpolicy="no-referrer">


    <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin="anonymous">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
        rel="stylesheet" referrerpolicy="no-referrer">

    <!-- Alpine.js (SRI, CORS, Referrer-Policy) -->
    <script defer src="https://unpkg.com/alpinejs@3.13.5/dist/cdn.min.js"
        integrity="sha384-BxpSbjbDhVKwnC1UfcjsNEuMuxg4af5IXOaSi1Iq5rASQ/9a7uslhEXbP9UI/fXo" crossorigin="anonymous"
        referrerpolicy="no-referrer"></script>

    <style>
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
        }

        /* Modern Web Guidance: Native dialog accessibility & scroll containment */
        dialog:modal {
            overscroll-behavior: contain;
        }

        dialog::backdrop {
            overflow: hidden;
            overscroll-behavior: contain;
            background-color: rgba(15, 23, 42, 0.65);
            backdrop-filter: blur(4px);
        }
    </style>
    @stack('styles')
</head>

<body class="bg-slate-50 text-slate-800 antialiased flex flex-col min-h-screen">

    <!-- Top Gov Banner -->
    <div class="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div class="flex items-center gap-2">
                <span class="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Republic of the Philippines • Province of Pangasinan • Municipality of Basista</span>
            </div>
            <div class="flex items-center gap-4 text-[11px] text-slate-400">
                <span><i class="fa-solid fa-phone mr-1"></i> (075) 529-BASISTA</span>
                <span><i class="fa-solid fa-envelope mr-1"></i> meedo@basista.gov.ph</span>
            </div>
        </div>
    </div>

    <!-- Main Navigation Header -->
    <header class="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-xs"
        x-data="{ mobileMenu: false }">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-20">
                <!-- Brand / Logo -->
                <a href="{{ route('public.home') }}" class="flex items-center gap-3">
                    <div
                        class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-700 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-700/20">
                        <i class="fa-solid fa-shop text-xl"></i>
                    </div>
                    <div>
                        <div class="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight leading-tight">
                            Basista Public Market</div>
                        <div class="text-xs font-semibold text-emerald-700 tracking-wider uppercase">Stall Rental &
                            Payment Monitoring Portal</div>
                    </div>
                </a>

                <!-- Desktop Navigation Links -->
                <nav class="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
                    <a href="{{ route('public.home') }}"
                        class="hover:text-emerald-700 transition {{ request()->routeIs('public.home') ? 'text-emerald-700 font-bold' : '' }}">Home</a>
                    <a href="{{ route('public.stalls') }}"
                        class="hover:text-emerald-700 transition {{ request()->routeIs('public.stalls*') ? 'text-emerald-700 font-bold' : '' }}">Market
                        Stalls & Map</a>
                    <a href="{{ route('public.apply') }}"
                        class="hover:text-emerald-700 transition {{ request()->routeIs('public.apply') ? 'text-emerald-700 font-bold' : '' }}">Apply
                        for Stall</a>
                    <a href="{{ route('public.track') }}"
                        class="hover:text-emerald-700 transition {{ request()->routeIs('public.track') ? 'text-emerald-700 font-bold' : '' }}">Track
                        Application</a>
                </nav>

                <!-- Action Buttons -->
                <div class="hidden sm:flex items-center gap-3">
                    @auth
                        <a href="{{ auth()->user()->isAdmin() ? route('admin.dashboard') : (auth()->user()->isCollector() ? route('collector.dashboard') : route('vendor.dashboard')) }}"
                            class="px-4 py-2 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 transition shadow-sm inline-flex items-center gap-2">
                            <i class="fa-solid fa-gauge-high"></i>
                            <span>Go to Portal ({{ auth()->user()->role }})</span>
                        </a>
                    @else
                        <a href="{{ route('login') }}"
                            class="px-4 py-2 rounded-xl text-slate-700 font-semibold text-sm hover:bg-slate-100 transition">
                            Sign In
                        </a>
                        <a href="{{ route('public.apply') }}"
                            class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition shadow-sm inline-flex items-center gap-2">
                            <i class="fa-solid fa-file-pen"></i>
                            <span>Apply Now</span>
                        </a>
                    @endauth
                </div>

                <!-- Mobile Menu Toggle -->
                <div class="md:hidden flex items-center">
                    <button @click="mobileMenu = !mobileMenu" class="text-slate-700 hover:text-slate-900 p-2">
                        <i class="fa-solid fa-bars text-xl"></i>
                    </button>
                </div>
            </div>
        </div>

        <!-- Mobile Menu Dropdown -->
        <div x-show="mobileMenu" @click.away="mobileMenu = false"
            class="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
            <a href="{{ route('public.home') }}" class="block py-2 text-sm font-semibold text-slate-700">Home</a>
            <a href="{{ route('public.stalls') }}" class="block py-2 text-sm font-semibold text-slate-700">Market Stalls
                & Map</a>
            <a href="{{ route('public.apply') }}" class="block py-2 text-sm font-semibold text-slate-700">Apply for
                Stall</a>
            <a href="{{ route('public.track') }}" class="block py-2 text-sm font-semibold text-slate-700">Track
                Application</a>
            <div class="pt-2 border-t border-slate-100 flex flex-col gap-2">
                @auth
                    <a href="{{ auth()->user()->isAdmin() ? route('admin.dashboard') : (auth()->user()->isCollector() ? route('collector.dashboard') : route('vendor.dashboard')) }}"
                        class="w-full text-center py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-sm">
                        Go to Portal
                    </a>
                @else
                    <a href="{{ route('login') }}"
                        class="w-full text-center py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700">Sign
                        In</a>
                    <a href="{{ route('public.apply') }}"
                        class="w-full text-center py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">Apply for
                        Stall</a>
                @endauth
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
        @yield('content')
    </main>

    <!-- Public Footer -->
    <footer class="bg-slate-900 text-slate-400 text-sm pt-14 pb-8 border-t border-slate-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                <!-- Col 1: System Info -->
                <div class="md:col-span-2 space-y-4">
                    <div class="flex items-center gap-3">
                        <div
                            class="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold">
                            <i class="fa-solid fa-store"></i>
                        </div>
                        <div>
                            <div class="text-white font-bold text-base">Basista Public Market System</div>
                            <div class="text-xs text-emerald-400">Municipality of Basista, Pangasinan</div>
                        </div>
                    </div>
                    <p class="text-xs text-slate-400 leading-relaxed max-w-md">
                        The official web-based public market stall rental and payment monitoring system for the Local
                        Government Unit of Basista. Facilitating transparent stall lease contracts, automated billing
                        statements, delinquency notices, and electronic payment records for local vendors and market
                        administrators.
                    </p>
                    <div class="text-xs text-slate-500">
                        <i class="fa-solid fa-location-dot text-emerald-500 mr-1.5"></i> Basista Public Market Complex,
                        Poblacion, Basista, Pangasinan 2422
                    </div>
                </div>

                <!-- Col 2: Quick Links -->
                <div>
                    <h3 class="text-white font-semibold text-xs uppercase tracking-wider mb-3">Quick Navigation</h3>
                    <ul class="space-y-2 text-xs">
                        <li><a href="{{ route('public.home') }}" class="hover:text-emerald-400 transition">Home Page</a>
                        </li>
                        <li><a href="{{ route('public.stalls') }}" class="hover:text-emerald-400 transition">Stall
                                Directory & Availability</a></li>
                        <li><a href="{{ route('public.apply') }}" class="hover:text-emerald-400 transition">Online
                                Rental Application</a></li>
                        <li><a href="{{ route('public.track') }}" class="hover:text-emerald-400 transition">Application
                                Tracker</a></li>
                        <li><a href="{{ route('login') }}" class="hover:text-emerald-400 transition">Portal Login (Admin
                                / Treasury / Vendor)</a></li>
                    </ul>
                </div>

                <!-- Col 3: Capstone Team Credits -->
                <div>
                    <h3 class="text-white font-semibold text-xs uppercase tracking-wider mb-3">Capstone Project Team A2
                    </h3>
                    <ul class="space-y-2 text-xs text-slate-300">
                        <li><span class="text-emerald-400 font-semibold">Leader:</span> Bermarie De Guzman Dumo</li>
                        <li><span class="text-slate-400">Member:</span> John Paul Bacani Cabuang</li>
                        <li><span class="text-slate-400">Member:</span> Jim Boy Tomas Dela Cruz</li>
                        <li><span class="text-slate-400">Member:</span> Joanna Carla Mislang Flor</li>
                    </ul>
                    <div
                        class="mt-4 p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-[11px] text-slate-400">
                        Bayambang / Basista Campus • BS Information Technology Capstone
                    </div>
                </div>
            </div>

            <div
                class="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
                <div>
                    © {{ date('Y') }} Basista Public Market Administration & MEEDO. All rights reserved.
                </div>
                <div class="flex items-center gap-4">
                    <a href="{{ route('public.terms') }}" class="hover:text-emerald-400 transition">Terms &amp; Conditions</a>
                    <span>•</span>
                    <span>RA 7160</span>
                    <span>•</span>
                    <span>Market Code Ordinance</span>
                </div>
            </div>
        </div>
    </footer>

    @stack('scripts')
</body>

</html>