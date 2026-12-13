<?php

namespace Tests\Feature;

use App\Models\MarketSection;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class StallFloorPlanLayoutTest extends TestCase
{
    use RefreshDatabase;

    private function createSectionAndStall(): Stall
    {
        $section = MarketSection::create([
            'name' => 'Wet Section - Meat & Poultry',
            'code' => 'WET-MEAT',
            'description' => 'Meat section',
            'floor' => 'Ground Floor - Wing A',
            'base_rate_per_sqm' => 250.00,
            'default_monthly_rate' => 2500.00,
            'icon' => 'fa-drumstick-bite',
            'color' => '#ef4444',
        ]);

        return Stall::create([
            'stall_number' => 'WET-M01',
            'market_section_id' => $section->id,
            'size_sqm' => 8.5,
            'monthly_rate' => 2500,
            'daily_rate' => 85,
            'status' => 'available',
            'grid_x' => 1,
            'grid_y' => 1,
        ]);
    }

    public function test_public_stalls_page_includes_all_stalls_for_2d_floor_plan(): void
    {
        $stall = $this->createSectionAndStall();

        $this->get('/stalls')
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Public/Stalls')
                ->has('allStalls', 1)
                ->where('allStalls.0.stall_number', $stall->stall_number)
            );
    }

    public function test_admin_can_save_2d_floor_plan_stall_coordinates(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
        ]);
        $stall = $this->createSectionAndStall();

        $this->actingAs($admin)
            ->patch('/admin/stalls/layout', [
                'positions' => [
                    [
                        'id' => $stall->id,
                        'map_x' => 140,
                        'map_y' => 210,
                    ],
                ],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('stalls', [
            'id' => $stall->id,
            'map_x' => 140,
            'map_y' => 210,
        ]);
    }

    public function test_non_admin_cannot_update_2d_floor_plan_layout(): void
    {
        $vendor = User::factory()->create([
            'role' => 'vendor',
            'status' => 'active',
        ]);
        $stall = $this->createSectionAndStall();

        $this->actingAs($vendor)
            ->patch('/admin/stalls/layout', [
                'positions' => [
                    [
                        'id' => $stall->id,
                        'map_x' => 200,
                        'map_y' => 250,
                    ],
                ],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('stalls', [
            'id' => $stall->id,
            'map_x' => null,
            'map_y' => null,
        ]);
    }
}
