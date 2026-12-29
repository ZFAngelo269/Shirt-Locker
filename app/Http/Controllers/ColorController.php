<?php

namespace App\Http\Controllers;

use App\Models\Color;
use App\Models\Shirt;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ColorController extends Controller
{
    public function index()
    {
        // how many shirts use each color (used by the delete warning)
        $counts = Shirt::select('color', DB::raw('COUNT(*) as n'))
            ->groupBy('color')
            ->pluck('n', 'color')
            ->mapWithKeys(fn ($n, $c) => [mb_strtolower((string) $c) => (int) $n]);

        return Color::orderBy('title')->get()->map(function ($c) use ($counts) {
            $c->setAttribute('shirts_count', $counts[mb_strtolower($c->title)] ?? 0);

            return $c;
        });
    }

    public function store(Request $request)
    {
        $request->merge(['title' => trim((string) $request->input('title'))]);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:50', 'unique:colors,title', $this->notReserved()],
            'hex'   => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);
        $data['hex'] = strtoupper($data['hex']);

        return response()->json(Color::create($data), 201);
    }

    public function update(Request $request, Color $color)
    {
        $request->merge(['title' => trim((string) $request->input('title'))]);

        $data = $request->validate([
            'title' => [
                'required', 'string', 'max:50',
                Rule::unique('colors', 'title')->ignore($color->id),
                $this->notReserved(),
            ],
            'hex'   => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ]);
        $data['hex'] = strtoupper($data['hex']);

        $old = $color->title;

        // Shirts store the color as text, so a rename must carry them along.
        DB::transaction(function () use ($color, $data, $old) {
            $color->update($data);

            if ($old !== $data['title']) {
                Shirt::where('color', $old)->update(['color' => $data['title']]);
            }
        });

        return $color->fresh();
    }

    public function destroy(Color $color)
    {
        $color->delete();

        return response()->noContent();
    }

    /** "Others" is a built-in dropdown option, so it can't be a saved color. */
    private function notReserved(): Closure
    {
        return function ($attribute, $value, $fail) {
            if (strcasecmp(trim((string) $value), 'Others') === 0) {
                $fail('"Others" is reserved and can\'t be used as a color title.');
            }
        };
    }
}
