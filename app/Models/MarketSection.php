<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MarketSection extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'description',
        'floor',
        'base_rate_per_sqm',
        'default_monthly_rate',
        'icon',
        'color',
    ];

    public function stalls(): HasMany
    {
        return $this->hasMany(Stall::class);
    }

    public function availableStallsCount(): int
    {
        return $this->stalls()->where('status', 'available')->count();
    }

    public function occupiedStallsCount(): int
    {
        return $this->stalls()->where('status', 'occupied')->count();
    }
}
