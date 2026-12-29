<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Shirt extends Model
{
    protected $fillable = ['image_path', 'team', 'brand', 'season_start', 'season_end', 'size', 'type', 'sleeve', 'color', 'competition', 'tournament', 'audience'];

    protected $hidden = ['image_path'];

    protected $appends = ['image_url'];

    protected $casts = [
        'is_favorite'     => 'boolean',
        'random_excluded' => 'boolean',
    ];

    public function getImageUrlAttribute(): string
    {
        return '/storage/' . $this->image_path;
    }
}
