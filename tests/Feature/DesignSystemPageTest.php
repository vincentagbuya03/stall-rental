<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class DesignSystemPageTest extends TestCase
{
    /**
     * Ensure the dev design-system preview route renders the expected Inertia component.
     */
    public function test_design_system_page_renders_in_non_production(): void
    {
        $response = $this->get('/design-system');

        $response
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page->component('Dev/DesignSystem'));
    }
}
