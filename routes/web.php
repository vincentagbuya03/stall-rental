<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CollectorController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\VendorController;
use App\Http\Controllers\XenditPaymentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes - Basista Public Market Stall Rental and Payment Monitoring System
|--------------------------------------------------------------------------
*/

// Public Portal Routes
Route::get('/', [PublicController::class, 'home'])->name('public.home');
Route::get('/stalls', [PublicController::class, 'stalls'])->name('public.stalls');
Route::get('/stalls/{id}', [PublicController::class, 'stallDetail'])->name('public.stalls.show');
Route::get('/apply', [PublicController::class, 'showApply'])->name('public.apply');
Route::post('/apply', [PublicController::class, 'submitApply'])->name('public.apply.submit');
Route::get('/apply/success/{reference}', [PublicController::class, 'applySuccess'])->name('public.apply.success');
Route::get('/track', [PublicController::class, 'trackApplication'])->name('public.track');
Route::get('/terms', [PublicController::class, 'terms'])->name('public.terms');

if (! app()->isProduction()) {
    Route::inertia('/design-system', 'Dev/DesignSystem')->name('dev.design-system');
}

// Authentication & Fast Demo Login
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.submit');
Route::get('/login/quick/{role}', [AuthController::class, 'quickLogin'])->name('login.quick');
Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
Route::post('/register', [AuthController::class, 'register'])->name('register.submit');
Route::match(['get', 'post'], '/logout', [AuthController::class, 'logout'])->name('logout');

// Shared Receipt View (Accessible by Admin, Collector, and Owner Vendor)
Route::get('/receipt/{id}', [CollectorController::class, 'receipt'])
    ->middleware('auth')
    ->name('receipt.view');

// ==========================================
// Admin & MEEDO Management Routes
// ==========================================
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('dashboard');

    // Stalls
    Route::get('/stalls', [AdminController::class, 'stalls'])->name('stalls.index');
    Route::patch('/stalls/layout', [AdminController::class, 'updateStallLayout'])->name('stalls.layout.update');
    Route::get('/stalls/create', [AdminController::class, 'createStall'])->name('stalls.create');
    Route::post('/stalls', [AdminController::class, 'storeStall'])->name('stalls.store');
    Route::get('/stalls/{id}/edit', [AdminController::class, 'editStall'])->name('stalls.edit');
    Route::put('/stalls/{id}', [AdminController::class, 'updateStall'])->name('stalls.update');
    Route::delete('/stalls/{id}', [AdminController::class, 'deleteStall'])->name('stalls.delete');

    // Sections
    Route::get('/sections', [AdminController::class, 'sections'])->name('sections.index');
    Route::post('/sections', [AdminController::class, 'storeSection'])->name('sections.store');

    // Applications
    Route::get('/applications', [AdminController::class, 'applications'])->name('applications.index');
    Route::get('/applications/{id}', [AdminController::class, 'showApplication'])->name('applications.show');
    Route::post('/applications/{id}/review', [AdminController::class, 'reviewApplication'])->name('applications.review');

    // Contracts
    Route::get('/contracts', [AdminController::class, 'contracts'])->name('contracts.index');
    Route::get('/contracts/{id}', [AdminController::class, 'showContract'])->name('contracts.show');
    Route::post('/contracts/{id}/terminate', [AdminController::class, 'terminateContract'])->name('contracts.terminate');

    // Billings & Invoices
    Route::get('/billings', [AdminController::class, 'billings'])->name('billings.index');
    Route::post('/billings/generate', [AdminController::class, 'generateMonthlyBillings'])->name('billings.generate');
    Route::get('/billings/{id}', [AdminController::class, 'showBilling'])->name('billings.show');
    Route::post('/billings/{id}/penalty', [AdminController::class, 'applyPenalty'])->name('billings.penalty');

    // Notices & Violations
    Route::get('/notices', [AdminController::class, 'notices'])->name('notices.index');
    Route::post('/notices', [AdminController::class, 'storeNotice'])->name('notices.store');
    Route::get('/notices/{id}/print', [AdminController::class, 'printNotice'])->name('notices.print');

    // Maintenance
    Route::get('/maintenance', [AdminController::class, 'maintenance'])->name('maintenance.index');
    Route::post('/maintenance/{id}/update', [AdminController::class, 'updateMaintenanceStatus'])->name('maintenance.update');

    // Financial & Operational Reports
    Route::get('/reports', [AdminController::class, 'reports'])->name('reports.index');
});

// ==========================================
// Municipal Treasury & Collector Routes
// ==========================================
Route::middleware(['auth', 'role:collector,admin'])->prefix('collector')->name('collector.')->group(function () {
    Route::get('/dashboard', [CollectorController::class, 'dashboard'])->name('dashboard');
    Route::get('/record-payment', [CollectorController::class, 'recordPaymentForm'])->name('payment.record');
    Route::post('/record-payment', [CollectorController::class, 'storePayment'])->name('payment.store');
    Route::get('/verifications', [CollectorController::class, 'pendingVerifications'])->name('verifications');
    Route::post('/verify/{id}', [CollectorController::class, 'verifyOnlinePayment'])->name('verify');
    Route::post('/reject/{id}', [CollectorController::class, 'rejectOnlinePayment'])->name('reject');
    Route::get('/daily-journal', [CollectorController::class, 'dailyJournal'])->name('daily_journal');
    Route::get('/receipt/{id}', [CollectorController::class, 'receipt'])->name('receipt');
});

// ==========================================
// Market Vendor / Stallholder Tenant Routes
// ==========================================
Route::middleware(['auth', 'role:vendor'])->prefix('vendor')->name('vendor.')->group(function () {
    Route::get('/dashboard', [VendorController::class, 'dashboard'])->name('dashboard');
    Route::get('/my-stalls', [VendorController::class, 'myStalls'])->name('stalls');
    Route::get('/my-billings', [VendorController::class, 'myBillings'])->name('billings');
    Route::get('/billings/{id}/statement', [VendorController::class, 'showBillingStatement'])->name('billing.statement');
    Route::get('/billings/{id}/pay', [VendorController::class, 'submitPaymentForm'])->name('payment.form');
    Route::post('/billings/{id}/pay', [VendorController::class, 'storePaymentSubmission'])->name('payment.submit');
    Route::post('/billings/{id}/pay/xendit', [XenditPaymentController::class, 'checkout'])->name('payment.xendit.checkout');
    Route::get('/xendit/payments/{payment}/success', [XenditPaymentController::class, 'handleSuccess'])->name('payment.xendit.success');
    Route::get('/xendit/payments/{payment}/failure', [XenditPaymentController::class, 'handleFailure'])->name('payment.xendit.failure');
    Route::get('/payments', [VendorController::class, 'paymentHistory'])->name('payments');
    Route::get('/notices', [VendorController::class, 'myNotices'])->name('notices');
    Route::post('/notices/{id}/acknowledge', [VendorController::class, 'acknowledgeNotice'])->name('notices.acknowledge');
    Route::get('/maintenance', [VendorController::class, 'maintenance'])->name('maintenance');
    Route::post('/maintenance', [VendorController::class, 'storeMaintenance'])->name('maintenance.store');
});

// Xendit Payment Webhook (CSRF-exempt)
Route::post('/webhooks/xendit', [XenditPaymentController::class, 'webhook'])->name('webhooks.xendit');
