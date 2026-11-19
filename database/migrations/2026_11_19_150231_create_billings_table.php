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
        Schema::create('billings', function (Blueprint $table) {
            $table->id();
            $table->string('bill_number')->unique(); // e.g. BILL-202611-001
            $table->foreignId('lease_contract_id')->constrained('lease_contracts')->onDelete('cascade');
            $table->foreignId('vendor_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('stall_id')->constrained('stalls')->onDelete('cascade');
            $table->string('billing_month'); // e.g. "November 2026"
            $table->date('due_date');
            $table->decimal('rental_fee', 10, 2);
            $table->decimal('electricity_fee', 10, 2)->default(0);
            $table->decimal('water_fee', 10, 2)->default(0);
            $table->decimal('maintenance_fee', 10, 2)->default(0);
            $table->decimal('penalty_fee', 10, 2)->default(0);
            $table->decimal('total_amount', 10, 2);
            $table->decimal('paid_amount', 10, 2)->default(0);
            $table->decimal('balance', 10, 2);
            $table->string('status')->default('unpaid'); // unpaid, partially_paid, paid, overdue
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('billings');
    }
};
