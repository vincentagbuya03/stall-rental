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
        'terms_and_conditions',
        'notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'monthly_rental' => 'decimal:2',
        'security_deposit' => 'decimal:2',
        'advance_payment' => 'decimal:2',
    ];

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
