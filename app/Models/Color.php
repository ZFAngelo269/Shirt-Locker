<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Color extends Model
{
    protected $fillable = ['title', 'hex'];

    /** Titles allowed on the shirt form: saved colors + "Others". */
    public static function allowedTitles(): array
    {
        return array_merge(static::orderBy('title')->pluck('title')->all(), ['Others']);
    }

    /**
     * Color breakdown for the Analytics tab: [{color, total, hex}, ...]
     * Colors without a saved hex ("Others", deleted colors) get a grey fallback.
     */
    public static function usageStats()
    {
        $hexByTitle = static::pluck('hex', 'title')
            ->mapWithKeys(fn ($hex, $title) => [mb_strtolower($title) => $hex]);

        return Shirt::select('color', DB::raw('COUNT(*) as total'))
            ->groupBy('color')
            ->get()
            ->map(fn ($row) => [
                'color' => $row->color ?? 'Unspecified',
                'total' => (int) $row->total,
                'hex'   => $hexByTitle[mb_strtolower((string) $row->color)] ?? '#9CA3AF',
            ]);
    }
}
