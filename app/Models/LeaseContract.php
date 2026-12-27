<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LeaseContract extends Model
{
    use HasFactory;

    protected $fillable = [
        'contract_number',
        'vendor_id',
        'stall_id',
        'application_id',
        'start_date',
        'end_date',
        'monthly_rental',
        'security_deposit',
        'advance_payment',
        'payment_due_day',
        'status',
        'renewal_status',
        'renewal_requested_at',
        'renewal_notes',
        'terms_and_conditions',
        'notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'renewal_requested_at' => 'datetime',
        'monthly_rental' => 'decimal:2',
        'security_deposit' => 'decimal:2',
        'advance_payment' => 'decimal:2',
    ];

    protected $appends = [
        'is_expiring_soon',
        'days_until_expiry',
    ];

    public function getDaysUntilExpiryAttribute(): ?int
    {
        if (! $this->end_date) {
            return null;
        }

        return (int) now()->startOfDay()->diffInDays($this->end_date->copy()->startOfDay(), false);
    }

    public function getIsExpiringSoonAttribute(): bool
    {
        if ($this->status !== 'active') {
            return false;
        }

        $days = $this->days_until_expiry;

        return $days !== null && $days <= 60;
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'vendor_id');
    }

    public function stall(): BelongsTo
    {
        return $this->belongsTo(Stall::class, 'stall_id');
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(RentalApplication::class, 'application_id');
    }

    public function billings(): HasMany
    {
        return $this->hasMany(Billing::class);
    }

    public function notices(): HasMany
    {
        return $this->hasMany(Notice::class);
    }
}
