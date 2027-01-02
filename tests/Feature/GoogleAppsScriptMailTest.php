<?php

namespace Tests\Feature;

use App\Mail\VerificationCodeMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;
use RuntimeException;
use Tests\TestCase;

class GoogleAppsScriptMailTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_sends_verification_code_mail_via_google_apps_script_relay(): void
    {
        config()->set('mail.mailers.google_apps_script', [
            'transport' => 'google_apps_script',
            'webhook_url' => 'https://script.google.com/macros/s/test-deployment/exec',
            'secret' => 'test-relay-secret',
            'timeout' => 10,
        ]);

        Http::fake([
            'https://script.google.com/macros/s/test-deployment/exec' => Http::response([
                'status' => 'ok',
            ], 200),
        ]);

        Mail::mailer('google_apps_script')
            ->to('vendor@example.com')
            ->send(new VerificationCodeMail('Juan Dela Cruz', '482910'));

        Http::assertSent(function (Request $request): bool {
            return $request->url() === 'https://script.google.com/macros/s/test-deployment/exec'
                && $request['secret'] === 'test-relay-secret'
                && $request['to'] === 'vendor@example.com'
                && $request['subject'] === 'Your Basista Public Market Verification Code: 482910'
                && str_contains((string) $request['htmlBody'], '482910')
                && str_contains((string) $request['htmlBody'], 'Juan Dela Cruz');
        });
    }

    public function test_it_throws_exception_when_relay_returns_error(): void
    {
        config()->set('mail.mailers.google_apps_script', [
            'transport' => 'google_apps_script',
            'webhook_url' => 'https://script.google.com/macros/s/test-deployment/exec',
            'secret' => 'wrong-secret',
            'timeout' => 10,
        ]);

        Http::fake([
            'https://script.google.com/macros/s/test-deployment/exec' => Http::response([
                'status' => 'error',
                'message' => 'Unauthorized',
            ], 200),
        ]);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Unauthorized');

        Mail::mailer('google_apps_script')
            ->to('vendor@example.com')
            ->send(new VerificationCodeMail('Juan Dela Cruz', '482910'));
    }

    public function test_register_redirects_to_verify_email_and_verifies_code(): void
    {
        Mail::fake();

        $response = $this->post('/register', [
            'name' => 'Vincent Agbuya',
            'email' => 'vincent.test@example.com',
            'phone' => '09122354762',
            'business_name' => 'Vincent Meatshop',
            'address' => 'Turac San Carlos City Pangasinan',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'terms' => true,
        ]);

        $response->assertRedirect(route('verification.notice'));

        $capturedCode = null;
        Mail::assertSent(VerificationCodeMail::class, function (VerificationCodeMail $mail) use (&$capturedCode): bool {
            $capturedCode = $mail->code;

            return $mail->hasTo('vincent.test@example.com');
        });

        $this->assertNotNull($capturedCode);

        $this->get(route('verification.notice'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Auth/VerifyEmail')
                ->where('email', 'vincent.test@example.com')
            );

        $this->post(route('verification.verify'), ['code' => $capturedCode])
            ->assertRedirect(route('vendor.dashboard'));

        $user = User::where('email', 'vincent.test@example.com')->firstOrFail();
        $this->assertNotNull($user->email_verified_at);
        $this->assertNull($user->verification_code);
        $this->assertAuthenticatedAs($user);
    }
}
