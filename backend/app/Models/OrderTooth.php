<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderTooth extends Model
{
    use HasUuids;

    protected $fillable = [
        'order_id',
        'tooth_number',
        'role',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
