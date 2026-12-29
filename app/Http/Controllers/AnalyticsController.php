<?php

namespace App\Http\Controllers;

use App\Models\Shirt;
use App\Models\Wear;
use App\Models\Color;
use App\Support\Stats;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AnalyticsController extends Controller
{
    public function index(Request $r)
    {
        $d = $r->validate([
            'today' => ['required', 'date_format:Y-m-d'],
            'range' => ['nullable', Rule::in(Stats::RANGES)],
        ]);

        $key = $d['range'] ?? 'all';
        [$from, $to, $days] = Stats::range($key, $d['today']);
        $per = Stats::perShirt($from, $to);

        $shirts = Shirt::latest()->get()->map(function ($s) use ($per) {
            $st = $per->get($s->id);
            $s->setAttribute('worn_count', $st['in_range']);
            $s->setAttribute('worn_total', $st['total']);
            $s->setAttribute('last_worn', $st['last_worn']);

            return $s;
        });

        $daily = Wear::whereBetween('wear_date', [$from->toDateString(), $to->toDateString()])
            ->selectRaw('wear_date, count(*) as n')
            ->groupBy('wear_date')
            ->orderBy('wear_date')
            ->get()
            ->map(fn ($w) => ['date' => $w->wear_date->toDateString(), 'n' => (int) $w->n]);

        return [
            'range'  => ['key' => $key, 'from' => $from->toDateString(), 'to' => $to->toDateString(), 'days' => $days],
            'shirts' => $shirts->values(),
            'daily'  => $daily->values(),
            'colors' => Color::usageStats(),
        ];
    }
}
