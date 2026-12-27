<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Dashboard') - Basista Public Market Stall Rental & Payment Monitoring System</title>

    <!-- Tailwind CSS CDN -->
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

    <!-- Font Awesome (SRI, CORS, Referrer-Policy) -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        integrity="sha384-t1nt8BQoYMLFN5p42tRAtuAAFQaCQODekUVeKKZrEnEyp4H2R0RHFz0KWpmj7i8g"
        crossorigin="anonymous"
        referrerpolicy="no-referrer">

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin="anonymous">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
        rel="stylesheet"
        referrerpolicy="no-referrer">

    <!-- Alpine.js (SRI, CORS, Referrer-Policy) -->
    <script defer src="https://unpkg.com/alpinejs@3.13.5/dist/cdn.min.js"
        integrity="sha384-BxpSbjbDhVKwnC1UfcjsNEuMuxg4af5IXOaSi1Iq5rASQ/9a7uslhEXbP9UI/fXo"
        crossorigin="anonymous"
        referrerpolicy="no-referrer"></script>

    <!-- Chart.js (SRI, CORS, Referrer-Policy) -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"
        integrity="sha384-9nhczxUqK87bcKHh20fSQcTGD4qq5GhayNYSYWqwBkINBhOfQLg/P5HG5lF1urn4"
        crossorigin="anonymous"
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
        @media print {
            .no-print {
                display: none !important;
            }
            .print-only {
                display: block !important;
            }
            body {
                background: white !important;
                color: black !important;
            }
        }
        .print-only {
            display: none;
        }
    </style>
    @stack('styles')
</head>
<body class="bg-slate-50 text-slate-800 antialiased min-h-screen flex flex-col" x-data="{ sidebarOpen: false }">

    <div class="flex h-screen overflow-hidden">
        <!-- Sidebar Navigation (No Print) -->
        <aside class="no-print fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 md:static md:translate-x-0"
               :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'">
            
            <!-- Branding Header -->
            <div class="p-5 border-b border-slate-800 flex items-center justify-between">
                <a href="{{ route('public.home') }}" class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-900/50">
                        <i class="fa-solid fa-store text-lg"></i>
                    </div>
                    <div>
                        <div class="font-bold text-white text-base leading-tight tracking-tight">Basista Market</div>
                        <div class="text-[11px] text-emerald-400 font-medium tracking-wide uppercase">Pangasinan • MEEDO</div>
                    </div>
                </a>
                <button @click="sidebarOpen = false" class="md:hidden text-slate-400 hover:text-white">
                    <i class="fa-solid fa-xmark text-lg"></i>
                </button>
            </div>

            <!-- Role Badge Banner -->
            <div class="px-5 py-3 bg-slate-800/60 border-b border-slate-800 flex items-center justify-between text-xs">
                <span class="text-slate-400">Current Role:</span>
                @if(auth()->user()->isAdmin())
                    <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
                        <i class="fa-solid fa-shield-halved mr-1"></i> Admin / MEEDO
                    </span>
                @elseif(auth()->user()->isCollector())
                    <span class="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-semibold border border-blue-500/30">
                        <i class="fa-solid fa-receipt mr-1"></i> Treasury Collector
                    </span>
                @else
                    <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold border border-amber-500/30">
                        <i class="fa-solid fa-user-tag mr-1"></i> Market Vendor
                    </span>
                @endif
            </div>

            <!-- Navigation Links -->
            <nav class="flex-1 overflow-y-auto p-4 space-y-1.5 text-sm">
                @if(auth()->user()->isAdmin())
                    <div class="text-[11px] uppercase tracking-wider text-slate-400 font-bold px-3 pt-2 pb-1">Administration</div>
                    
                    <a href="{{ route('admin.dashboard') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.dashboard') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-chart-pie w-5 text-center"></i>
                        <span>Executive Dashboard</span>
                    </a>

                    <a href="{{ route('admin.stalls.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.stalls.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-cubes w-5 text-center"></i>
                        <span>Stall Inventory & Map</span>
                    </a>

                    <a href="{{ route('admin.sections.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.sections.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-layer-group w-5 text-center"></i>
                        <span>Market Sections</span>
                    </a>

                    <a href="{{ route('admin.applications.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.applications.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-file-signature w-5 text-center"></i>
                        <span>Rental Applications</span>
                    </a>

                    <a href="{{ route('admin.contracts.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.contracts.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-file-contract w-5 text-center"></i>
                        <span>Lease Contracts</span>
                    </a>

                    <div class="text-[11px] uppercase tracking-wider text-slate-400 font-bold px-3 pt-4 pb-1">Finance & Operations</div>

                    <a href="{{ route('admin.billings.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.billings.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-file-invoice-dollar w-5 text-center"></i>
                        <span>Billing & Monitoring</span>
                    </a>

                    <a href="{{ route('admin.notices.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.notices.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-bell w-5 text-center"></i>
                        <span>Notices & Violations</span>
                    </a>

                    <a href="{{ route('admin.maintenance.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.maintenance.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-wrench w-5 text-center"></i>
                        <span>Stall Maintenance</span>
                    </a>

                    <a href="{{ route('admin.reports.index') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('admin.reports.*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-chart-line w-5 text-center"></i>
                        <span>Financial Reports</span>
                    </a>
                @endif

                @if(auth()->user()->isCollector())
                    <div class="text-[11px] uppercase tracking-wider text-slate-400 font-bold px-3 pt-2 pb-1">Treasury Collections</div>

                    <a href="{{ route('collector.dashboard') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('collector.dashboard') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-cash-register w-5 text-center"></i>
                        <span>Cashier Terminal</span>
                    </a>

                    <a href="{{ route('collector.payment.record') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('collector.payment.record') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-hand-holding-dollar w-5 text-center"></i>
                        <span>Record Cash Collection</span>
                    </a>

                    <a href="{{ route('collector.verifications') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('collector.verifications') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-mobile-screen-button w-5 text-center"></i>
                        <span>Online Verifications (GCash)</span>
                    </a>

                    <a href="{{ route('collector.daily_journal') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('collector.daily_journal') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-book-bookmark w-5 text-center"></i>
                        <span>Daily Collection Journal</span>
                    </a>
                @endif

                @if(auth()->user()->isVendor())
                    <div class="text-[11px] uppercase tracking-wider text-slate-400 font-bold px-3 pt-2 pb-1">Tenant Portal</div>

                    <a href="{{ route('vendor.dashboard') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('vendor.dashboard') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-gauge-high w-5 text-center"></i>
                        <span>Vendor Dashboard</span>
                    </a>

                    <a href="{{ route('vendor.stalls') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('vendor.stalls') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-store w-5 text-center"></i>
                        <span>My Assigned Stalls</span>
                    </a>

                    <a href="{{ route('vendor.billings') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('vendor.billings*') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-file-invoice-dollar w-5 text-center"></i>
                        <span>Billing Statements (SOA)</span>
                    </a>

                    <a href="{{ route('vendor.payments') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('vendor.payments') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-receipt w-5 text-center"></i>
                        <span>Payment History & Receipts</span>
                    </a>

                    <a href="{{ route('vendor.notices') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('vendor.notices') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-bullhorn w-5 text-center"></i>
                        <span>Official Notices</span>
                    </a>

                    <a href="{{ route('vendor.maintenance') }}" class="flex items-center gap-3 px-3 py-2.5 rounded-lg {{ request()->routeIs('vendor.maintenance') ? 'bg-emerald-600 text-white font-medium shadow' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-wrench w-5 text-center"></i>
                        <span>Report Maintenance</span>
                    </a>
                @endif

                <div class="pt-4 border-t border-slate-800 space-y-1">
                    <a href="{{ route('profile.edit') }}" class="flex items-center gap-3 px-3 py-2 rounded-lg text-xs {{ request()->routeIs('profile.*') ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800 hover:text-white' }}">
                        <i class="fa-solid fa-user-gear w-5 text-center"></i>
                        <span>Profile &amp; Password</span>
                    </a>
                    <a href="{{ route('public.home') }}" target="_blank" class="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-800 hover:text-white">
                        <i class="fa-solid fa-arrow-up-right-from-square w-5 text-center"></i>
                        <span>Open Public Market Site</span>
                    </a>
                </div>
            </nav>

            <!-- User Footer Profile -->
            <div class="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-9 h-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-slate-200 shrink-0">
                        {{ strtoupper(substr(auth()->user()->name, 0, 1)) }}
                    </div>
                    <div class="truncate">
                        <div class="text-xs font-semibold text-white truncate">{{ auth()->user()->name }}</div>
                        <div class="text-[11px] text-slate-400 truncate">{{ auth()->user()->email }}</div>
                    </div>
                </div>
                <a href="{{ route('logout') }}" title="Sign Out" class="text-slate-400 hover:text-rose-400 p-1.5 transition">
                    <i class="fa-solid fa-arrow-right-from-bracket"></i>
                </a>
            </div>
        </aside>

        <!-- Main Content Area -->
        <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
            <!-- Top Navbar (No Print) -->
            <header class="no-print bg-white border-b border-slate-200 sticky top-0 z-20 px-4 py-3 sm:px-6 flex items-center justify-between shadow-xs">
                <div class="flex items-center gap-3">
                    <button @click="sidebarOpen = true" class="md:hidden text-slate-600 hover:text-slate-900 p-1">
                        <i class="fa-solid fa-bars text-xl"></i>
                    </button>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">@yield('title', 'Market Management')</h1>
                        <p class="text-xs text-slate-500 hidden sm:block">Basista Public Market Administration • Basista, Pangasinan</p>
                    </div>
                </div>

                <div class="flex items-center gap-3">
                    <!-- Quick Role Switcher for Capstone Presentation -->
                    <div class="hidden lg:flex items-center bg-slate-100 rounded-lg p-1 text-xs border border-slate-200">
                        <span class="text-slate-500 px-2 font-medium">Demo Switch:</span>
                        <a href="{{ route('login.quick', 'admin') }}" class="px-2.5 py-1 rounded-md transition {{ auth()->user()->isAdmin() ? 'bg-white shadow-xs font-bold text-emerald-700' : 'text-slate-600 hover:text-slate-900' }}">Admin</a>
                        <a href="{{ route('login.quick', 'collector') }}" class="px-2.5 py-1 rounded-md transition {{ auth()->user()->isCollector() ? 'bg-white shadow-xs font-bold text-blue-700' : 'text-slate-600 hover:text-slate-900' }}">Treasury</a>
                        <a href="{{ route('login.quick', 'vendor') }}" class="px-2.5 py-1 rounded-md transition {{ auth()->user()->isVendor() ? 'bg-white shadow-xs font-bold text-amber-700' : 'text-slate-600 hover:text-slate-900' }}">Vendor</a>
                    </div>

                    <a href="{{ route('public.home') }}" class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 transition hidden sm:inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-globe"></i>
                        <span>Public View</span>
                    </a>

                    <a href="{{ route('logout') }}" class="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-100 transition inline-flex items-center gap-1.5">
                        <i class="fa-solid fa-power-off"></i>
                        <span class="hidden sm:inline">Logout</span>
                    </a>
                </div>
            </header>

            <!-- Flash Alerts -->
            <div class="p-4 sm:p-6 pb-0 no-print space-y-3">
                @if(session('success'))
                    <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between text-sm shadow-xs">
                        <div class="flex items-center gap-2">
                            <i class="fa-solid fa-circle-check text-emerald-600 text-base"></i>
                            <span>{{ session('success') }}</span>
                        </div>
                        <button onclick="this.parentElement.remove()" class="text-emerald-600 hover:text-emerald-900">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                @endif

                @if(session('error'))
                    <div class="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center justify-between text-sm shadow-xs">
                        <div class="flex items-center gap-2">
                            <i class="fa-solid fa-triangle-exclamation text-rose-600 text-base"></i>
                            <span>{{ session('error') }}</span>
                        </div>
                        <button onclick="this.parentElement.remove()" class="text-rose-600 hover:text-rose-900">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                @endif

                @if(session('info'))
                    <div class="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-xl flex items-center justify-between text-sm shadow-xs">
                        <div class="flex items-center gap-2">
                            <i class="fa-solid fa-circle-info text-blue-600 text-base"></i>
                            <span>{{ session('info') }}</span>
                        </div>
                        <button onclick="this.parentElement.remove()" class="text-blue-600 hover:text-blue-900">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                @endif
            </div>

            <!-- Page Body -->
            <main class="flex-1 p-4 sm:p-6">
                @yield('content')
            </main>

            <!-- Footer (No Print) -->
            <footer class="no-print bg-white border-t border-slate-200 py-4 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div>
                    <strong>Web-based Public Market Stall Rental & Payment Monitoring System</strong>
                    <span class="text-slate-400">| Basista, Pangasinan</span>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    <a href="{{ route('public.terms') }}" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 hover:underline">
                        Terms &amp; Conditions
                    </a>
                    <span class="text-slate-300">•</span>
                    <span>Capstone Project • Team A2 (Dumo, Cabuang, Dela Cruz, Flor)</span>
                </div>
            </footer>
        </div>
    </div>

    @stack('scripts')
</body>
</html>
