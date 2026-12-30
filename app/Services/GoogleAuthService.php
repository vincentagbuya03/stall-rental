<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class GoogleAuthService
{
    /**
     * Check whether Google OAuth credentials are configured.
     */
    public function isConfigured(): bool
    {
        $clientId = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');

        return is_string($clientId) && trim($clientId) !== ''
            && is_string($clientSecret) && trim($clientSecret) !== '';
    }

    /**
     * Resolve the OAuth callback URL, defaulting dynamically to the current host's callback route.
     */
    public function redirectUri(): string
    {
        $configured = config('services.google.redirect');

        if (is_string($configured) && trim($configured) !== '') {
            return trim($configured);
        }

        return route('auth.google.callback');
    }

    /**
     * Build the Google OAuth 2.0 authorization URL.
     */
    public function buildAuthUrl(string $state): string
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Google Sign-In is not configured.');
        }

        $query = http_build_query([
            'client_id' => trim((string) config('services.google.client_id')),
            'redirect_uri' => $this->redirectUri(),
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => 'select_account',
        ]);

        return "https://accounts.google.com/o/oauth2/v2/auth?{$query}";
    }

    /**
     * Exchange an authorization code for a verified Google user profile.
     *
     * @return array{id: string, email: string, name: string, avatar: ?string}
     */
    public function exchangeCodeForUser(string $code): array
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Google Sign-In is not configured.');
        }

        $tokenResponse = Http::asForm()
            ->acceptJson()
            ->timeout(20)
            ->post('https://oauth2.googleapis.com/token', [
                'code' => $code,
                'client_id' => trim((string) config('services.google.client_id')),
                'client_secret' => trim((string) config('services.google.client_secret')),
                'redirect_uri' => $this->redirectUri(),
                'grant_type' => 'authorization_code',
            ]);

        if (! $tokenResponse->successful()) {
            $errorDetail = $tokenResponse->json('error_description')
                ?? $tokenResponse->json('error')
                ?? 'Unable to exchange authorization code.';

            throw new RuntimeException("Google token exchange failed: {$errorDetail}");
        }

        $accessToken = $tokenResponse->json('access_token');

        if (! is_string($accessToken) || $accessToken === '') {
            throw new RuntimeException('Google did not return a valid access token.');
        }

        $profileResponse = Http::withToken($accessToken)
            ->acceptJson()
            ->timeout(20)
            ->get('https://openidconnect.googleapis.com/v1/userinfo');

        if (! $profileResponse->successful()) {
            throw new RuntimeException('Unable to fetch user profile from Google.');
        }

        $profile = $profileResponse->json();

        if (! is_array($profile) || empty($profile['sub']) || empty($profile['email'])) {
            throw new RuntimeException('Google account did not provide a valid email address.');
        }

        if (($profile['email_verified'] ?? false) !== true) {
            throw new RuntimeException('Your Google email address is not verified.');
        }

        $email = strtolower(trim((string) $profile['email']));
        $name = trim((string) ($profile['name'] ?? '')) ?: strstr($email, '@', true) ?: 'Market User';
        $avatar = isset($profile['picture']) && is_string($profile['picture']) ? $profile['picture'] : null;

        return [
            'id' => (string) $profile['sub'],
            'email' => $email,
            'name' => $name,
            'avatar' => $avatar,
        ];
    }
}
