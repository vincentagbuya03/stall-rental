<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_redirect_sends_user_to_google_oauth_with_state_in_session(): void
    {
        Config::set('services.google', [
            'client_id' => 'test-google-client-id.apps.googleusercontent.com',
            'client_secret' => 'GOCSPX-test-secret',
            'redirect' => 'http://localhost:8000/auth/google/callback',
        ]);

        $response = $this->get(route('auth.google.redirect'));

        $response->assertRedirect();
        $location = (string) $response->headers->get('Location');
        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/v2/auth?', $location);
        $this->assertStringContainsString('client_id=test-google-client-id.apps.googleusercontent.com', $location);
        $this->assertNotEmpty(session('google_oauth_state'));
    }

    public function test_callback_creates_new_vendor_user_when_email_does_not_exist(): void
    {
        Config::set('services.google', [
            'client_id' => 'test-google-client-id.apps.googleusercontent.com',
            'client_secret' => 'GOCSPX-test-secret',
            'redirect' => null,
        ]);

        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response([
                'access_token' => 'ya29.mock_access_token',
                'token_type' => 'Bearer',
            ], 200),
            'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-uid-12345',
                'email' => 'newvendor@gmail.com',
                'email_verified' => true,
                'name' => 'Maria Santos',
                'picture' => 'https://lh3.googleusercontent.com/a/avatar',
            ], 200),
        ]);

        $response = $this->withSession(['google_oauth_state' => 'valid-state-token'])
            ->get(route('auth.google.callback', [
                'code' => 'mock-auth-code',
                'state' => 'valid-state-token',
            ]));

        $response->assertRedirect(route('vendor.dashboard'));
        $this->assertAuthenticated();

        $user = User::where('email', 'newvendor@gmail.com')->first();
        $this->assertNotNull($user);
        $this->assertSame('vendor', $user->role);
        $this->assertSame('google-uid-12345', $user->google_id);
    }

    public function test_callback_links_existing_admin_and_preserves_admin_role(): void
    {
        Config::set('services.google', [
            'client_id' => 'test-google-client-id.apps.googleusercontent.com',
            'client_secret' => 'GOCSPX-test-secret',
            'redirect' => null,
        ]);

        $admin = User::factory()->create([
            'email' => 'admin@basista.gov.ph',
            'role' => 'admin',
            'status' => 'active',
        ]);

        Http::fake([
            'https://oauth2.googleapis.com/token' => Http::response([
                'access_token' => 'ya29.mock_admin_token',
            ], 200),
            'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-admin-999',
                'email' => 'admin@basista.gov.ph',
                'email_verified' => true,
                'name' => $admin->name,
            ], 200),
        ]);

        $response = $this->withSession(['google_oauth_state' => 'admin-state-123'])
            ->get(route('auth.google.callback', [
                'code' => 'admin-code',
                'state' => 'admin-state-123',
            ]));

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);
        $this->assertSame('admin', $admin->fresh()->role);
        $this->assertSame('google-admin-999', $admin->fresh()->google_id);
    }

    public function test_callback_rejects_mismatched_oauth_state(): void
    {
        Config::set('services.google', [
            'client_id' => 'test-google-client-id.apps.googleusercontent.com',
            'client_secret' => 'GOCSPX-test-secret',
            'redirect' => null,
        ]);

        $response = $this->withSession(['google_oauth_state' => 'expected-state'])
            ->get(route('auth.google.callback', [
                'code' => 'some-code',
                'state' => 'tampered-state',
            ]));

        $response->assertRedirect(route('login'));
        $response->assertSessionHas('error');
        $this->assertGuest();
    }
}
