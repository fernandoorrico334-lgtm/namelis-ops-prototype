<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MaterialLot extends Model
{
    use HasUuids;

    protected $fillable = [
        'code',
        'material_name',
        'manufacturer',
        'ce_reference',
        'expires_at',
        'active',
    ];

    protected $casts = [
        'expires_at' => 'date',
        'active' => 'boolean',
    ];
}
