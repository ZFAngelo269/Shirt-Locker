<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\Wear;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class WearController extends Controller
{
    public function index(Request $r)
    {
        $d = $r->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to'   => ['required', 'date_format:Y-m-d'],
        ]);

        return Wear::with('shirt')
            ->whereBetween('wear_date', [$d['from'], $d['to']])
            ->orderBy('id')
            ->get();
    }

    // Soft-warning lookup: is the same shirt marked within the re-wear window?
    public function check(Request $r)
    {
        $d = $r->validate([
            'shirt_id' => ['required', 'exists:shirts,id'],
            'date'     => ['required', 'date_format:Y-m-d'],
        ]);

        $days = (int) Setting::read('rewear_days', 10);
        $date = Carbon::parse($d['date'])->startOfDay();

        $nearest = Wear::where('shirt_id', $d['shirt_id'])
            ->whereBetween('wear_date', [
                $date->copy()->subDays($days - 1)->toDateString(),
                $date->copy()->addDays($days - 1)->toDateString(),
            ])
            ->where('wear_date', '!=', $d['date'])
            ->get()
            ->sortBy(fn ($w) => abs($w->wear_date->copy()->startOfDay()->diffInDays($date)))
            ->first();

        return [
            'conflict'     => (bool) $nearest,
            'days'         => $days,
            'nearest_date' => $nearest?->wear_date->toDateString(),
            'gap'          => $nearest ? (int) abs($nearest->wear_date->copy()->startOfDay()->diffInDays($date)) : null,
        ];
    }

    public function store(Request $r)
    {
        $d = $r->validate([
            'shirt_id'  => ['required', 'exists:shirts,id'],
            'wear_date' => ['required', 'date_format:Y-m-d'],
        ]);

        $wear = Wear::firstOrCreate($d);

        return response()->json($wear->load('shirt'), 201);
    }

    public function destroy(Wear $wear)
    {
        $wear->delete();

        return response()->noContent();
    }
}
