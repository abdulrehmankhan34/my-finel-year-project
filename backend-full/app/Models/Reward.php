<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reward extends Model
{
    protected $fillable = [
        'title',
        'description',
        'category',
        'points_cost',
        'tier_required',
        'image_emoji',
        'stock',
        'is_active',
        'is_featured',
        'valid_from',
        'valid_to',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'valid_from' => 'date',
            'valid_to' => 'date',
        ];
    }
}
