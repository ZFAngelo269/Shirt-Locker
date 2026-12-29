<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $primaryKey = 'name';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = ['name', 'value'];

    public static function read(string $name, $default = null)
    {
        return static::find($name)?->value ?? $default;
    }

    public static function write(string $name, $value): void
    {
        static::updateOrCreate(['name' => $name], ['value' => (string) $value]);
    }
}
