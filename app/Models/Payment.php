<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'payment_reference',
        'billing_id',
        'vendor_id',
        'official_receipt_no',
        'amount_paid',
        'payment_method',
        'transaction_reference',
        'proof_image',
        'payment_date',
        'status',
        'collected_by',
        'notes',
    ];

    protected $casts = [
        'payment_date' => 'date',
        'amount_paid' => 'decimal:2',
    ];

    public function billing(): BelongsTo
    {
        return $this->belongsTo(Billing::class);
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vendor_id');
    }

    public function collector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'collected_by');
    }

    public function getStatusBadgeAttribute(): string
    {
        return match($this->status) {
            'verified' => 'bg-emerald-100 text-emerald-800 border-emerald-300',
            'pending_verification' => 'bg-amber-100 text-amber-800 border-amber-300',
            'rejected' => 'bg-rose-100 text-rose-800 border-rose-300',
            default => 'bg-gray-100 text-gray-800 border-gray-300',
        };
    }
}
