<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Wear extends Model
{
    protected $fillable = ['shirt_id', 'wear_date'];

    protected $casts = ['wear_date' => 'date:Y-m-d'];

    public function shirt(): BelongsTo
    {
        return $this->belongsTo(Shirt::class);
    }
}
