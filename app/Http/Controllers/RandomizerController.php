<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use App\Models\Shirt;
use App\Models\Wear;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class RandomizerController extends Controller
{
    public function pick(Request $r)
    {
        $d = $r->validate([
            'date'   => ['required', 'date_format:Y-m-d'],
            'rested' => ['nullable', 'boolean'],
            'skip'   => ['nullable', 'integer'],
        ]);

        if (Shirt::count() === 0) {
            return ['shirt' => null, 'pool' => 0, 'reason' => 'Your collection is empty. Add some shirts first.'];
        }

        $pool = Shirt::where('random_excluded', false);

        // Optional: leave out shirts marked within the re-wear window of that date.
        if ($r->boolean('rested')) {
            $days = (int) Setting::read('rewear_days', 10);
            $date = Carbon::parse($d['date'])->startOfDay();
            $recent = Wear::whereBetween('wear_date', [
                $date->copy()->subDays($days - 1)->toDateString(),
                $date->copy()->addDays($days - 1)->toDateString(),
            ])->pluck('shirt_id');
            $pool->whereNotIn('id', $recent);
        }

        $count = (clone $pool)->count();

        if ($count === 0) {
            return [
                'shirt'  => null,
                'pool'   => 0,
                'reason' => $r->boolean('rested')
                    ? 'Every shirt left is either excluded or worn too recently.'
                    : 'Every shirt is excluded, so there is nothing to pick.',
            ];
        }

        // On a re-roll, avoid repeating the previous pick when there is any other choice.
        if ($count > 1 && $r->filled('skip')) {
            $pool->where('id', '!=', $r->input('skip'));
        }

        return ['shirt' => $pool->inRandomOrder()->first(), 'pool' => $count];
    }

    public function setExcluded(Request $r)
    {
        $d = $r->validate([
            'excluded'   => ['present', 'array'],
            'excluded.*' => ['integer', 'exists:shirts,id'],
        ]);

        DB::table('shirts')->update(['random_excluded' => false]);
        DB::table('shirts')->whereIn('id', $d['excluded'])->update(['random_excluded' => true]);

        return ['excluded' => Shirt::where('random_excluded', true)->pluck('id')];
    }
}
