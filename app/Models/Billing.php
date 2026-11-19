<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Billing extends Model
{
    use HasFactory;

    protected $fillable = [
        'bill_number',
        'lease_contract_id',
        'vendor_id',
        'stall_id',
        'billing_month',
        'due_date',
        'rental_fee',
        'electricity_fee',
        'water_fee',
        'maintenance_fee',
        'penalty_fee',
        'total_amount',
        'paid_amount',
        'balance',
        'status',
    ];

    protected $casts = [
        'due_date' => 'date',
        'rental_fee' => 'decimal:2',
        'electricity_fee' => 'decimal:2',
        'water_fee' => 'decimal:2',
        'maintenance_fee' => 'decimal:2',
        'penalty_fee' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'balance' => 'decimal:2',
    ];

    public function contract(): BelongsTo
    {
        return $this->belongsTo(LeaseContract::class, 'lease_contract_id');
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vendor_id');
    }

    public function stall(): BelongsTo
    {
        return $this->belongsTo(Stall::class, 'stall_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function notices(): HasMany
    {
        return $this->hasMany(Notice::class);
    }

    public function getStatusBadgeAttribute(): string
    {
        return match($this->status) {
            'paid' => 'bg-emerald-100 text-emerald-800 border-emerald-300',
            'partially_paid' => 'bg-cyan-100 text-cyan-800 border-cyan-300',
            'unpaid' => 'bg-amber-100 text-amber-800 border-amber-300',
            'overdue' => 'bg-rose-100 text-rose-800 border-rose-300',
            default => 'bg-gray-100 text-gray-800 border-gray-300',
        };
    }
}
