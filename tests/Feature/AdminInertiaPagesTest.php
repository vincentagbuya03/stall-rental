<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class AdminInertiaPagesTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): User
    {
        return User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);
    }

    public function test_all_admin_modules_render_inertia_pages(): void
    {
        $admin = $this->createAdmin();

        $routes = [
            '/admin/dashboard' => 'Admin/Dashboard',
            '/admin/stalls' => 'Admin/Stalls/Index',
            '/admin/stalls/create' => 'Admin/Stalls/Form',
            '/admin/sections' => 'Admin/Sections/Index',
            '/admin/applications' => 'Admin/Applications/Index',
            '/admin/contracts' => 'Admin/Contracts/Index',
            '/admin/billings' => 'Admin/Billings/Index',
            '/admin/notices' => 'Admin/Notices/Index',
            '/admin/maintenance' => 'Admin/Maintenance/Index',
            '/admin/reports' => 'Admin/Reports/Index',
        ];

        foreach ($routes as $uri => $component) {
            $response = $this->actingAs($admin)->get($uri);

            $response
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component($component));
        }
    }
}
