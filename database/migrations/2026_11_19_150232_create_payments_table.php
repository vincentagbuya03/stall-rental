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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('payment_reference')->unique(); // e.g. PAY-202611-0001
            $table->foreignId('billing_id')->constrained('billings')->onDelete('cascade');
            $table->foreignId('vendor_id')->constrained('users')->onDelete('cascade');
            $table->string('official_receipt_no')->nullable(); // LGU Official Receipt #
            $table->decimal('amount_paid', 10, 2);
            $table->string('payment_method')->default('cash'); // cash, gcash, maya, bank_transfer
            $table->string('transaction_reference')->nullable(); // e.g. GCash Ref #
            $table->string('proof_image')->nullable();
            $table->date('payment_date');
            $table->string('status')->default('verified'); // verified, pending_verification, rejected
            $table->foreignId('collected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
