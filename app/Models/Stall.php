<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stall extends Model
{
    use HasFactory;

    protected $fillable = [
        'stall_number',
        'market_section_id',
        'size_sqm',
        'monthly_rate',
        'daily_rate',
        'status',
        'current_vendor_id',
        'location_notes',
        'grid_x',
        'grid_y',
        'map_x',
        'map_y',
    ];

    public function section(): BelongsTo
    {
        return $this->belongsTo(MarketSection::class, 'market_section_id');
    }

    public function currentVendor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'current_vendor_id');
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(LeaseContract::class);
    }

    public function activeContract()
    {
        return $this->hasOne(LeaseContract::class)->where('status', 'active')->latestOfMany();
    }

    public function billings(): HasMany
    {
        return $this->hasMany(Billing::class);
    }

    public function maintenanceRequests(): HasMany
    {
        return $this->hasMany(MaintenanceRequest::class);
    }

    public function getStatusBadgeAttribute(): string
    {
        return match ($this->status) {
            'available' => 'bg-emerald-100 text-emerald-800 border-emerald-300',
            'occupied' => 'bg-blue-100 text-blue-800 border-blue-300',
            'under_maintenance' => 'bg-amber-100 text-amber-800 border-amber-300',
            'reserved' => 'bg-purple-100 text-purple-800 border-purple-300',
            default => 'bg-gray-100 text-gray-800 border-gray-300',
        };
    }
}
