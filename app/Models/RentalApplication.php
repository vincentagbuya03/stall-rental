<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentalApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'reference_no',
        'user_id',
        'applicant_name',
        'email',
        'phone',
        'address',
        'business_name',
        'business_type',
        'preferred_section_id',
        'preferred_stall_id',
        'valid_id_path',
        'barangay_clearance_path',
        'dti_permit_path',
        'id_photo_path',
        'status',
        'remarks',
        'reviewed_by',
        'reviewed_at',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function preferredSection(): BelongsTo
    {
        return $this->belongsTo(MarketSection::class, 'preferred_section_id');
    }

    public function preferredStall(): BelongsTo
    {
        return $this->belongsTo(Stall::class, 'preferred_stall_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function getStatusBadgeAttribute(): string
    {
        return match($this->status) {
            'pending' => 'bg-yellow-100 text-yellow-800 border-yellow-300',
            'under_review' => 'bg-blue-100 text-blue-800 border-blue-300',
            'approved' => 'bg-emerald-100 text-emerald-800 border-emerald-300',
            'rejected' => 'bg-rose-100 text-rose-800 border-rose-300',
            default => 'bg-gray-100 text-gray-800 border-gray-300',
        };
    }
}
