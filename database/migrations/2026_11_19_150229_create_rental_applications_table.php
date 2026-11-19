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
        Schema::create('rental_applications', function (Blueprint $table) {
            $table->id();
            $table->string('reference_no')->unique(); // e.g. APP-2026-0001
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('applicant_name');
            $table->string('email');
            $table->string('phone');
            $table->text('address');
            $table->string('business_name');
            $table->string('business_type');
            $table->foreignId('preferred_section_id')->nullable()->constrained('market_sections')->nullOnDelete();
            $table->foreignId('preferred_stall_id')->nullable()->constrained('stalls')->nullOnDelete();
            $table->string('valid_id_path')->nullable();
            $table->string('barangay_clearance_path')->nullable();
            $table->string('dti_permit_path')->nullable();
            $table->string('id_photo_path')->nullable();
            $table->string('status')->default('pending'); // pending, under_review, approved, rejected
            $table->text('remarks')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rental_applications');
    }
};
