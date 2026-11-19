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
        Schema::create('stalls', function (Blueprint $table) {
            $table->id();
            $table->string('stall_number')->unique(); // e.g. WET-01, DRY-12
            $table->foreignId('market_section_id')->constrained('market_sections')->onDelete('cascade');
            $table->decimal('size_sqm', 8, 2)->default(6.00);
            $table->decimal('monthly_rate', 10, 2);
            $table->decimal('daily_rate', 10, 2)->nullable();
            $table->string('status')->default('available'); // available, occupied, under_maintenance, reserved
            $table->foreignId('current_vendor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('location_notes')->nullable();
            $table->integer('grid_x')->nullable();
            $table->integer('grid_y')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stalls');
    }
};
