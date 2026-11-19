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
        Schema::create('maintenance_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_code')->unique(); // e.g. REQ-2026-001
            $table->foreignId('vendor_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('stall_id')->constrained('stalls')->onDelete('cascade');
            $table->string('title');
            $table->string('category'); // Electrical, Plumbing, Roofing, Structure, Sanitation
            $table->text('description');
            $table->string('urgency')->default('medium'); // low, medium, high, urgent
            $table->string('status')->default('pending'); // pending, in_progress, completed, cancelled
            $table->text('admin_notes')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('maintenance_requests');
    }
};
