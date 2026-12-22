<?php

namespace Tests\Feature;

use App\Models\Billing;
use App\Models\LeaseContract;
use App\Models\MarketSection;
use App\Models\Payment;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class XenditPaymentTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{vendor: User, billing: Billing}
     */
    private function createVendorAndBilling(float $amount = 2500.00): array
    {
        $vendor = User::factory()->create([
            'role' => 'vendor',
            'status' => 'active',
        ]);

        $section = MarketSection::create([
            'name' => 'Dry Goods Section',
            'code' => 'DRY-01',
            'description' => 'Dry goods stalls',
            'floor' => 'Ground Floor',
            'base_rate_per_sqm' => 250.00,
            'default_monthly_rate' => $amount,
            'icon' => 'fa-store',
            'color' => '#10b981',
        ]);

        $stall = Stall::create([
            'stall_number' => 'DRY-A01',
            'market_section_id' => $section->id,
            'size_sqm' => 10.0,
            'monthly_rate' => $amount,
            'daily_rate' => 85,
            'status' => 'occupied',
            'current_vendor_id' => $vendor->id,
        ]);

        $contract = LeaseContract::create([
            'contract_number' => 'LC-BAS-2026-001',
            'vendor_id' => $vendor->id,
            'stall_id' => $stall->id,
            'start_date' => now()->startOfYear(),
            'end_date' => now()->endOfYear(),
            'monthly_rental' => $amount,
            'status' => 'active',
        ]);

        $billing = Billing::create([
            'bill_number' => 'BILL-202612-001',
            'lease_contract_id' => $contract->id,
            'vendor_id' => $vendor->id,
            'stall_id' => $stall->id,
            'billing_month' => 'December 2026',
            'due_date' => now()->addDays(5),
            'rental_fee' => $amount,
            'total_amount' => $amount,
            'paid_amount' => 0,
            'balance' => $amount,
            'status' => 'unpaid',
        ]);

        return ['vendor' => $vendor, 'billing' => $billing];
    }

    public function test_vendor_can_initiate_xendit_checkout_and_redirect_to_invoice_url(): void
    {
        Config::set('services.xendit', [
            'secret_key' => 'xnd_development_test_key_123',
            'webhook_token' => 'test-webhook-token',
            'base_url' => 'https://api.xendit.co',
        ]);

        Http::fake([
            'https://api.xendit.co/v2/invoices' => Http::response([
                'id' => 'inv_xendit_999',
                'external_id' => 'PAY-TEST',
                'status' => 'PENDING',
                'invoice_url' => 'https://checkout-staging.xendit.co/web/inv_xendit_999',
            ], 200),
        ]);

        ['vendor' => $vendor, 'billing' => $billing] = $this->createVendorAndBilling(2500.00);

        $response = $this->actingAs($vendor)->post(
            route('vendor.payment.xendit.checkout', $billing->id),
            ['amount_paid' => 2500.00]
        );

        $response->assertRedirect('https://checkout-staging.xendit.co/web/inv_xendit_999');

        $payment = Payment::first();
        $this->assertNotNull($payment);
        $this->assertSame('inv_xendit_999', $payment->transaction_reference);
        $this->assertSame('xendit', $payment->payment_method);
        $this->assertSame('pending_verification', $payment->status);

        Http::assertSent(function ($request) {
            return $request->url() === 'https://api.xendit.co/v2/invoices'
                && $request['currency'] === 'PHP'
                && (float) $request['amount'] === 2500.00;
        });
    }

    public function test_checkout_redirects_back_with_error_when_xendit_is_not_configured(): void
    {
        Config::set('services.xendit.secret_key', null);

        ['vendor' => $vendor, 'billing' => $billing] = $this->createVendorAndBilling(1500.00);

        $response = $this->actingAs($vendor)
            ->from(route('vendor.payment.form', $billing->id))
            ->post(route('vendor.payment.xendit.checkout', $billing->id), [
                'amount_paid' => 1500.00,
            ]);

        $response->assertRedirect(route('vendor.payment.form', $billing->id));
        $response->assertSessionHas('error');
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_success_redirect_verifies_invoice_and_settles_billing_idempotently(): void
    {
        Config::set('services.xendit', [
            'secret_key' => 'xnd_development_test_key_123',
            'webhook_token' => 'test-webhook-token',
            'base_url' => 'https://api.xendit.co',
        ]);

        Http::fake([
            'https://api.xendit.co/v2/invoices/inv_paid_123' => Http::response([
                'id' => 'inv_paid_123',
                'status' => 'PAID',
                'payment_channel' => 'GCASH',
            ], 200),
        ]);

        ['vendor' => $vendor, 'billing' => $billing] = $this->createVendorAndBilling(2000.00);

        $payment = Payment::create([
            'payment_reference' => 'PAY-20261217-ABCDE',
            'billing_id' => $billing->id,
            'vendor_id' => $vendor->id,
            'amount_paid' => 2000.00,
            'payment_method' => 'xendit',
            'transaction_reference' => 'inv_paid_123',
            'payment_date' => now()->toDateString(),
            'status' => 'pending_verification',
        ]);

        $response = $this->actingAs($vendor)->get(route('vendor.payment.xendit.success', $payment->id));

        $response->assertRedirect(route('vendor.payments'));
        $response->assertSessionHas('success');

        $payment->refresh();
        $billing->refresh();

        $this->assertSame('verified', $payment->status);
        $this->assertSame('gcash', $payment->payment_method);
        $this->assertStringStartsWith('OR-XND-', (string) $payment->official_receipt_no);
        $this->assertSame('paid', $billing->status);
        $this->assertEquals(2000.00, (float) $billing->paid_amount);
        $this->assertEquals(0.00, (float) $billing->balance);
    }

    public function test_webhook_rejects_invalid_callback_token(): void
    {
        Config::set('services.xendit.webhook_token', 'expected-secret-token');

        $this->postJson(route('webhooks.xendit'), [
            'id' => 'inv_123',
            'external_id' => 'PAY-123',
            'status' => 'PAID',
        ], [
            'x-callback-token' => 'wrong-token',
        ])->assertStatus(401);
    }

    public function test_webhook_settles_payment_once_even_when_delivered_twice(): void
    {
        Config::set('services.xendit.webhook_token', 'expected-secret-token');

        ['vendor' => $vendor, 'billing' => $billing] = $this->createVendorAndBilling(3000.00);

        $payment = Payment::create([
            'payment_reference' => 'PAY-20261217-HOOK1',
            'billing_id' => $billing->id,
            'vendor_id' => $vendor->id,
            'amount_paid' => 1500.00,
            'payment_method' => 'xendit',
            'transaction_reference' => 'inv_hook_1',
            'payment_date' => now()->toDateString(),
            'status' => 'pending_verification',
        ]);

        $payload = [
            'id' => 'inv_hook_1',
            'external_id' => 'PAY-20261217-HOOK1',
            'status' => 'PAID',
            'payment_channel' => 'PAYMAYA',
        ];

        $this->postJson(route('webhooks.xendit'), $payload, [
            'x-callback-token' => 'expected-secret-token',
        ])->assertOk();

        // Duplicate webhook delivery must not double-credit the billing.
        $this->postJson(route('webhooks.xendit'), $payload, [
            'x-callback-token' => 'expected-secret-token',
        ])->assertOk();

        $payment->refresh();
        $billing->refresh();

        $this->assertSame('verified', $payment->status);
        $this->assertSame('maya', $payment->payment_method);
        $this->assertSame('partially_paid', $billing->status);
        $this->assertEquals(1500.00, (float) $billing->paid_amount);
        $this->assertEquals(1500.00, (float) $billing->balance);
    }

    public function test_failure_redirect_marks_pending_payment_as_rejected(): void
    {
        ['vendor' => $vendor, 'billing' => $billing] = $this->createVendorAndBilling(1000.00);

        $payment = Payment::create([
            'payment_reference' => 'PAY-20261217-FAIL1',
            'billing_id' => $billing->id,
            'vendor_id' => $vendor->id,
            'amount_paid' => 1000.00,
            'payment_method' => 'xendit',
            'transaction_reference' => 'inv_fail_1',
            'payment_date' => now()->toDateString(),
            'status' => 'pending_verification',
        ]);

        $response = $this->actingAs($vendor)->get(route('vendor.payment.xendit.failure', $payment->id));

        $response->assertRedirect(route('vendor.payment.form', $billing->id));
        $response->assertSessionHas('error');

        $payment->refresh();
        $this->assertSame('rejected', $payment->status);
    }
}
