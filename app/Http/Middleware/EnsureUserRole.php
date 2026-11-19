<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        if (!auth()->check()) {
            return redirect()->route('login')->with('error', 'Please sign in to access this page.');
        }

        $user = auth()->user();

        if (empty($roles)) {
            return $next($request);
        }

        if (!in_array($user->role, $roles)) {
            // Redirect to appropriate dashboard based on actual role
            if ($user->isAdmin()) {
                return redirect()->route('admin.dashboard')->with('error', 'Unauthorized access.');
            } elseif ($user->isCollector()) {
                return redirect()->route('collector.dashboard')->with('error', 'Unauthorized access.');
            } else {
                return redirect()->route('vendor.dashboard')->with('error', 'Unauthorized access.');
            }
        }

        return $next($request);
    }
}
