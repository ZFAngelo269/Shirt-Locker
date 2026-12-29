<?php

namespace App\Support;

use App\Models\Shirt;
use App\Models\Wear;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class Stats
{
    public const RANGES = ['7d', '1m', '6m', '1y', 'all'];

    /** Returns [from, to, days]; both ends inclusive. `today` comes from the browser (local date). */
    public static function range(string $key, string $today): array
    {
        $to = Carbon::parse($today)->startOfDay();

        if ($key === 'all') {
            $first = Wear::where('wear_date', '<=', $to->toDateString())->min('wear_date');
            $from = $first ? Carbon::parse($first)->startOfDay() : $to->copy();
        } else {
            $from = match ($key) {
                '7d' => $to->copy()->subDays(6),
                '1m' => $to->copy()->subMonthsNoOverflow(1)->addDay(),
                '6m' => $to->copy()->subMonthsNoOverflow(6)->addDay(),
                default => $to->copy()->subYearsNoOverflow(1)->addDay(),
            };
        }

        $days = (int) abs($from->diffInDays($to)) + 1;

        return [$from, $to, $days];
    }

    /** Per shirt: wears inside the range, wears up to today, and the last worn date (never range-limited). */
    public static function perShirt(Carbon $from, Carbon $to): Collection
    {
        $total = Wear::where('wear_date', '<=', $to->toDateString())
            ->selectRaw('shirt_id, count(*) as total, max(wear_date) as last_worn')
            ->groupBy('shirt_id')
            ->get()
            ->keyBy('shirt_id');

        $inRange = Wear::whereBetween('wear_date', [$from->toDateString(), $to->toDateString()])
            ->selectRaw('shirt_id, count(*) as n')
            ->groupBy('shirt_id')
            ->get()
            ->pluck('n', 'shirt_id');

        return Shirt::all()->mapWithKeys(function ($s) use ($total, $inRange) {
            $t = $total->get($s->id);

            return [$s->id => [
                'in_range'  => (int) ($inRange->get($s->id) ?? 0),
                'total'     => $t ? (int) $t->total : 0,
                'last_worn' => $t ? $t->last_worn : null,
            ]];
        });
    }
}
