<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'google_id',
        'avatar',
        'password',
        'role',
        'phone',
        'address',
        'business_name',
        'emergency_contact',
        'status',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'verification_code_expires_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isCollector(): bool
    {
        return $this->role === 'collector';
    }

    public function isVendor(): bool
    {
        return $this->role === 'vendor';
    }

    public function isStaff(): bool
    {
        return in_array($this->role, ['admin', 'collector']);
    }

    public function stalls(): HasMany
    {
        return $this->hasMany(Stall::class, 'current_vendor_id');
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(LeaseContract::class, 'vendor_id');
    }

    public function billings(): HasMany
    {
        return $this->hasMany(Billing::class, 'vendor_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'vendor_id');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(RentalApplication::class, 'user_id');
    }

    public function notices(): HasMany
    {
        return $this->hasMany(Notice::class, 'vendor_id');
    }

    public function maintenanceRequests(): HasMany
    {
        return $this->hasMany(MaintenanceRequest::class, 'vendor_id');
    }
}
