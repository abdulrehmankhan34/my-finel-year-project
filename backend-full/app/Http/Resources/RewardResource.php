<?php

namespace App\Http\Resources;

use App\Models\Reward;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Reward */
class RewardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category,
            'points_cost' => $this->points_cost,
            'tier_required' => $this->tier_required,
            'image_emoji' => $this->image_emoji,
            'is_active' => $this->is_active,
            'stock' => $this->stock,
        ];
    }
}
