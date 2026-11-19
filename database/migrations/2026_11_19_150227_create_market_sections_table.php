<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('market_sections', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. Wet Section (Meat & Fish)
            $table->string('code')->unique(); // e.g. WET, DRY, VEG
            $table->text('description')->nullable();
            $table->string('floor')->default('Ground Floor');
            $table->decimal('base_rate_per_sqm', 10, 2)->default(0);
            $table->decimal('default_monthly_rate', 10, 2)->default(1500.00);
            $table->string('icon')->nullable(); // font-awesome icon name
            $table->string('color')->nullable(); // badge / map hex or color class
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('market_sections');
    }
};
