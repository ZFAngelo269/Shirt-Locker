<?php

namespace Database\Seeders;

use App\Models\Color;
use Illuminate\Database\Seeder;

class ColorSeeder extends Seeder
{
    /**
     * The colors from config/shirt.php, using the same hex values the
     * Analytics page used before. "Others" is not seeded: it stays a
     * built-in option. Re-running resets these titles to the hex below.
     */
    public function run(): void
    {
        $colors = [
            'Red'        => '#D32F2F',
            'Blue'       => '#1E66D0',
            'Sky Blue'   => '#5BB8E8',
            'Navy'       => '#14264F',
            'White'      => '#F7F7F5',
            'Black'      => '#16181A',
            'Green'      => '#2E8B57',
            'Yellow'     => '#F2C230',
            'Orange'     => '#F28C28',
            'Purple'     => '#7B4BB7',
            'Grey'       => '#8A8F94',
            'Pink'       => '#EC7FA9',
            'Multicolor' => '#8B5CF6', // placeholder; Analytics draws its gradient instead
        ];

        foreach ($colors as $title => $hex) {
            Color::updateOrCreate(['title' => $title], ['hex' => $hex]);
        }
    }
}
