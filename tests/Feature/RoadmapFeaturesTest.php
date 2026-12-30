<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Billing;
use App\Models\LeaseContract;
use App\Models\MarketSection;
use App\Models\Payment;
use App\Models\Stall;
use App\Models\User;
use App\Notifications\MonthlyBillingGeneratedNotification;
use App\Notifications\NoticeIssuedNotification;
use App\Notifications\PaymentConfirmedNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class RoadmapFeaturesTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{admin: User, collector: User, vendor: User, section: MarketSection, stall: Stall, contract: LeaseContract, billing: Billing}
     */
    private function seedMarketData(): array
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $collector = User::factory()->create(['role' => 'collector', 'status' => 'active']);
        $vendor = User::factory()->create([
            'role' => 'vendor',
            'status' => 'active',
            'business_name' => 'Test Market Store',
        ]);

        $section = MarketSection::create([
            'name' => 'Dry Goods Section',
            'code' => 'DRY-01',
            'description' => 'Dry goods stalls',
            'floor' => 'Ground Floor',
            'base_rate_per_sqm' => 250.00,
            'default_monthly_rate' => 2500.00,
            'icon' => 'fa-store',
            'color' => '#10b981',
        ]);

        $stall = Stall::create([
            'stall_number' => 'DRY-A01',
            'market_section_id' => $section->id,
            'size_sqm' => 10.0,
            'monthly_rate' => 2500.00,
            'daily_rate' => 85.00,
            'status' => 'occupied',
            'current_vendor_id' => $vendor->id,
        ]);

        $contract = LeaseContract::create([
            'contract_number' => 'LC-BAS-2026-099',
            'vendor_id' => $vendor->id,
            'stall_id' => $stall->id,
            'start_date' => now()->subMonths(11)->toDateString(),
            'end_date' => now()->addDays(20)->toDateString(),
            'monthly_rental' => 2500.00,
            'status' => 'active',
        ]);

        $billing = Billing::create([
            'bill_number' => 'BILL-202612-099',
            'lease_contract_id' => $contract->id,
            'vendor_id' => $vendor->id,
            'stall_id' => $stall->id,
            'billing_month' => now()->format('F Y'),
            'due_date' => now()->subDays(5)->toDateString(),
            'rental_fee' => 2500.00,
            'total_amount' => 2500.00,
            'paid_amount' => 0,
            'balance' => 2500.00,
            'status' => 'unpaid',
        ]);

        return compact('admin', 'collector', 'vendor', 'section', 'stall', 'contract', 'billing');
    }

    public function test_admin_can_view_filter_and_export_activity_logs(): void
    {
        ['admin' => $admin] = $this->seedMarketData();

        ActivityLog::create([
            'user_id' => $admin->id,
            'action' => 'STALL_CREATED',
            'description' => 'Created Stall DRY-A01',
            'ip_address' => '127.0.0.1',
        ]);

        $this->actingAs($admin)
            ->get('/admin/activity-logs?action=STALL_CREATED')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Admin/ActivityLogs/Index')
                ->has('logs.data', 1)
                ->where('logs.data.0.action', 'STALL_CREATED')
            );

        $csvResponse = $this->actingAs($admin)->get('/admin/activity-logs?export=csv');
        $csvResponse->assertOk();
        $this->assertStringContainsString('text/csv', (string) $csvResponse->headers->get('content-type'));
    }

    public function test_public_receipt_verification_and_qr_code_on_official_receipt(): void
    {
        ['collector' => $collector, 'vendor' => $vendor, 'billing' => $billing] = $this->seedMarketData();

        $payment = Payment::create([
            'payment_reference' => 'PAY-20261222-VER01',
            'official_receipt_no' => 'OR-XND-20261222-99999',
            'billing_id' => $billing->id,
            'vendor_id' => $vendor->id,
            'amount_paid' => 2500.00,
            'payment_method' => 'gcash',
            'payment_date' => now()->toDateString(),
            'status' => 'verified',
            'collected_by' => $collector->id,
        ]);

        $this->get(route('public.receipt.verify', $payment->official_receipt_no))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Public/VerifyReceipt')
                ->where('verified', true)
                ->where('receipt.official_receipt_no', 'OR-XND-20261222-99999')
            );

        $this->get(route('public.receipt.verify', 'OR-FAKE-00000'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Public/VerifyReceipt')
                ->where('verified', false)
            );

        $this->actingAs($vendor)
            ->get(route('receipt.view', $payment->id))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Collector/Receipt')
                ->where('verifyCode', 'OR-XND-20261222-99999')
                ->has('qrUrl')
            );
    }

    public function test_expanded_report_csv_exports_work_for_admin_and_collector(): void
    {
        ['admin' => $admin, 'collector' => $collector, 'vendor' => $vendor, 'billing' => $billing] = $this->seedMarketData();

        $billing->update(['status' => 'overdue']);

        Payment::create([
            'payment_reference' => 'PAY-20261222-EXP01',
            'official_receipt_no' => 'OR-BAS-2026-11111',
            'billing_id' => $billing->id,
            'vendor_id' => $vendor->id,
            'amount_paid' => 1000.00,
            'payment_method' => 'cash',
            'payment_date' => now()->toDateString(),
            'status' => 'verified',
            'collected_by' => $collector->id,
        ]);

        $month = now()->format('Y-m');

        $this->actingAs($admin)
            ->get("/admin/reports?month={$month}&export=delinquent_csv")
            ->assertOk();

        $this->actingAs($admin)
            ->get("/admin/reports?month={$month}&export=sections_csv")
            ->assertOk();

        $this->actingAs($collector)
            ->get('/collector/daily-journal?date='.now()->toDateString().'&export=csv')
            ->assertOk();
    }

    public function test_automated_notifications_are_sent_for_billings_notices_and_payments(): void
    {
        Notification::fake();

        ['admin' => $admin, 'collector' => $collector, 'vendor' => $vendor, 'stall' => $stall, 'billing' => $billing] = $this->seedMarketData();

        $this->actingAs($admin)->post(route('admin.billings.generate'), [
            'billing_month' => 'January 2027',
            'due_date' => '2027-01-05',
        ])->assertRedirect(route('admin.billings.index'));

        Notification::assertSentTo($vendor, MonthlyBillingGeneratedNotification::class);

        $this->actingAs($admin)->post(route('admin.notices.store'), [
            'vendor_id' => $vendor->id,
            'stall_id' => $stall->id,
            'type' => 'billing_reminder',
            'title' => 'Reminder Notice',
            'message' => 'Please settle your balance.',
        ])->assertRedirect(route('admin.notices.index'));

        Notification::assertSentTo($vendor, NoticeIssuedNotification::class);

        $this->actingAs($collector)->post(route('collector.payment.store'), [
            'billing_id' => $billing->id,
            'amount_paid' => 1000.00,
            'payment_method' => 'cash',
            'official_receipt_no' => 'OR-BAS-2026-55555',
            'payment_date' => now()->toDateString(),
        ])->assertRedirect();

        Notification::assertSentTo($vendor, PaymentConfirmedNotification::class);
    }

    public function test_vendor_can_request_lease_renewal_and_admin_can_approve_and_extend_it(): void
    {
        ['admin' => $admin, 'vendor' => $vendor, 'contract' => $contract] = $this->seedMarketData();

        $originalEndDate = $contract->end_date->copy();

        $this->actingAs($vendor)
            ->post(route('vendor.contracts.renew', $contract->id), [
                'renewal_notes' => 'Requesting 1-year extension.',
            ])
            ->assertRedirect();

        $contract->refresh();
        $this->assertSame('requested', $contract->renewal_status);
        $this->assertNotNull($contract->renewal_requested_at);

        $this->actingAs($admin)
            ->post(route('admin.contracts.renew', $contract->id), [
                'months' => 12,
                'monthly_rental' => 2700.00,
                'notes' => 'Approved by MEEDO.',
            ])
            ->assertRedirect(route('admin.contracts.show', $contract->id));

        $contract->refresh();
        $this->assertSame('approved', $contract->renewal_status);
        $this->assertEquals(2700.00, (float) $contract->monthly_rental);
        $this->assertSame($originalEndDate->addMonths(12)->toDateString(), $contract->end_date->toDateString());
    }

    public function test_overdue_billing_command_marks_past_due_bills_and_applies_penalty_once(): void
    {
        ['admin' => $admin, 'billing' => $billing] = $this->seedMarketData();

        $this->artisan('billings:process-overdue', ['--apply-penalty' => true, '--penalty' => 200])
            ->assertSuccessful();

        $billing->refresh();
        $this->assertSame('overdue', $billing->status);
        $this->assertEquals(200.00, (float) $billing->penalty_fee);
        $this->assertEquals(2700.00, (float) $billing->balance);

        // Running again must not double-penalize already overdue billings.
        $this->actingAs($admin)
            ->post(route('admin.billings.process-overdue'), ['apply_penalty' => true])
            ->assertRedirect();

        $billing->refresh();
        $this->assertEquals(200.00, (float) $billing->penalty_fee);
    }

    public function test_users_can_update_profile_change_password_and_reset_password(): void
    {
        ['admin' => $admin, 'vendor' => $vendor] = $this->seedMarketData();

        $this->actingAs($admin)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component('Admin/Profile/Edit'));

        $this->actingAs($vendor)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Profile/Edit')
                ->where('user.id', $vendor->id)
            );

        $this->actingAs($vendor)
            ->put(route('profile.update'), [
                'name' => 'Updated Vendor Name',
                'email' => $vendor->email,
                'phone' => '0917-999-8888',
                'address' => 'Poblacion, Basista',
                'business_name' => 'Updated Store',
            ])
            ->assertRedirect();

        $vendor->refresh();
        $this->assertSame('Updated Vendor Name', $vendor->name);
        $this->assertSame('Updated Store', $vendor->business_name);

        $this->actingAs($vendor)
            ->put(route('profile.password.update'), [
                'current_password' => 'password',
                'password' => 'newsecret123',
                'password_confirmation' => 'newsecret123',
            ])
            ->assertRedirect();

        $this->assertTrue(Hash::check('newsecret123', $vendor->fresh()->password));

        // Forgot & Reset Password flow
        $this->get(route('password.request'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component('Auth/ForgotPassword'));

        $token = Password::broker()->createToken($vendor);

        $this->post(route('password.update'), [
            'token' => $token,
            'email' => $vendor->email,
            'password' => 'resetpass999',
            'password_confirmation' => 'resetpass999',
        ])->assertRedirect(route('login'));

        $this->assertTrue(Hash::check('resetpass999', $vendor->fresh()->password));
    }
}
