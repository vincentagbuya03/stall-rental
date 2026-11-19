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
        Schema::create('lease_contracts', function (Blueprint $table) {
            $table->id();
            $table->string('contract_number')->unique(); // e.g. LC-BAS-2026-001
            $table->foreignId('vendor_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('stall_id')->constrained('stalls')->onDelete('cascade');
            $table->foreignId('application_id')->nullable()->constrained('rental_applications')->nullOnDelete();
            $table->date('start_date');
            $table->date('end_date');
            $table->decimal('monthly_rental', 10, 2);
            $table->decimal('security_deposit', 10, 2)->default(0);
            $table->decimal('advance_payment', 10, 2)->default(0);
            $table->integer('payment_due_day')->default(5); // e.g. 5th of each month
            $table->string('status')->default('active'); // active, expired, terminated, suspended
            $table->text('terms_and_conditions')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lease_contracts');
    }
};
