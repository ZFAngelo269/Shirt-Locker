<?php

namespace App\Http\Controllers;

use App\Models\Shirt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ShirtController extends Controller
{
    public function options()
    {
        // sizes, types and sleeves still come from config/shirt.php;
        // colors now come from the colors table (+ "Others")
        return array_merge(config('shirt'), [
            'colors' => \App\Models\Color::allowedTitles(),
            // previously entered tournaments, offered as suggestions in the form
            'tournaments' => Shirt::whereNotNull('tournament')->distinct()->orderBy('tournament')->pluck('tournament'),
        ]);
    }

    public function index(Request $r)
    {
        $q = Shirt::query();

        if ($s = $r->query('search')) {
            $q->where(fn ($w) => $w->where('team', 'like', "%{$s}%")
                ->orWhere('brand', 'like', "%{$s}%")
                ->orWhere('type', 'like', "%{$s}%")
                ->orWhere('color', 'like', "%{$s}%")
                ->orWhere('tournament', 'like', "%{$s}%"));
        }

        if ($y = $r->query('season')) {
            $q->where('season_start', '<=', $y)->where('season_end', '>=', $y);
        }

        if ($r->query('favorite')) {
            $q->where('is_favorite', true);
        }

        foreach (['size', 'type', 'sleeve', 'color', 'competition', 'audience'] as $field) {
            if ($v = $r->query($field)) {
                $q->where($field, $v);
            }
        }

        // Sort: A-Z by team (default), Z-A, or by season number (season_start).
        match ($r->query('sort')) {
            'za'         => $q->orderByRaw('LOWER(team) desc')->orderByDesc('season_start'),
            'season_new' => $q->orderByDesc('season_start')->orderByDesc('season_end')->orderByRaw('LOWER(team)'),
            'season_old' => $q->orderBy('season_start')->orderBy('season_end')->orderByRaw('LOWER(team)'),
            default      => $q->orderByRaw('LOWER(team)')->orderBy('season_start'),
        };

        return $q->get();
    }

    public function store(Request $r)
    {
        $data = $r->validate($this->rules(true));
        $data['image_path'] = $r->file('image')->store('shirts', 'public');
        unset($data['image']);

        return response()->json(Shirt::create($data), 201);
    }

    public function show(Shirt $shirt)
    {
        return $shirt;
    }

    public function update(Request $r, Shirt $shirt)
    {
        $data = $r->validate($this->rules(false));

        if ($r->hasFile('image')) {
            Storage::disk('public')->delete($shirt->image_path);
            $data['image_path'] = $r->file('image')->store('shirts', 'public');
        }
        unset($data['image']);

        $shirt->update($data);

        return $shirt;
    }

    public function favorite(Request $r, Shirt $shirt)
    {
        $d = $r->validate(['favorite' => ['required', 'boolean']]);

        $shirt->is_favorite = (bool) $d['favorite'];
        $shirt->save();

        return $shirt;
    }

    public function destroy(Shirt $shirt)
    {
        Storage::disk('public')->delete($shirt->image_path);
        $shirt->delete();

        return response()->noContent();
    }

    private function rules(bool $creating): array
    {
        return [
            'image'        => [$creating ? 'required' : 'nullable', 'image', 'max:5120'],
            'team'         => ['required', 'string', 'max:100'],
            'brand'        => ['required', 'string', 'max:100'],
            'season_start' => ['required', 'integer', 'between:1880,2100'],
            'season_end'   => ['required', 'integer', 'between:1880,2100', 'gte:season_start'],
            'size'         => ['required', Rule::in(config('shirt.sizes'))],
            'type'         => ['required', Rule::in(config('shirt.types'))],
            'sleeve'       => ['required', Rule::in(config('shirt.sleeves'))],
            'color'        => ['required', Rule::in(\App\Models\Color::allowedTitles())],
            'competition'  => ['required', Rule::in(config('shirt.competitions'))],
            'tournament'   => ['required', 'string', 'max:100'],
            'audience'     => ['required', Rule::in(config('shirt.audiences'))],
        ];
    }
}
