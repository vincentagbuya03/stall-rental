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

    public function test_auth_collector_and_vendor_modules_render_inertia_pages(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component('Auth/Login'));

        $this->get('/register')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component('Auth/Register'));

        $collector = User::factory()->create([
            'role' => 'collector',
            'status' => 'active',
        ]);

        $collectorRoutes = [
            '/collector/dashboard' => 'Collector/Dashboard',
            '/collector/record-payment' => 'Collector/RecordPayment',
            '/collector/verifications' => 'Collector/PendingVerifications',
            '/collector/daily-journal' => 'Collector/DailyJournal',
            '/profile' => 'Profile/Edit',
        ];

        foreach ($collectorRoutes as $uri => $component) {
            $this->actingAs($collector)
                ->get($uri)
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component($component));
        }

        $vendor = User::factory()->create([
            'role' => 'vendor',
            'status' => 'active',
        ]);

        $vendorRoutes = [
            '/vendor/dashboard' => 'Vendor/Dashboard',
            '/vendor/my-stalls' => 'Vendor/MyStalls',
            '/vendor/my-billings' => 'Vendor/MyBillings',
            '/vendor/payments' => 'Vendor/Payments',
            '/vendor/notices' => 'Vendor/Notices',
            '/vendor/maintenance' => 'Vendor/Maintenance',
            '/profile' => 'Profile/Edit',
        ];

        foreach ($vendorRoutes as $uri => $component) {
            $this->actingAs($vendor)
                ->get($uri)
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component($component));
        }
    }
}
