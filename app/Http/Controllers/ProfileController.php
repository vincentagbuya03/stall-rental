<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class ProfileController extends Controller
{
    public function edit(): InertiaResponse|View
    {
        $user = auth()->user();

        if ($user->isAdmin()) {
            return Inertia::render('Admin/Profile/Edit', [
                'user' => $user->only([
                    'id',
                    'name',
                    'email',
                    'role',
                    'phone',
                    'address',
                    'business_name',
                    'emergency_contact',
                ]),
            ]);
        }

        return view('profile.edit', compact('user'));
    }

    public function update(Request $request): RedirectResponse
    {
        $user = auth()->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:255'],
            'business_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact' => ['nullable', 'string', 'max:255'],
        ]);

        $user->update($validated);

        ActivityLog::log('PROFILE_UPDATED', "User {$user->name} updated account profile details.", $user->id);

        return back()->with('success', 'Your profile details have been updated.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $user = auth()->user();

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        ActivityLog::log('PASSWORD_UPDATED', "User {$user->name} changed their account password.", $user->id);

        return back()->with('success', 'Your password has been changed successfully.');
    }
}
