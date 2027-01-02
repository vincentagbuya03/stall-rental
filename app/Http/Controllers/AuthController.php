<?php

namespace App\Http\Controllers;

use App\Mail\VerificationCodeMail;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

class AuthController extends Controller
{
    public function showLogin(Request $request)
    {
        if (Auth::check()) {
            return $this->redirectBasedOnRole(Auth::user());
        }

        if (
            ! $request->session()->has('info')
            && ! $request->session()->has('error')
            && str_contains((string) $request->session()->get('url.intended', ''), '/apply')
        ) {
            $request->session()->flash('info', 'Please sign in or create a verified vendor account first to apply for a market stall.');
        }

        return Inertia::render('Auth/Login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $remember = $request->has('remember');

        if (Auth::attempt($credentials, $remember)) {
            $user = Auth::user();

            if ($user->isVendor() && ! $user->email_verified_at && $user->verification_code !== null) {
                Auth::logout();
                $request->session()->put('verification_user_id', $user->id);

                try {
                    $this->sendVerificationCode($user);
                } catch (Throwable $exception) {
                    report($exception);
                }

                return redirect()->route('verification.notice')
                    ->with('info', 'Please enter the 6-digit verification code sent to your email to activate your account.');
            }

            $request->session()->regenerate();

            ActivityLog::log('USER_LOGIN', "User {$user->name} logged in.", $user->id);

            return $this->redirectBasedOnRole($user, "Welcome back, {$user->name}!");
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ])->onlyInput('email');
    }

    public function quickLogin($role)
    {
        $email = match ($role) {
            'admin' => 'admin@basista.gov.ph',
            'collector' => 'collector@basista.gov.ph',
            'vendor' => 'bermarie.dumo@gmail.com',
            default => 'admin@basista.gov.ph',
        };

        $user = User::where('email', $email)->first();
        if ($user) {
            Auth::login($user);
            request()->session()->regenerate();
            ActivityLog::log('QUICK_LOGIN', "Quick login as {$user->name} ({$user->role})", $user->id);

            return $this->redirectBasedOnRole($user, "Logged in as {$user->name} ({$user->role})");
        }

        return redirect()->route('login')->with('error', 'Demo user not found.');
    }

    public function showRegister()
    {
        if (Auth::check()) {
            return $this->redirectBasedOnRole(Auth::user());
        }

        return Inertia::render('Auth/Register');
    }

    public function register(Request $request)
    {
        $pendingUser = User::where('email', $request->input('email'))
            ->whereNull('email_verified_at')
            ->whereNotNull('verification_code')
            ->first();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($pendingUser?->id),
            ],
            'password' => 'required|string|min:6|confirmed',
            'phone' => 'required|string|max:20',
            'address' => 'required|string|max:255',
            'business_name' => 'nullable|string|max:255',
            'terms' => 'accepted',
        ], [
            'terms.accepted' => 'You must read and agree to the Terms and Conditions before creating a vendor account.',
        ]);

        $user = DB::transaction(function () use ($pendingUser, $validated): User {
            $attributes = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'vendor',
                'phone' => $validated['phone'],
                'address' => $validated['address'],
                'business_name' => $validated['business_name'] ?? null,
                'status' => 'active',
            ];

            if ($pendingUser) {
                $pendingUser->update($attributes);
                $user = $pendingUser;
            } else {
                $user = User::create($attributes);
                ActivityLog::log('USER_REGISTER', "New vendor {$user->name} registered.", $user->id);
            }

            $this->sendVerificationCode($user);

            return $user;
        });

        $request->session()->put('verification_user_id', $user->id);

        return redirect()->route('verification.notice')
            ->with('success', 'We sent a verification code to your email.');
    }

    public function showVerifyEmail(Request $request)
    {
        $user = $this->pendingVerificationUser($request);
        if (! $user) {
            return redirect()->route('register');
        }

        return Inertia::render('Auth/VerifyEmail', ['email' => $user->email]);
    }

    public function verifyEmail(Request $request)
    {
        $validated = $request->validate(['code' => 'required|digits:6']);
        $user = $this->pendingVerificationUser($request);
        if (! $user) {
            return redirect()->route('register');
        }

        $isValid = $user->verification_code
            && $user->verification_code_expires_at?->isFuture()
            && Hash::check($validated['code'], $user->verification_code);

        if (! $isValid) {
            return back()->withErrors(['code' => 'The code is invalid or has expired.']);
        }

        $user->forceFill([
            'email_verified_at' => now(),
            'verification_code' => null,
            'verification_code_expires_at' => null,
        ])->save();

        $intended = $request->session()->pull('url.intended');
        $request->session()->forget('verification_user_id');
        Auth::login($user);
        $request->session()->regenerate();

        $destination = is_string($intended) && $intended !== ''
            ? $intended
            : route('vendor.dashboard');

        return redirect()->to($destination)
            ->with('success', 'Email verified! Welcome to Basista Public Market Portal.');
    }

    public function resendVerificationCode(Request $request)
    {
        $user = $this->pendingVerificationUser($request);
        if (! $user) {
            return redirect()->route('register');
        }

        $this->sendVerificationCode($user);

        return back()->with('success', 'A new verification code has been sent.');
    }

    private function pendingVerificationUser(Request $request): ?User
    {
        $id = $request->session()->get('verification_user_id');

        return $id ? User::whereNull('email_verified_at')->find($id) : null;
    }

    private function sendVerificationCode(User $user): void
    {
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        $user->forceFill([
            'verification_code' => Hash::make($code),
            'verification_code_expires_at' => now()->addMinutes(10),
        ])->save();

        Mail::to($user->email)->send(new VerificationCodeMail($user->name, $code));
    }

    public function logout(Request $request)
    {
        if (Auth::check()) {
            ActivityLog::log('USER_LOGOUT', 'User '.Auth::user()->name.' logged out.', Auth::id());
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('info', 'You have been logged out successfully.');
    }

    public function showForgotPassword()
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendResetLink(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $status = Password::sendResetLink(['email' => $validated['email']]);

        if ($status === Password::RESET_LINK_SENT) {
            return back()->with('success', __($status));
        }

        return back()->withErrors(['email' => __($status)])->onlyInput('email');
    }

    public function showResetPassword(Request $request, string $token)
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $status = Password::reset(
            $validated,
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                ])->setRememberToken(Str::random(60));

                $user->save();

                event(new PasswordReset($user));
                ActivityLog::log('PASSWORD_RESET', "User {$user->name} reset their password via reset link.", $user->id);
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return redirect()->route('login')->with('success', __($status));
        }

        return back()->withErrors(['email' => __($status)])->onlyInput('email');
    }

    protected function redirectBasedOnRole(User $user, ?string $flashMessage = null)
    {
        if ($flashMessage !== null) {
            session()->flash('success', $flashMessage);
        }

        if ($user->isAdmin()) {
            request()->session()->forget('url.intended');

            return redirect()->route('admin.dashboard');
        }

        if ($user->isCollector()) {
            request()->session()->forget('url.intended');

            $targetUrl = route('collector.dashboard');
        } else {
            $intended = request()->session()->pull('url.intended');
            $targetUrl = is_string($intended) && $intended !== ''
                ? $intended
                : route('vendor.dashboard');
        }

        if (request()->header('X-Inertia')) {
            return Inertia::location($targetUrl);
        }

        return redirect()->to($targetUrl);
    }
}
