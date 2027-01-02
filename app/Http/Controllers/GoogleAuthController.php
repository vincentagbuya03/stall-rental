<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\RentalApplication;
use App\Models\User;
use App\Services\GoogleAuthService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

class GoogleAuthController extends Controller
{
    /**
     * Redirect the user to Google's OAuth 2.0 consent screen.
     */
    public function redirect(Request $request, GoogleAuthService $google): Response
    {
        if (! $google->isConfigured()) {
            return redirect()->route('login')
                ->with('error', 'Google Sign-In is not configured yet. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.');
        }

        $state = Str::random(40);
        $request->session()->put('google_oauth_state', $state);

        $authUrl = $google->buildAuthUrl($state);

        if ($request->header('X-Inertia')) {
            return Inertia::location($authUrl);
        }

        return redirect()->away($authUrl);
    }

    /**
     * Handle the OAuth 2.0 callback from Google and sign the user in.
     */
    public function callback(Request $request, GoogleAuthService $google): RedirectResponse
    {
        if ($request->filled('error')) {
            return redirect()->route('login')
                ->with('error', 'Google sign-in was cancelled or denied.');
        }

        $expectedState = $request->session()->pull('google_oauth_state');
        $providedState = (string) $request->query('state', '');

        if (! is_string($expectedState) || $expectedState === '' || ! hash_equals($expectedState, $providedState)) {
            return redirect()->route('login')
                ->with('error', 'Invalid Google login state. Please try signing in again.');
        }

        $code = (string) $request->query('code', '');

        if ($code === '') {
            return redirect()->route('login')
                ->with('error', 'Missing authorization code from Google.');
        }

        try {
            $googleProfile = $google->exchangeCodeForUser($code);
        } catch (RuntimeException $exception) {
            return redirect()->route('login')
                ->with('error', $exception->getMessage());
        }

        $user = User::where('google_id', $googleProfile['id'])
            ->orWhereRaw('LOWER(email) = ?', [$googleProfile['email']])
            ->first();

        if ($user) {
            if ($user->status === 'inactive' || $user->status === 'suspended') {
                return redirect()->route('login')
                    ->with('error', 'Your account is currently inactive. Please contact MEEDO administration.');
            }

            $user->update([
                'google_id' => $user->google_id ?: $googleProfile['id'],
                'avatar' => $googleProfile['avatar'] ?? $user->avatar,
                'email_verified_at' => $user->email_verified_at ?? now(),
            ]);
        } else {
            $matchingApp = RentalApplication::whereRaw('LOWER(email) = ?', [$googleProfile['email']])
                ->latest()
                ->first();

            $user = User::create([
                'name' => $googleProfile['name'],
                'email' => $googleProfile['email'],
                'google_id' => $googleProfile['id'],
                'avatar' => $googleProfile['avatar'],
                'email_verified_at' => now(),
                'password' => Hash::make(Str::random(32)),
                'role' => 'vendor',
                'phone' => $matchingApp?->phone,
                'address' => $matchingApp?->address,
                'business_name' => $matchingApp?->business_name,
                'status' => 'active',
            ]);

            RentalApplication::whereRaw('LOWER(email) = ?', [$googleProfile['email']])
                ->whereNull('user_id')
                ->update(['user_id' => $user->id]);
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        ActivityLog::log('GOOGLE_LOGIN', "User {$user->name} ({$user->role}) signed in with Google.", $user->id);

        return $this->redirectForRole($user)
            ->with('success', "Welcome, {$user->name}!");
    }

    private function redirectForRole(User $user): RedirectResponse
    {
        if ($user->isAdmin()) {
            request()->session()->forget('url.intended');

            return redirect()->route('admin.dashboard');
        }

        if ($user->isCollector()) {
            request()->session()->forget('url.intended');

            return redirect()->route('collector.dashboard');
        }

        $intended = request()->session()->pull('url.intended');
        if (is_string($intended) && $intended !== '') {
            return redirect()->to($intended);
        }

        return redirect()->route('vendor.dashboard');
    }
}
