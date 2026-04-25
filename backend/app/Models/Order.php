<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PrintMode;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasUuids;

    protected $fillable = [
        'clinic_id',
        'requested_by',
        'category_id',
        'public_number',
        'patient_reference',
        'status',
        'print_mode',
        'shade',
        'mounting_type',
        'finishing_step',
        'clinical_notes',
        'requested_delivery_date',
        'estimated_price',
    ];

    protected $casts = [
        'status' => OrderStatus::class,
        'print_mode' => PrintMode::class,
        'requested_delivery_date' => 'date',
        'estimated_price' => 'decimal:2',
    ];

    public function clinic(): BelongsTo
    {
        return $this->belongsTo(Clinic::class);
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function teeth(): HasMany
    {
        return $this->hasMany(OrderTooth::class);
    }

    public function files(): HasMany
    {
        return $this->hasMany(OrderFile::class);
    }

    public function transportJobs(): HasMany
    {
        return $this->hasMany(TransportJob::class);
    }

    public function productionJobs(): HasMany
    {
        return $this->hasMany(ProductionJob::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }
}
