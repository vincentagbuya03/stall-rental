<?php

namespace Tests\Feature;

use App\Models\MarketSection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class TermsAndConditionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_terms_and_conditions_page_renders_with_document_metadata(): void
    {
        $response = $this->get(route('public.terms'));

        $response
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
                ->component('Public/Terms')
                ->where('documentMeta.code', 'MEEDO-TC-2026-01')
                ->has('documentMeta.authority')
                ->has('documentMeta.legalBasis'));
    }

    public function test_stall_application_requires_accepting_terms_and_conditions(): void
    {
        $section = MarketSection::create([
            'name' => 'Vegetables Section',
            'code' => 'VEG',
            'description' => 'Fresh produce',
            'floor' => 'Ground Floor',
            'base_rate_per_sqm' => 250,
            'default_monthly_rate' => 1500,
        ]);

        $payload = [
            'applicant_name' => 'Maria Clara Santos',
            'email' => 'maria@example.com',
            'phone' => '09181234567',
            'address' => 'Brgy. Poblacion, Basista, Pangasinan',
            'business_name' => 'Maria Fresh Produce',
            'business_type' => 'Vegetables',
            'preferred_section_id' => $section->id,
        ];

        $this->post(route('public.apply.submit'), $payload)
            ->assertSessionHasErrors('terms');

        $this->assertDatabaseCount('rental_applications', 0);

        $this->post(route('public.apply.submit'), [
            ...$payload,
            'terms' => true,
        ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertDatabaseHas('rental_applications', [
            'email' => 'maria@example.com',
            'business_name' => 'Maria Fresh Produce',
        ]);
    }

    public function test_vendor_registration_requires_accepting_terms_and_conditions(): void
    {
        $payload = [
            'name' => 'Juan Dela Cruz',
            'email' => 'juan@example.com',
            'phone' => '09181234567',
            'address' => 'Brgy. Poblacion, Basista, Pangasinan',
            'business_name' => 'Juan Fresh Meat',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ];

        $this->post(route('register.submit'), $payload)
            ->assertSessionHasErrors('terms');

        $this->assertDatabaseMissing('users', ['email' => 'juan@example.com']);

        $this->post(route('register.submit'), [
            ...$payload,
            'terms' => '1',
        ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('vendor.dashboard'));

        $this->assertDatabaseHas('users', [
            'email' => 'juan@example.com',
            'role' => 'vendor',
        ]);
    }
}
