<?php

namespace App\Http\Controllers;

use App\Models\Shirt;
use App\Models\Wear;
use App\Support\Stats;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class ExportController extends Controller
{
    private const COLS = [
        'shirts' => ['id', 'team', 'brand', 'season_start', 'season_end', 'type', 'sleeve', 'color', 'size',
                     'competition', 'tournament', 'audience', 'is_favorite', 'wears_in_range', 'wears_total', 'last_worn'],
        'wears'  => ['date', 'shirt_id', 'team', 'brand', 'season_start', 'season_end', 'type', 'sleeve', 'color', 'size',
                     'competition', 'tournament', 'audience'],
    ];

    public function index(Request $r)
    {
        $d = $r->validate([
            'today'   => ['required', 'date_format:Y-m-d'],
            'range'   => ['nullable', Rule::in(Stats::RANGES)],
            'dataset' => ['required', Rule::in(['shirts', 'wears'])],
            'format'  => ['required', Rule::in(['csv', 'json'])],
        ]);

        $key = $d['range'] ?? 'all';
        [$from, $to] = Stats::range($key, $d['today']);

        $rows = $d['dataset'] === 'wears' ? $this->wears($from, $to) : $this->shirts($from, $to);
        $name = "shirt-locker-{$d['dataset']}-{$key}-{$d['today']}";

        if ($d['format'] === 'json') {
            return response()->json($rows, 200, ['Content-Disposition' => "attachment; filename={$name}.json"]);
        }

        $cols = self::COLS[$d['dataset']];

        return response()->streamDownload(function () use ($rows, $cols) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel reads accents correctly
            fputcsv($out, $cols, ',', '"', '\\');
            foreach ($rows as $row) {
                fputcsv($out, array_map(fn ($c) => $row[$c], $cols), ',', '"', '\\');
            }
            fclose($out);
        }, "{$name}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    // One row per shirt
    private function shirts(Carbon $from, Carbon $to): array
    {
        $per = Stats::perShirt($from, $to);

        return Shirt::orderBy('team')->get()->map(function ($s) use ($per) {
            $st = $per->get($s->id);

            return [
                'id'             => $s->id,
                'team'           => $s->team,
                'brand'          => $s->brand,
                'season_start'   => $s->season_start,
                'season_end'     => $s->season_end,
                'type'           => $s->type,
                'sleeve'         => $s->sleeve,
                'color'          => $s->color,
                'size'           => $s->size,
                'competition'    => $s->competition,
                'tournament'     => $s->tournament,
                'audience'       => $s->audience,
                'is_favorite'    => (int) $s->is_favorite,
                'wears_in_range' => $st['in_range'],
                'wears_total'    => $st['total'],
                'last_worn'      => $st['last_worn'],
            ];
        })->all();
    }

    // One row per wear (tidy/long format, ideal for pandas or Power BI)
    private function wears(Carbon $from, Carbon $to): array
    {
        return Wear::with('shirt')
            ->whereBetween('wear_date', [$from->toDateString(), $to->toDateString()])
            ->orderBy('wear_date')
            ->orderBy('id')
            ->get()
            ->map(fn ($w) => [
                'date'         => $w->wear_date->toDateString(),
                'shirt_id'     => $w->shirt_id,
                'team'         => $w->shirt->team,
                'brand'        => $w->shirt->brand,
                'season_start' => $w->shirt->season_start,
                'season_end'   => $w->shirt->season_end,
                'type'         => $w->shirt->type,
                'sleeve'       => $w->shirt->sleeve,
                'color'        => $w->shirt->color,
                'size'         => $w->shirt->size,
                'competition'  => $w->shirt->competition,
                'tournament'   => $w->shirt->tournament,
                'audience'     => $w->shirt->audience,
            ])
            ->all();
    }
}
