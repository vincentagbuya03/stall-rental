<?php

namespace Tests\Feature;

use App\Mail\VerificationCodeMail;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Tests\TestCase;

class GoogleAppsScriptMailTest extends TestCase
{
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
                && $request['subject'] === 'Your verification code: 482910'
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
}
