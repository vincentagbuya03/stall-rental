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
        Schema::table('lease_contracts', function (Blueprint $table) {
            $table->string('renewal_status')->default('none')->after('status');
            $table->timestamp('renewal_requested_at')->nullable()->after('renewal_status');
            $table->text('renewal_notes')->nullable()->after('renewal_requested_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lease_contracts', function (Blueprint $table) {
            $table->dropColumn(['renewal_status', 'renewal_requested_at', 'renewal_notes']);
        });
    }
};
