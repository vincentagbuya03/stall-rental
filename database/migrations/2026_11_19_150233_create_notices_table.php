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
        Schema::create('notices', function (Blueprint $table) {
            $table->id();
            $table->string('notice_number')->unique(); // e.g. NOT-2026-001
            $table->foreignId('vendor_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('stall_id')->nullable()->constrained('stalls')->nullOnDelete();
            $table->foreignId('lease_contract_id')->nullable()->constrained('lease_contracts')->nullOnDelete();
            $table->foreignId('billing_id')->nullable()->constrained('billings')->nullOnDelete();
            $table->string('type')->default('billing_reminder'); // billing_reminder, notice_of_delinquency, stall_inspection, violation, announcement
            $table->string('title');
            $table->text('message');
            $table->date('deadline_date')->nullable();
            $table->string('status')->default('issued'); // issued, acknowledged, resolved
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notices');
    }
};
