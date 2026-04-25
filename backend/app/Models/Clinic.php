<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Clinic extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'nif',
        'address',
        'responsible_dentist',
        'professional_license',
        'phone',
        'email',
        'approved_at',
        'active',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'active' => 'boolean',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
